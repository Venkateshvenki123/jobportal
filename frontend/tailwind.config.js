/** @type {import('tailwindcss').Config} */
export default {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Arvo"', "Georgia", "serif"],
        display: ['"Arvo"', "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        carbon: "#050505",
        charcoal: "#0E0E11",
        graphite: "#16161B",
        hairline: "#232329",
        lime: {
          electric: "#CCFF00",
        },
        cyan: {
          cool: "#38BDF8",
        },
      },
    },
  },
  plugins: [],
};
