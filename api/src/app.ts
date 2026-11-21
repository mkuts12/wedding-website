import { Hono } from "hono";
import { basicAuth } from "hono/basic-auth";
import { cors } from "hono/cors";
import type { CaptchaVerifier } from "./captcha.ts";
import { toCsv } from "./csv.ts";
import type { EventDetails } from "./event.ts";
import { type Invite, type InviteStore, isWellFormedCode, rsvpBodySchema, toAnswer, toPublicInvite } from "./invites.ts";

type AppConfig = {
  store: InviteStore;
  allowedOrigin: string;
  adminPassword: string;
  verifyCaptcha: CaptchaVerifier;
  event: EventDetails;
};

const CSV_COLUMNS = ["name", "phone", "maxGuests", "attending", "guestCount", "message", "respondedAt", "code"] as const;

const invitesToCsv = (invites: Invite[]): string => toCsv([[...CSV_COLUMNS], ...invites.map((i) => CSV_COLUMNS.map((col) => i[col]))]);

export const createApp = ({ store, allowedOrigin, adminPassword, verifyCaptcha, event }: AppConfig) => {
  const app = new Hono();

  const inviteResponse = (invite: Invite) => ({ ...toPublicInvite(invite), event });

  app.get("/health", (c) => c.json({ ok: true }));

  app.use("/invites/*", cors({ origin: allowedOrigin, allowMethods: ["GET", "PUT"] }));

  app.get("/invites/:code", async (c) => {
    const code = c.req.param("code");
    const invite = isWellFormedCode(code) ? await store.findByCode(code) : null;
    return invite ? c.json(inviteResponse(invite)) : c.json({ error: "not_found" }, 404);
  });

  app.put("/invites/:code/rsvp", async (c) => {
    const code = c.req.param("code");
    const invite = isWellFormedCode(code) ? await store.findByCode(code) : null;
    if (!invite) return c.json({ error: "not_found" }, 404);

    const parsed = rsvpBodySchema.safeParse(await c.req.json().catch(() => null));
    if (!parsed.success) return c.json({ error: "invalid_body" }, 400);
    if (!(await verifyCaptcha(parsed.data.turnstileToken))) return c.json({ error: "captcha_failed" }, 403);

    const answer = toAnswer(invite, parsed.data);
    if (typeof answer === "string") return c.json({ error: "invalid_body", detail: answer }, 400);

    return c.json(inviteResponse(await store.saveAnswer(code, answer)));
  });

  app.use("/admin/*", basicAuth({ username: "admin", password: adminPassword }));

  app.get("/admin/invites", async (c) => c.json(await store.list()));

  app.get("/admin/invites.csv", async (c) => {
    c.header("Content-Type", "text/csv; charset=utf-8");
    c.header("Content-Disposition", 'attachment; filename="rsvps.csv"');
    return c.body(invitesToCsv(await store.list()));
  });

  return app;
};
