# COGNITO — Project Brief & Architecture Specification

**Official Tagline:** "Learn Smarter. Think Deeper."  
**Product Name:** COGNITO (never display "StudySync" anywhere)

---

## 1. Product Overview

COGNITO is a futuristic AI-powered learning platform. A student uploads a document (`PDF`, `DOCX`, `PPTX`, `TXT`, or pasted text up to 20 MB) and COGNITO turns it into structured, bilingual study material.

**Core flow:** `upload -> extract and analyse -> choose a tool -> generate -> save to library -> track progress`

---

## 2. The Five Core Tools (Grounded Strictly in the Uploaded Document)

1. **Voice generation (Urdu and English):** Turns the document, a selected section, or the summary into spoken audio. Language switch (Urdu / English), automatic language detection, optional translation of the text before speaking. Player with play/pause, seek, speed `0.75x` to `2x`, download, section-by-section playback, and current-sentence highlight. Urdu text renders right-to-left in a Nastaliq-friendly font (`Noto Nastaliq Urdu`). Long text is split into sentence-safe chunks and generated audio is cached.
2. **Flash cards:** Front/back cards generated from the document (10, 20, or 30 cards, difficulty selectable). Smooth 3D flip animation, "Know it" / "Review again" buttons, simple Leitner-style spaced repetition (boxes 1–5), shuffle, edit, manual add, delete, export.
3. **Quiz generation:** Mixed question types (multiple choice, true/false, fill-in-the-blank, short answer). Configurable question count (5, 10, 15, or 20) and difficulty, optional timer, instant feedback with explanation, AI-graded short answers, final score, weak topics, retry wrong questions, saved attempts.
4. **MCQ generator:** Dedicated multiple-choice generator: exactly four options A to D, exactly one correct answer, plausible distractors, explanation, topic tag, difficulty, source reference. Practice mode (instant feedback) and exam mode (results at the end, optional timer). Print and clean A4 PDF export (questions only or with answer key).
5. **Question and Answer creation:** Generates questions with model answers from the document: short answer, long answer, and conceptual questions, filterable by difficulty. Answers stay hidden until the student presses Reveal. Edit, delete, regenerate one question, copy all, and export (PDF and TXT).

**Supporting features:**
- **AI Summaries** (short, detailed, bullet points, key terms)
- **AI Tutor** (streaming chat grounded strictly in the uploaded document, with section/page reference chips, quick actions, Urdu/English RTL support)
- **Learning Analytics** & **History**

---

## 3. AI Grounding & Output Rules

- Generate ONLY from the uploaded document. If the document does not contain enough material, explicitly say so instead of inventing content.
- Every generated item carries a source reference (page or section) where possible.
- Output language is selectable: English or Urdu.
- All structured outputs (cards, quizzes, MCQs, Q&A, summaries) use strict JSON schemas validated with Zod. On invalid output, retry up to 2 times, then show a friendly error.
- Long documents are chunked and processed in steps (map-reduce over chunks) with visible progress. Never send secrets or other users' data to the model.

---

## 4. Information Architecture (Sidebar)

COGNITO logo at the top, then 9 navigation items:
1. Dashboard (`/dashboard`)
2. AI Document Analysis (`/analysis` — workspace for one document, with tabs: Summary · Q&A · Flashcards · Quiz · MCQs · Voice)
3. My Library (`/library`)
4. AI Tutor (`/tutor`)
5. Quiz Generator (`/quiz` — mode switch: Quiz / MCQ)
6. AI Summaries (`/summaries`)
7. Learning Analytics (`/analytics`)
8. Settings (`/settings`)
9. History (`/history`)

Also: `/login`, `/register`, `/design-system`, and responsive mobile navigation drawer (`360px` to `1920px`).

---

## 5. Design System Tokens

### Core Brand Palette (12 Core Colors + Status Muted Tokens)
- Main Background: `#020817` (`--bg-main`) — never pure black `#000000`
- Secondary Background: `#06142B` (`--bg-secondary`)
- Sidebar Background: `#081A35` (`--bg-sidebar`)
- Card Background: `#0B2042` (`--bg-card`)
- Primary Blue: `#075BEE` (`--blue-primary`)
- Electric Blue: `#147BFF` (`--blue-electric`)
- Neon Cyan: `#00D9FF` (`--cyan-neon`)
- Blue Glow: `#176BFF` (`--blue-glow`)
- Main Text: `#FFFFFF` (`--text-main`)
- Secondary Text: `#A7B8D0` (`--text-secondary`)
- Border: `#193A65` (`--border-subtle`)
- Success: `#21D6A0` (`--success`)
- Muted Error: `#E05263` (`--error-muted`)
- Muted Warning: `#FFB84D` (`--warning-muted`)

### Data Accent Palette (Used ONLY inside charts, tables, badges, tags, and page-header glows)
- `chart-1` Electric Blue: `#147BFF`
- `chart-2` Neon Cyan: `#00D9FF`
- `chart-3` Mint: `#21D6A0`
- `chart-4` Violet: `#8B5CF6`
- `chart-5` Pink: `#F472B6`
- `chart-6` Amber: `#FFB84D`
- `chart-7` Orange: `#FF8A3D`

### Typography, Components & Motion
- Typography: `Plus Jakarta Sans` everywhere for Latin UI/headings; `Noto Nastaliq Urdu` for Urdu RTL text.
- Cards: `#0B2042` background, `1px #193A65` border, `16px` radius, subtle blue shadow, smooth hover lift.
- Buttons: Primary electric-blue to neon-cyan gradient (`#147BFF -> #00D9FF`), white text, rounded, subtle glow. Secondary: transparent navy background, blue border, white text.
- Visuals: Custom glowing SVG illustrations stored in `/public/illustrations` and reusable `<CognitoLogo />` SVG component matching the official COGNITO brand mark.
- Accessibility: WCAG AA contrast, full keyboard navigation, visible focus rings, `prefers-reduced-motion` respected.

---

## 6. Tech Stack & Architecture

- **Frontend:** Next.js (App Router), TypeScript strict mode, Tailwind CSS, shadcn/ui themed primitives, Framer Motion, Recharts, Lucide icons.
- **Backend:** Next.js Route Handlers & Server Actions with a clean service layer (`src/services/*`). No business logic inside UI components.
- **Database:** Prisma 6 with SQLite (`prisma/dev.db`) for local development, PostgreSQL-ready schema. Auth.js v5 (`next-auth`) with email/password Credentials.
- **AI:** Google Gemini API (`@google/genai`), server-only via `AiService` (`GEMINI_API_KEY`, `GEMINI_MODEL`).
- **Voice:** `TtsProvider` interface with `EdgeNeuralTtsProvider` (`ur-PK-UzmaNeural` / `ur-PK-AsadNeural`, `en-US-AriaNeural` / `en-US-GuyNeural`) + optional Google Cloud TTS + browser `speechSynthesis` fallback.
- **Files:** Validate type and size (max 20 MB), extract text on server (`pdf-parse` / `mammoth` / `jszip` PPTX XML / UTF-8 TXT), keep original and extracted text, detect language (`en` / `ur`), chunk with page/slide references.

---

## 7. Data Model

`User`, `Document`, `DocumentChunk`, `Summary`, `FlashcardSet`, `Flashcard`, `Quiz`, `QuizQuestion`, `QuizAttempt`, `QASet`, `QAItem`, `AudioAsset`, `TutorMessage`, `ActivityLog`, `UserSetting`.
Every record belongs to a `userId`; every query is strictly scoped by `userId`.

---

## 8. Page-by-Page Charts, Tables & Accents (Section 9 Matrix)

| Page | Graphs | Tables | Page Accent |
|---|---|---|---|
| Dashboard | Study-time area chart (7d), progress rings (docs/quizzes/flashcards), activity bar chart, sparklines on stat cards | Recent Documents (name, type, language, date, status badge) | Electric Blue (`#147BFF`) & Cyan (`#00D9FF`) |
| My Library | Documents-by-type donut, uploads-per-week bars | Sortable documents list (name, type, language, pages, date, tags, status) | Violet (`#8B5CF6`) |
| AI Document Analysis | Key-topic frequency bars, section-length chart | Key terms (term, count, short definition) | Cyan (`#00D9FF`) |
| AI Summaries | Summary length vs original gauge, key-term bars | Saved summaries (document, mode, language, date) | Mint (`#21D6A0`) |
| Q&A tab | Difficulty split donut, question-type bars | Q&A set (question, type, difficulty, source) | Violet (`#8B5CF6`) |
| Flashcards tab | Cards per Leitner box (stacked bars), mastery ring, cards-due line | Card list (front, back, box, next review date) | Pink (`#F472B6`) |
| Quiz Generator | Score trend line, accuracy-by-topic radar, question-type donut | Past attempts (date, document, score, time, difficulty) | Amber (`#FFB84D`) |
| MCQ mode & tab | Score per attempt bars, topic accuracy horizontal bars, difficulty split | Review table (question, your answer, correct answer, result badge) | Orange (`#FF8A3D`) |
| Voice tab | Listening minutes bars, language split donut | Audio library (document, language, length, created) | Cyan (`#00D9FF`) to Blue (`#147BFF`) |
| AI Tutor | Questions-per-day bars, topics-asked donut | Conversations (document, topic, messages, date) | Violet (`#8B5CF6`) to Pink (`#F472B6`) |
| Learning Analytics | Study-time area, quiz average line, topic radar, streak heatmap calendar, tool-usage donut, weekly goal rings | Weak topics, most-studied documents | Blue (`#147BFF`) to Violet (`#8B5CF6`) |
| History | Activity-per-day bars | Full activity log with type badges in accent colours | Orange (`#FF8A3D`) |
| Settings | Storage-used bar, AI usage meter | Usage this month (tool, generations) | Electric Blue (`#147BFF`) |
