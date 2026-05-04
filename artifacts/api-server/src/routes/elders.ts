import { Router } from "express";
import { db } from "@workspace/db";
import { elders, interviewSessions, portraitChapters } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { CreateElderBody, UpdateElderBody } from "@workspace/api-zod";

const router = Router();

function formatElder(
  elder: typeof elders.$inferSelect,
  chapterCount?: number,
  sessionCount?: number,
) {
  return {
    id: elder.id,
    familyId: elder.familyId,
    name: elder.name,
    birthYear: elder.birthYear,
    passingYear: elder.passingYear,
    photoUrl: elder.photoUrl,
    isMemorial: elder.isMemorial,
    styleProfile: elder.styleProfile,
    chapterCount: chapterCount ?? null,
    sessionCount: sessionCount ?? null,
    createdAt: elder.createdAt.toISOString(),
  };
}

router.get("/elders", requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;
  if (!user.familyId) {
    res.json([]);
    return;
  }

  const elderList = await db.query.elders.findMany({
    where: eq(elders.familyId, user.familyId),
  });

  const enriched = await Promise.all(
    elderList.map(async (elder) => {
      const [chapters, sessions] = await Promise.all([
        db
          .select({ count: count() })
          .from(portraitChapters)
          .where(eq(portraitChapters.elderId, elder.id)),
        db
          .select({ count: count() })
          .from(interviewSessions)
          .where(eq(interviewSessions.elderId, elder.id)),
      ]);
      return formatElder(
        elder,
        Number(chapters[0]?.count ?? 0),
        Number(sessions[0]?.count ?? 0),
      );
    }),
  );

  res.json(enriched);
});

router.post("/elders", requireAuth, async (req: AuthRequest, res) => {
  const parsed = CreateElderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const user = req.user!;
  if (!user.familyId) {
    res.status(400).json({ error: "Must belong to a family" });
    return;
  }

  const [elder] = await db
    .insert(elders)
    .values({
      familyId: user.familyId,
      name: parsed.data.name,
      birthYear: parsed.data.birthYear ?? null,
      photoUrl: parsed.data.photoUrl ?? null,
      isMemorial: parsed.data.isMemorial ?? false,
      passingYear: parsed.data.passingYear ?? null,
    })
    .returning();

  res.status(201).json(formatElder(elder, 0, 0));
});

router.get("/elders/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
  const user = req.user!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  const [chapters, sessions] = await Promise.all([
    db.select({ count: count() }).from(portraitChapters).where(eq(portraitChapters.elderId, elder.id)),
    db.select({ count: count() }).from(interviewSessions).where(eq(interviewSessions.elderId, elder.id)),
  ]);

  res.json(formatElder(elder, Number(chapters[0]?.count ?? 0), Number(sessions[0]?.count ?? 0)));
});

router.patch("/elders/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const parsed = UpdateElderBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const elderId = req.params.elderId as string;
  const user = req.user!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  const updates: Partial<typeof elder> = {};
  if (parsed.data.name !== undefined) updates.name = parsed.data.name;
  if (parsed.data.birthYear !== undefined) updates.birthYear = parsed.data.birthYear ?? null;
  if (parsed.data.photoUrl !== undefined) updates.photoUrl = parsed.data.photoUrl ?? null;

  const [updated] = await db
    .update(elders)
    .set(updates)
    .where(eq(elders.id, elderId))
    .returning();

  res.json(formatElder(updated));
});

export default router;
