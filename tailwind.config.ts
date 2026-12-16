import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./config/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        maroon:   "#4e0912",
        deep:     "#2c040a",
        sindoor:  "#c1121f",
        holud:    "#f7c844",
        gold:     "#d4a04a",
        "gold-lt":"#f3d58f",
        ivory:    "#fbf4e6",
        ink:      "#3a0a10",
        "ink-soft":"#6b3a2e",
        paan:     "#1d5a2c",
      },
    },
  },
  plugins: [],
};
export default config;
