import { Router } from "express";
import { db } from "@workspace/db";
import { users, families, familyMembers } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  RegisterUserBody,
  LoginUserBody,
} from "@workspace/api-zod";
import {
  hashPassword,
  verifyPassword,
  setAuthCookie,
  clearAuthCookie,
  requireAuth,
  type AuthRequest,
} from "../lib/auth";

const router = Router();

router.post("/auth/register", async (req, res) => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input", details: parsed.error });
    return;
  }
  const { email, password, name } = parsed.data;

  const existing = await db.query.users.findFirst({
    where: eq(users.email, email),
  });
  if (existing) {
    res.status(400).json({ error: "Email already registered" });
    return;
  }

  const passwordHash = await hashPassword(password);
  const [user] = await db
    .insert(users)
    .values({ email, passwordHash, name })
    .returning();

  setAuthCookie(res, user.id);
  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      familyId: user.familyId,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.post("/auth/login", async (req, res) => {
  const parsed = LoginUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid input" });
    return;
  }
  const { email, password } = parsed.data;

  const user = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (!user) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  setAuthCookie(res, user.id);
  res.json({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      familyId: user.familyId,
      createdAt: user.createdAt.toISOString(),
    },
  });
});

router.post("/auth/logout", async (req, res) => {
  clearAuthCookie(res);
  res.json({ success: true });
});

router.get("/auth/me", requireAuth, async (req: AuthRequest, res) => {
  const user = req.user!;

  // Check if user's family membership is confirmed
  let memberConfirmed = true; // default true for family creators (admin)
  if (user.familyId) {
    const membership = await db.query.familyMembers.findFirst({
      where: and(
        eq(familyMembers.userId, user.id),
        eq(familyMembers.familyId, user.familyId),
      ),
    });
    memberConfirmed = membership?.confirmed ?? true;

    // Get admin name for pending screen
    if (!memberConfirmed) {
      const family = await db.query.families.findFirst({
        where: eq(families.id, user.familyId),
      });
      const admin = family
        ? await db.query.users.findFirst({ where: eq(users.id, family.adminUserId) })
        : null;
      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        familyId: user.familyId,
        memberConfirmed: false,
        adminName: admin?.name ?? null,
        createdAt: user.createdAt.toISOString(),
      });
      return;
    }
  }

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    familyId: user.familyId,
    memberConfirmed,
    adminName: null,
    createdAt: user.createdAt.toISOString(),
  });
});

export default router;
