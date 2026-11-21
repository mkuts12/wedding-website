import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  // The production API rejects RSVPs without a Turnstile token, so a keyless prod build would be broken.
  if (mode === "production" && !loadEnv(mode, process.cwd()).VITE_TURNSTILE_SITE_KEY) {
    throw new Error("VITE_TURNSTILE_SITE_KEY must be set for production builds (web/.env.production)");
  }
  return {
    // GitHub Pages serves the site under /<repo-name>/.
    base: "/wedding-website/",
    plugins: [react(), tailwindcss()],
  };
});
