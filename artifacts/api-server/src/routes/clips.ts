import { Router } from "express";
import { db } from "@workspace/db";
import { memoryClips, elders, families } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { CreateClipBody } from "@workspace/api-zod";

const router = Router();

function formatClip(clip: typeof memoryClips.$inferSelect) {
  return {
    id: clip.id,
    elderId: clip.elderId,
    createdBy: clip.createdBy,
    title: clip.title,
    description: clip.description,
    clipType: clip.clipType,
    mediaUrl: clip.mediaUrl,
    content: clip.content,
    releaseDate: clip.releaseDate?.toISOString() ?? null,
    releaseCondition: clip.releaseCondition,
    released: clip.released,
    releasedAt: clip.releasedAt?.toISOString() ?? null,
    createdAt: clip.createdAt.toISOString(),
  };
}

router.post("/clips", requireAuth, async (req: AuthRequest, res) => {
  const parsed = CreateClipBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const user = req.user!;

  const [clip] = await db
    .insert(memoryClips)
    .values({
      elderId: parsed.data.elderId,
      createdBy: user.id,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      clipType: parsed.data.clipType ?? "message",
      mediaUrl: parsed.data.mediaUrl ?? null,
      content: parsed.data.content ?? null,
      releaseDate: parsed.data.releaseDate
        ? new Date(parsed.data.releaseDate)
        : null,
      releaseCondition: parsed.data.releaseCondition ?? "date_trigger",
      released: false,
    })
    .returning();

  res.status(201).json(formatClip(clip));
});

router.get("/clips/:elderId", requireAuth, async (req: AuthRequest, res) => {
  const elderId = req.params.elderId as string;
  const user = req.user!;

  const elder = await db.query.elders.findFirst({
    where: and(eq(elders.id, elderId), eq(elders.familyId, user.familyId!)),
  });
  if (!elder) {
    res.status(404).json({ error: "Elder not found" });
    return;
  }

  // Check if admin
  const family = await db.query.families.findFirst({
    where: eq(families.id, user.familyId!),
  });
  const isAdmin = family?.adminUserId === user.id;

  const allClips = await db.query.memoryClips.findMany({
    where: eq(memoryClips.elderId, elderId),
  });

  // Non-admins only see released clips (content hidden for unreleased)
  const filtered = isAdmin
    ? allClips.map(formatClip)
    : allClips.map((c) => ({
        ...formatClip(c),
        content: c.released ? c.content : null,
        mediaUrl: c.released ? c.mediaUrl : null,
      }));

  res.json(filtered);
});

router.post("/clips/:clipId/release", requireAuth, async (req: AuthRequest, res) => {
  const clipId = req.params.clipId as string;
  const user = req.user!;

  // Only family admin can release
  const family = await db.query.families.findFirst({
    where: eq(families.id, user.familyId!),
  });
  if (!family || family.adminUserId !== user.id) {
    res.status(403).json({ error: "Only family admin can release clips" });
    return;
  }

  const clip = await db.query.memoryClips.findFirst({
    where: eq(memoryClips.id, clipId),
  });
  if (!clip) {
    res.status(404).json({ error: "Clip not found" });
    return;
  }

  const [updated] = await db
    .update(memoryClips)
    .set({ released: true, releasedAt: new Date() })
    .where(eq(memoryClips.id, clipId))
    .returning();

  res.json(formatClip(updated));
});

export default router;
