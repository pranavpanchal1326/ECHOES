import {
  pgTable,
  text,
  integer,
  boolean,
  jsonb,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

// ── Users ────────────────────────────────────────────────────────────────────

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name"),
  familyId: uuid("family_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// ── Families ─────────────────────────────────────────────────────────────────

export const families = pgTable("families", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  adminUserId: uuid("admin_user_id").notNull(),
  inviteCode: text("invite_code").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFamilySchema = createInsertSchema(families).omit({
  id: true,
  createdAt: true,
});
export type InsertFamily = z.infer<typeof insertFamilySchema>;
export type Family = typeof families.$inferSelect;

// ── Family Members ────────────────────────────────────────────────────────────

export const familyMembers = pgTable("family_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id").notNull(),
  userId: uuid("user_id").notNull(),
  role: text("role").default("member").notNull(),
  confirmed: boolean("confirmed").default(false).notNull(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

export const insertFamilyMemberSchema = createInsertSchema(familyMembers).omit({
  id: true,
  joinedAt: true,
});
export type InsertFamilyMember = z.infer<typeof insertFamilyMemberSchema>;
export type FamilyMember = typeof familyMembers.$inferSelect;

// ── Invite Tokens ──────────────────────────────────────────────────────────────

export const inviteTokens = pgTable("invite_tokens", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id").notNull(),
  token: text("token").notNull().unique(),
  email: text("email").notNull(),
  invitedBy: uuid("invited_by").notNull(),
  expiresAt: timestamp("expires_at").notNull(),
  usedAt: timestamp("used_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInviteTokenSchema = createInsertSchema(inviteTokens).omit({
  id: true,
  createdAt: true,
});
export type InsertInviteToken = z.infer<typeof insertInviteTokenSchema>;
export type InviteToken = typeof inviteTokens.$inferSelect;

// ── Elders ────────────────────────────────────────────────────────────────────

export const elders = pgTable("elders", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id").notNull(),
  name: text("name").notNull(),
  birthYear: integer("birth_year"),
  passingYear: integer("passing_year"),
  birthMonthDay: text("birth_month_day"),
  passingMonthDay: text("passing_month_day"),
  photoUrl: text("photo_url"),
  isMemorial: boolean("is_memorial").default(false).notNull(),
  styleProfile: jsonb("style_profile"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertElderSchema = createInsertSchema(elders).omit({
  id: true,
  createdAt: true,
});
export type InsertElder = z.infer<typeof insertElderSchema>;
export type Elder = typeof elders.$inferSelect;

// ── Interview Sessions ─────────────────────────────────────────────────────────

export const interviewSessions = pgTable("interview_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  elderId: uuid("elder_id").notNull(),
  conductorUserId: uuid("conductor_user_id").notNull(),
  startedAt: timestamp("started_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  transcript: text("transcript"),
  status: text("status").default("in_progress").notNull(),
  questionCount: integer("question_count").default(0).notNull(),
  currentQuestion: text("current_question"),
  questionsAsked: jsonb("questions_asked").$type<string[]>().default([]),
});

export const insertInterviewSessionSchema = createInsertSchema(
  interviewSessions,
).omit({ id: true, startedAt: true });
export type InsertInterviewSession = z.infer<
  typeof insertInterviewSessionSchema
>;
export type InterviewSession = typeof interviewSessions.$inferSelect;

// ── Portrait Chapters ─────────────────────────────────────────────────────────

export const portraitChapters = pgTable("portrait_chapters", {
  id: uuid("id").primaryKey().defaultRandom(),
  elderId: uuid("elder_id").notNull(),
  chapterKey: text("chapter_key").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  sourceQuotes: jsonb("source_quotes").$type<string[]>().default([]),
  embeddingText: text("embedding_text"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertPortraitChapterSchema = createInsertSchema(
  portraitChapters,
).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertPortraitChapter = z.infer<typeof insertPortraitChapterSchema>;
export type PortraitChapter = typeof portraitChapters.$inferSelect;

// ── Memory Clips ──────────────────────────────────────────────────────────────

export const memoryClips = pgTable("memory_clips", {
  id: uuid("id").primaryKey().defaultRandom(),
  elderId: uuid("elder_id").notNull(),
  createdBy: uuid("created_by").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  clipType: text("clip_type").default("message").notNull(),
  mediaUrl: text("media_url"),
  content: text("content"),
  releaseDate: timestamp("release_date"),
  releaseCondition: text("release_condition").default("date_trigger").notNull(),
  released: boolean("released").default(false).notNull(),
  releasedAt: timestamp("released_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMemoryClipSchema = createInsertSchema(memoryClips).omit({
  id: true,
  createdAt: true,
});
export type InsertMemoryClip = z.infer<typeof insertMemoryClipSchema>;
export type MemoryClip = typeof memoryClips.$inferSelect;

// ── Vault Media ───────────────────────────────────────────────────────────────

export const vaultMedia = pgTable("vault_media", {
  id: uuid("id").primaryKey().defaultRandom(),
  elderId: uuid("elder_id").notNull(),
  uploadedBy: uuid("uploaded_by").notNull(),
  mediaUrl: text("media_url"),
  mediaType: text("media_type").notNull(),
  caption: text("caption"),
  takenAt: timestamp("taken_at"),
  uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
});

export const insertVaultMediaSchema = createInsertSchema(vaultMedia).omit({
  id: true,
  uploadedAt: true,
});
export type InsertVaultMedia = z.infer<typeof insertVaultMediaSchema>;
export type VaultMedia = typeof vaultMedia.$inferSelect;

// ── Chatbot Logs ──────────────────────────────────────────────────────────────

export const chatbotLogs = pgTable("chatbot_logs", {
  id: uuid("id").primaryKey().defaultRandom(),
  elderId: uuid("elder_id").notNull(),
  askedBy: uuid("asked_by").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sourceQuotes: jsonb("source_quotes").$type<string[]>().default([]),
  hadFallback: boolean("had_fallback").default(false).notNull(),
  askedAt: timestamp("asked_at").defaultNow().notNull(),
});

export const insertChatbotLogSchema = createInsertSchema(chatbotLogs).omit({
  id: true,
  askedAt: true,
});
export type InsertChatbotLog = z.infer<typeof insertChatbotLogSchema>;
export type ChatbotLog = typeof chatbotLogs.$inferSelect;

// ── Family Journal ────────────────────────────────────────────────────────────

export const familyJournal = pgTable("family_journal", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id").notNull(),
  authorUserId: uuid("author_user_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertFamilyJournalSchema = createInsertSchema(familyJournal).omit(
  { id: true, createdAt: true },
);
export type InsertFamilyJournal = z.infer<typeof insertFamilyJournalSchema>;
export type FamilyJournal = typeof familyJournal.$inferSelect;

// ── Letters to Future ──────────────────────────────────────────────────────────

export const lettersToFuture = pgTable("letters_to_future", {
  id: uuid("id").primaryKey().defaultRandom(),
  authorUserId: uuid("author_user_id").notNull(),
  familyId: uuid("family_id").notNull(),
  content: text("content"),
  mediaUrl: text("media_url"),
  openDate: timestamp("open_date").notNull(),
  opened: boolean("opened").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertLetterToFutureSchema = createInsertSchema(
  lettersToFuture,
).omit({ id: true, createdAt: true });
export type InsertLetterToFuture = z.infer<typeof insertLetterToFutureSchema>;
export type LetterToFuture = typeof lettersToFuture.$inferSelect;

// ── Daily Memory Log ──────────────────────────────────────────────────────────

export const dailyMemories = pgTable("daily_memories", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: uuid("family_id").notNull(),
  elderId: uuid("elder_id").notNull(),
  chapterId: uuid("chapter_id").notNull(),
  quoteExcerpt: text("quote_excerpt").notNull(),
  sentAt: timestamp("sent_at").defaultNow().notNull(),
});

export const insertDailyMemorySchema = createInsertSchema(dailyMemories).omit({
  id: true,
  sentAt: true,
});
export type InsertDailyMemory = z.infer<typeof insertDailyMemorySchema>;
export type DailyMemory = typeof dailyMemories.$inferSelect;
