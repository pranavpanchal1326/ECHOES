import { Router } from "express";
import { db } from "@workspace/db";
import {
  families,
  familyMembers,
  users,
  inviteTokens,
  elders,
  interviewSessions,
  portraitChapters,
  memoryClips,
} from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { requireAuth, type AuthRequest } from "../lib/auth";
import {
  CreateFamilyBody,
  InviteFamilyMemberBody,
  JoinFamilyBody,
} from "@workspace/api-zod";
import { randomBytes } from "crypto";

const router = Router();

// Create family
router.post("/families", requireAuth, async (req: AuthRequest, res) => {
  const parsed = CreateFamilyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const userId = req.userId!;

  // Check if user already has a family
  const existing = await db.query.families.findFirst({
    where: eq(families.adminUserId, userId),
  });
  if (existing) {
    res.status(400).json({ error: "Already has a family" });
    return;
  }

  const [family] = await db
    .insert(families)
    .values({ name: parsed.data.name, adminUserId: userId })
    .returning();

  // Add admin as a confirmed member
  await db.insert(familyMembers).values({
    familyId: family.id,
    userId,
    role: "admin",
    confirmed: true,
  });

  // Update user's familyId
  await db.update(users).set({ familyId: family.id }).where(eq(users.id, userId));

  res.status(201).json({
    id: family.id,
    name: family.name,
    adminUserId: family.adminUserId,
    inviteCode: family.inviteCode,
    createdAt: family.createdAt.toISOString(),
  });
});

// Get my family
router.get("/families/me", requireAuth, async (req: AuthRequest, res) => {
  const userId = req.userId!;
  const user = req.user!;
  if (!user.familyId) {
    res.status(404).json({ error: "No family" });
    return;
  }

  const family = await db.query.families.findFirst({
    where: eq(families.id, user.familyId),
  });
  if (!family) {
    res.status(404).json({ error: "Family not found" });
    return;
  }

  const members = await db.query.familyMembers.findMany({
    where: eq(familyMembers.familyId, family.id),
  });

  const memberUsers = await Promise.all(
    members.map(async (m) => {
      const u = await db.query.users.findFirst({ where: eq(users.id, m.userId) });
      return {
        id: m.id,
        familyId: m.familyId,
        userId: m.userId,
        role: m.role,
        confirmed: m.confirmed,
        joinedAt: m.joinedAt.toISOString(),
        user: u
          ? {
              id: u.id,
              email: u.email,
              name: u.name,
              familyId: u.familyId,
              createdAt: u.createdAt.toISOString(),
            }
          : null,
      };
    }),
  );

  res.json({
    id: family.id,
    name: family.name,
    adminUserId: family.adminUserId,
    createdAt: family.createdAt.toISOString(),
    members: memberUsers,
  });
});

// Preview invite (no auth required — so unauthenticated visitors can see family name)
router.get("/families/invite/:token", async (req, res) => {
  const token = req.params.token as string;
  const invite = await db.query.inviteTokens.findFirst({
    where: eq(inviteTokens.token, token),
  });
  if (!invite || invite.usedAt || invite.expiresAt < new Date()) {
    res.status(404).json({ error: "Invalid or expired invitation" });
    return;
  }
  const family = await db.query.families.findFirst({
    where: eq(families.id, invite.familyId),
  });
  if (!family) {
    res.status(404).json({ error: "Family not found" });
    return;
  }
  const inviter = await db.query.users.findFirst({
    where: eq(users.id, invite.invitedBy),
  });
  res.json({
    familyName: family.name,
    invitedByName: inviter?.name ?? null,
    expiresAt: invite.expiresAt.toISOString(),
  });
});

// Invite family member
router.post("/families/invite", requireAuth, async (req: AuthRequest, res) => {
  const parsed = InviteFamilyMemberBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const user = req.user!;
  if (!user.familyId) {
    res.status(400).json({ error: "Must have a family to invite" });
    return;
  }

  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 72 * 60 * 60 * 1000); // 72 hours

  await db.insert(inviteTokens).values({
    familyId: user.familyId,
    token,
    email: parsed.data.email,
    invitedBy: req.userId!,
    expiresAt,
  });

  const inviteLink = `${process.env.APP_URL || "http://localhost:3000"}/join?token=${token}`;
  res.json({ success: true, inviteToken: token, inviteLink });
});

// Join family via token
router.post("/families/join", requireAuth, async (req: AuthRequest, res) => {
  const parsed = JoinFamilyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const userId = req.userId!;

  const invite = await db.query.inviteTokens.findFirst({
    where: and(
      eq(inviteTokens.token, parsed.data.token),
    ),
  });

  if (!invite || invite.usedAt || invite.expiresAt < new Date()) {
    res.status(400).json({ error: "Invalid or expired invitation" });
    return;
  }

  // Mark token as used
  await db
    .update(inviteTokens)
    .set({ usedAt: new Date() })
    .where(eq(inviteTokens.id, invite.id));

  // Add as pending member
  const [member] = await db
    .insert(familyMembers)
    .values({
      familyId: invite.familyId,
      userId,
      role: "member",
      confirmed: false,
    })
    .returning();

  // Update user's familyId
  await db
    .update(users)
    .set({ familyId: invite.familyId })
    .where(eq(users.id, userId));

  res.json({
    id: member.id,
    familyId: member.familyId,
    userId: member.userId,
    role: member.role,
    confirmed: member.confirmed,
    joinedAt: member.joinedAt.toISOString(),
    user: null,
  });
});

// Confirm member
router.post(
  "/families/members/:memberId/confirm",
  requireAuth,
  async (req: AuthRequest, res) => {
    const memberId = req.params.memberId as string;
    const user = req.user!;

    const member = await db.query.familyMembers.findFirst({
      where: eq(familyMembers.id, memberId),
    });
    if (!member) {
      res.status(404).json({ error: "Member not found" });
      return;
    }

    // Verify requester is family admin
    const family = await db.query.families.findFirst({
      where: eq(families.id, member.familyId),
    });
    if (!family || family.adminUserId !== user.id) {
      res.status(403).json({ error: "Only admin can confirm members" });
      return;
    }

    const [updated] = await db
      .update(familyMembers)
      .set({ confirmed: true })
      .where(eq(familyMembers.id, memberId))
      .returning();

    res.json({
      id: updated.id,
      familyId: updated.familyId,
      userId: updated.userId,
      role: updated.role,
      confirmed: updated.confirmed,
      joinedAt: updated.joinedAt.toISOString(),
      user: null,
    });
  },
);

// Remove member
router.delete(
  "/families/members/:memberId",
  requireAuth,
  async (req: AuthRequest, res) => {
    const memberId = req.params.memberId as string;
    const user = req.user!;

    const member = await db.query.familyMembers.findFirst({
      where: eq(familyMembers.id, memberId),
    });
    if (!member) {
      res.status(404).json({ error: "Member not found" });
      return;
    }

    const family = await db.query.families.findFirst({
      where: eq(families.id, member.familyId),
    });
    if (!family || family.adminUserId !== user.id) {
      res.status(403).json({ error: "Only admin can remove members" });
      return;
    }

    await db
      .delete(familyMembers)
      .where(eq(familyMembers.id, memberId));

    res.json({ success: true });
  },
);

// Family stats
router.get("/families/stats", requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;
  if (!user.familyId) {
    res.json({
      elderCount: 0,
      sessionCount: 0,
      chapterCount: 0,
      clipCount: 0,
      memberCount: 0,
      memorialCount: 0,
    });
    return;
  }

  const [elderRows, memberRows, chapterRows, sessionRows, clipRows, memorialRows] = await Promise.all([
    db.select({ count: count() }).from(elders).where(eq(elders.familyId, user.familyId)),
    db.select({ count: count() }).from(familyMembers).where(eq(familyMembers.familyId, user.familyId)),
    db
      .select({ count: count() })
      .from(portraitChapters)
      .innerJoin(elders, eq(elders.id, portraitChapters.elderId))
      .where(eq(elders.familyId, user.familyId)),
    db
      .select({ count: count() })
      .from(interviewSessions)
      .innerJoin(elders, eq(elders.id, interviewSessions.elderId))
      .where(eq(elders.familyId, user.familyId)),
    db
      .select({ count: count() })
      .from(memoryClips)
      .innerJoin(elders, eq(elders.id, memoryClips.elderId))
      .where(eq(elders.familyId, user.familyId)),
    db
      .select({ count: count() })
      .from(elders)
      .where(and(eq(elders.familyId, user.familyId), eq(elders.isMemorial, true))),
  ]);

  res.json({
    elderCount: elderRows[0]?.count ?? 0,
    sessionCount: sessionRows[0]?.count ?? 0,
    chapterCount: chapterRows[0]?.count ?? 0,
    clipCount: clipRows[0]?.count ?? 0,
    memberCount: memberRows[0]?.count ?? 0,
    memorialCount: memorialRows[0]?.count ?? 0,
  });
});

export default router;
