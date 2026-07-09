import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#18201f",
        leaf: "#2f6f5e",
        mint: "#e7f3ee",
        coral: "#df614f",
        amberline: "#b9812e",
        paper: "#fbfaf6"
      }
    }
  },
  plugins: []
};

export default config;
