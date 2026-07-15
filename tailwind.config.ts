import type { Config } from "tailwindcss";

// Design direction: municipal engineering / survey-drawing aesthetic — the visual
// language of infrastructure blueprints and inspection stamps, not a generic SaaS look.
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0F172A",
        paper: "#F7F8FA",
        line: "#DDE1E7",
        teal: {
          50: "#EAF6F5",
          100: "#CFEAE8",
          400: "#1FA39D",
          600: "#0E7C7B",
          700: "#0A5F5E",
        },
        amber: {
          100: "#FDECC8",
          500: "#F5A623",
          600: "#C97F0E",
        },
        signal: {
          100: "#FBE4E1",
          500: "#D64545",
          600: "#B33333",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      backgroundImage: {
        "blueprint-grid":
          "linear-gradient(#DDE1E7 1px, transparent 1px), linear-gradient(90deg, #DDE1E7 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "24px 24px",
      },
    },
  },
  plugins: [],
} satisfies Config;
