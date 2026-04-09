import type { Config } from "tailwindcss";

const config: Config = {
  safelist: [
    'text-style-default',
    'text-style-magma',
    'text-style-gold',
    'text-style-diamond',
    'text-style-white-grey',
    'text-style-dark-green'
  ],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#050914",
        foreground: "#e2e8f0",
        surface: "#0f172a",
        surfaceBorder: "#1e293b",
        ghost: {
          light: "#cbd5e1",
          DEFAULT: "#64748b",
          dark: "#334155",
        },
        revenant: {
          cyan: "#06b6d4",
          cyanGlow: "rgba(6, 182, 212, 0.5)",
          blue: "#0ea5e9",
          dark: "#020617",
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
      }
    },
  },
  plugins: [],
};
export default config;
