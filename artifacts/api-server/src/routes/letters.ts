import { Router } from "express";
import { db } from "@workspace/db";
import { lettersToFuture, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { CreateLetterBody } from "@workspace/api-zod";

const router = Router();

async function formatLetter(letter: typeof lettersToFuture.$inferSelect) {
  const author = await db.query.users.findFirst({
    where: eq(users.id, letter.authorUserId),
  });
  return {
    id: letter.id,
    authorUserId: letter.authorUserId,
    familyId: letter.familyId,
    content: letter.opened ? letter.content : null,
    mediaUrl: letter.opened ? letter.mediaUrl : null,
    openDate: letter.openDate.toISOString(),
    opened: letter.opened,
    createdAt: letter.createdAt.toISOString(),
    authorName: author?.name ?? null,
  };
}

router.get("/letters", requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;
  if (!user.familyId) {
    res.json([]);
    return;
  }

  const letters = await db.query.lettersToFuture.findMany({
    where: eq(lettersToFuture.familyId, user.familyId),
  });

  // Auto-open letters whose date has passed
  const now = new Date();
  for (const letter of letters) {
    if (!letter.opened && letter.openDate <= now) {
      await db
        .update(lettersToFuture)
        .set({ opened: true })
        .where(eq(lettersToFuture.id, letter.id));
      letter.opened = true;
    }
  }

  res.json(await Promise.all(letters.map(formatLetter)));
});

router.post("/letters", requireAuth, async (req: AuthRequest, res) => {
  const parsed = CreateLetterBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const user = req.user!;
  if (!user.familyId) {
    res.status(400).json({ error: "Must belong to a family" });
    return;
  }

  const [letter] = await db
    .insert(lettersToFuture)
    .values({
      authorUserId: user.id,
      familyId: user.familyId,
      content: parsed.data.content,
      mediaUrl: parsed.data.mediaUrl ?? null,
      openDate: new Date(parsed.data.openDate),
      opened: false,
    })
    .returning();

  res.status(201).json(await formatLetter(letter));
});

router.post("/letters/:letterId/open", requireAuth, async (req: AuthRequest, res) => {
  const letterId = req.params.letterId as string;

  const letter = await db.query.lettersToFuture.findFirst({
    where: eq(lettersToFuture.id, letterId),
  });
  if (!letter) {
    res.status(404).json({ error: "Letter not found" });
    return;
  }

  const now = new Date();
  if (letter.openDate > now && !letter.opened) {
    res.status(403).json({ error: "This letter cannot be opened yet" });
    return;
  }

  const [updated] = await db
    .update(lettersToFuture)
    .set({ opened: true })
    .where(eq(lettersToFuture.id, letterId))
    .returning();

  res.json(await formatLetter(updated));
});

export default router;
