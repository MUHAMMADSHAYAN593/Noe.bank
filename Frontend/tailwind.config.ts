import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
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
        display: ["'Instrument Serif'", "Georgia", "serif"],
        mono: ["'Geist Mono'", "monospace"],
        sans: ["'Geist'", "system-ui", "sans-serif"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // NeoBank custom tokens
        neo: {
          bg0: "hsl(var(--bg-0))",
          bg100: "hsl(var(--bg-100))",
          bg200: "hsl(var(--bg-200))",
          bg300: "hsl(var(--bg-300))",
          bg400: "hsl(var(--bg-400))",
          text100: "hsl(var(--text-100))",
          text200: "hsl(var(--text-200))",
          text300: "hsl(var(--text-300))",
          text400: "hsl(var(--text-400))",
          accent: "hsl(var(--accent))",
          accentHover: "hsl(var(--accent-hover))",
          accentMuted: "hsl(var(--accent-muted) / 0.12)",
          accentGlow: "hsl(var(--accent-glow) / 0.25)",
          success: "hsl(var(--success))",
          successMuted: "hsl(var(--success-muted) / 0.12)",
          warning: "hsl(var(--warning))",
          warningMuted: "hsl(var(--warning-muted) / 0.12)",
          danger: "hsl(var(--danger))",
          dangerMuted: "hsl(var(--danger-muted) / 0.12)",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        neo: "var(--shadow-sm)",
        "neo-md": "var(--shadow-md)",
        "neo-lg": "var(--shadow-lg)",
        "neo-glow": "var(--shadow-glow)",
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
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
