export const CORE_TOKENS = [
  { name: "Main Background", cssVar: "--bg-main", hex: "#020817", role: "App canvas & root surface" },
  { name: "Secondary Background", cssVar: "--bg-secondary", hex: "#06142B", role: "Subtle wells & alternating rows" },
  { name: "Sidebar Background", cssVar: "--bg-sidebar", hex: "#081A35", role: "Navigation rail & table headers" },
  { name: "Card Background", cssVar: "--bg-card", hex: "#0B2042", role: "Primary card & panel container" },
  { name: "Primary Blue", cssVar: "--blue-primary", hex: "#075BEE", role: "Deep electric accent" },
  { name: "Electric Blue", cssVar: "--blue-electric", hex: "#147BFF", role: "Active indicators & primary CTA start" },
  { name: "Neon Cyan", cssVar: "--cyan-neon", hex: "#00D9FF", role: "Highlights, focus rings & CTA end" },
  { name: "Blue Glow", cssVar: "--blue-glow", hex: "#176BFF", role: "Ambient & card glow shadow" },
  { name: "Main Text", cssVar: "--text-main", hex: "#FFFFFF", role: "Headings & primary content" },
  { name: "Secondary Text", cssVar: "--text-secondary", hex: "#A7B8D0", role: "Subheadings, labels & axis text" },
  { name: "Border", cssVar: "--border-subtle", hex: "#193A65", role: "1px hairline cards & gridlines" },
  { name: "Success", cssVar: "--success", hex: "#21D6A0", role: "Ready & passed states" },
  { name: "Muted Error", cssVar: "--error-muted", hex: "#E05263", role: "Validation & failed states" },
  { name: "Muted Warning", cssVar: "--warning-muted", hex: "#FFB84D", role: "Needs review & warning states" },
] as const;

export const CHART_PALETTE = [
  { token: "chart-1", name: "Electric Blue", hex: "#147BFF" },
  { token: "chart-2", name: "Neon Cyan", hex: "#00D9FF" },
  { token: "chart-3", name: "Mint", hex: "#21D6A0" },
  { token: "chart-4", name: "Violet", hex: "#8B5CF6" },
  { token: "chart-5", name: "Pink", hex: "#F472B6" },
  { token: "chart-6", name: "Amber", hex: "#FFB84D" },
  { token: "chart-7", name: "Orange", hex: "#FF8A3D" },
] as const;

export const PAGE_ACCENTS = {
  dashboard: { label: "Electric Blue & Cyan", primary: "#147BFF", secondary: "#00D9FF" },
  library: { label: "Violet", primary: "#8B5CF6", secondary: "#147BFF" },
  analysis: { label: "Cyan", primary: "#00D9FF", secondary: "#147BFF" },
  summaries: { label: "Mint", primary: "#21D6A0", secondary: "#00D9FF" },
  qa: { label: "Violet", primary: "#8B5CF6", secondary: "#F472B6" },
  flashcards: { label: "Pink", primary: "#F472B6", secondary: "#8B5CF6" },
  quiz: { label: "Amber", primary: "#FFB84D", secondary: "#FF8A3D" },
  mcq: { label: "Orange", primary: "#FF8A3D", secondary: "#FFB84D" },
  voice: { label: "Cyan to Blue", primary: "#00D9FF", secondary: "#147BFF" },
  tutor: { label: "Violet to Pink", primary: "#8B5CF6", secondary: "#F472B6" },
  analytics: { label: "Blue to Violet", primary: "#147BFF", secondary: "#8B5CF6" },
  history: { label: "Orange", primary: "#FF8A3D", secondary: "#FFB84D" },
  settings: { label: "Electric Blue", primary: "#147BFF", secondary: "#00D9FF" },
} as const;
