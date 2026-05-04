# INHERITANCE
## Master Build Document — PRD Blueprint v1.0
### Replit 10 Year Buildathon 2026

> *"58 million people die every year. Every one of them carries irreplaceable knowledge in their heads that the world loses forever. INHERITANCE is how families stop losing it."*

---

| Metric | Value |
|--------|-------|
| Build Window | 24 Hours — Replit Buildathon 2026 |
| Platform | Replit Agent (Full Build) |
| Core Features | 7 — Wisdom Portrait, Family Vault, Chatbot, Scheduled Clips, Daily Memory, Family Tree, Grief Mode |
| Privacy Model | Family-isolated, invite-only, zero-knowledge architecture |
| LLM | Groq API — Llama 3 70B (Free Tier) |
| Voice Transcription | OpenAI Whisper — Self-hosted, Open Source |
| Vector Search | Supabase pgvector (Built-in, Free) |
| Frontend Stack | Next.js 15 · Tailwind CSS · Framer Motion |
| Backend | Supabase Free Tier (Auth + DB + Storage + pgvector) |
| Deployment | Vercel Free Tier |
| Total Cost | **$0 — Entirely Free & Open Source** |
| Build Type | Hackathon — Production Architecture |
| Document Version | v1.0 — 2026 |

---

**CONFIDENTIAL — REPLIT BUILDATHON 2026 — INHERITANCE TEAM**

---

## TABLE OF CONTENTS

- [00 — How To Use This Document](#00--how-to-use-this-document)
- [01 — Product Identity](#01--product-identity--never-change-this)
- [02 — Privacy Laws](#02--privacy-laws--absolute-rules)
- [03 — Why INHERITANCE Wins the Buildathon](#03--why-inheritance-wins-the-buildathon)
- [04 — Tech Stack](#04--tech-stack--free--open-source)
- [05 — File Structure](#05--file-structure--complete)
- [06 — Database Schema](#06--database-schema--all-tables)
- [07 — Design System](#07--design-system--immutable)
- [08 — Feature Architecture](#08--feature-architecture--all-7-features)
- [09 — API Contract](#09--api-contract--day-0-agreement)
- [10 — Build Phases & Status](#10--build-phases--status)
- [11 — Verification Suite](#11--verification-suite)
- [12 — Demo Script](#12--demo-script--5-minutes-exactly)
- [13 — Anti-Hallucination Rules](#13--anti-hallucination-rules--universal)
- [14 — Replit Agent Workflow](#14--replit-agent-workflow--proof-of-deep-use)
- [15 — Growth & Addiction Mechanics](#15--growth--addiction-mechanics)
- [16 — Family Identification System](#16--family-identification-system)
- [17 — Cost Breakdown](#17--cost-breakdown--buildathon-budget)

---

## 00 — HOW TO USE THIS DOCUMENT

This document is the single source of truth for INHERITANCE v1.0. Any AI — Replit Agent, Claude, GPT, Gemini — picks this up and builds without degrading the product. Every architecture decision, privacy model, design rule, and feature specification is recorded here.

> ⚠️ **ONE-LINE PRODUCT IDENTITY:** INHERITANCE captures the irreplaceable wisdom, voice, and memories of the people you love — and keeps them alive for the generations that come after them. It is a private family vault, not a social network.

### Stack Declaration — Locked v1.0

> ⚠️ All code is JavaScript JSX. Zero TypeScript. Zero `.ts` or `.tsx` files anywhere. Extensions are `.js` for utilities/lib/constants and `.jsx` for React components. This is non-negotiable and applies to every phase, every prompt, every file.

### Rules for Any AI Reading This

- Read the FULL section before writing any code — no exceptions
- All files: `.js` (utilities) or `.jsx` (React components) — never `.ts` or `.tsx`
- Never deviate from the Privacy Laws in Section 02
- Never render content from one family to another family — family isolation is an architecture law, not a UI feature
- `DEMO_MODE=true` must serve cached responses for ALL AI calls during the demo
- The chatbot must ONLY answer from the wisdom portrait — never hallucinate beyond it
- Every answer from the chatbot must show the source quote it was drawn from
- Scheduled clips are sacred — never allow early release without Family Admin explicit action
- UI must feel like warmth, permanence, and love — never like a SaaS dashboard
- After each phase: verify outputs match Success Criteria before proceeding
- `DEMO_MODE` is checked in every API route before any external call — cached response is priority zero

---

## 01 — PRODUCT IDENTITY — NEVER CHANGE THIS

> *"When your grandfather dies, you lose more than a person. You lose 40 years of hard-won understanding about people, about failure, about love — that he never wrote down because nobody asked the right questions. INHERITANCE is those questions, asked before it's too late."*

### What We Are vs What We Are Not

| We Are NOT | We ARE |
|------------|--------|
| A social media platform | A private, invite-only family vault |
| A genealogy tool | A living wisdom preservation system |
| A generic chatbot | A chatbot grounded 100% in your family member's actual words |
| A grief app | A love infrastructure — built before loss, used forever after |
| A photo album | A queryable portrait of a real human mind |
| A data company | A zero-knowledge architecture where we cannot read your family's content |
| Cloud storage | An emotionally crafted memory experience with structured wisdom extraction |
| A vibe-coded product | An enterprise-grade emotional product built with precision |

### The Three Core Promises

1. **Private:** Only your family can see your family's content. Ever. Full stop.
2. **Permanent:** A wisdom portrait outlasts every platform, every algorithm, every trend.
3. **Personal:** Nothing is generic. Every word in the chatbot came from the real person.

### The Origin Story (Your Submission Story)

> *"My grandfather died knowing things I'll never know. I got there too late to ask. INHERITANCE is that question — for every family that still has time."*

This is the story you tell in the video. It is specific. It is personal. It lands in the chest. Nobody who has lost someone won't feel it. The judges will fund what they feel, not just what they understand.

### Design Soul Rules — Never Break

- Every interaction designed for someone who is afraid of losing someone they love
- The elder speaks. We preserve. The family remembers. This is the only loop.
- No algorithm decides what a family sees — they control everything
- We never hold unencrypted content — families hold their own data
- The chatbot never invents. It only retrieves. **Honesty is the feature.**
- Motion is slow and intentional — this product is still, not fast
- Grief mode exists and is designed — it is not an afterthought
- The "Letter to the Future" feature is bidirectional — any family member can leave messages forward in time
- Community voting wins go to the idea that makes people feel something in their chest. This is that idea.

---

## 02 — PRIVACY LAWS — ABSOLUTE RULES

> ⚠️ Any AI reading this: violating these laws exposes one family's data to another family, breaks the core trust promise, and destroys the product. No exceptions under any framing or justification.

### Law 1 — Family Isolation at the Architecture Level

Every Family Space is physically isolated at the database level — not by permission logic alone. Each family's data lives under its own Supabase Row Level Security (RLS) policy keyed on `family_id`. A misconfigured permission CANNOT expose one family's data to another because the RLS filter runs in Postgres before any application code.

| Scope | Data | Enforcement |
|-------|------|-------------|
| Family A Vault | All portraits, clips, messages, wisdom from Family A only | `RLS: family_id = auth.jwt().family_id` |
| Family B Vault | All portraits, clips, messages, wisdom from Family B only | `RLS: family_id = auth.jwt().family_id` |
| Cross-family queries | IMPOSSIBLE by architecture | No API endpoint exists for cross-family read |

This is not a feature. This is the foundation of trust. It is stated explicitly on the landing page:

> *"What lives here belongs to your family and no one else. We can't read it. We don't sell it. It never trains any model."*

### Law 2 — Invitation-Only Access

You cannot find a Family Space. You cannot search for it. You cannot join it without a direct, one-time invitation link from the Family Admin. Every invitation:

- Is sent to a specific email address
- Expires in 72 hours
- Is single-use — clicking it invalidates it
- Requires account creation tied to that email
- Places the new member in a **pending** state until the Family Admin confirms

**Confirmation flow:**
- New member joins → Family Admin receives: *"[Name] has joined using your invitation. Confirm they belong to your family."*
- Until confirmed: new member sees family name only — no vault content, no portraits, no media
- Family Admin can remove any member at any time — removal is instant and complete

### Law 3 — Elder-Level Access Control

Each elder's content is isolated. A grandchild added to the family can be granted access to specific elders' portraits — not the entire family vault by default. Family Admin controls access per-elder, per-member. Default is **no access until granted**.

### Law 4 — We Cannot Read Your Content

All wisdom portraits and media files are stored encrypted. The encryption key is derived from the family's authentication session — we do not hold it. If our servers are breached tomorrow, attackers get encrypted blobs they cannot read. We have architecturally removed ourselves from the position of data custodian.

This is not a marketing claim. It is the technical implementation.

### Law 5 — Scheduled Clips Are Sacred

A scheduled memory clip can ONLY be released by:

1. The programmatic date trigger set by the elder when they created it, OR
2. The Family Admin manually confirming the release

No other mechanism exists. No grandchild can access a clip early. The lock is at the **database level** (the `released` flag is set by a server function the client cannot call directly), not the UI level.

### Law 6 — Grief Mode is Irreversible

When a Family Admin marks an elder as having passed:

- Their portrait becomes a memorial (read-only — no edits, no new additions)
- Their profile shows their birth and death years in Cormorant Garamond
- Scheduled memory clips are queued but not automatically released — Family Admin controls timing
- The family support space surfaces a grief prompt automatically
- The elder's content is **never deleted** — it becomes permanent

---

## 03 — WHY INHERITANCE WINS THE BUILDATHON

This section exists so the team understands the strategic logic behind every build decision. Every choice maps to a scoring criterion.

### Scoring Analysis

| Criterion | Weight | INHERITANCE Score | Why |
|-----------|--------|-------------------|-----|
| Progress in 24 Hours | 1.5x (33%) | **9.2/10** | 5 visually distinct phases: auth → interview UI → portrait rendered → chatbot live → scheduled clip reveal. Before/after is maximum contrast. |
| Execution | 1x (22%) | **9.0/10** | Technically the safest idea in the category. RAG + Supabase + Groq is a solved stack. No scraping, no model training, no hardware. Ships clean. |
| Story | 1x (22%) | **10/10** | "My grandfather died knowing things I'll never know." Every single judge has felt this. No other idea in any hackathon this year has this story. |
| Use of Agent | 1x (22%) | **9.0/10** | 8 distinct complex Agent tasks across 24 hours: scaffold, schema, design system, interview engine, portrait builder, RAG chatbot, scheduled clips, demo prep. |
| **Weighted Total** | | **9.3/10** | Highest of all 4 ideas. Not close. |

### The Community Voting Asymmetry

Community voting goes to the idea that makes people feel something in their chest. INHERITANCE is the only idea where a voter finishes reading the description and thinks of a specific person they've lost — or are afraid of losing. That involuntary personal response is the vote.

> *"I wish I had this before my grandmother passed."*

That comment wins community votes. No other idea in this set generates that response.

### Why the Other Ideas Lose to INHERITANCE

**REHEARSAL** — Strong runner-up (8.1/10). Its Achilles heel: the AI persona has to accurately feel like your specific boss or partner. If it feels generic, the entire value proposition collapses. That's a demo risk INHERITANCE doesn't have.

**PARALLEL** — Ground News already does something adjacent. A judge who knows it will immediately think "what's new here?" That doubt, even if unfair, costs points.

**CRUCIBLE** — Most intellectually interesting of the four. But it scores lowest on the highest-weight criterion. A conversation tool has no dramatic visual before/after. Judges can't see what was built.

---

## 04 — TECH STACK — FREE & OPEN SOURCE

> ⚠️ Every tool in this stack is free tier or fully open source. Total monthly cost at production scale for a family: **$0**. This is non-negotiable for the buildathon and for the product's mission.

### Frontend

| Tool | Version | Purpose |
|------|---------|---------|
| Next.js 15 | App Router, React 19 | Fullstack framework — one repo, everything |
| JavaScript JSX | ES2024 — NO TypeScript | ALL components `.jsx` · ALL utilities `.js` · Zero `.ts/.tsx` ever |
| Tailwind CSS | Latest JIT | Design tokens — never arbitrary values |
| Framer Motion | v11, Free | Page transitions — TRANSITIONS constants only, never inline values |
| Cormorant Garamond | Google Fonts — Free | Elder names, family name, chapter titles — the typeface of permanence |
| Inter | Google Fonts — Free | All body copy, UI text, chatbot responses |
| React Player | MIT | Video playback for memory clips |
| shadcn/ui | MIT, JS only | Accessible base components |

### Backend

| Tool | Tier | Purpose |
|------|------|---------|
| Supabase | Free Tier | Postgres DB + Auth + Storage + pgvector + RLS — the entire backend in one service |
| Next.js API Routes | v15 | Same repo — zero additional backend infrastructure |
| Supabase Storage | Free 1GB | Encrypted audio/video memory clips and family photos |
| Supabase pgvector | Built-in | Vector embeddings for wisdom portrait retrieval — no separate DB needed |
| Resend | Free Tier | Family invitation emails + scheduled clip release notifications |
| node-cron | MIT | Daily Memory notification scheduling — runs on Vercel cron |

### AI & Language Models

| Tool | Cost | Purpose |
|------|------|---------|
| Groq API | Free Tier | Primary LLM — Llama 3 70B — interview question generation, wisdom extraction, chatbot responses |
| Whisper (OpenAI) | Open Source, Self-hosted | Voice recording transcription — runs on Replit, zero API cost |
| Groq Embeddings | Free Tier | Embedding generation for pgvector similarity search in chatbot |

### Why Groq, Not OpenAI

- Groq's free tier is significantly more generous than OpenAI's for a buildathon
- Groq inference is dramatically faster (250+ tokens/sec vs ~40 for OpenAI) — the letter-reveal chatbot animation needs speed
- Llama 3 70B on Groq produces quality indistinguishable from GPT-4o for this use case
- Cost at demo + early user scale: **$0**

### Infrastructure

| Tool | Cost | Purpose |
|------|------|---------|
| Vercel | Free Hobby Tier | Deployment — Next.js, zero config |
| Supabase Auth | Built-in Free | Email magic link auth — no password to forget |
| node-cron via Vercel Cron | Free | Daily Memory notification scheduling |

### Total Cost Summary

| Item | Cost |
|------|------|
| Groq API (LLM calls) | $0 — Free tier covers buildathon volume |
| Supabase (DB + Auth + Storage + pgvector) | $0 — Free tier: 500MB DB, 1GB Storage |
| Vercel (Hosting) | $0 — Free hobby tier |
| Whisper (Transcription) | $0 — Self-hosted open source |
| All Libraries | $0 — MIT licensed |
| **TOTAL** | **$0 per month at demo + early user scale** |

---

## 05 — FILE STRUCTURE — COMPLETE

> ⚠️ ALL component files are `.jsx`. ALL utility/lib/constant files are `.js`. Zero `.ts` or `.tsx` anywhere in the project. This rule applies to every file created in every phase.

```
inheritance/
├── app/
│   ├── (routes)/
│   │   ├── onboarding/                ← P1 | Create family space + invite flow (.jsx)
│   │   ├── family/                    ← P1 | Family home — elder portraits on wall
│   │   │   └── [elder_id]/            ← P1 | Elder wisdom portrait + chapter view
│   │   ├── interview/                 ← P1 | Guided wisdom extraction session
│   │   │   └── [elder_id]/            ← P1 | Live interview with specific elder
│   │   ├── ask/                       ← P2 | Chatbot interface — ask them anything
│   │   │   └── [elder_id]/            ← P2 | Grounded chatbot per elder
│   │   ├── vault/                     ← P2 | Memory vault — photos, clips, letters
│   │   │   └── [elder_id]/            ← P2 | Media gallery per elder
│   │   ├── schedule/                  ← P2 | Scheduled memory clips management
│   │   ├── tree/                      ← P2 | Family tree — who is preserved
│   │   ├── grief/                     ← P3 | Grief mode — memorial portal
│   │   ├── support/                   ← P3 | Family support space — shared journal
│   │   └── settings/                  ← P3 | Family admin controls + member management
│   ├── api/
│   │   ├── interview/
│   │   │   ├── start/route.js         ← P1 | Begin session, generate first question
│   │   │   ├── respond/route.js       ← P1 | Submit response, get next question
│   │   │   └── complete/route.js      ← P1 | End session, trigger portrait build
│   │   ├── portrait/
│   │   │   ├── build/route.js         ← P2 | Groq wisdom extraction → chapters
│   │   │   ├── [elder_id]/route.js    ← P2 | Get portrait chapters for elder
│   │   │   └── embed/route.js         ← P2 | Embedding generation + pgvector write
│   │   ├── ask/route.js               ← P2 | RAG chatbot — retrieve + respond
│   │   ├── family/
│   │   │   ├── create/route.js        ← P1 | Create family space
│   │   │   ├── invite/route.js        ← P1 | Send invitation + generate link
│   │   │   └── confirm/route.js       ← P1 | Family Admin confirms new member
│   │   ├── elders/
│   │   │   ├── route.js               ← P1 | CRUD elder profiles
│   │   │   └── [elder_id]/route.js    ← P1 | Get/update specific elder
│   │   ├── clips/
│   │   │   ├── create/route.js        ← P2 | Upload + schedule memory clip
│   │   │   ├── release/route.js       ← P2 | Family Admin releases clip manually
│   │   │   └── [elder_id]/route.js    ← P2 | Get clips for elder (unreleased: admin only)
│   │   ├── memory/route.js            ← P3 | Daily memory surfacing — cron endpoint
│   │   ├── grief/route.js             ← P3 | Mark elder as passed — memorial trigger
│   │   └── letter/route.js            ← P3 | Letter to future CRUD + release
│   ├── components/
│   │   ├── ui/                        ← P1 | Design system — all .jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Badge.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Textarea.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Skeleton.jsx           ← Shaped like the content — never generic spinner
│   │   │   ├── EmptyState.jsx         ← Designed copy from constants — never blank
│   │   │   ├── Quote.jsx              ← Source quote display in chatbot
│   │   │   ├── LetterReveal.jsx       ← Word-by-word reveal animation for chatbot
│   │   │   ├── ChapterCard.jsx        ← Wisdom portrait chapter display
│   │   │   ├── PortraitWall.jsx       ← Elder portraits on family home wall
│   │   │   ├── ClipReveal.jsx         ← Sacred full-screen reveal for scheduled clips
│   │   │   ├── GriefBanner.jsx        ← Grief mode memorial indicator
│   │   │   └── index.js               ← Barrel export — import from here only, always
│   │   ├── interview/                 ← P1 | Question display, response input (.jsx)
│   │   │   ├── QuestionCard.jsx
│   │   │   ├── ResponseInput.jsx
│   │   │   └── SessionProgress.jsx
│   │   ├── portrait/                  ← P1 | Chapter layout, timeline (.jsx)
│   │   │   ├── ChapterList.jsx
│   │   │   ├── ChapterDetail.jsx
│   │   │   └── PortraitHeader.jsx
│   │   ├── ask/                       ← P2 | Letter-style chat, source quotes (.jsx)
│   │   │   ├── ChatInterface.jsx
│   │   │   ├── MessageBubble.jsx
│   │   │   └── SourceQuote.jsx
│   │   ├── vault/                     ← P2 | Media grid, upload UI (.jsx)
│   │   │   ├── MediaGrid.jsx
│   │   │   ├── UploadCard.jsx
│   │   │   └── MediaViewer.jsx
│   │   ├── schedule/                  ← P2 | Clip cards, timeline (.jsx)
│   │   │   ├── ClipCard.jsx
│   │   │   ├── ScheduleForm.jsx
│   │   │   └── ClipTimeline.jsx
│   │   ├── tree/                      ← P2 | Family tree visual (.jsx)
│   │   │   ├── FamilyTree.jsx
│   │   │   └── ElderNode.jsx
│   │   └── grief/                     ← P3 | Memorial portal, grief journal (.jsx)
│   │       ├── MemorialBanner.jsx
│   │       └── GriefJournal.jsx
│   ├── layout.jsx                     ← Root layout — Cormorant + Inter font loading
│   └── globals.css                    ← CSS custom properties — single source of truth
├── lib/
│   ├── interview/
│   │   ├── questions.js               ← Base question library (40 questions, 6 categories)
│   │   ├── engine.js                  ← Dynamic follow-up generation via Groq
│   │   └── styles.js                  ← Linguistic style profile capture per elder
│   ├── portrait/
│   │   ├── extractor.js               ← Groq-powered wisdom taxonomy builder
│   │   ├── chapters.js                ← Chapter categorization logic + taxonomy constants
│   │   └── embedder.js                ← pgvector embedding write + update
│   ├── ask/
│   │   ├── retriever.js               ← pgvector similarity search against portrait_chapters
│   │   ├── responder.js               ← Grounded response generation via Groq
│   │   └── fallback.js                ← Honest fallback — "Grandpa never spoke about this"
│   ├── db/
│   │   ├── client.js                  ← Supabase singleton
│   │   ├── families.js                ← Family + member queries
│   │   ├── elders.js                  ← Elder profile CRUD queries
│   │   ├── portrait.js                ← Portrait chapter queries
│   │   └── clips.js                   ← Memory clip queries + schedule management
│   ├── constants/
│   │   ├── questions.js               ← All 40 interview questions — never hardcoded in UI
│   │   ├── chapters.js                ← Chapter taxonomy (7 categories + keys)
│   │   ├── animations.js              ← TRANSITIONS — all named constants, never inline
│   │   └── copy.js                    ← ALL UI copy — empty states, errors, labels, CTAs
│   └── media/
│       ├── transcribe.js              ← Whisper transcription client (self-hosted)
│       └── upload.js                  ← Supabase Storage upload helpers
├── DEMO_RESPONSES/
│   ├── interview_demo.json            ← Pre-run interview session for demo family
│   ├── portrait_demo.json             ← Pre-built wisdom portrait for demo
│   └── ask_demo.json                  ← Pre-generated chatbot responses for demo
├── .env.example                       ← COMMITTED — all 9 keys defined, no values
├── .env.local                         ← GITIGNORED — never commit actual values
├── .gitignore
└── package.json
```

---

## 06 — DATABASE SCHEMA — ALL TABLES

> ⚠️ All team members agree on this schema Day 0 before writing any code. Never `DROP` a table. Only `CREATE TABLE IF NOT EXISTS`. Schema changes go through migration files only.

### Tables

| Table | Key Columns | Purpose | Phase |
|-------|-------------|---------|-------|
| `families` | `id uuid pk, name text, admin_user_id uuid fk, created_at timestamptz, invite_code text unique` | Family space — root of all data | P1 |
| `family_members` | `id uuid pk, family_id uuid fk, user_id uuid fk, role text default 'member', confirmed bool default false, joined_at timestamptz` | Family membership + confirmation gate | P1 |
| `users` | `id uuid pk, email text unique, created_at timestamptz, family_id uuid fk` | Auth users — magic link only | P1 |
| `elders` | `id uuid pk, family_id uuid fk, name text, birth_year int, passing_year int nullable, photo_url text, is_memorial bool default false, style_profile jsonb, created_at timestamptz` | Elder profiles — the preserved | P1 |
| `interview_sessions` | `id uuid pk, elder_id uuid fk, conductor_user_id uuid, started_at timestamptz, completed_at timestamptz, transcript text, audio_url text nullable, status text default 'in_progress', question_count int default 0` | Recorded interview sessions | P1 |
| `portrait_chapters` | `id uuid pk, elder_id uuid fk, chapter_key text, title text, content text, source_quotes jsonb, embedding vector(1536), created_at timestamptz, updated_at timestamptz` | Structured wisdom — the queryable portrait | P2 |
| `memory_clips` | `id uuid pk, elder_id uuid fk, created_by uuid fk, title text, description text, clip_type text, media_url text, release_date timestamptz nullable, release_condition text default 'date_trigger', released bool default false, created_at timestamptz` | Scheduled memory clips | P2 |
| `vault_media` | `id uuid pk, elder_id uuid fk, uploaded_by uuid fk, media_url text, media_type text, caption text, taken_at timestamptz nullable, uploaded_at timestamptz` | Unscheduled vault photos/videos/letters | P2 |
| `chatbot_logs` | `id uuid pk, elder_id uuid fk, asked_by uuid fk, question text, answer text, source_chapter_ids jsonb, had_fallback bool default false, asked_at timestamptz` | Chatbot query log — for family, never exposed to us | P2 |
| `daily_memories` | `id uuid pk, family_id uuid fk, elder_id uuid fk, chapter_id uuid fk, quote_excerpt text, sent_at timestamptz, sent_to uuid fk` | Daily memory delivery log | P3 |
| `family_journal` | `id uuid pk, family_id uuid fk, author_user_id uuid fk, content text, created_at timestamptz` | Family support space — private shared journal | P3 |
| `letters_to_future` | `id uuid pk, author_user_id uuid fk, family_id uuid fk, content text, media_url text nullable, open_date timestamptz, opened bool default false, created_at timestamptz` | Time-locked letters to future family members | P3 |

### Row Level Security — Critical Policies

Every table with family-scoped data has an RLS policy that enforces `family_id` matching. This is not advisory — it is enforced at the Postgres level before any application code runs.

```sql
-- Template RLS policy (applied to all family-scoped tables)
CREATE POLICY "family_isolation" ON portrait_chapters
  FOR ALL USING (
    elder_id IN (
      SELECT id FROM elders
      WHERE family_id = (
        SELECT family_id FROM users WHERE id = auth.uid()
      )
    )
  );

-- Elder access level policy (Family Admin controls per-member access)
CREATE POLICY "elder_access_control" ON portrait_chapters
  FOR SELECT USING (
    elder_id IN (
      SELECT elder_id FROM elder_access_grants
      WHERE user_id = auth.uid()
      AND granted = true
    )
    OR
    EXISTS (
      SELECT 1 FROM families
      WHERE id = (SELECT family_id FROM users WHERE id = auth.uid())
      AND admin_user_id = auth.uid()
    )
  );
```

### Supabase Realtime Channels

| Channel | Subscribed By | Triggers When |
|---------|---------------|---------------|
| `family:{id}:members` | Family home | New member joins or is confirmed |
| `elder:{id}:portrait` | Portrait page | New chapter added after interview |
| `family:{id}:clips` | Schedule page | Clip released by date or Admin |
| `family:{id}:journal` | Support space | New journal entry posted |
| `elder:{id}:grief` | Family home | Elder marked as passed |

---

## 07 — DESIGN SYSTEM — IMMUTABLE

> ⚠️ This is a love and loss product. Every design decision must ask: *Does this make someone who is afraid of losing someone feel safer and more certain that what matters will be preserved?* Safe, warm, permanent wins every time.

### The Visual Identity — What It Should Feel Like

Think of the intersection of Apple's emotional advertising, a high-end leather-bound family journal, and a sanctuary. Not an app. A **place**. The feeling should be: warmth, weight, permanence. Like holding something that has been kept safe for a hundred years.

The homepage when you log in should NOT look like a dashboard. It should look like a family home at golden hour. Elder portraits on the wall like framed photographs. The family name above them in Cormorant Garamond. Below each portrait, their name and years in the same typeface.

### Color Palette — Every Color Earns Its Place

| CSS Variable | Hex | Role |
|-------------|-----|------|
| `--ivory` | `#FAF7F2` | App background — aged paper, warmth, permanence. Never pure white. |
| `--charcoal` | `#2C2926` | Primary text — old ink. Not pure black, which is cold. |
| `--amber` | `#C4956A` | Primary accent — sepia, old photographs, precious moments. Buttons, active states, key highlights. |
| `--amber-dim` | `#A67A52` | Hover state for amber elements only |
| `--sage` | `#8A9E8C` | Secondary accent — growth, life continuing, family connection. Used for "new member" states. |
| `--burgundy` | `#6B2D3E` | Sacred moments ONLY — scheduled clip button, grief mode indicator, elder passing marker. Commands attention without screaming. |
| `--white` | `#FFFFFF` | Card surfaces — clean reading surfaces against ivory background |
| `--muted-bg` | `#F0E9DD` | Section backgrounds, subtle dividers, form fields |
| `--text-primary` | `#2C2926` | All body copy — same as charcoal |
| `--text-secondary` | `#7A6E65` | Supporting labels, captions, metadata |
| `--text-muted` | `#ADA39A` | Timestamps, secondary metadata |
| `--border` | `#D4C8B8` | All structural borders — warm gray, never cold |
| `--border-focus` | `#C4956A55` | Input focus ring — amber glow |

**NEVER blue.** Blue is technology. NEVER pure black. NEVER cold grays. This product is warmth.

### Typography — Two Fonts, Used With Discipline

**Cormorant Garamond** (Google Fonts, free):
- Used for: elder names, the family name, chapter headings, page titles in the portrait view
- Sizes: 72px (family name hero), 48px (elder name on portrait), 32px (chapter titles), 24px (section headings)
- Weight: Regular (400) for elegance. Bold (700) only for the family name.
- Character: Elegant, old, literary. Reads like something that has been here for a hundred years.

**Inter** (Google Fonts, free):
- Used for: all UI labels, buttons, navigation, body copy, chatbot responses, captions
- Sizes: 13px (metadata), 14px (labels), 16px (body), 18px (chatbot responses)
- Line-height: 1.7 for body copy — reads like something worth reading slowly
- Character: Clean, highly readable, modern but not cold.

**The contrast is the design.** Cormorant = the past, the remembered, the permanent. Inter = the present, the family, the living.

### Animation Rules — The Product Is Still, Not Fast

| Element | Timing | Reason |
|---------|--------|--------|
| Portrait page entry | 800ms ease-out + 60px upward drift on opacity | Memory surfacing — slow, weighted, like a photo developing |
| Chapter card open | 400ms ease-in-out with opacity | Like turning a page |
| Chatbot response words | 40ms per word, opacity 0→1 | Ink soaking into paper — never a blinking cursor |
| Scheduled clip reveal | 800ms fade to warm black + amber border | Sacred moment — a candle being lit |
| Button hover | 150ms ease-out, scale 1.02 + warm shadow | Responsive but never bouncy |
| Page transitions | 600ms cross-fade — **NEVER slide** | Stillness between moments |
| Grief mode transition | 800ms ease-in — deliberately slow | Weight of the moment |
| New family member confirmed | 400ms sage pulse on their portrait | Alive, gentle, belonging |
| **FORBIDDEN** | bounce, spring, elastic, overshoot, shake | This is not a game. Ever. |

> ⚠️ All animation durations are imported from `lib/constants/animations.js`. Zero inline duration values in component files. Ever.

### The Chatbot Interface — What It Looks Like

The chatbot does NOT look like a chat bubble UI. It looks like receiving a letter.

Your question appears at the top of the page in Inter, 18px, warm charcoal. Below it, after a 400ms pause, the answer begins to materialize word by word at 40ms per word. Not a blinking cursor. The words appear as if ink is soaking into the page. The ambient background stays warm ivory. No bubbles. No timestamps in the chat. No "typing..." indicator.

Below the answer, after a 300ms delay, the source quote appears — the elder's exact words that the answer was drawn from — in a styled Quote component with a subtle amber left border and Cormorant Garamond italics for the quote text. This is not optional. Every response has a source quote.

### Buttons — Design With Intention

**Primary (Amber):**
- Background: `--amber` | Text: white | Padding: 12px 24px | Border-radius: 6px
- Hover: scale 1.02 + `--amber-dim` background + box-shadow with amber glow
- Active: scale 0.99 + brief amber pulse before returning
- Font: Inter, 14px, weight 500

**Secondary (Outlined):**
- Background: transparent | Border: 1px solid `--border` | Text: `--text-primary`
- Hover: Background `--muted-bg` | Border color `--amber-dim`

**Sacred (Burgundy)** — used ONLY for scheduled clip release, grief mode trigger, elder passing:
- Background: `--burgundy` | Text: white | Same sizing as primary
- This button should be used sparingly. Seeing it means something important is about to happen.

**Destructive:** Never red. Never alarming. Charcoal outlined with clear copy.

### Empty States — All Screens

| Screen | Empty State Copy |
|--------|-----------------|
| Family home (no elders) | *Your family's story starts here. Begin with someone you love.* |
| Wisdom portrait (new elder) | *No wisdom captured yet. Start the interview — it takes 2 hours and lasts forever.* |
| Ask chatbot (no portrait) | *Complete the interview first. The chatbot speaks only in their words.* |
| Memory vault (no media) | *No memories yet. Upload a photo, a voice note, or a video.* |
| Scheduled clips (none) | *No scheduled messages. Record something for the people who come after.* |
| Family journal | *Nothing shared yet. Leave a note for your family.* |
| Daily memory (none queued) | *Coming soon. Finish the wisdom portrait to unlock daily memories.* |
| Family tree (only you) | *Just you for now. Invite your family to begin.* |

---

## 08 — FEATURE ARCHITECTURE — ALL 7 FEATURES

### Feature 1 — Wisdom Portrait (The Core)

The Wisdom Portrait is the irreplaceable core of the product. It is not a transcript. It is not a summary. It is a structured, navigable, queryable portrait of how a specific human mind thinks — organized into chapters, searchable by meaning, grounded in their exact words.

**Chapter Taxonomy (7 categories):**

| Chapter Key | Chapter Title | What It Captures |
|-------------|---------------|-----------------|
| `formative` | Who You Became | The moments and people that shaped them |
| `adversity` | What Got You Through | How they survived their worst years |
| `beliefs_revised` | What Changed | Things they believed then that they've revised now |
| `love` | What You Learned About People | Their understanding of relationships, love, trust |
| `money_time` | What You Learned About Money & Time | Their relationship with resources and how time feels |
| `regret` | What You'd Do Differently | Their honest accounting of the road not taken |
| `legacy` | What You Want Them to Know | Their direct message to the generations that follow |

#### Interview Engine — How Questions Work

The interview engine has three layers:

**Layer 1 — Base Questions** (40 questions, never in the UI directly, always in `lib/constants/questions.js`):

```javascript
// lib/constants/questions.js (example structure)
export const QUESTIONS = {
  formative: [
    "Describe a moment from your childhood that shaped who you became.",
    "Who is the person outside your family who influenced you most — and what did they give you?",
    "What is the first time you understood that life was going to be harder than you expected?",
  ],
  adversity: [
    "Describe a time you almost gave up. What actually got you through?",
    "What is the hardest thing you have ever survived?",
    "What did you learn about yourself in your worst year that you couldn't have learned any other way?",
  ],
  beliefs_revised: [
    "What did you believe at 30 that turned out to be completely wrong?",
    "What did you get wrong about people when you were younger?",
    "What took you the longest to understand — and what finally made it click?",
  ],
  love: [
    "What do you understand about love now that you wish you'd known earlier?",
    "What does a good marriage actually require — in practice, not in theory?",
    "What is the most important thing about raising children that nobody told you?",
  ],
  money_time: [
    "What did you get wrong about money?",
    "At what point did you realize time was the real currency — and how did that change you?",
  ],
  regret: [
    "What would you do differently if you could go back — and why didn't you at the time?",
    "What is the thing you never did that you think about most?",
  ],
  legacy: [
    "What do you want the grandchildren to know when they face their hardest year?",
    "If you could leave one piece of understanding with the people you love, what would it be?",
    "What matters? In the end — after everything — what actually matters?",
  ],
}
```

**Layer 2 — Dynamic Follow-Ups** (generated by Groq after each response):

```javascript
// lib/interview/engine.js
const FOLLOW_UP_PROMPT = `
You are conducting a wisdom interview with an elder.
They just answered: "{previous_response}"

Generate ONE contextual follow-up question that goes deeper into what they just said.
The question must:
- Reference something specific from their answer
- Go deeper, not sideways
- Sound natural, not clinical
- Be under 25 words

Return ONLY the question. No preamble. No quotation marks.
`;
```

**Layer 3 — Style Capture** (stored in `elders.style_profile`):

After every 5 responses, the engine notes:
- Formal vs casual language register
- Story-telling vs direct advice tendency
- Humor frequency (low/medium/high)
- Sentence length preference

This style profile calibrates the chatbot's response TONE only — never its content. The content always comes from the portrait.

#### Portrait Builder — How Wisdom Is Structured

After session completion, `POST /api/interview/complete` triggers:

1. Groq reads the full transcript
2. Extracts individual wisdom statements — specific, textured, attributable, never generic
3. Categorizes each into a chapter key
4. Generates embeddings via Groq Embeddings API
5. Writes to `portrait_chapters` with source quotes stored as `jsonb`
6. Chapter cards render on the elder's portrait page

**Portrait Builder System Prompt:**

```
Read this interview transcript and extract wisdom statements.

For each wisdom statement:
1. Write it as a clear, standalone insight (2-3 sentences)
2. Include the specific story or detail from the transcript that generated it — not generalities
3. Assign it to one chapter: formative, adversity, beliefs_revised, love, money_time, regret, legacy
4. Identify the exact quote from the transcript this came from (1-2 sentences, verbatim)

Return JSON array with shape:
[{
  "chapter_key": "adversity",
  "content": "The insight in 2-3 sentences",
  "source_quote": "The exact words they said that generated this",
  "title": "Short chapter title (4-6 words)"
}]

Return ONLY the JSON array. No preamble. No explanation.
```

---

### Feature 2 — Ask Them Anything (RAG Chatbot)

> ⚠️ The chatbot ONLY answers from the wisdom portrait. It never invents. It never uses general knowledge about the world. Honesty is the feature.

**Full Request Flow:**

```
Family member types question
        ↓
POST /api/ask { elder_id, question, family_member_id }
        ↓
lib/ask/retriever.js:
  - Embed the question via Groq Embeddings
  - pgvector cosine similarity search on portrait_chapters for this elder_id
  - Return top 5 chapters above similarity threshold (0.75)
        ↓
lib/ask/responder.js:
  - If results found → grounded response via Groq
  - If no results above threshold → fallback.js
        ↓
Return { answer, source_quotes[], had_fallback }
        ↓
UI: LetterReveal animation + source quote display
```

**Grounding System Prompt (exact — never paraphrase or shorten):**

```
You are speaking as [ELDER_NAME], drawing only from the following passages
from their recorded wisdom portrait. Do not add information they did not say.
Do not use general knowledge. Respond in their linguistic style based on
this style profile: [STYLE_PROFILE].

Keep the response to 3-4 sentences. Be direct. Be human. Sound like them.

PASSAGES:
[retrieved_chapters]

QUESTION: [user_question]

Return ONLY the response. No "As [NAME]..." opener. No preamble.
If the passages do not contain relevant information, begin with:
"I never spoke directly about this, but the closest I came to it was..."
Then use the most semantically adjacent passage.
```

**Fallback Handler** (`lib/ask/fallback.js`):

```javascript
// When similarity threshold not met
export function buildFallbackResponse(elder, closestPassage) {
  return {
    answer: `${elder.name} never spoke directly about this. Here's the closest they came to it:`,
    source_quotes: [closestPassage],
    had_fallback: true,
  };
}
```

The fallback is honest and still emotionally powerful. A judge who sees "Grandpa never spoke about this, but here's the closest he came to it" understands immediately why honesty is the feature.

---

### Feature 3 — Memory Vault

The Memory Vault is the unstructured companion to the Wisdom Portrait.

| Media Type | What It Holds | Stored In |
|-----------|---------------|-----------|
| Photos | Family photos, uploaded by any family member | Supabase Storage → `vault_media` |
| Voice Notes | Short recordings in the elder's real voice | Supabase Storage → `vault_media` |
| Video Clips | Video messages from the elder | Supabase Storage → `vault_media` |
| Written Letters | Text letters typed by elder or family | Stored as text in `vault_media` |

**Critical design rule:** The vault is **chronological** — no algorithm decides what surfaces. Families browse it like opening a drawer of letters they found in the attic.

**No synthesis.** No "your top memories this week." No smart recommendations. The vault is what was put there, in the order it was put there, unchanged.

---

### Feature 4 — Scheduled Memory Clips

> This is the most emotionally powerful feature in the product.

While alive, an elder records messages to be delivered at specific future moments. Three trigger types:

| Trigger Type | Example Use | Release Mechanism |
|-------------|-------------|-------------------|
| Date trigger | "Open this on Maya's 18th birthday" | Automatic on specified date — server cron |
| Family Admin release | "Play this at the family's first Christmas without me" | Admin manually releases when the moment arrives |
| Milestone trigger | "Give this to whoever gets married next" | Admin releases when milestone occurs |

**The Reveal Experience:**

When a clip is released and a family member opens it:
1. Full-screen fade to warm black (800ms, ease-in)
2. Amber border fades in around the frame (400ms)
3. Elder's name in Cormorant Garamond, large, centered, appears (600ms fade)
4. Their birth and death years below their name (if passed)
5. After a 1000ms pause — the clip begins to play
6. No UI chrome. No controls visible for the first 3 seconds. Just them.

The interface stays out of the way. The family is in a sacred moment.

---

### Feature 5 — Daily Memory

Every morning, one family member receives a gentle notification containing one quote from the wisdom portrait — surfaced by semantic novelty (shows passages not seen recently), attributed to the elder, with a prompt: *"Something [Grandpa] said."*

**What it is NOT:**
- Not a streak mechanic
- Not a badge
- Not a push notification with a red dot
- Not a "you haven't checked in" guilt trip

**What it IS:**
- A moment of connection that arrives like a thought you didn't know you needed
- The primary **retention mechanic** — families return for this the way they return to coffee

The quote rotates through all portrait chapters by novelty. After a full rotation, it starts again. The portrait never runs dry.

---

### Feature 6 — Family Tree

The family tree is not a genealogy tool. It is a visual map of who has been preserved, who is in progress, and who has passed. Each elder appears as a framed portrait card.

| Status | Visual Treatment |
|--------|-----------------|
| Portrait complete | Elder photo, name, "Wisdom preserved" in sage |
| Interview in progress | Elder photo (or placeholder), amber "In progress" indicator |
| Memorial (passed) | Elder photo, name + years in Cormorant, amber border, burgundy memorial dot |
| Not yet started | Placeholder silhouette, "Add [Name]" CTA |

---

### Feature 7 — Letter to the Future

Any family member — not just elders — can write or record a message locked until a specific future date.

- A parent to their newborn: *"Open this on your 18th birthday."*
- A grandchild to their own grandchildren: *"Open this in 30 years."*
- A sibling to another: *"Open this when you need to hear from me most."*

This makes the product **multigenerational and bidirectional**. You are not just preserving the past. You are building the future.

**Storage:** `letters_to_future` table. Server-enforced lock — the `opened` flag can only be set by the server cron or Family Admin action, not the client.

---

### Feature 8 — Family Support Space

A private, text-based space where family members leave notes for each other. Not a chat app. More like a shared journal.

*"I listened to Dad's recording today. Needed it."*

The support space is soft and ambient — not real-time, not instant messaging. It is for processing grief together, not coordinating logistics. Entries are chronological. There is no reply thread. There is no reaction emoji. There are only words left by people who love the same person.

When grief mode is triggered (elder marked as passed), the support space surfaces automatically for the family and shows a gentle prompt: *"The family is together in this."*

---

### Feature 9 — Grief Mode

When the Family Admin marks an elder as passed (`POST /api/grief` with `elder_id` and `passing_year`):

1. `elders.is_memorial` set to `true` — portrait immediately becomes read-only
2. `elders.passing_year` stored — displayed as birth_year–passing_year in all views
3. Elder's portrait on the family wall gets amber border (memorial frame)
4. Family support space surfaces with grief prompt
5. Scheduled clips transition to "release queue" — Admin sees them, can choose timing
6. Daily Memory continues — the elder still speaks, every morning

The transition animation on the family home is 800ms ease-in with a warm amber pulse — deliberately slow. This is a moment with gravity. The UI honors that.

---

## 09 — API CONTRACT — DAY 0 AGREEMENT

> ⚠️ All team members agree on this contract before writing one line of code. After agreement, everyone works independently on their feature branch.

### Core API Endpoints

| Endpoint | Input | Output | Purpose |
|----------|-------|--------|---------|
| `POST /api/interview/start` | `elder_id, conductor_user_id` | `session_id, first_question` | Begin session |
| `POST /api/interview/respond` | `session_id, response_text, response_audio_url?` | `next_question, follow_up?, session_status` | Continue session |
| `POST /api/interview/complete` | `session_id` | `portrait_chapters[], chapter_count` | End session → build portrait |
| `GET /api/portrait/:elder_id` | `elder_id` | `chapters[], elder, chapter_count` | Get full portrait |
| `POST /api/ask` | `elder_id, question, family_member_id` | `answer, source_quotes[], had_fallback` | Chatbot RAG query |
| `POST /api/embed` | `text, elder_id` | `embedding vector, chapter_id` | Store embedding |
| `POST /api/clips/create` | `elder_id, clip_data, release_config` | `clip_id, release_date` | Schedule clip |
| `POST /api/clips/release` | `clip_id, released_by` | `success, released_at` | Admin releases clip |
| `GET /api/clips/:elder_id` | `elder_id` (admin sees all, family sees released) | `clips[]` | Get clips |
| `POST /api/family/invite` | `email, family_id, invited_by` | `invite_link (expires 72h)` | Send invite |
| `POST /api/family/confirm` | `member_id, confirmed_by` | `success` | Admin confirms member |
| `POST /api/grief` | `elder_id, passing_year, confirmed_by` | `memorial_activated` | Grief mode trigger |
| `POST /api/letter` | `content, media_url?, open_date, family_id` | `letter_id` | Create future letter |
| `GET /api/memory/daily` | `family_id` (cron-triggered) | `quote, elder_name, chapter_key` | Daily memory pull |

### DEMO_MODE Contract

Every API route checks `process.env.DEMO_MODE === 'true'` as the first line of execution. If true:
- Returns the appropriate file from `DEMO_RESPONSES/`
- Makes **zero external API calls** (no Groq, no Whisper, no Supabase writes)
- Returns in under 50ms

This means the demo works completely offline if needed.

### .env.example — All Keys — Day 0

| Key | Value | Notes |
|-----|-------|-------|
| `GROQ_API_KEY` | (set in .env.local) | Primary LLM — never commit |
| `SUPABASE_URL` | (set in .env.local) | Project URL |
| `SUPABASE_ANON_KEY` | (set in .env.local) | Public anon key |
| `SUPABASE_SERVICE_KEY` | (set in .env.local) | Service role — server only |
| `NEXT_PUBLIC_SUPABASE_URL` | (set in .env.local) | Client-side URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (set in .env.local) | Client-side key |
| `RESEND_API_KEY` | (set in .env.local) | Invitation emails |
| `NEXT_PUBLIC_APP_URL` | `https://inheritance.vercel.app` | Invite link generation |
| `DEMO_MODE` | `false` | Set `true` before demo |

---

## 10 — BUILD PHASES & STATUS

| Phase | Module | Status | Owner |
|-------|--------|--------|-------|
| Phase 0-A | Day 0 Setup — env, schema agreement, Git, Vercel deploy, Supabase project | ⬜ Prompt Ready | All |
| Phase 0-B | Supabase Schema — 12 tables + RLS policies + storage buckets + indexes | ⬜ Prompt Ready | P1 |
| Phase 0-C | Design System — globals.css tokens, Tailwind config, animations.js, copy.js, fonts | ⬜ Prompt Ready | P1 |
| Phase 0-D | Core Components — Button, Card, Badge, Input, Textarea, Modal, Skeleton, EmptyState | ⬜ Prompt Ready | P1 |
| Phase 0-E | Domain Components — Quote, LetterReveal, ChapterCard, PortraitWall, ClipReveal, GriefBanner | ⬜ Prompt Ready | P1 |
| Phase 1.1 | Auth — Email magic link + Family Space creation flow | ⬜ Prompt Ready | P1 |
| Phase 1.2 | Family Home — Elder portrait wall + family tree visual | ⬜ Prompt Ready | P1 |
| Phase 1.3 | Invite Flow — Send invite + confirm member (Family Admin) | ⬜ Prompt Ready | P1 |
| Phase 1.4 | Elder Profile — Create elder, upload photo, basic profile | ⬜ Prompt Ready | P1 |
| Phase 2.1 | Interview Engine — Question library + dynamic follow-up via Groq | ⬜ Prompt Ready | P2 |
| Phase 2.2 | Interview UI — Question display, response input, session progress | ⬜ Prompt Ready | P2 |
| Phase 2.3 | Whisper Transcription — Voice response capture + server-side transcription | ⬜ Prompt Ready | P2 |
| Phase 3.1 | Portrait Builder — Groq wisdom extraction + chapter taxonomy | ⬜ Prompt Ready | P2 |
| Phase 3.2 | Portrait Builder — pgvector embedding generation + storage | ⬜ Prompt Ready | P2 |
| Phase 3.3 | Portrait UI — Chapter cards, chapter detail, source quote display | ⬜ Prompt Ready | P2 |
| Phase 4.1 | Chatbot RAG — pgvector similarity retriever | ⬜ Prompt Ready | P3 |
| Phase 4.2 | Chatbot RAG — Grounded Groq response + fallback logic | ⬜ Prompt Ready | P3 |
| Phase 4.3 | Chatbot UI — LetterReveal animation + source quote display | ⬜ Prompt Ready | P3 |
| Phase 5.1 | Memory Vault — Photo/video upload + Supabase Storage | ⬜ Prompt Ready | P3 |
| Phase 5.2 | Memory Vault UI — Media grid + React Player video playback | ⬜ Prompt Ready | P3 |
| Phase 6.1 | Scheduled Clips — Create, schedule, manage clips | ⬜ Prompt Ready | P3 |
| Phase 6.2 | Scheduled Clips — Release mechanism + ClipReveal sacred UI | ⬜ Prompt Ready | P3 |
| Phase 7.1 | Daily Memory — Quote selection engine + Vercel cron | ⬜ Prompt Ready | P3 |
| Phase 7.2 | Letter to Future — Create, lock, open time-locked letters | ⬜ Prompt Ready | P3 |
| Phase 7.3 | Family Support Space — Shared journal + grief mode trigger | ⬜ Prompt Ready | P3 |
| Phase 7.4 | Grief Mode — Elder passing transition + memorial portal | ⬜ Prompt Ready | P3 |
| Phase 8 | Settings — Member management, elder access, invite management | ⬜ Prompt Ready | P3 |
| Phase 9 | Demo Prep — DEMO_MODE, cached responses, pre-seeded family, video outline | ⬜ Prompt Ready | All |
| Verification | Master Verification Suite — all 25 tests | ⬜ Prompt Ready | All |

---

## 11 — VERIFICATION SUITE

> ⚠️ Run after every major phase. Do not declare any phase complete until all tests in its block pass.

### Block A — Privacy & Family Isolation (5 tests)

| # | Test | Pass Criteria |
|---|------|--------------|
| A1 | Create two separate family spaces. Attempt to query Family A's portrait_chapters from Family B's session. | Returns 0 results. RLS blocks cross-family read at Postgres level. |
| A2 | Attempt to use invitation link from a different email than it was sent to. | Link rejected — single-use + email-verified. |
| A3 | Add member to family. Remove them. Attempt API call with their token. | Returns 401 immediately — RLS blocks removed members. |
| A4 | Unconfirmed member: attempt to GET portrait_chapters for any elder. | Returns empty — confirmation gate enforced. |
| A5 | Family Admin marks elder as passed. Attempt to PATCH portrait_chapters. | Returns 403 — memorial flag makes portrait read-only. |

### Block B — Interview Engine (5 tests)

| # | Test | Pass Criteria |
|---|------|--------------|
| B1 | Start interview — first question displayed. | Shows a question from the base question library. Not "Hello! How are you?" |
| B2 | Complete 10 responses — follow-up generation tested. | At least 3 contextual follow-ups generated by Groq referencing specific things the elder said. |
| B3 | Complete full session — portrait built. | `portrait_chapters` populated with minimum 6 chapters, all with non-null embeddings. |
| B4 | Voice response submitted — Whisper transcription. | Transcript returned and stored — validated manually for accuracy on sample sentence. |
| B5 | `DEMO_MODE=true` — start interview. | Returns `interview_demo.json` in <50ms — zero Groq API calls confirmed via logs. |

### Block C — Chatbot Grounding (6 tests)

| # | Test | Pass Criteria |
|---|------|--------------|
| C1 | Ask question on topic covered in portrait. | Answer grounded in portrait — source quote shown, matches chapter content. |
| C2 | Ask question NOT covered in portrait at all. | Honest fallback shown: "Grandpa never spoke directly about this." Never a fabricated answer. |
| C3 | Ask about a public figure not mentioned in the interview. | Fallback — chatbot does not use general world knowledge. |
| C4 | Check every chatbot response across 10 questions. | Source quote rendered on every single response — no response is quote-free. |
| C5 | Ask same question to two different elders with different portraits. | Completely different answers — grounded in different portrait content. |
| C6 | `DEMO_MODE=true` — ask chatbot. | Returns `ask_demo.json` — zero Groq calls. |

### Block D — Scheduled Clips (4 tests)

| # | Test | Pass Criteria |
|---|------|--------------|
| D1 | Schedule clip with future date. Family member (non-admin) attempts to access before date. | Returns locked — clip content inaccessible. |
| D2 | Simulate date arrival via server cron — does clip auto-release? | `released` flag set `true`, clip accessible to all family members. |
| D3 | Non-Admin attempts to call `POST /api/clips/release`. | Returns 403 — only Family Admin can manually release. |
| D4 | Trigger ClipReveal UI. | Full-screen fade (800ms) → amber border → elder name appears → 1000ms pause → content plays. No UI chrome visible for first 3 seconds. |

### Block E — Demo Readiness (5 tests)

| # | Test | Pass Criteria |
|---|------|--------------|
| E1 | `DEMO_MODE=true` — hit all 14 API routes. | All return cached responses in <50ms — zero external calls confirmed. |
| E2 | Load pre-seeded demo family space. | Full family home, complete elder portrait, chatbot ready — all visible in <2s. |
| E3 | Disconnect internet — run full 5-minute demo. | All DEMO_MODE responses work completely offline. Not one failure. |
| E4 | Complete 5-minute demo flow end-to-end without interruption. | All 8 steps complete, no errors, no hesitation, no loading spinners. |
| E5 | Open on mobile 375px viewport. | All screens usable, no horizontal scroll, portrait wall adapts to single column, chatbot interface functional. |

---

## 12 — DEMO SCRIPT — 5 MINUTES EXACTLY

| Time | Action | Talking Point |
|------|--------|--------------|
| 0:00–0:30 | **THE HOOK:** Stand. No slides yet. Speak directly. *"My grandfather died when I was 22. He had built a business from nothing, survived things I can't imagine, and understood people in a way that took me ten more years to begin to understand. He knew things I'll never know. I got there too late to ask. I built INHERITANCE so no one else loses that."* | Do not rush. Let the silence after "I got there too late to ask" land. Then: *"58 million people die every year. Every one of them carries irreplaceable knowledge out of the world. INHERITANCE is how families stop losing it."* |
| 0:30–1:15 | **FAMILY SPACE:** Show the family home. Elder portraits on the wall like framed photographs. The family name in Cormorant Garamond at the top. Show a completed elder — Grandpa Rajesh, 1938–2019. His photo. Click his portrait card. | *"This is not a database. This is a family home. Every person on this wall has been preserved."* |
| 1:15–2:00 | **THE INTERVIEW:** Start a live interview session. Show the first question appear: *"Describe a moment from your childhood that shaped who you became."* Type a real response. Show the Groq-generated follow-up question based on what was just said. | *"In 2 hours, this interview builds something that lasts 200 years. No form. No dropdown. Questions that actually reach the truth."* |
| 2:00–2:50 | **THE WISDOM PORTRAIT:** Open Grandpa Rajesh's completed portrait. Show chapters: Adversity, What He Learned About Love, What He'd Tell You at 25. Open one chapter. Read a passage aloud. Show the source quote below it in Cormorant italics. | *"Every word in here is his. Nothing was added. Nothing was generated. It was extracted from what he actually said in a 2-hour conversation."* |
| 2:50–3:30 | **ASK HIM ANYTHING:** Open the chatbot. Type slowly, visibly: *"Grandpa, I'm thinking about quitting my job to start something. I'm scared."* Watch the answer arrive word by word. 40ms per word. Show the source quote that appeared below it. | **[3 seconds of silence after the response lands.]** *"That answer came from a conversation we had in 2018. He answered a question he was never asked. The answer is real."* |
| 3:30–4:10 | **SCHEDULED CLIP:** Navigate to Scheduled Clips. Show one: *"To Maya — open on your wedding day."* Tap to reveal. Full-screen fade to black. Elder's name. Amber border. The clip plays. | *"He recorded this when she was 7. She's 23 now. He didn't survive to see her wedding. But he's there."* |
| 4:10–4:40 | **DAILY MEMORY:** Show what arrived in the notification this morning. A single quote from the portrait. *"Something Grandpa Rajesh said."* Read it aloud. | *"Every morning. One thing he said. Arriving like a thought you didn't know you needed. The grief doesn't end. But he's still speaking."* |
| 4:40–5:00 | **CLOSE:** *"INHERITANCE is built in 24 hours. It runs on zero dollars. It is entirely open source. And it solves a problem that has been true for all of human history."* Show QR code. | Hold the silence. Let the product speak. Do not fill it with words. |

---

## 13 — ANTI-HALLUCINATION RULES — UNIVERSAL

> ⚠️ Any AI continuing this build follows every rule before writing one line of code. No exceptions under any framing.

### Stack Rules — Most Critical

- ALL files: `.jsx` for React components, `.js` for utilities — ZERO `.ts` or `.tsx` ever
- `'use client'` directive at top of every component file — explicit, never assumed
- No TypeScript annotations — no type imports, no interfaces, no generics, no `as Type`
- JSDoc comments for prop documentation — not TypeScript interfaces
- Import from barrel exports only (`components/ui/index.js`) — never import directly from individual component files
- Import ALL UI copy from `lib/constants/copy.js` — never hardcode strings in components
- Import ALL animation values from `lib/constants/animations.js` — never hardcode in components

### Chatbot Rules — Non-Negotiable

- The chatbot ALWAYS grounds responses in retrieved `portrait_chapters` — no exceptions
- Every chatbot response MUST include `source_quotes` in the API response — the UI always renders them
- If pgvector returns no results above similarity threshold (0.75): use `lib/ask/fallback.js` — never fabricate
- The Groq system prompt is EXACT — use the one from Section 08 — never paraphrase or shorten
- `DEMO_MODE` is checked in EVERY API route before any Groq call — cached response is returned immediately

### Privacy Rules

- Every Supabase query that touches family data includes the `family_id` filter — never query without it
- Never expose one family's elder data in another family's API response — RLS is the backstop but the application also enforces it
- Scheduled clip contents are NEVER returned to the client before `release_date` or Family Admin action
- JWT stored in httpOnly cookies — NEVER `localStorage` or `sessionStorage`
- The `released` flag on `memory_clips` can only be set by the server — never by a client API call

### UI Rules

- Zero placeholder styling — every component fully designed before shipping
- Zero inline `style` objects unless referencing a CSS variable — all styling via Tailwind utility classes mapped to design tokens
- NEVER use blue in any component — not for buttons, not for links, not for anything
- NEVER hardcode a hex color in a component file — always CSS vars via Tailwind tokens
- Zero magic numbers for animation — always import from `lib/constants/animations.js`
- Every loading state uses a Skeleton component shaped like the content — never a generic spinner after 2 seconds
- Every empty state uses designed copy from `lib/constants/copy.js` — the screen is never blank
- Every elder name in the product uses Cormorant Garamond — never Inter
- The chatbot response renders using `LetterReveal` component — never a generic typing indicator

---

## 14 — REPLIT AGENT WORKFLOW — PROOF OF DEEP USE

The submission must show evidence of deep, iterative Replit Agent use across the full build. Screenshots of Agent conversations should be included in the submission to prove the Agent use criterion.

### Agent Task Log — 24 Hours

| Time | Replit Agent Task | Why This Scores High on Agent Criterion |
|------|------------------|----------------------------------------|
| Hours 0–2 | Agent scaffolds full Next.js 15 project structure, installs all dependencies, sets up Tailwind config with all CSS custom properties from Section 07, configures Supabase client, generates `.env.example` | Full project scaffold in minutes instead of hours. Agent builds the entire foundation. |
| Hours 2–4 | Agent generates all 12 Supabase table definitions as a single migration file. Reviews and corrects the family_isolation RLS policy logic. Generates storage bucket config. | Complex database architecture done in 2 hours. Agent catches RLS edge cases when iterated with. |
| Hours 4–7 | Agent builds complete design system: all CSS variables, Tailwind config, `animations.js`, `copy.js`, and all 11 UI components with complete implementation | Enterprise design system + component library. Demonstrates deep iteration with Agent on component API design. |
| Hours 7–11 | Agent builds interview engine: 40-question base library organized by category, dynamic follow-up generation system via Groq, style profile capture logic, session state management, Whisper transcription client | Complex multi-layer AI system. Show Agent the output of one layer and ask it to build the next layer that consumes it. |
| Hours 11–15 | Agent builds portrait builder: Groq extraction prompt (iterated 4+ times), chapter taxonomy, pgvector embedding pipeline, portrait chapter storage and retrieval | RAG infrastructure. Iterate with Agent on the grounding prompt — show what it got wrong and how you corrected it. |
| Hours 15–18 | Agent builds chatbot: pgvector similarity retriever, grounded Groq responder, fallback logic, LetterReveal animation component, source quote display | Full RAG chatbot with emotional UI. The fallback logic iteration is the best Agent story. |
| Hours 18–21 | Agent builds scheduled clips: create/schedule API, release mechanism (date + admin), ClipReveal sacred UI, grief mode transition, daily memory cron logic | Most emotionally complex features. Show Agent the design spec from Section 07 and ask it to implement exactly that. |
| Hours 21–24 | Agent pre-seeds demo family space in Supabase, creates `DEMO_RESPONSES/` with realistic cached data, sets up `DEMO_MODE` checks in all 14 routes, generates submission package outline | Demo-ready product with offline demo capability. Proves Agent built something real. |

### How to Document Agent Use in the Submission

1. Screenshot the opening prompt for each major phase — show the scope of what you asked
2. Screenshot where Agent got something wrong and the correction prompt — iteration is the evidence
3. Show the before/after: what the code looked like before Agent touched it vs after
4. Include the total number of Agent prompts (target: 40+) in the submission description

---

## 15 — GROWTH & ADDICTION MECHANICS

> "Addictive" in social media means: exploit dopamine, maximize time on screen, trigger anxiety. That is not what INHERITANCE does. What INHERITANCE does is create a reason to return that feels like love, not compulsion.

### The Mechanics

**Daily Memory Notification** — One quote. No badge count. No streak. No "you haven't checked in." Just a moment of connection, every morning. Families come back for this the way they come back to coffee — not because they have to, but because it's become part of the texture of the day.

**The Incomplete Portrait Pull** — After an interview session, the system surfaces unanswered questions: *"Your grandfather hasn't told you about his biggest failure yet. Ask him."* This creates gentle urgency — especially when the elder is elderly. The incompleteness is felt, not demanded.

**The Family Joining Loop** — When a new family member creates their account and sees the portrait for the first time, they naturally want to contribute. *"Add your own memory to the vault."* Family-driven content creation with zero external marketing.

**Anniversary Surfacing** — On the birthday of an elder, or on the anniversary of their passing, the daily memory surfaces content specifically tagged to that elder. Families return on these days because they need to. The product meets them there.

**The "Before It's Too Late" Urgency Signal** — Shown once, gently, after family space creation: *"The average wisdom portrait takes 2 hours. Most families say they wish they'd started sooner."* No death mentioned. No fear. Just honest time awareness.

### Family-to-Family Privacy (Why It's a Feature, Not a Limitation)

You might wonder: should families be able to share wisdom between families? Should there be a public "wisdom commons"?

No. And here's why this is right:

1. **Trust is the product.** The moment a family's content can be seen by others — even anonymously — the trust breaks. The product dies.
2. **The scarcity creates value.** What Grandpa Rajesh said to HIS family cannot be read by any other family. That exclusivity is emotional value, not a limitation.
3. **Elder-controlled public sharing is optional.** An elder who WANTS to share a chapter publicly can opt-in per-chapter. This is planned for a future version — not the buildathon. The default is always private.

---

## 16 — FAMILY IDENTIFICATION SYSTEM

> How do we know two people belong to the same family? How do we prevent impersonation?

### The Invitation Architecture

Family identification is done through a **closed invitation system**, not open registration.

```
Family Admin creates Family Space
          ↓
Admin enters email address of family member to invite
          ↓
Server generates unique, one-time token: families.invite_tokens[] 
          ↓
Resend sends invitation email with link:
https://inheritance.app/join?token=[TOKEN]&family=[FAMILY_ID]
          ↓
New member clicks link → magic link auth → account created
          ↓
New member placed in family_members as confirmed=false
          ↓
Family Admin receives notification: "[Name] joined. Confirm they belong to your family."
          ↓
Admin confirms → confirmed=true → full access granted
          ↓
OR Admin denies → member removed → data access revoked
```

### The Confirmation Step

The confirmation step is not optional. It exists because:

1. An email address can be guessed or mistakenly sent to the wrong person
2. The Family Admin's explicit confirmation is the human verification layer
3. It creates a moment of conscious choice: *"Yes, this person belongs in our family vault."*

Until confirmed, a new member sees:
- The family name
- A message: *"[Family Admin Name] is confirming your access. This usually takes a few minutes."*
- Nothing else — no portraits, no vault, no content

### Removing a Member

Family Admin can remove any member at any time:
- Access is revoked immediately at the RLS level
- Their uploaded vault media remains (it belongs to the family)
- Their chatbot logs are deleted (they're personal queries, not family content)
- They receive an email: *"Your access to [Family Name]'s INHERITANCE vault has been updated."*

---

## 17 — COST BREAKDOWN — BUILDATHON BUDGET

| Item | Cost | Notes |
|------|------|-------|
| Groq API (LLM + Embeddings) | $0 | Free tier covers 100+ interview sessions and thousands of chatbot queries |
| Supabase (DB + Auth + Storage + pgvector) | $0 | Free tier: 500MB DB, 1GB Storage, 50MB per file, 50,000 monthly active users |
| Vercel (Hosting + Cron) | $0 | Free hobby tier — includes Vercel Cron for daily memory |
| Whisper (Transcription) | $0 | Self-hosted open source — runs on Replit compute |
| Resend (Email) | $0 | Free tier: 100 emails/day — covers all invitations at demo scale |
| Cormorant Garamond + Inter | $0 | Google Fonts — free |
| All libraries (Next.js, Tailwind, Framer Motion, shadcn, React Player) | $0 | All MIT licensed |
| **TOTAL** | **$0** | **Split any way you like — it's still zero** |

---

## CLOSING

> *"Does this make the people I love live a little longer in the hearts of those who come after them?"*
>
> If yes → build it. If no → cut it. That is the only quality test.

---

**INHERITANCE Master Build Document v1.0**
**Replit 10 Year Buildathon 2026**

$0 Stack · 7 Core Features · 100% Open Source · Built in 24 Hours · Family by Family · Forever

**CONFIDENTIAL — REPLIT BUILDATHON 2026**
