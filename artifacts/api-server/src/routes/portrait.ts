import { Router } from "express";
import { db } from "@workspace/db";
import { elders, portraitChapters } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";

const router = Router();

function formatChapter(c: typeof portraitChapters.$inferSelect) {
  return {
    id: c.id,
    elderId: c.elderId,
    chapterKey: c.chapterKey,
    title: c.title,
    content: c.content,
    sourceQuotes: (c.sourceQuotes as string[]) ?? [],
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

// Get portrait for elder
router.get("/portrait/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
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

  res.json({
    elder: {
      id: elder.id,
      familyId: elder.familyId,
      name: elder.name,
      birthYear: elder.birthYear,
      passingYear: elder.passingYear,
      photoUrl: elder.photoUrl,
      isMemorial: elder.isMemorial,
      styleProfile: elder.styleProfile,
      chapterCount: chapters.length,
      sessionCount: null,
      createdAt: elder.createdAt.toISOString(),
    },
    chapters: chapters.map(formatChapter),
    chapterCount: chapters.length,
  });
});

// Get chapters for elder
router.get("/portrait/:elderId/chapters", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
  const chapters = await db.query.portraitChapters.findMany({
    where: eq(portraitChapters.elderId, elderId),
  });
  res.json(chapters.map(formatChapter));
});

export default router;
