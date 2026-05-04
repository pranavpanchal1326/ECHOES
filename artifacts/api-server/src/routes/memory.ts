import { Router } from "express";
import { db } from "@workspace/db";
import { elders, portraitChapters } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";

const router = Router();

router.get("/memory/daily", requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;
  if (!user.familyId) {
    res.status(404).json({ error: "No family" });
    return;
  }

  const familyElders = await db.query.elders.findMany({
    where: eq(elders.familyId, user.familyId),
  });

  if (familyElders.length === 0) {
    res.status(404).json({ error: "No elders" });
    return;
  }

  // Today's month-day string for anniversary detection
  const now = new Date();
  const todayMD = `${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

  // Find anniversary elders first (birth or passing)
  const anniversaryElders = familyElders.filter(
    e =>
      (e.birthMonthDay && e.birthMonthDay === todayMD) ||
      (e.passingMonthDay && e.passingMonthDay === todayMD),
  );
  const priorityElders = anniversaryElders.length > 0 ? anniversaryElders : familyElders;

  let selectedElder: typeof elders.$inferSelect | null = null;
  let selectedChapter: typeof portraitChapters.$inferSelect | null = null;
  let isAnniversary = false;

  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000,
  );

  for (const elder of priorityElders) {
    const chapters = await db.query.portraitChapters.findMany({
      where: eq(portraitChapters.elderId, elder.id),
    });
    if (chapters.length > 0) {
      selectedElder = elder;
      selectedChapter = chapters[dayOfYear % chapters.length];
      isAnniversary = anniversaryElders.some(e => e.id === elder.id);
      break;
    }
  }

  // Fallback to any elder with chapters
  if (!selectedElder || !selectedChapter) {
    for (const elder of familyElders) {
      const chapters = await db.query.portraitChapters.findMany({
        where: eq(portraitChapters.elderId, elder.id),
      });
      if (chapters.length > 0) {
        selectedElder = elder;
        selectedChapter = chapters[dayOfYear % chapters.length];
        break;
      }
    }
  }

  if (!selectedElder || !selectedChapter) {
    res.status(404).json({ error: "No wisdom portrait available yet" });
    return;
  }

  const sourceQuotes = (selectedChapter.sourceQuotes as string[]) ?? [];
  const quote =
    sourceQuotes[0] ??
    selectedChapter.content.split(".")[0] ??
    selectedChapter.content;

  res.json({
    elderName: selectedElder.name,
    elderId: selectedElder.id,
    isMemorial: selectedElder.isMemorial,
    quote,
    chapterKey: selectedChapter.chapterKey,
    chapterTitle: selectedChapter.title,
    photoUrl: selectedElder.photoUrl,
    isAnniversary,
    anniversaryType:
      selectedElder.birthMonthDay === todayMD
        ? "birth"
        : selectedElder.passingMonthDay === todayMD
          ? "passing"
          : null,
  });
});

export default router;
