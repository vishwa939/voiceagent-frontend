/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/app/**/*.{js,jsx,mdx}",
    "./src/components/**/*.{js,jsx,mdx}",
    "./src/hooks/**/*.{js,jsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        porcelain: "#FBF9F6",
        stone: {
          150: "#F0ECE5",
          250: "#E4DDD2",
        },
        sage: {
          50: "#F1F7F5",
          100: "#DCECE7",
          600: "#2F6F5E",
          700: "#24574A",
          800: "#1C443A",
        },
        terracotta: {
          50: "#FBF2F0",
          100: "#F5DDD8",
          600: "#C05746",
          700: "#9E4234",
        },
        ink: "#1F2421",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};

export default config;
