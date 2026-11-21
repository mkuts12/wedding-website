import { serve } from "@hono/node-server";
import { createApp } from "./app.ts";
import { createPrisma, createPrismaStore } from "./db.ts";
import { requireEnv } from "./env.ts";

const app = createApp({
  store: createPrismaStore(createPrisma(requireEnv("DATABASE_URL"))),
  allowedOrigin: requireEnv("ALLOWED_ORIGIN"),
  adminPassword: requireEnv("ADMIN_PASSWORD"),
});

const port = Number(process.env.PORT ?? 3001);

// Loopback only — nginx is the public entry point.
serve({ fetch: app.fetch, port, hostname: "127.0.0.1" }, () => console.log(`wedding-api listening on 127.0.0.1:${port}`));
