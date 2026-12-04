import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        card: "var(--card)",
        border: "var(--border)",
        text: "var(--text)",
        muted: "var(--muted)",
        brand: {
          from: "var(--brand-from)",
          to: "var(--brand-to)",
          accent: "var(--brand-accent)",
        },
        safe: {
          DEFAULT: "var(--safe)",
          soft: "var(--safe-soft)",
        },
        suspicious: {
          DEFAULT: "var(--suspicious)",
          soft: "var(--suspicious-soft)",
        },
        dangerous: {
          DEFAULT: "var(--dangerous)",
          soft: "var(--dangerous-soft)",
        },
        info: {
          DEFAULT: "var(--info)",
          soft: "var(--info-soft)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        heading: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
        arabic: ["var(--font-cairo)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
        xl: "var(--radius-xl)",
        full: "var(--radius-full)",
      },
      boxShadow: {
        sm: "var(--shadow-sm)",
        md: "var(--shadow-md)",
        lg: "var(--shadow-lg)",
        brand: "var(--shadow-brand)",
      },
      transitionDuration: {
        fast: "150ms",
        base: "300ms",
        slow: "600ms",
      },
    },
  },
};

export default config;
