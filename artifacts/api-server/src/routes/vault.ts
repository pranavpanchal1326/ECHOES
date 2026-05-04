import { Router } from "express";
import { db } from "@workspace/db";
import { vaultMedia, elders } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { AddVaultMediaBody } from "@workspace/api-zod";

const router = Router();

function formatMedia(m: typeof vaultMedia.$inferSelect) {
  return {
    id: m.id,
    elderId: m.elderId,
    uploadedBy: m.uploadedBy,
    mediaUrl: m.mediaUrl,
    mediaType: m.mediaType,
    caption: m.caption,
    takenAt: m.takenAt?.toISOString() ?? null,
    uploadedAt: m.uploadedAt.toISOString(),
  };
}

router.get("/vault/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
  const user = req.user!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  const media = await db.query.vaultMedia.findMany({
    where: eq(vaultMedia.elderId, elderId),
  });

  res.json(media.map(formatMedia));
});

router.post("/vault/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
  const parsed = AddVaultMediaBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const user = req.user!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  const [media] = await db
    .insert(vaultMedia)
    .values({
      elderId,
      uploadedBy: user.id,
      mediaUrl: parsed.data.mediaUrl ?? null,
      mediaType: parsed.data.mediaType,
      caption: parsed.data.caption ?? null,
      takenAt: parsed.data.takenAt ? new Date(parsed.data.takenAt) : null,
    })
    .returning();

  res.status(201).json(formatMedia(media));
});

export default router;
