/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        base: {
          950: "#050914",
          900: "#0A1020",
          800: "#101832",
          700: "#182448",
        },
        accent: {
          400: "#3DDC97",
          500: "#22C08E",
          600: "#189873",
        },
        gold: {
          400: "#F2C879",
          500: "#E0AE4D",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(61,220,151,0.15), 0 8px 30px rgba(0,0,0,0.4)",
      },
      backgroundImage: {
        "grid-glow":
          "radial-gradient(circle at 20% 0%, rgba(61,220,151,0.12), transparent 40%), radial-gradient(circle at 80% 100%, rgba(224,174,77,0.08), transparent 40%)",
      },
    },
  },
  plugins: [],
};
