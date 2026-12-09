# COGNITO — Learn Smarter. Think Deeper.

COGNITO is a futuristic, bilingual (**English & Urdu RTL**) AI-powered learning platform built with **Next.js 15 (App Router)**, **TypeScript (strict mode)**, **Tailwind CSS**, **Prisma**, **Auth.js v5**, **Recharts**, **Framer Motion**, and **Google Gemini API**.

---

## Core Capabilities

1. **Document Ingestion Pipeline (`/library`, `/dashboard`)**
   - Supports **PDF** (`unpdf` page-by-page extraction), **DOCX** (`mammoth`), **PPTX** (`jszip` slide-by-slide XML extraction), **TXT**, and **Pasted Text** up to **20 MB**.
   - Automatic English vs Urdu (`ur`) detection, reading-time estimation, key-topic extraction, and chunking with page/slide source references.
   - Friendly error handling for scanned/image-only PDFs (OCR out of scope).
2. **AI Document Analysis Studio (`/analysis`)**
   - Unified workspace per document featuring **Summary**, **Q&A**, **Flashcards**, **Quiz**, **MCQs**, and **Voice** tabs.
   - Strictly grounded in the uploaded document (`AiService` with Zod-validated JSON schemas, retry up to 2 times, and map-reduce chunking for long documents).
3. **5 Core Study Tools**
   - **Voice Generation (Urdu & English):** Implements `TtsProvider` with **Microsoft Edge Neural TTS** (`ur-PK-UzmaNeural`, `ur-PK-AsadNeural`, `en-US-AriaNeural`, `en-US-GuyNeural`), optional Google Cloud TTS (`ur-IN-Wavenet-A`), SHA-256 content-hash audio caching, optional translation before speaking, `0.75x`–`2x` playback speed, sentence-by-sentence highlighting (`Noto Nastaliq Urdu` RTL), and automatic browser `speechSynthesis` fallback.
   - **3D Flashcards:** Interactive flip animation, Leitner Boxes 1–5 spaced repetition, Know It / Review Again, shuffle, manual card creation, and CSV export.
   - **Adaptive Quiz Generator (`/quiz`):** Mixed formats (`MCQ`, `TRUE_FALSE`, `FILL_BLANK`, `SHORT_ANSWER`), optional countdown timer, Practice & Exam modes, AI short-answer grading, and "Retry wrong questions only".
   - **Dedicated MCQ Generator:** Strict 4-option A–D validation, Practice & Exam modes, weak topic breakdown, and clean **A4 PDF Print** (questions-only or with answer key).
   - **Q&A Creation:** Short, long, and conceptual questions with hidden answers until Reveal, inline edit, single-item regeneration, and TXT/PDF export.
4. **AI Summaries (`/summaries`) & Grounded AI Tutor (`/tutor`)**
   - Short, detailed, bullet-point, and key-term summaries.
   - Streaming AI Tutor responses with `[Page X]` / `[Section Y]` citation chips, English/Urdu RTL support, and direct handoffs to Quiz & Flashcards.
5. **Analytics, History & Settings (`/analytics`, `/history`, `/settings`, `/design-system`)**
   - Every page implements its Section 9 Recharts visualizations, accessible sortable/CSV-exportable `DataTable`, and dedicated accent tokens.

---

## Local Setup & Run Instructions

1. **Install dependencies:**
   ```bash
   npm install
   ```
2. **Configure environment variables:**
   Copy `.env.example` to `.env` and fill in your secrets:
   ```env
   DATABASE_URL="file:./dev.db"
   AUTH_SECRET="your-random-32-character-secret"
   NEXTAUTH_URL="http://localhost:3000"
   GEMINI_API_KEY="your-google-gemini-api-key"
   GEMINI_MODEL="gemini-3.5-flash-lite"
   TTS_PROVIDER="edge"
   GOOGLE_CLOUD_TTS_KEY=""
   ```
3. **Push Prisma schema & seed Demo Data:**
   ```bash
   npx prisma generate
   npx prisma db push
   npm run db:seed
   ```
   Demo credentials: `demo@cognito.ai` / `Cognito2026!`
4. **Run the development server:**
   ```bash
   npm run dev
   ```
5. **Verify quality gates:**
   ```bash
   npm run lint
   npm run typecheck
   npm test
   npm run build
   ```

---

## Production Deployment (Vercel + Managed PostgreSQL)

1. Switch `provider = "sqlite"` in `prisma/schema.prisma` to `provider = "postgresql"`.
2. Set `DATABASE_URL` to your managed PostgreSQL connection string (Neon, Supabase, or Vercel Postgres).
3. Configure `AUTH_SECRET`, `NEXTAUTH_URL`, `GEMINI_API_KEY`, and `GEMINI_MODEL` in Vercel Environment Variables.
4. Run `npx prisma db push` during build/release and deploy cleanly with `npm run build`.
