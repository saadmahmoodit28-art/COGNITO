import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        main: "var(--bg-main)",
        secondary: "var(--bg-secondary)",
        sidebar: "var(--bg-sidebar)",
        card: "var(--bg-card)",
        "blue-primary": "var(--blue-primary)",
        "blue-electric": "var(--blue-electric)",
        "cyan-neon": "var(--cyan-neon)",
        "blue-glow": "var(--blue-glow)",
        "text-main": "var(--text-main)",
        "text-secondary": "var(--text-secondary)",
        "border-subtle": "var(--border-subtle)",
        success: "var(--success)",
        "error-muted": "var(--error-muted)",
        "warning-muted": "var(--warning-muted)",
        chart: {
          1: "var(--chart-1)",
          2: "var(--chart-2)",
          3: "var(--chart-3)",
          4: "var(--chart-4)",
          5: "var(--chart-5)",
          6: "var(--chart-6)",
          7: "var(--chart-7)",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "Plus Jakarta Sans", "system-ui", "sans-serif"],
        urdu: ["var(--font-urdu)", "Noto Nastaliq Urdu", "serif"],
      },
      borderRadius: {
        card: "16px",
        lg: "12px",
        md: "10px",
        sm: "8px",
      },
      boxShadow: {
        "cognito-card": "0 12px 32px -12px rgba(23, 107, 255, 0.16)",
        "cognito-glow": "0 0 28px -6px rgba(0, 217, 255, 0.32)",
        "cognito-btn": "0 8px 24px -4px rgba(20, 123, 255, 0.45)",
      },
    },
  },
  plugins: [],
};

export default config;
