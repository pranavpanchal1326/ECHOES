import { Router } from "express";
import { db } from "@workspace/db";
import { elders, families } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { ActivateGriefModeBody } from "@workspace/api-zod";

const router = Router();

router.post("/grief", requireAuth, async (req: AuthRequest, res) => {
  const parsed = ActivateGriefModeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { elderId, passingYear } = parsed.data;
  const user = req.user!;

  // Only family admin
  const family = await db.query.families.findFirst({
    where: eq(families.id, user.familyId!),
  });
  if (!family || family.adminUserId !== user.id) {
    res.status(403).json({ error: "Only family admin can activate grief mode" });
    return;
  }

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  const [updated] = await db
    .update(elders)
    .set({ isMemorial: true, passingYear })
    .where(eq(elders.id, elderId))
    .returning();

  res.json({
    id: updated.id,
    familyId: updated.familyId,
    name: updated.name,
    birthYear: updated.birthYear,
    passingYear: updated.passingYear,
    photoUrl: updated.photoUrl,
    isMemorial: updated.isMemorial,
    styleProfile: updated.styleProfile,
    chapterCount: null,
    sessionCount: null,
    createdAt: updated.createdAt.toISOString(),
  });
});

export default router;
