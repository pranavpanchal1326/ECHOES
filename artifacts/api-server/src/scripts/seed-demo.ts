/**
 * Seed demo family data — Grandpa Rajesh (The Rajesh Family)
 * Run: pnpm --filter @workspace/api-server run seed-demo
 */

import { db, pool } from "@workspace/db";
import {
  users,
  families,
  familyMembers,
  elders,
  portraitChapters,
  memoryClips,
  vaultMedia,
  familyJournal,
  lettersToFuture,
} from "@workspace/db";
import { hashPassword } from "../lib/auth";
import { eq } from "drizzle-orm";

const DEMO_EMAIL = "demo@inheritance.app";
const DEMO_PASSWORD = "demo2026";

async function main() {
  console.log("🌱  Seeding demo family — Grandpa Rajesh...\n");

  // ── 1. Demo user ─────────────────────────────────────────────────────────

  let demoUser = await db.query.users.findFirst({
    where: eq(users.email, DEMO_EMAIL),
  });

  if (demoUser) {
    console.log(`   User already exists: ${DEMO_EMAIL}`);
  } else {
    const passwordHash = await hashPassword(DEMO_PASSWORD);
    [demoUser] = await db
      .insert(users)
      .values({ email: DEMO_EMAIL, passwordHash, name: "Demo User" })
      .returning();
    console.log(`   ✓ Created user: ${DEMO_EMAIL}`);
  }

  // ── 2. Family ─────────────────────────────────────────────────────────────

  let family = await db.query.families.findFirst({
    where: eq(families.adminUserId, demoUser!.id),
  });

  if (!family) {
    [family] = await db
      .insert(families)
      .values({ name: "The Rajesh Family", adminUserId: demoUser!.id })
      .returning();
    console.log(`   ✓ Created family: The Rajesh Family`);

    await db.insert(familyMembers).values({
      familyId: family.id,
      userId: demoUser!.id,
      role: "admin",
      confirmed: true,
    });

    await db
      .update(users)
      .set({ familyId: family.id })
      .where(eq(users.id, demoUser!.id));
  } else {
    console.log(`   Family already exists: ${family.name}`);
  }

  // Re-fetch user with updated familyId
  demoUser = (await db.query.users.findFirst({
    where: eq(users.id, demoUser!.id),
  }))!;

  // ── 3. Elder ──────────────────────────────────────────────────────────────

  let elder = await db.query.elders.findFirst({
    where: eq(elders.familyId, family.id),
  });

  if (!elder) {
    [elder] = await db
      .insert(elders)
      .values({
        familyId: family.id,
        name: "Grandpa Rajesh",
        birthYear: 1938,
        passingYear: 2019,
        birthMonthDay: "09-15",
        passingMonthDay: "01-22",
        isMemorial: true,
        styleProfile: {
          register: "formal",
          tendency: "story-telling",
          humorFrequency: "low",
          sentenceLength: "long",
        },
      })
      .returning();
    console.log(`   ✓ Created elder: Grandpa Rajesh (1938–2019)`);
  } else {
    // Patch anniversary dates on existing elder if not yet set
    if (!elder.birthMonthDay || !elder.passingMonthDay) {
      await db
        .update(elders)
        .set({ birthMonthDay: "09-15", passingMonthDay: "01-22" })
        .where(eq(elders.id, elder.id));
      elder = { ...elder, birthMonthDay: "09-15", passingMonthDay: "01-22" };
      console.log(`   ✓ Patched anniversary dates on existing elder`);
    } else {
      console.log(`   Elder already exists: ${elder.name}`);
    }
  }

  // ── 4. Portrait chapters ──────────────────────────────────────────────────

  const existingChapters = await db.query.portraitChapters.findMany({
    where: eq(portraitChapters.elderId, elder!.id),
  });

  if (existingChapters.length === 0) {
    const chapters = [
      {
        chapterKey: "formative",
        title: "The Boy Who Watched His Father Work",
        content:
          "Rajesh understood before he had words for it that dignity is not given — it is built, slowly, with whatever tools you have. His father was a tailor who worked sixteen-hour days not because he had to, but because a thing worth doing was worth doing completely. That lesson was never spoken. It was only demonstrated, every morning, for thirty years.",
        sourceQuotes: [
          "My father never said anything about hard work. He just started before sunrise and stopped after dark. I thought everyone's father did that. I was in my thirties before I realized he was showing me something on purpose.",
        ],
        embeddingText:
          "dignity built slowly father tailor sixteen-hour days demonstrated lesson hard work",
      },
      {
        chapterKey: "adversity",
        title: "The Year the Business Failed",
        content:
          "In 1971, Rajesh lost everything he had built in six years — not to bad luck, but to a decision he made in full clarity that turned out to be wrong. What he discovered in the year that followed was that survival is not the same as recovery. Survival is just continuing. Recovery is choosing to understand what happened and not look away from your own part in it.",
        sourceQuotes: [
          "I went bankrupt at 33. I could have blamed the economy — it would have been half true. But I knew I had made the mistake. I sat with that for a whole year before I was ready to try again. That year was the most important of my life.",
        ],
        embeddingText:
          "bankrupt failure 1971 survival recovery mistake business lost rebuilt",
      },
      {
        chapterKey: "beliefs_revised",
        title: "What He Got Wrong at Thirty",
        content:
          "Rajesh believed, with the certainty of a man who had never been seriously wrong, that intelligence was the most important thing a person could have. By fifty, he had revised this completely. Intelligence without honesty, he found, was just a faster way to deceive yourself. The smartest people he had known were sometimes the most lost.",
        sourceQuotes: [
          "I was very confident in my intelligence when I was young. I thought it was enough. I have met brilliant people who ruined their lives. I have met ordinary people who built something extraordinary. The difference was not intelligence. It was honesty.",
        ],
        embeddingText:
          "intelligence honesty wrong belief revised smart brilliant ordinary character",
      },
      {
        chapterKey: "love",
        title: "What Marriage Actually Requires",
        content:
          "Fifty-one years with Priya taught Rajesh that a good marriage is not a feeling — it is a practice, renewed daily, sometimes hourly. The feeling comes and goes. The practice is what remains when the feeling is somewhere else. He had no patience for romantic notions about love. He had only the evidence of a life lived alongside someone who chose to stay.",
        sourceQuotes: [
          "People talk about falling in love like it happens to you. My marriage was not something that happened to me. It was something we chose every day, including the days we did not like each other very much. That is the part nobody tells you.",
        ],
        embeddingText:
          "marriage love Priya practice daily choice fifty years relationship",
      },
      {
        chapterKey: "money_time",
        title: "The Currency He Underestimated",
        content:
          "Rajesh spent his forties building wealth with the conviction that security was what he was building toward. He reached his fifties to discover that the thing he had been spending without accounting — time with his children during their most formative years — was the one currency he could not earn back. The money remained. Those years did not.",
        sourceQuotes: [
          "I provided well for my family. I am proud of that. But my son was seventeen before I realized I had missed something. I thought I was giving him a future. I was. But I forgot that he was a child, right then, while I was working.",
        ],
        embeddingText:
          "money time children wealth security missed years work family regret",
      },
      {
        chapterKey: "regret",
        title: "The Apology He Never Made",
        content:
          "There is one person in Rajesh's life he never apologized to. He knew he should have. He understood the harm he had caused. But by the time he was ready — by the time pride had softened enough — the opportunity had passed in a way that could not be reopened. He carried this into old age not with self-pity but with a specific instruction for anyone who would listen: do not wait.",
        sourceQuotes: [
          "There is someone I should have apologized to. I know exactly what I did. I waited too long and then it was too late in a way I won't explain. If you have something you need to say to someone, say it now. Not when you're ready. Now.",
        ],
        embeddingText:
          "apology regret sorry waited too long forgiveness do not wait",
      },
      {
        chapterKey: "legacy",
        title: "What He Wanted Them to Know",
        content:
          "When Rajesh thought about what he would leave behind, he was not thinking about money or objects or even memories. He was thinking about a way of facing difficulty — a particular posture toward hardship that had served him through every version of his life. The posture was this: do not ask why this is happening to you. Ask what it is asking of you.",
        sourceQuotes: [
          "When your hardest year comes — and it will — do not spend too much time asking why. Ask instead: what does this moment need from me? That question you can answer. That is the one that will get you through.",
        ],
        embeddingText:
          "legacy hardship difficulty posture facing challenge hardest year wisdom",
      },
    ];

    await db.insert(portraitChapters).values(
      chapters.map((c) => ({ ...c, elderId: elder!.id })),
    );
    console.log(`   ✓ Created ${chapters.length} portrait chapters`);
  } else {
    console.log(`   ${existingChapters.length} portrait chapters already exist`);
  }

  // ── 5. Vault media ────────────────────────────────────────────────────────

  const existingVault = await db.query.vaultMedia.findMany({
    where: eq(vaultMedia.elderId, elder!.id),
  });

  if (existingVault.length === 0) {
    await db.insert(vaultMedia).values([
      {
        elderId: elder!.id,
        uploadedBy: demoUser!.id,
        mediaUrl: null,
        mediaType: "note",
        caption:
          "He kept a small notebook by his bed his entire adult life. Every morning he wrote one sentence: something he was grateful for, or something he was trying to understand. When we cleared out his room after he passed, we found forty-one of them. The handwriting in the last ones was shaky but the sentences were just as clear.",
      },
      {
        elderId: elder!.id,
        uploadedBy: demoUser!.id,
        mediaUrl: null,
        mediaType: "note",
        caption:
          "He used to say: 'I have made every mistake at least twice. The first time is education. The second time is stubbornness. The third time is who you are.' I thought he was being hard on himself. I think now he was just being honest.",
      },
      {
        elderId: elder!.id,
        uploadedBy: demoUser!.id,
        mediaUrl:
          "https://images.unsplash.com/photo-1544717297-fa95b6ee9643?w=600&q=80",
        mediaType: "photo",
        caption:
          "The shop on Nehru Street, 1963. He opened it with borrowed money and a sewing machine that was older than he was.",
      },
      {
        elderId: elder!.id,
        uploadedBy: demoUser!.id,
        mediaUrl: null,
        mediaType: "note",
        caption:
          "Last conversation I remember clearly: I was complaining about something at work and he listened for a long time, then said: 'You are describing a problem that exists only because you care. That is a good problem to have.' I didn't know what to say. I still think about it.",
      },
    ]);
    console.log(`   ✓ Created 4 vault items`);
  } else {
    console.log(`   ${existingVault.length} vault items already exist`);
  }

  // ── 6. Memory clips ──────────────────────────────────────────────────────

  const existingClips = await db.query.memoryClips.findMany({
    where: eq(memoryClips.elderId, elder!.id),
  });

  if (existingClips.length === 0) {
    await db.insert(memoryClips).values([
      {
        elderId: elder!.id,
        createdBy: demoUser!.id,
        title: "To Maya — open on your wedding day",
        clipType: "message",
        releaseCondition: "admin_release",
        released: true,
        releasedAt: new Date(),
        content:
          "Maya, if you are reading this, it means the day has come.\n\nI watched you grow from a girl who was afraid of the dark into a woman who walks into rooms and changes them. I do not know who is standing beside you today. But I know you chose well.\n\nMarriage is harder than anyone tells you. It requires more patience than you think you have, and more courage than you think you need. Choose, every day, to see the best in him — not the easiest thing, the truest thing.\n\nI love you without conditions or limits.\n\nGrandpa Rajesh",
      },
      {
        elderId: elder!.id,
        createdBy: demoUser!.id,
        title: "To Arjun — for his first business",
        clipType: "message",
        releaseCondition: "admin_release",
        released: false,
        content:
          "Arjun. So you are doing it. Good.\n\nYou will fail. I failed. It is not the end — it is the education. What matters is what you do with the year after.\n\nCall me when you're ready. I will be there.",
        releaseDate: null,
      },
    ]);
    console.log(`   ✓ Created 2 memory clips`);
  } else {
    console.log(`   ${existingClips.length} memory clips already exist`);
  }

  // ── 7. Family Journal entries ─────────────────────────────────────────────

  const existingJournal = await db.query.familyJournal.findMany({
    where: eq(familyJournal.familyId, family.id),
  });

  if (existingJournal.length === 0) {
    await db.insert(familyJournal).values([
      {
        familyId: family.id,
        authorUserId: demoUser!.id,
        content:
          "I listened to Dad's adversity chapter again today. The part about going bankrupt at 33 and sitting with it for a whole year. I've been having a hard month at work and I needed to hear that. The year that follows failure is the most important one. He was right about that.",
      },
      {
        familyId: family.id,
        authorUserId: demoUser!.id,
        content:
          "Grandpa Rajesh would have been 88 today. I made his dal and sat with the portrait for an hour. I asked him about the apology he never made. He answered. I don't know how to explain it but he answered.",
      },
      {
        familyId: family.id,
        authorUserId: demoUser!.id,
        content:
          "Sometimes I open the portrait and just read it. No questions. Just his words. It still surprises me how much he said that I never knew. Marriage requiring daily choice. Intelligence without honesty. The things he was wrong about at thirty. He was so honest about all of it.",
      },
    ]);
    console.log(`   ✓ Created 3 family journal entries`);
  } else {
    console.log(`   ${existingJournal.length} journal entries already exist`);
  }

  // ── 8. Letters to the Future ──────────────────────────────────────────────

  const existingLetters = await db.query.lettersToFuture.findMany({
    where: eq(lettersToFuture.familyId, family.id),
  });

  if (existingLetters.length === 0) {
    await db.insert(lettersToFuture).values([
      {
        authorUserId: demoUser!.id,
        familyId: family.id,
        content:
          "Dear Maya,\n\nI am writing this on the day you were born. You are seven hours old. I have not slept. I have been watching you breathe.\n\nI don't know who you will become. But I know you will have days when you doubt that you are enough. You are. You always were.\n\nOpen this when you need to hear it most.\n\nWith everything I have,\nDad",
        openDate: new Date("2035-01-01"),
        opened: false,
      },
      {
        authorUserId: demoUser!.id,
        familyId: family.id,
        content:
          "To whoever reads this in thirty years:\n\nI hope the world is gentler than the one I know. I hope you found the people you were meant to find. I hope you inherited some of Grandpa Rajesh's capacity to sit with failure and come through it different, not broken.\n\nWe preserved his voice so you could hear it. Use it.\n\nWith love across time,\nThe Rajesh Family, 2026",
        openDate: new Date("2056-01-01"),
        opened: false,
      },
    ]);
    console.log(`   ✓ Created 2 letters to the future`);
  } else {
    console.log(`   ${existingLetters.length} letters already exist`);
  }

  // ── Done ──────────────────────────────────────────────────────────────────

  console.log("\n✅  Demo seeded successfully!\n");
  console.log(`   Login:    ${DEMO_EMAIL}`);
  console.log(`   Password: ${DEMO_PASSWORD}`);
  console.log(`   Family:   The Rajesh Family`);
  console.log(`   Elder:    Grandpa Rajesh (1938–2019, memorial)`);
  console.log(`   Chapters: 7`);
  console.log(`   Vault:    4 items`);
  console.log(`   Clips:    2`);
  console.log(`   Journal:  3 entries`);
  console.log(`   Letters:  2\n`);

  await pool.end();
  process.exit(0);
}

main().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
