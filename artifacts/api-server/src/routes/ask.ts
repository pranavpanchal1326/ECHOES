import { Router } from "express";
import { db } from "@workspace/db";
import { elders, portraitChapters, chatbotLogs } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { AskElderBody } from "@workspace/api-zod";
import { generateChatbotResponse, streamChatbotResponse } from "../lib/ai";

const router = Router();

function findRelevantPassages(
  question: string,
  chapters: typeof portraitChapters.$inferSelect[],
): { chapters: typeof portraitChapters.$inferSelect[]; hadFallback: boolean } {
  const words = question.toLowerCase().split(/\s+/).filter((w) => w.length > 3);

  const scored = chapters.map((c) => {
    const text = `${c.content} ${(c.sourceQuotes as string[]).join(" ")}`.toLowerCase();
    const score = words.reduce((acc, word) => {
      return acc + (text.includes(word) ? 1 : 0);
    }, 0);
    return { chapter: c, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, 3).filter((s) => s.score > 0);

  if (top.length === 0) {
    return {
      chapters: scored.slice(0, 2).map((s) => s.chapter),
      hadFallback: true,
    };
  }

  return { chapters: top.map((s) => s.chapter), hadFallback: false };
}

// Non-streaming ask (for compatibility / history logging)
router.post("/ask", requireAuth, async (req: AuthRequest, res) => {
  const parsed = AskElderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { elderId, question } = parsed.data;
  const user = req.user!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  const chapters = await db.query.portraitChapters.findMany({
    where: eq(portraitChapters.elderId, elderId),
  });

  if (chapters.length === 0) {
    res.json({
      answer: `${elder.name}'s wisdom portrait hasn't been built yet. Complete the interview first.`,
      sourceQuotes: [],
      hadFallback: true,
      chapterTitle: null,
    });
    return;
  }

  const { chapters: relevant, hadFallback } = findRelevantPassages(question, chapters);

  const passages = relevant.map((c) => {
    const quotes = (c.sourceQuotes as string[]).join(" ");
    return `[${c.title}]\n${c.content}\n\nIn their words: "${quotes}"`;
  });

  const answer = await generateChatbotResponse(
    elder.name,
    question,
    passages,
    elder.styleProfile as Record<string, unknown> | null,
  );

  const allSourceQuotes = relevant.flatMap((c) => (c.sourceQuotes as string[]) ?? []);
  const chapterTitle = relevant[0]?.title ?? null;

  await db.insert(chatbotLogs).values({
    elderId,
    askedBy: user.id,
    question,
    answer,
    sourceQuotes: allSourceQuotes,
    hadFallback,
  });

  res.json({ answer, sourceQuotes: allSourceQuotes, hadFallback, chapterTitle });
});

// Real-time SSE streaming ask — tokens flow from OpenAI directly to the browser
router.post("/ask/stream", requireAuth, async (req: AuthRequest, res) => {
  const parsed = AskElderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { elderId, question } = parsed.data;
  const user = req.user!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  const chapters = await db.query.portraitChapters.findMany({
    where: eq(portraitChapters.elderId, elderId),
  });

  if (chapters.length === 0) {
    res.json({
      answer: `${elder.name}'s wisdom portrait hasn't been built yet. Complete the interview first.`,
      sourceQuotes: [],
      hadFallback: true,
      chapterTitle: null,
    });
    return;
  }

  const { chapters: relevant, hadFallback } = findRelevantPassages(question, chapters);

  const passages = relevant.map((c) => {
    const quotes = (c.sourceQuotes as string[]).join(" ");
    return `[${c.title}]\n${c.content}\n\nIn their words: "${quotes}"`;
  });

  const allSourceQuotes = relevant.flatMap((c) => (c.sourceQuotes as string[]) ?? []);
  const chapterTitle = relevant[0]?.title ?? null;

  // Open the SSE stream
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders();

  let fullAnswer = "";
  try {
    fullAnswer = await streamChatbotResponse(
      elder.name,
      question,
      passages,
      elder.styleProfile as Record<string, unknown> | null,
      (token) => {
        res.write(`data: ${JSON.stringify({ token })}\n\n`);
      },
    );
  } catch {
    res.write(`data: ${JSON.stringify({ error: "AI unavailable" })}\n\n`);
    res.end();
    return;
  }

  res.write(
    `data: ${JSON.stringify({ done: true, sourceQuotes: allSourceQuotes, hadFallback, chapterTitle })}\n\n`,
  );
  res.end();

  // Log to DB after stream completes
  try {
    await db.insert(chatbotLogs).values({
      elderId,
      askedBy: user.id,
      question,
      answer: fullAnswer,
      sourceQuotes: allSourceQuotes,
      hadFallback,
    });
  } catch {
    // Non-critical
  }
});

// Get chatbot history
router.get("/ask/history/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
  const user = req.user!;

  const logs = await db.query.chatbotLogs.findMany({
    where: and(
      eq(chatbotLogs.elderId, elderId),
      eq(chatbotLogs.askedBy, user.id),
    ),
  });

  res.json(
    logs.map((l) => ({
      id: l.id,
      elderId: l.elderId,
      question: l.question,
      answer: l.answer,
      sourceQuotes: (l.sourceQuotes as string[]) ?? [],
      hadFallback: l.hadFallback,
      askedAt: l.askedAt.toISOString(),
    })),
  );
});

export default router;
