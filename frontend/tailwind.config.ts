import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "sans-serif"],
        heading: ["var(--font-space-grotesk)", "sans-serif"],
        space: ["var(--font-space-grotesk)", "sans-serif"],
        jakarta: ["var(--font-plus-jakarta)", "sans-serif"],
      },
      colors: {
        border: "rgba(255, 255, 255, 0.08)",
        input: "rgba(255, 255, 255, 0.1)",
        ring: "#00FF95",
        background: "#050608",
        foreground: "#F7F8FA",
        glow: {
          primary: "#00FF95",
          secondary: "#36FFC8",
          cyan: "#00F0FF",
          purple: "#7B5CFF",
        },
        purpleCTA: {
          DEFAULT: "#7B5CFF",
          hover: "#6A49FF",
          glow: "rgba(123, 92, 255, 0.4)",
        },
        spaceDark: "#050608",
        glassBg: "rgba(10, 15, 24, 0.55)",
        glassBorder: "rgba(255, 255, 255, 0.08)",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "1.25rem",
        "2xl": "1.5rem",
        "3xl": "1.85rem",
        "4xl": "2.25rem",
      },
      boxShadow: {
        glowEmerald: "0 0 40px -10px rgba(0, 255, 149, 0.35)",
        glowCyan: "0 0 40px -10px rgba(0, 240, 255, 0.35)",
        glowPurple: "0 0 40px -10px rgba(123, 92, 255, 0.45)",
        glass: "0 20px 50px -10px rgba(0, 0, 0, 0.8)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "light-sweep": {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(200%)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.4", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.08)" },
        },
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px) rotate(0deg)" },
          "50%": { transform: "translateY(-14px) rotate(2deg)" },
        },
        spinSlow: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "light-sweep": "light-sweep 3s ease-in-out infinite",
        pulseGlow: "pulseGlow 6s ease-in-out infinite",
        floatSlow: "floatSlow 8s ease-in-out infinite",
        spinSlow: "spinSlow 30s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
