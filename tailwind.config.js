/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        atc: {
          bg: "#08060D",
          bgAlt: "#0D0A14",
          surface: "#110C1B",
          card: "#160F24",
          elevated: "#1E1432",
          purple: "#A020F0",
          purpleAlt: "#9333EA",
          glow: "#C76BFF",
          deep: "#4A0E7A",
          border: "#2B1848",
          muted: "#B9A8CC",
        },
      },
      fontFamily: {
        sans: ['"Poppins"', "system-ui", "sans-serif"],
        tactical: ['"Rajdhani"', "system-ui", "sans-serif"],
      },
      boxShadow: {
        "atc-glow": "0 0 28px rgba(160, 32, 240, 0.35)",
        "atc-glow-lg": "0 0 56px rgba(160, 32, 240, 0.55)",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1", transform: "scale(1)" },
          "50%": { opacity: "0.45", transform: "scale(1.25)" },
        },
        "float-slow": {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 1.8s ease-in-out infinite",
        "float-slow": "float-slow 5s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
