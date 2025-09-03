import type { Config } from "tailwindcss";
export default {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0b0b10",
        card: "#12121a",
        ink: "#eaeaf0",
        sub: "#a9a9b3",
        accent: "#7ae0ff"
      }
    }
  },
  plugins: []
} satisfies Config;
