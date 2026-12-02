import type { Config } from "tailwindcss";

/**
 * The marketing palette, and only the marketing palette.
 *
 * These are the brand tokens from `@novahost/shared/brand` written as Tailwind
 * colours so the page can say `bg-ground` instead of `bg-[#07070E]` in ninety
 * places. The portal's neutral dual-theme system is deliberately absent — this
 * site is one theme: white, premium, minimal (2026-12-02 redesign). Token
 * NAMES are kept from the dark era so every page follows without edits.
 */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ground: "#FFFFFF",
        surface: "#F5F5F7",
        card: "#FFFFFF",
        hairline: "#E8E8ED",
        edge: "#D2D2D7",
        ink: "#1D1D1F",
        "ink-2": "#424245",
        "ink-3": "#6E6E73",
        "ink-4": "#6E6E73",
        "ink-5": "#86868B",
        magenta: "#F0439E",
        violet: "#7C3AED",
        cyan: "#22C9E8",
      },
      fontFamily: {
        display: ["-apple-system", "BlinkMacSystemFont", "'SF Pro Display'", "Inter", "system-ui", "sans-serif"],
        sans: ["-apple-system", "BlinkMacSystemFont", "'SF Pro Text'", "Inter", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
