export type OutputLang = "en" | "ur";

export function groundingInstruction(lang: OutputLang): string {
  const langRule =
    lang === "ur"
      ? "Write all output text in natural, scholarly Urdu (اردو script). Keep technical terms clear and accurate."
      : "Write all output text in clear, concise academic English.";

  return [
    "STRICT GROUNDING RULES:",
    "1. Generate ONLY from the provided document excerpts. Do NOT invent outside facts or extrapolate.",
    "2. If the document does not contain enough material for a section or question, explicitly state that the uploaded document does not cover it.",
    "3. Attach a source reference (e.g., 'Page 2' or 'Slide 4' or 'Section 1') matching the excerpt markers.",
    `4. ${langRule}`,
    "5. Follow the requested JSON schema strictly.",
  ].join("\n");
}

export function buildSummaryPrompt(params: {
  mode: "SHORT" | "DETAILED" | "BULLETS" | "KEY_TERMS";
  lang: OutputLang;
  text: string;
}) {
  return `${groundingInstruction(params.lang)}

TASK: Create a ${params.mode} study summary of the document below.
- If mode is SHORT: produce 2-3 cohesive paragraphs capturing the core thesis and evidence.
- If mode is DETAILED: produce structured sections with thorough explanations grounded in the text.
- If mode is BULLETS: produce structured markdown bullet points covering each section.
- If mode is KEY_TERMS: focus on defining the document's core terminology and concepts.
Also return 4-8 key terms with brief grounded definitions and source references.

DOCUMENT EXCERPTS:
${params.text}`;
}

export function buildQAPrompt(params: {
  count: number;
  difficulty: string;
  questionType: string;
  lang: OutputLang;
  text: string;
}) {
  return `${groundingInstruction(params.lang)}

TASK: Generate exactly ${params.count} Question & Answer study items from the document.
- Difficulty: ${params.difficulty}
- Question style preference: ${params.questionType} (SHORT, LONG, CONCEPTUAL, or MIXED)
- Every answer must be a complete model answer strictly supported by the document with an accurate sourceRef.

DOCUMENT EXCERPTS:
${params.text}`;
}

export function buildFlashcardsPrompt(params: {
  count: number;
  difficulty: string;
  lang: OutputLang;
  text: string;
}) {
  return `${groundingInstruction(params.lang)}

TASK: Generate exactly ${params.count} high-retention flashcards from the document.
- Difficulty: ${params.difficulty}
- Front: crisp prompt, concept, or question.
- Back: concise, accurate answer strictly from the document.
- sourceRef: exact Page/Slide/Section citation.

DOCUMENT EXCERPTS:
${params.text}`;
}

export function buildQuizPrompt(params: {
  count: number;
  difficulty: string;
  types: string[];
  lang: OutputLang;
  text: string;
}) {
  return `${groundingInstruction(params.lang)}

TASK: Generate exactly ${params.count} quiz questions from the document.
- Difficulty: ${params.difficulty}
- Allowed question types: ${params.types.join(", ")} (from MCQ, TRUE_FALSE, FILL_BLANK, SHORT_ANSWER)
- For MCQ: provide exactly 4 distinct options (no "All of the above" or "None of the above") and exact matching correctAnswer text.
- For TRUE_FALSE: options must be ["True", "False"] (or Urdu equivalents if Urdu).
- For FILL_BLANK: use "_____" inside prompt and empty options [].
- For SHORT_ANSWER: empty options [] and concise model answer in correctAnswer.
- Every question MUST include explanation, topicTag, difficulty, and sourceRef.

DOCUMENT EXCERPTS:
${params.text}`;
}

export function buildMcqPrompt(params: {
  count: number;
  difficulty: string;
  lang: OutputLang;
  text: string;
}) {
  return `${groundingInstruction(params.lang)}

TASK: Generate exactly ${params.count} strict multiple-choice questions (MCQs) from the document.
- Difficulty: ${params.difficulty}
- Every question MUST have exactly 4 distinct, plausible options A, B, C, D.
- NEVER use "All of the above", "None of the above", or duplicate options.
- Exactly ONE option is the correctAnswer (must match one of the 4 options verbatim).
- Include clear explanation, topicTag, difficulty, and sourceRef.

DOCUMENT EXCERPTS:
${params.text}`;
}

export function buildTutorPrompt(params: {
  question: string;
  lang: OutputLang;
  history: Array<{ role: string; content: string }>;
  contextChunks: string;
}) {
  const historyStr = params.history
    .slice(-6)
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join("\n");

  return `${groundingInstruction(params.lang)}

You are COGNITO AI Tutor. Answer the student's question using ONLY the document excerpts below.
If the answer is not in the document excerpts, explicitly say: "The uploaded document does not contain enough information to answer that." (or in Urdu if Urdu output is selected).
Cite page/slide/section references inline like [Page 2] and also list them in citations.

CONVERSATION HISTORY:
${historyStr || "None"}

DOCUMENT EXCERPTS:
${params.contextChunks}

STUDENT QUESTION:
${params.question}`;
}
