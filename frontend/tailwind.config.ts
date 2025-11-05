import type { Config } from "tailwindcss";
import colors from "tailwindcss/colors";

const config: Config = {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          ...colors.indigo,
          foreground: "#ffffff"
        }
      }
    }
  },
  plugins: []
};

export default config;
