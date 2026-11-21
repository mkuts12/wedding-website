import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// GitHub Pages serves the site under /<repo-name>/.
export default defineConfig({
  base: "/wedding-website/",
  plugins: [react(), tailwindcss()],
});
