import { serve } from "@hono/node-server";
import { createApp } from "./app.ts";
import { createCaptchaVerifier } from "./captcha.ts";
import { createPrisma, createPrismaStore } from "./db.ts";
import { requireEnv } from "./env.ts";
import { loadEventDetails } from "./event.ts";

// Without a secret every RSVP passes the bot check, so production must not start without one.
const turnstileSecret =
  process.env.NODE_ENV === "production" ? requireEnv("TURNSTILE_SECRET_KEY") : process.env.TURNSTILE_SECRET_KEY;

const app = createApp({
  store: createPrismaStore(createPrisma(requireEnv("DATABASE_URL"))),
  allowedOrigin: requireEnv("ALLOWED_ORIGIN"),
  adminPassword: requireEnv("ADMIN_PASSWORD"),
  verifyCaptcha: createCaptchaVerifier(turnstileSecret),
  event: loadEventDetails(process.env.EVENT_DETAILS_PATH ?? "event.json"),
});

const port = Number(process.env.PORT ?? 3001);

// Loopback only — nginx is the public entry point.
serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => console.log(`wedding-api listening on 127.0.0.1:${port}`));
