/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        navy: {
          900: "#1A1F36",
          800: "#232842",
          700: "#2D334E",
          600: "#3C4263",
        },
        brand: {
          green: "#0DA678",
          amber: "#E5A100",
          red: "#D44333",
        },
        surface: {
          50: "#F7F8FA",
          100: "#EBEDF2",
        },
      },
      fontFamily: {
        sans: [
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "sans-serif",
        ],
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          "0%": { opacity: "0", transform: "translateY(-6px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "pulse-ring": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(212, 67, 51, 0.35)" },
          "50%": { boxShadow: "0 0 0 8px rgba(212, 67, 51, 0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.35s ease-out forwards",
        "slide-in": "slide-in 0.4s ease-out forwards",
        "pulse-ring": "pulse-ring 2s ease-in-out infinite",
        shimmer: "shimmer 1.6s ease-in-out infinite",
      },
      transitionDuration: {
        250: "250ms",
      },
    },
  },
  plugins: [],
};
