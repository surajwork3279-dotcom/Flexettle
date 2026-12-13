import type { Config } from "tailwindcss";
import forms from "@tailwindcss/forms";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "corporate-blue": "#1D4ED8",
        "light-primary": "#1D4ED8",
        "light-on-primary": "#FFFFFF",
        "light-primary-hover": "#0039B5",
        "light-on-primary-hover": "#FFFFFF",
        "light-primary-container": "#EFEFFF",
        "light-on-primary-container": "#002682",
        "light-background": "#FFFFFF",
        "light-on-background": "#0B1C30",
        "light-surface": "#FFFFFF",
        "light-on-surface": "#0B1C30",
        "light-surface-container-lowest": "#FFFFFF",
        "light-surface-container-low": "#F8FAFC",
        "light-surface-container": "#F1F5F9",
        "light-surface-container-high": "#E2E8F0",
        "light-on-surface-variant": "#505F76",
        "light-outline": "#68788F",
        "light-outline-variant": "#E2E8F0",
        "light-error": "#BF0715",
        "light-on-error": "#FFFFFF",
        "light-error-container": "#FFEDEA",
        "light-on-error-container": "#690005",
      },
      borderRadius: {
        sm: "4px",
        DEFAULT: "6px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        full: "9999px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "16px",
        "gutter-lg": "24px",
        "gutter-xl": "32px",
        "section-sm": "48px",
        "section-lg": "80px",
        "page-margin": "32px",
      },
      fontFamily: {
        display: ["var(--font-red-hat-text)", '"Red Hat Text"', "sans-serif"],
        headline: ["var(--font-red-hat-text)", '"Red Hat Text"', "sans-serif"],
        title: ["var(--font-instrument-sans)", '"Instrument Sans"', "sans-serif"],
        body: ["var(--font-instrument-sans)", '"Instrument Sans"', "sans-serif"],
        label: ["var(--font-instrument-sans)", '"Instrument Sans"', "sans-serif"],
        mono: ["var(--font-source-code-pro)", '"Source Code Pro"', "monospace"],
      },
      fontSize: {
        "display-lg": ["48px", { lineHeight: "56px", letterSpacing: "-0.75px", fontWeight: "600" }],
        "display-lg-mobile": ["32px", { lineHeight: "38px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "headline-lg": ["36px", { lineHeight: "44px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "headline-lg-mobile": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-md": ["28px", { lineHeight: "34px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-sm": ["22px", { lineHeight: "28px", letterSpacing: "-0.15px", fontWeight: "600" }],
        "title-lg": ["18px", { lineHeight: "26px", letterSpacing: "0px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["18px", { lineHeight: "28px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["15px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["13px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "600" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.3px", fontWeight: "600" }],
        "label-sm": ["11px", { lineHeight: "16px", letterSpacing: "0.4px", fontWeight: "500" }],
      },
      boxShadow: {
        ambient: "0 8px 24px -8px rgba(11, 28, 48, 0.08)",
      },
      transitionDuration: {
        "state-change": "150ms",
        "surface-enter": "240ms",
      },
      transitionDelay: {
        "state-change": "0ms",
        "surface-enter": "0ms",
      },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [forms],
};

export default config;
