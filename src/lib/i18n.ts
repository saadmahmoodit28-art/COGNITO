export type InterfaceLang = "en" | "ur";

export const NAV_LABELS: Record<
  InterfaceLang,
  {
    dashboard: string;
    analysis: string;
    library: string;
    tutor: string;
    quiz: string;
    summaries: string;
    analytics: string;
    settings: string;
    history: string;
    designSystem: string;
    searchPlaceholder: string;
    tagline: string;
    demoBadge: string;
    signOut: string;
    uploadAction: string;
  }
> = {
  en: {
    dashboard: "Dashboard",
    analysis: "AI Document Analysis",
    library: "My Library",
    tutor: "AI Tutor",
    quiz: "Quiz Generator",
    summaries: "AI Summaries",
    analytics: "Learning Analytics",
    settings: "Settings",
    history: "History",
    designSystem: "Design System",
    searchPlaceholder: "Search documents, summaries, quizzes...",
    tagline: "Learn Smarter. Think Deeper.",
    demoBadge: "Demo Study Data (Seed)",
    signOut: "Sign Out",
    uploadAction: "Upload Document",
  },
  ur: {
    dashboard: "ڈیش بورڈ",
    analysis: "اے آئی دستاویز تجزیہ",
    library: "میری لائبریری",
    tutor: "اے آئی ٹیوٹر",
    quiz: "کوئز جنریٹر",
    summaries: "اے آئی خلاصے",
    analytics: "سیکھنے کا تجزیہ",
    settings: "ترتیبات",
    history: "سرگرمی کی تاریخ",
    designSystem: "ڈیزائن سسٹم",
    searchPlaceholder: "دستاویزات، خلاصے، کوئز تلاش کریں...",
    tagline: "سمجھداری سے سیکھیں۔ گہرائی سے سوچیں۔",
    demoBadge: "نمونہ تعلیمی ڈیٹا",
    signOut: "سائن آؤٹ",
    uploadAction: "دستاویز اپ لوڈ کریں",
  },
};

export const PAGE_TITLES: Record<
  InterfaceLang,
  Record<string, { title: string; subtitle: string }>
> = {
  en: {
    dashboard: {
      title: "Command Dashboard",
      subtitle: "Upload study material, launch AI tools, and monitor mastery in real time.",
    },
    library: {
      title: "My Study Library",
      subtitle: "Manage uploaded PDFs, DOCX, PPTX, TXT, and bilingual notes.",
    },
    analysis: {
      title: "AI Document Analysis",
      subtitle: "Deep workspace grounded strictly in your selected document.",
    },
    summaries: {
      title: "AI Summaries",
      subtitle: "Concise, detailed, bullet-point, and key-term breakdowns with source citations.",
    },
    tutor: {
      title: "AI Tutor",
      subtitle: "Ask questions and receive cited explanations directly from your documents.",
    },
    quiz: {
      title: "Quiz & MCQ Studio",
      subtitle: "Mixed-format adaptive quizzes and dedicated 4-option A-D MCQ exams.",
    },
    analytics: {
      title: "Learning Analytics",
      subtitle: "Track study velocity, topic accuracy, Leitner mastery, and streaks.",
    },
    history: {
      title: "Activity History",
      subtitle: "Complete chronological log of uploads, AI generations, and study sessions.",
    },
    settings: {
      title: "Account & Preferences",
      subtitle: "Customize language (English / Urdu RTL), AI defaults, voice speed, and data.",
    },
  },
  ur: {
    dashboard: {
      title: "کمانڈ ڈیش بورڈ",
      subtitle: "تعلیمی مواد اپ لوڈ کریں، اے آئی ٹولز چلائیں اور پیشرفت دیکھیں۔",
    },
    library: {
      title: "میری اسٹڈی لائبریری",
      subtitle: "اپ لوڈ کردہ پی ڈی ایف، ورڈ، پاورپوائنٹ اور اردو نوٹس منظم کریں۔",
    },
    analysis: {
      title: "اے آئی دستاویز تجزیہ",
      subtitle: "منتخب دستاویز پر مبنی مکمل تعلیمی ورک اسپیس۔",
    },
    summaries: {
      title: "اے آئی خلاصے",
      subtitle: "مختصر، تفصیلی، نکاتی اور اہم اصطلاحات کے خلاصے حوالوں کے ساتھ۔",
    },
    tutor: {
      title: "اے آئی ٹیوٹر",
      subtitle: "اپنی دستاویزات سے براہِ راست سوالات پوچھیں اور حوالہ جات حاصل کریں۔",
    },
    quiz: {
      title: "کوئز اور ایم سی کیو اسٹوڈیو",
      subtitle: "مشق اور امتحانی موڈ کے ساتھ ذہین کوئز اور ایم سی کیوز بنائیں۔",
    },
    analytics: {
      title: "سیکھنے کا تجزیہ",
      subtitle: "مطالعہ کے اوقات، موضوعات کی درستی اور کارکردگی کا مکمل جائزہ۔",
    },
    history: {
      title: "سرگرمی کی تاریخ",
      subtitle: "اپ لوڈز، اے آئی جنریشنز اور کوئز کی مکمل تاریخ۔",
    },
    settings: {
      title: "اکاؤنٹ اور ترجیحات",
      subtitle: "زبان (اردو / انگریزی)، آواز کی رفتار اور اے آئی ترتیبات تبدیل کریں۔",
    },
  },
};
