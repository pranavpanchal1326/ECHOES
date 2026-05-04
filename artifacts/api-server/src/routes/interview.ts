import { Router } from "express";
import multer from "multer";
import { db } from "@workspace/db";
import { interviewSessions, elders, portraitChapters } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import {
  StartInterviewBody,
  RespondToInterviewBody,
  CompleteInterviewBody,
} from "@workspace/api-zod";
import { getNextBaseQuestion } from "../lib/questions";
import {
  streamFollowUpQuestion,
  extractWisdomPortrait,
  extractStyleProfile,
  transcribeAudio,
} from "../lib/ai";

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 },
});

function formatSession(session: typeof interviewSessions.$inferSelect) {
  return {
    id: session.id,
    elderId: session.elderId,
    conductorUserId: session.conductorUserId,
    startedAt: session.startedAt.toISOString(),
    completedAt: session.completedAt?.toISOString() ?? null,
    transcript: session.transcript,
    status: session.status,
    questionCount: session.questionCount,
    currentQuestion: session.currentQuestion,
  };
}

// Transcribe audio
router.post(
  "/interview/transcribe",
  requireAuth,
  upload.single("audio"),
  async (req: AuthRequest, res) => {
    if (!req.file) {
      res.status(400).json({ error: "No audio file" });
      return;
    }
    try {
      const text = await transcribeAudio(
        req.file.buffer,
        req.file.mimetype || "audio/webm",
      );
      res.json({ text });
    } catch {
      res.status(500).json({ error: "Transcription failed" });
    }
  },
);

// Start interview
router.post("/interview/start", requireAuth, async (req: AuthRequest, res) => {
  const parsed = StartInterviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { elderId } = parsed.data;
  const userId = req.userId!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, req.user!.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }
  if (elder.isMemorial) {
    res.status(403).json({ error: "Cannot interview a memorial elder" });
    return;
  }

  const firstQuestion = getNextBaseQuestion([]);

  const [session] = await db
    .insert(interviewSessions)
    .values({
      elderId,
      conductorUserId: userId,
      status: "in_progress",
      questionCount: 1,
      currentQuestion: firstQuestion,
      questionsAsked: firstQuestion ? [firstQuestion] : [],
      transcript: firstQuestion ? `Q: ${firstQuestion}\n` : "",
    })
    .returning();

  res.status(201).json(formatSession(session));
});

// Respond to interview — non-streaming (kept for API compatibility)
router.post("/interview/respond", requireAuth, async (req: AuthRequest, res) => {
  const parsed = RespondToInterviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { sessionId, responseText } = parsed.data;

  const session = await db.query.interviewSessions.findFirst({
    where: eq(interviewSessions.id, sessionId),
  });
  if (!session || session.conductorUserId !== req.userId) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  if (session.status !== "in_progress") {
    res.status(400).json({ error: "Session already completed" });
    return;
  }

  const askedQs = (session.questionsAsked as string[]) ?? [];
  const newTranscript = (session.transcript ?? "") + `A: ${responseText}\n`;

  let nextQuestion: string | null = null;
  let followUp: string | null = null;

  if (session.questionCount % 3 === 0) {
    // Use non-streaming version for compatibility
    const { generateFollowUpQuestion } = await import("../lib/ai");
    followUp = await generateFollowUpQuestion(responseText);
  }

  if (!followUp) {
    nextQuestion = getNextBaseQuestion(askedQs);
  } else {
    nextQuestion = followUp;
  }

  const newTranscriptWithQ = nextQuestion
    ? newTranscript + `Q: ${nextQuestion}\n`
    : newTranscript;

  const newAsked = nextQuestion ? [...askedQs, nextQuestion] : askedQs;

  const [updated] = await db
    .update(interviewSessions)
    .set({
      transcript: newTranscriptWithQ,
      questionCount: session.questionCount + 1,
      currentQuestion: nextQuestion,
      questionsAsked: newAsked,
    })
    .where(eq(interviewSessions.id, sessionId))
    .returning();

  res.json({
    nextQuestion,
    followUp,
    sessionStatus: updated.status,
    questionCount: updated.questionCount,
  });
});

// Respond to interview — real-time SSE streaming
// Follow-up questions (every 3rd) stream token-by-token from OpenAI
// Base questions arrive instantly
router.post("/interview/respond/stream", requireAuth, async (req: AuthRequest, res) => {
  const parsed = RespondToInterviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { sessionId, responseText } = parsed.data;

  const session = await db.query.interviewSessions.findFirst({
    where: eq(interviewSessions.id, sessionId),
  });
  if (!session || session.conductorUserId !== req.userId) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  if (session.status !== "in_progress") {
    res.status(400).json({ error: "Session already completed" });
    return;
  }

  const askedQs = (session.questionsAsked as string[]) ?? [];
  const newTranscript = (session.transcript ?? "") + `A: ${responseText}\n`;

  // Open SSE stream
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  let nextQuestion: string | null = null;
  let isFollowUp = false;

  if (session.questionCount % 3 === 0) {
    // Stream the AI-generated follow-up question token by token
    isFollowUp = true;
    const streamed = await streamFollowUpQuestion(
      responseText,
      (token) => {
        res.write(`data: ${JSON.stringify({ type: "token", token })}\n\n`);
      },
    );
    nextQuestion = streamed;
  }

  if (!nextQuestion) {
    // Base question — no AI needed, arrives instantly
    isFollowUp = false;
    nextQuestion = getNextBaseQuestion(askedQs);
    if (nextQuestion) {
      res.write(
        `data: ${JSON.stringify({ type: "base_question", question: nextQuestion })}\n\n`,
      );
    }
  }

  // Update DB with the answer and the next question
  const newTranscriptWithQ = nextQuestion
    ? newTranscript + `Q: ${nextQuestion}\n`
    : newTranscript;
  const newAsked = nextQuestion ? [...askedQs, nextQuestion] : askedQs;

  const [updated] = await db
    .update(interviewSessions)
    .set({
      transcript: newTranscriptWithQ,
      questionCount: session.questionCount + 1,
      currentQuestion: nextQuestion,
      questionsAsked: newAsked,
    })
    .where(eq(interviewSessions.id, sessionId))
    .returning();

  res.write(
    `data: ${JSON.stringify({
      type: "done",
      nextQuestion,
      isFollowUp,
      sessionStatus: updated.status,
      questionCount: updated.questionCount,
    })}\n\n`,
  );
  res.end();
});

// Complete interview — extract portrait + style profile
router.post("/interview/complete", requireAuth, async (req: AuthRequest, res) => {
  const parsed = CompleteInterviewBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { sessionId } = parsed.data;

  const session = await db.query.interviewSessions.findFirst({
    where: eq(interviewSessions.id, sessionId),
  });
  if (!session || session.conductorUserId !== req.userId) {
    res.status(404).json({ error: "Session not found" });
    return;
  }

  await db
    .update(interviewSessions)
    .set({ status: "completed", completedAt: new Date() })
    .where(eq(interviewSessions.id, sessionId));

  const elder = await db.query.elders.findFirst({
    where: eq(elders.id, session.elderId),
  });

  const transcript = session.transcript ?? "";
  const elderName = elder?.name ?? "Elder";

  let chapters: typeof portraitChapters.$inferSelect[] = [];

  if (transcript.length > 100) {
    try {
      const [extracted, styleProfile] = await Promise.all([
        extractWisdomPortrait(transcript, elderName),
        extractStyleProfile(transcript, elderName),
      ]);

      if (extracted.length > 0) {
        const inserted = await db
          .insert(portraitChapters)
          .values(
            extracted.map((e) => ({
              elderId: session.elderId,
              chapterKey: e.chapter_key,
              title: e.title,
              content: e.content,
              sourceQuotes: [e.source_quote],
              embeddingText: e.content + " " + e.source_quote,
            })),
          )
          .returning();
        chapters = inserted;
      }

      if (styleProfile && Object.keys(styleProfile).length > 0) {
        await db
          .update(elders)
          .set({ styleProfile })
          .where(eq(elders.id, session.elderId));
      }
    } catch {
      // Continue without portrait/style if AI fails
    }
  }

  const formattedChapters = chapters.map((c) => ({
    id: c.id,
    elderId: c.elderId,
    chapterKey: c.chapterKey,
    title: c.title,
    content: c.content,
    sourceQuotes: (c.sourceQuotes as string[]) ?? [],
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  }));

  res.json({ chapterCount: chapters.length, chapters: formattedChapters });
});

// Get sessions for elder
router.get("/interview/sessions/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
  const sessions = await db.query.interviewSessions.findMany({
    where: eq(interviewSessions.elderId, elderId),
  });
  res.json(sessions.map(formatSession));
});

export default router;
