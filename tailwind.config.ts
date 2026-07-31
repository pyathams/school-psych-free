import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Calm, low-stimulation clinical palette. Deliberately avoids
        // both sterile-hospital-white and startup-bright accents:
        // a counseling office should feel steady, not clinical-cold
        // or attention-grabbing.
        canvas: "#F6F5F1",      // warm off-white, paper-like
        ink: "#20242B",         // near-black, soft
        slate: {
          50: "#F4F6F5",
          100: "#E4E9E7",
          200: "#C7D0CC",
          400: "#7C8D87",
          600: "#4B5D57",
          800: "#2B3833",
        },
        moss: "#5C7A6B",        // primary accent — grounded, calm green
        clay: "#B3714F",        // secondary accent — warm, human
        alert: "#A24B3F",       // for review/monitor flags, muted not alarming
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
