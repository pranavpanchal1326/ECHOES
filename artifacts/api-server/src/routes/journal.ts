import { Router } from "express";
import { db } from "@workspace/db";
import { familyJournal, users } from "@workspace/db";
import { eq } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import { AddJournalEntryBody } from "@workspace/api-zod";

const router = Router();

async function formatEntry(entry: typeof familyJournal.$inferSelect) {
  const author = await db.query.users.findFirst({
    where: eq(users.id, entry.authorUserId),
  });
  return {
    id: entry.id,
    familyId: entry.familyId,
    authorUserId: entry.authorUserId,
    content: entry.content,
    createdAt: entry.createdAt.toISOString(),
    authorName: author?.name ?? null,
  };
}

router.get("/journal", requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;
  if (!user.familyId) {
    res.json([]);
    return;
  }

  const entries = await db.query.familyJournal.findMany({
    where: eq(familyJournal.familyId, user.familyId),
  });

  res.json(await Promise.all(entries.map(formatEntry)));
});

router.post("/journal", requireAuth, async (req: AuthRequest, res) => {
  const parsed = AddJournalEntryBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const user = req.user!;
  if (!user.familyId) {
    res.status(400).json({ error: "Must belong to a family" });
    return;
  }

  const [entry] = await db
    .insert(familyJournal)
    .values({
      familyId: user.familyId,
      authorUserId: user.id,
      content: parsed.data.content,
    })
    .returning();

  res.status(201).json(await formatEntry(entry));
});

export default router;
