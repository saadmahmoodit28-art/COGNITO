import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

function daysAgo(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
}

async function main() {
  const demoEmail = "demo@cognito.ai";
  const existing = await prisma.user.findUnique({ where: { email: demoEmail } });

  if (existing) {
    console.log("Demo user already seeded:", demoEmail);
    return;
  }

  const passwordHash = await bcrypt.hash("Cognito2026!", 10);

  const user = await prisma.user.create({
    data: {
      name: "Amina Tariq",
      email: demoEmail,
      passwordHash,
      settings: {
        create: {
          interfaceLanguage: "en",
          defaultOutputLang: "en",
          defaultVoiceSpeed: 1.0,
          storageQuotaBytes: 104857600,
        },
      },
    },
  });

  // 1. English PDF Document: Quantum Computing & Neural Architectures
  const doc1Text = `[Page 1]
Quantum Computing and Neural Architectures bridges quantum information theory with modern machine learning. Unlike classical bits that occupy strictly 0 or 1, a qubit exists in a coherent superposition alpha|0> + beta|1>, where |alpha|^2 + |beta|^2 = 1.

[Page 2]
Quantum entanglement links multiple qubits such that measuring one instantaneously constrains the state of its partner. Variational Quantum Circuits (VQCs) leverage parameterized rotation gates Rx, Ry, and CNOT entanglers as trainable layers akin to neural networks.

[Page 3]
Barren plateaus represent a primary optimization challenge: gradients vanish exponentially with qubit count under random initialization. Layerwise training and hardware-efficient ansatzes mitigate gradient decay during hybrid quantum-classical optimization.

[Page 4]
Attention mechanisms in Transformer neural networks compute scaled dot-product attention: Attention(Q,K,V) = softmax((QK^T)/sqrt(d_k))V. Quantum kernel methods estimate inner products in exponentially large Hilbert spaces to classify non-linear datasets.`;

  const doc1 = await prisma.document.create({
    data: {
      userId: user.id,
      title: "Quantum Computing & Neural Architectures",
      fileName: "quantum-neural-architectures.pdf",
      fileType: "PDF",
      fileSizeBytes: 1_840_000,
      language: "en",
      pageCount: 4,
      wordCount: 185,
      readingTimeMin: 3,
      extractedText: doc1Text,
      keyTopicsJson: JSON.stringify([
        { topic: "Qubit Superposition", count: 9, definition: "Coherent linear combination of |0> and |1> basis states." },
        { topic: "Entanglement", count: 7, definition: "Non-classical correlation across multi-qubit registers." },
        { topic: "Variational Circuits", count: 6, definition: "Parameterized quantum gates optimized via classical loops." },
        { topic: "Barren Plateaus", count: 5, definition: "Exponentially vanishing gradient landscapes in deep circuits." },
        { topic: "Attention", count: 4, definition: "Scaled dot-product weighting across token representations." },
      ]),
      tagsJson: JSON.stringify(["Quantum", "Neural Nets", "AI"]),
      isFavorite: true,
      status: "READY",
      isDemo: true,
      createdAt: daysAgo(6),
    },
  });

  await prisma.documentChunk.createMany({
    data: [
      {
        documentId: doc1.id,
        userId: user.id,
        chunkIndex: 0,
        pageOrSlide: "Page 1",
        sectionTitle: "Qubit Superposition Foundations",
        content:
          "Quantum Computing and Neural Architectures bridges quantum information theory with modern machine learning. Unlike classical bits that occupy strictly 0 or 1, a qubit exists in a coherent superposition alpha|0> + beta|1>, where |alpha|^2 + |beta|^2 = 1.",
        wordCount: 38,
      },
      {
        documentId: doc1.id,
        userId: user.id,
        chunkIndex: 1,
        pageOrSlide: "Page 2",
        sectionTitle: "Entanglement & Variational Quantum Circuits",
        content:
          "Quantum entanglement links multiple qubits such that measuring one instantaneously constrains the state of its partner. Variational Quantum Circuits (VQCs) leverage parameterized rotation gates Rx, Ry, and CNOT entanglers as trainable layers akin to neural networks.",
        wordCount: 40,
      },
      {
        documentId: doc1.id,
        userId: user.id,
        chunkIndex: 2,
        pageOrSlide: "Page 3",
        sectionTitle: "Barren Plateaus & Hybrid Optimization",
        content:
          "Barren plateaus represent a primary optimization challenge: gradients vanish exponentially with qubit count under random initialization. Layerwise training and hardware-efficient ansatzes mitigate gradient decay during hybrid quantum-classical optimization.",
        wordCount: 31,
      },
      {
        documentId: doc1.id,
        userId: user.id,
        chunkIndex: 3,
        pageOrSlide: "Page 4",
        sectionTitle: "Attention & Quantum Kernel Methods",
        content:
          "Attention mechanisms in Transformer neural networks compute scaled dot-product attention: Attention(Q,K,V) = softmax((QK^T)/sqrt(d_k))V. Quantum kernel methods estimate inner products in exponentially large Hilbert spaces to classify non-linear datasets.",
        wordCount: 34,
      },
    ],
  });

  // 2. Urdu DOCX Document: سائنسی تحقیق اور مصنوعی ذہانت
  const doc2Text = `[Section 1]
مصنوعی ذہانت جدید سائنسی تحقیق میں بنیادی انقلاب برپا کر رہی ہے۔ ڈیٹا کے وسیع ذخائر کا تجزیہ کر کے مشین لرننگ ماڈلز پیچیدہ سائنسی مسائل کو تیزی سے حل کرتے ہیں۔

[Section 2]
سائنسی اصولوں کے مطابق ہر اے آئی نظام میں شفافیت، تصدیق اور اخلاقی ذمہ داری ضروری ہے۔ تعلیمی میدان میں مصنوعی ذہانت طلبہ کو ذاتی نوعیت کی رہنمائی فراہم کرتی ہے۔`;

  const doc2 = await prisma.document.create({
    data: {
      userId: user.id,
      title: "سائنسی تحقیق اور مصنوعی ذہانت",
      fileName: "scientific-research-ai-urdu.docx",
      fileType: "DOCX",
      fileSizeBytes: 620_000,
      language: "ur",
      pageCount: 2,
      wordCount: 68,
      readingTimeMin: 2,
      extractedText: doc2Text,
      keyTopicsJson: JSON.stringify([
        { topic: "مصنوعی ذہانت", count: 8, definition: "جدید سائنسی تحقیق میں ڈیٹا کے تجزیے کا ذہین نظام" },
        { topic: "مشین لرننگ", count: 5, definition: "ڈیٹا سے سیکھ کر پیچیدہ مسائل حل کرنے کا طریقہ" },
        { topic: "اخلاقی ذمہ داری", count: 4, definition: "اے آئی کے استعمال میں شفافیت اور دیانت داری" },
      ]),
      tagsJson: JSON.stringify(["Urdu", "AI Ethics", "Science"]),
      isFavorite: true,
      status: "READY",
      isDemo: true,
      createdAt: daysAgo(4),
    },
  });

  await prisma.documentChunk.createMany({
    data: [
      {
        documentId: doc2.id,
        userId: user.id,
        chunkIndex: 0,
        pageOrSlide: "Section 1",
        sectionTitle: "سائنسی تحقیق میں اے آئی کا کردار",
        content:
          "مصنوعی ذہانت جدید سائنسی تحقیق میں بنیادی انقلاب برپا کر رہی ہے۔ ڈیٹا کے وسیع ذخائر کا تجزیہ کر کے مشین لرننگ ماڈلز پیچیدہ سائنسی مسائل کو تیزی سے حل کرتے ہیں۔",
        wordCount: 32,
      },
      {
        documentId: doc2.id,
        userId: user.id,
        chunkIndex: 1,
        pageOrSlide: "Section 2",
        sectionTitle: "شفافیت اور تعلیمی رہنمائی",
        content:
          "سائنسی اصولوں کے مطابق ہر اے آئی نظام میں شفافیت، تصدیق اور اخلاقی ذمہ داری ضروری ہے۔ تعلیمی میدان میں مصنوعی ذہانت طلبہ کو ذاتی نوعیت کی رہنمائی فراہم کرتی ہے۔",
        wordCount: 31,
      },
    ],
  });

  // 3. English PPTX Document: Distributed Systems & Raft Consensus
  const doc3Text = `[Slide 1]
Distributed Systems rely on replication to survive node crashes and network partitions. State Machine Replication guarantees identical deterministic outputs across healthy replicas.

[Slide 2]
The Raft Consensus Algorithm decomposes consensus into Leader Election, Log Replication, and Safety. Only one leader accepts client writes per term.

[Slide 3]
During Log Replication, a leader appends entries locally and issues AppendEntries RPCs. Once a majority (quorum) acknowledges, the entry commits safely.`;

  const doc3 = await prisma.document.create({
    data: {
      userId: user.id,
      title: "Distributed Systems & Raft Consensus",
      fileName: "raft-consensus-lecture.pptx",
      fileType: "PPTX",
      fileSizeBytes: 2_450_000,
      language: "en",
      pageCount: 3,
      wordCount: 74,
      readingTimeMin: 2,
      extractedText: doc3Text,
      keyTopicsJson: JSON.stringify([
        { topic: "Raft Consensus", count: 7, definition: "Understandable consensus protocol using leader election and log replication." },
        { topic: "Leader Election", count: 5, definition: "Term-based voting process selecting a single authoritative coordinator." },
        { topic: "Quorum Commit", count: 4, definition: "Majority acknowledgment required before committing replicated log entries." },
      ]),
      tagsJson: JSON.stringify(["Distributed Systems", "Raft", "Backend"]),
      isFavorite: false,
      status: "READY",
      isDemo: true,
      createdAt: daysAgo(2),
    },
  });

  await prisma.documentChunk.createMany({
    data: [
      {
        documentId: doc3.id,
        userId: user.id,
        chunkIndex: 0,
        pageOrSlide: "Slide 1",
        sectionTitle: "Replication Foundations",
        content:
          "Distributed Systems rely on replication to survive node crashes and network partitions. State Machine Replication guarantees identical deterministic outputs across healthy replicas.",
        wordCount: 23,
      },
      {
        documentId: doc3.id,
        userId: user.id,
        chunkIndex: 1,
        pageOrSlide: "Slide 2",
        sectionTitle: "Raft Decomposition",
        content:
          "The Raft Consensus Algorithm decomposes consensus into Leader Election, Log Replication, and Safety. Only one leader accepts client writes per term.",
        wordCount: 23,
      },
      {
        documentId: doc3.id,
        userId: user.id,
        chunkIndex: 2,
        pageOrSlide: "Slide 3",
        sectionTitle: "Quorum & Commit Safety",
        content:
          "During Log Replication, a leader appends entries locally and issues AppendEntries RPCs. Once a majority (quorum) acknowledges, the entry commits safely.",
        wordCount: 23,
      },
    ],
  });

  // Summaries
  await prisma.summary.createMany({
    data: [
      {
        documentId: doc1.id,
        userId: user.id,
        mode: "SHORT",
        language: "en",
        content:
          "Quantum Computing & Neural Architectures outlines how qubits utilize superposition and entanglement within Variational Quantum Circuits (VQCs) to mirror trainable neural layers [Page 1-2]. Key hurdles include barren plateaus during random initialization, mitigated via layerwise training, alongside quantum kernel methods that mirror Transformer scaled dot-product attention [Page 3-4].",
        keyTermsJson: JSON.stringify([
          { term: "Qubit Superposition", definition: "Coherent linear combination alpha|0> + beta|1> where probabilities sum to 1.", sourceRef: "Page 1" },
          { term: "Variational Quantum Circuit", definition: "Trainable quantum circuit using Rx, Ry rotations and CNOT gates.", sourceRef: "Page 2" },
          { term: "Barren Plateau", definition: "Exponentially vanishing gradient zone in random deep circuits.", sourceRef: "Page 3" },
          { term: "Quantum Kernel", definition: "Inner product estimation inside high-dimensional Hilbert spaces.", sourceRef: "Page 4" },
        ]),
        sourceRefsJson: JSON.stringify(["Page 1", "Page 2", "Page 3", "Page 4"]),
        isDemo: true,
        createdAt: daysAgo(5),
      },
      {
        documentId: doc2.id,
        userId: user.id,
        mode: "DETAILED",
        language: "ur",
        content:
          "یہ دستاویز جدید سائنسی تحقیق میں مصنوعی ذہانت اور مشین لرننگ کے انقلابی کردار کی وضاحت کرتی ہے [Section 1]۔ مزید برآں، ہر اے آئی نظام میں شفافیت، تصدیق اور اخلاقی ذمہ داری کو لازمی قرار دیا گیا ہے تاکہ طلبہ کو درست اور ذاتی نوعیت کی تعلیمی رہنمائی مل سکے [Section 2]۔",
        keyTermsJson: JSON.stringify([
          { term: "مصنوعی ذہانت", definition: "سائنسی تحقیق میں وسیع ڈیٹا کے تجزیے کا جدید نظام", sourceRef: "Section 1" },
          { term: "شفافیت", definition: "اے آئی نظام کے نتائج کی تصدیق اور اخلاقی اصول", sourceRef: "Section 2" },
        ]),
        sourceRefsJson: JSON.stringify(["Section 1", "Section 2"]),
        isDemo: true,
        createdAt: daysAgo(3),
      },
      {
        documentId: doc3.id,
        userId: user.id,
        mode: "BULLETS",
        language: "en",
        content:
          "• State Machine Replication keeps distributed replicas deterministic across faults [Slide 1].\n• Raft splits consensus into Leader Election, Log Replication, and Safety [Slide 2].\n• Entries commit once a majority quorum acknowledges AppendEntries RPCs [Slide 3].",
        keyTermsJson: JSON.stringify([
          { term: "State Machine Replication", definition: "Deterministic execution across replicated nodes.", sourceRef: "Slide 1" },
          { term: "AppendEntries RPC", definition: "Leader heartbeat and log replication message.", sourceRef: "Slide 3" },
        ]),
        sourceRefsJson: JSON.stringify(["Slide 1", "Slide 2", "Slide 3"]),
        isDemo: true,
        createdAt: daysAgo(1),
      },
    ],
  });

  // Q&A Sets
  const qaSet1 = await prisma.qASet.create({
    data: {
      documentId: doc1.id,
      userId: user.id,
      title: "Quantum & Neural Core Q&A (Seed)",
      language: "en",
      difficulty: "medium",
      isDemo: true,
      createdAt: daysAgo(5),
    },
  });

  await prisma.qAItem.createMany({
    data: [
      {
        setId: qaSet1.id,
        userId: user.id,
        question: "What mathematical constraint governs a qubit's superposition amplitudes?",
        modelAnswer: "A qubit state alpha|0> + beta|1> satisfies |alpha|^2 + |beta|^2 = 1.",
        questionType: "SHORT",
        difficulty: "easy",
        sourceRef: "Page 1",
      },
      {
        setId: qaSet1.id,
        userId: user.id,
        question: "How do Variational Quantum Circuits act like neural network layers?",
        modelAnswer: "VQCs combine parameterized single-qubit rotation gates (Rx, Ry) with CNOT entanglers whose parameters are optimized iteratively.",
        questionType: "CONCEPTUAL",
        difficulty: "medium",
        sourceRef: "Page 2",
      },
      {
        setId: qaSet1.id,
        userId: user.id,
        question: "Explain barren plateaus and two mitigation techniques mentioned in the document.",
        modelAnswer: "Barren plateaus occur when gradients vanish exponentially as qubit count grows under random initialization. They are mitigated using layerwise training and hardware-efficient ansatzes.",
        questionType: "LONG",
        difficulty: "hard",
        sourceRef: "Page 3",
      },
    ],
  });

  // Flashcard Sets (Leitner Boxes 1-5)
  const fcSet1 = await prisma.flashcardSet.create({
    data: {
      documentId: doc1.id,
      userId: user.id,
      title: "Quantum Neural Foundations Deck (Seed)",
      difficulty: "medium",
      language: "en",
      isDemo: true,
      createdAt: daysAgo(5),
    },
  });

  await prisma.flashcard.createMany({
    data: [
      {
        setId: fcSet1.id,
        userId: user.id,
        front: "Qubit Superposition Equation",
        back: "alpha|0> + beta|1> with |alpha|^2 + |beta|^2 = 1",
        sourceRef: "Page 1",
        box: 5,
        nextReviewAt: daysAgo(-7),
        lastReviewedAt: daysAgo(1),
        reviewCount: 5,
      },
      {
        setId: fcSet1.id,
        userId: user.id,
        front: "VQC Entangling Gate",
        back: "CNOT gate pairs with parameterized Rx and Ry rotations",
        sourceRef: "Page 2",
        box: 4,
        nextReviewAt: daysAgo(-3),
        lastReviewedAt: daysAgo(1),
        reviewCount: 4,
      },
      {
        setId: fcSet1.id,
        userId: user.id,
        front: "Barren Plateau Cause",
        back: "Exponential gradient decay under random circuit initialization",
        sourceRef: "Page 3",
        box: 2,
        nextReviewAt: daysAgo(0),
        lastReviewedAt: daysAgo(2),
        reviewCount: 2,
      },
      {
        setId: fcSet1.id,
        userId: user.id,
        front: "Barren Plateau Mitigations",
        back: "Layerwise training and hardware-efficient ansatzes",
        sourceRef: "Page 3",
        box: 1,
        nextReviewAt: daysAgo(0),
        lastReviewedAt: null,
        reviewCount: 0,
      },
      {
        setId: fcSet1.id,
        userId: user.id,
        front: "Scaled Dot-Product Attention",
        back: "Attention(Q,K,V) = softmax((QK^T)/sqrt(d_k))V",
        sourceRef: "Page 4",
        box: 3,
        nextReviewAt: daysAgo(-1),
        lastReviewedAt: daysAgo(2),
        reviewCount: 3,
      },
      {
        setId: fcSet1.id,
        userId: user.id,
        front: "Quantum Kernel Function",
        back: "Estimates inner products in exponentially large Hilbert spaces",
        sourceRef: "Page 4",
        box: 1,
        nextReviewAt: daysAgo(0),
        lastReviewedAt: null,
        reviewCount: 1,
      },
    ],
  });

  // Quizzes & MCQ Exams + Historical Attempts
  const quiz1 = await prisma.quiz.create({
    data: {
      documentId: doc1.id,
      userId: user.id,
      title: "Quantum Architectures Mixed Quiz (Seed)",
      mode: "QUIZ",
      difficulty: "medium",
      questionCount: 4,
      timeLimitSec: 300,
      language: "en",
      isDemo: true,
      createdAt: daysAgo(5),
    },
  });

  await prisma.quizQuestion.createMany({
    data: [
      {
        quizId: quiz1.id,
        userId: user.id,
        orderIndex: 0,
        type: "MCQ",
        prompt: "Which two rotation gates are highlighted in Variational Quantum Circuits?",
        optionsJson: JSON.stringify(["Rx and Ry", "Ha and Hb", "Z0 and Z9", "Swap and Tof"]),
        correctAnswer: "Rx and Ry",
        explanation: "Page 2 explicitly notes parameterized rotation gates Rx, Ry and CNOT entanglers.",
        topicTag: "Variational Circuits",
        difficulty: "easy",
        sourceRef: "Page 2",
      },
      {
        quizId: quiz1.id,
        userId: user.id,
        orderIndex: 1,
        type: "TRUE_FALSE",
        prompt: "Random initialization in deep quantum circuits avoids barren plateaus.",
        optionsJson: JSON.stringify(["True", "False"]),
        correctAnswer: "False",
        explanation: "Random initialization causes gradients to vanish exponentially (barren plateaus).",
        topicTag: "Barren Plateaus",
        difficulty: "medium",
        sourceRef: "Page 3",
      },
      {
        quizId: quiz1.id,
        userId: user.id,
        orderIndex: 2,
        type: "FILL_BLANK",
        prompt: "Quantum kernel methods estimate inner products in exponentially large _____ spaces.",
        optionsJson: JSON.stringify([]),
        correctAnswer: "Hilbert",
        explanation: "Page 4 states quantum kernels operate in exponentially large Hilbert spaces.",
        topicTag: "Quantum Kernels",
        difficulty: "medium",
        sourceRef: "Page 4",
      },
      {
        quizId: quiz1.id,
        userId: user.id,
        orderIndex: 3,
        type: "SHORT_ANSWER",
        prompt: "Name one mitigation technique for barren plateaus described in the paper.",
        optionsJson: JSON.stringify([]),
        correctAnswer: "Layerwise training or hardware-efficient ansatzes",
        explanation: "Both layerwise training and hardware-efficient ansatzes mitigate gradient decay.",
        topicTag: "Barren Plateaus",
        difficulty: "hard",
        sourceRef: "Page 3",
      },
    ],
  });

  const mcq1 = await prisma.quiz.create({
    data: {
      documentId: doc3.id,
      userId: user.id,
      title: "Raft Consensus MCQ Exam (Seed)",
      mode: "MCQ",
      difficulty: "medium",
      questionCount: 4,
      timeLimitSec: 240,
      language: "en",
      isDemo: true,
      createdAt: daysAgo(2),
    },
  });

  await prisma.quizQuestion.createMany({
    data: [
      {
        quizId: mcq1.id,
        userId: user.id,
        orderIndex: 0,
        type: "MCQ",
        prompt: "How many leaders accept client writes during a single Raft term?",
        optionsJson: JSON.stringify(["Exactly one leader", "Two active leaders", "Any follower node", "Zero leaders during replication"]),
        correctAnswer: "Exactly one leader",
        explanation: "Slide 2 specifies that only one leader accepts client writes per term.",
        topicTag: "Leader Election",
        difficulty: "easy",
        sourceRef: "Slide 2",
      },
      {
        quizId: mcq1.id,
        userId: user.id,
        orderIndex: 1,
        type: "MCQ",
        prompt: "Which RPC is issued by a Raft leader to replicate log entries?",
        optionsJson: JSON.stringify(["AppendEntries RPC", "SyncClock RPC", "DropState RPC", "ShardSplit RPC"]),
        correctAnswer: "AppendEntries RPC",
        explanation: "Slide 3 states leaders append entries locally and issue AppendEntries RPCs.",
        topicTag: "Log Replication",
        difficulty: "easy",
        sourceRef: "Slide 3",
      },
      {
        quizId: mcq1.id,
        userId: user.id,
        orderIndex: 2,
        type: "MCQ",
        prompt: "When is a replicated entry considered safely committed in Raft?",
        optionsJson: JSON.stringify(["Once a majority quorum acknowledges", "Before writing to leader log", "After every client disconnects", "When a single follower boots"]),
        correctAnswer: "Once a majority quorum acknowledges",
        explanation: "Slide 3 defines commit safety via majority quorum acknowledgment.",
        topicTag: "Quorum Commit",
        difficulty: "medium",
        sourceRef: "Slide 3",
      },
      {
        quizId: mcq1.id,
        userId: user.id,
        orderIndex: 3,
        type: "MCQ",
        prompt: "What does State Machine Replication guarantee across healthy replicas?",
        optionsJson: JSON.stringify(["Identical deterministic outputs", "Zero network latency", "Unordered random logs", "Automatic hardware repair"]),
        correctAnswer: "Identical deterministic outputs",
        explanation: "Slide 1 defines State Machine Replication as guaranteeing identical deterministic outputs.",
        topicTag: "Replication",
        difficulty: "medium",
        sourceRef: "Slide 1",
      },
    ],
  });

  await prisma.quizAttempt.createMany({
    data: [
      {
        quizId: quiz1.id,
        userId: user.id,
        mode: "PRACTICE",
        score: 75,
        totalQuestions: 4,
        correctCount: 3,
        durationSec: 112,
        answersJson: JSON.stringify([
          { questionId: "seed-1", prompt: "Rotation gates in VQC", userAnswer: "Rx and Ry", correctAnswer: "Rx and Ry", isCorrect: true, topicTag: "Variational Circuits" },
          { questionId: "seed-2", prompt: "Barren plateaus with random init", userAnswer: "True", correctAnswer: "False", isCorrect: false, topicTag: "Barren Plateaus" },
        ]),
        weakTopicsJson: JSON.stringify(["Barren Plateaus"]),
        isDemo: true,
        createdAt: daysAgo(4),
      },
      {
        quizId: mcq1.id,
        userId: user.id,
        mode: "EXAM",
        score: 100,
        totalQuestions: 4,
        correctCount: 4,
        durationSec: 94,
        answersJson: JSON.stringify([
          { questionId: "seed-3", prompt: "Leaders per term", userAnswer: "Exactly one leader", correctAnswer: "Exactly one leader", isCorrect: true, topicTag: "Leader Election" },
          { questionId: "seed-4", prompt: "Raft replication RPC", userAnswer: "AppendEntries RPC", correctAnswer: "AppendEntries RPC", isCorrect: true, topicTag: "Log Replication" },
        ]),
        weakTopicsJson: JSON.stringify([]),
        isDemo: true,
        createdAt: daysAgo(1),
      },
    ],
  });

  // Tutor Conversation Seed
  await prisma.tutorMessage.createMany({
    data: [
      {
        documentId: doc1.id,
        userId: user.id,
        sessionKey: "seed-quantum-1",
        role: "user",
        content: "Why do barren plateaus happen in Variational Quantum Circuits?",
        language: "en",
        citationsJson: JSON.stringify([]),
        topicTag: "Barren Plateaus",
        isDemo: true,
        createdAt: daysAgo(3),
      },
      {
        documentId: doc1.id,
        userId: user.id,
        sessionKey: "seed-quantum-1",
        role: "assistant",
        content:
          "According to [Page 3], barren plateaus arise because optimization gradients vanish exponentially as the qubit count increases under random parameter initialization. You can counter this using layerwise training and hardware-efficient ansatzes.",
        language: "en",
        citationsJson: JSON.stringify(["Page 3"]),
        topicTag: "Barren Plateaus",
        isDemo: true,
        createdAt: daysAgo(3),
      },
      {
        documentId: doc2.id,
        userId: user.id,
        sessionKey: "seed-urdu-1",
        role: "user",
        content: "اے آئی نظام میں کن اخلاقی اصولوں کا ذکر کیا گیا ہے؟",
        language: "ur",
        citationsJson: JSON.stringify([]),
        topicTag: "اخلاقی ذمہ داری",
        isDemo: true,
        createdAt: daysAgo(2),
      },
      {
        documentId: doc2.id,
        userId: user.id,
        sessionKey: "seed-urdu-1",
        role: "assistant",
        content:
          "[Section 2] کے مطابق ہر اے آئی نظام میں شفافیت، تصدیق اور اخلاقی ذمہ داری ضروری ہے تاکہ طلبہ کو درست اور محفوظ تعلیمی رہنمائی فراہم کی جا سکے۔",
        language: "ur",
        citationsJson: JSON.stringify(["Section 2"]),
        topicTag: "اخلاقی ذمہ داری",
        isDemo: true,
        createdAt: daysAgo(2),
      },
    ],
  });

  // Seed Audio Asset Metadata (client supports instant Edge/browser playback)
  await prisma.audioAsset.create({
    data: {
      documentId: doc2.id,
      userId: user.id,
      sourceKind: "SUMMARY",
      language: "ur",
      translated: false,
      voiceId: "ur-PK-UzmaNeural",
      provider: "edge-neural-tts",
      contentHash: "seed-urdu-summary-v1",
      audioPath: "",
      durationSec: 28,
      sentencesJson: JSON.stringify([
        "یہ دستاویز جدید سائنسی تحقیق میں مصنوعی ذہانت اور مشین لرننگ کے انقلابی کردار کی وضاحت کرتی ہے۔",
        "مزید برآں، ہر اے آئی نظام میں شفافیت، تصدیق اور اخلاقی ذمہ داری کو لازمی قرار دیا گیا ہے۔",
      ]),
      isDemo: true,
      createdAt: daysAgo(2),
    },
  });

  // Activity Logs across past 7 days for rich Dashboard & Analytics charts
  const logs = [
    { actionType: "UPLOAD", title: "Uploaded Quantum Computing PDF", detail: "4 pages extracted", studyMinutes: 18, docId: doc1.id, day: 6 },
    { actionType: "SUMMARY", title: "Generated Short Summary", detail: "English · 4 citations", studyMinutes: 14, docId: doc1.id, day: 5 },
    { actionType: "FLASHCARDS", title: "Reviewed 6 Quantum Flashcards", detail: "Leitner mastery session", studyMinutes: 22, docId: doc1.id, day: 5 },
    { actionType: "UPLOAD", title: "Uploaded Urdu Research DOCX", detail: "Urdu RTL detected", studyMinutes: 16, docId: doc2.id, day: 4 },
    { actionType: "QUIZ", title: "Completed Mixed Quantum Quiz", detail: "Score: 75%", studyMinutes: 24, docId: doc1.id, day: 4 },
    { actionType: "TUTOR", title: "AI Tutor Session — Barren Plateaus", detail: "Grounded citations", studyMinutes: 19, docId: doc1.id, day: 3 },
    { actionType: "VOICE", title: "Urdu Voice Narration", detail: "ur-PK-UzmaNeural", studyMinutes: 15, docId: doc2.id, day: 2 },
    { actionType: "UPLOAD", title: "Uploaded Raft Consensus PPTX", detail: "3 slides extracted", studyMinutes: 20, docId: doc3.id, day: 2 },
    { actionType: "MCQ", title: "Completed Raft MCQ Exam", detail: "Score: 100%", studyMinutes: 28, docId: doc3.id, day: 1 },
    { actionType: "QA", title: "Studied Q&A Model Answers", detail: "3 conceptual items", studyMinutes: 26, docId: doc1.id, day: 0 },
  ];

  for (const item of logs) {
    await prisma.activityLog.create({
      data: {
        userId: user.id,
        documentId: item.docId,
        actionType: item.actionType,
        title: item.title,
        detail: item.detail,
        studyMinutes: item.studyMinutes,
        isDemo: true,
        createdAt: daysAgo(item.day),
      },
    });
  }

  console.log("Seeded COGNITO demo user and study workspace:", demoEmail);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
