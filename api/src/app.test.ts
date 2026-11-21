import { describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { createCaptchaVerifier } from "./captcha.ts";
import { generateCode, type Invite, type InviteStore, isWellFormedCode } from "./invites.ts";

const makeInvite = (overrides: Partial<Invite> = {}): Invite => ({
  code: generateCode(),
  name: "משפחת כהן",
  maxGuests: 3,
  phone: null,
  attending: null,
  guestCount: null,
  message: null,
  respondedAt: null,
  ...overrides,
});

const memoryStore = (invites: Invite[]): InviteStore => ({
  findByCode: async (code) => invites.find((i) => i.code === code) ?? null,
  saveAnswer: async (code, answer) => {
    const invite = invites.find((i) => i.code === code)!;
    Object.assign(invite, answer, { respondedAt: new Date() });
    return invite;
  },
  list: async () => invites,
});

const setup = (invite = makeInvite()) => ({
  invite,
  app: createApp({
    store: memoryStore([invite]),
    allowedOrigin: "https://example.github.io",
    adminPassword: "pw",
    verifyCaptcha: async (token) => token !== "bot",
    event,
  }),
});

const event = { timeLabel: "חופה 13:00", venue: "האולם", address: "רחוב 1", wazeUrl: "https://waze.com/ul?q=x" };

const putRsvp = (app: ReturnType<typeof createApp>, code: string, body: unknown) =>
  app.request(`/invites/${code}/rsvp`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

describe("codes", () => {
  it("generates well-formed codes", () => {
    expect(isWellFormedCode(generateCode())).toBe(true);
    expect(isWellFormedCode("not-a-code")).toBe(false);
  });
});

describe("GET /invites/:code", () => {
  it("returns the public invite without the phone or code", async () => {
    const { app, invite } = setup(makeInvite({ phone: "050-0000000" }));
    const res = await app.request(`/invites/${invite.code}`);
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toMatchObject({ name: "משפחת כהן", maxGuests: 3, attending: null, event });
    expect(body).not.toHaveProperty("phone");
    expect(body).not.toHaveProperty("code");
  });

  it("returns 404 without event details for an unknown code", async () => {
    const { app } = setup();
    const res = await app.request(`/invites/${generateCode()}`);
    expect(res.status).toBe(404);
    expect(await res.text()).not.toContain(event.venue);
  });

  it("sends CORS headers for the allowed origin", async () => {
    const { app, invite } = setup();
    const res = await app.request(`/invites/${invite.code}`, { headers: { Origin: "https://example.github.io" } });
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe("https://example.github.io");
  });
});

describe("PUT /invites/:code/rsvp", () => {
  it("saves an attending answer", async () => {
    const { app, invite } = setup();
    const res = await putRsvp(app, invite.code, { attending: true, guestCount: 2, message: "צמחוני" });
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ attending: true, guestCount: 2, message: "צמחוני" });
  });

  it("stores zero guests when not attending", async () => {
    const { app, invite } = setup();
    const res = await putRsvp(app, invite.code, { attending: false, guestCount: 3 });
    expect(await res.json()).toMatchObject({ attending: false, guestCount: 0 });
  });

  it("rejects more guests than invited", async () => {
    const { app, invite } = setup();
    expect((await putRsvp(app, invite.code, { attending: true, guestCount: 4 })).status).toBe(400);
  });

  it("rejects a malformed body", async () => {
    const { app, invite } = setup();
    expect((await putRsvp(app, invite.code, { attending: "yes" })).status).toBe(400);
  });

  it("rejects a failed captcha without saving", async () => {
    const { app, invite } = setup();
    const res = await putRsvp(app, invite.code, { attending: true, guestCount: 1, turnstileToken: "bot" });
    expect(res.status).toBe(403);
    expect(invite.respondedAt).toBeNull();
  });
});

describe("createCaptchaVerifier", () => {
  it("passes everything without a secret", async () => {
    expect(await createCaptchaVerifier(undefined)(undefined)).toBe(true);
  });

  it("fails a missing token when a secret is set", async () => {
    expect(await createCaptchaVerifier("secret")(undefined)).toBe(false);
  });
});

describe("/admin", () => {
  it("requires basic auth", async () => {
    const { app } = setup();
    expect((await app.request("/admin/invites")).status).toBe(401);
  });

  it("exports CSV with the admin password", async () => {
    const { app } = setup();
    const res = await app.request("/admin/invites.csv", { headers: { Authorization: `Basic ${btoa("admin:pw")}` } });
    expect(res.status).toBe(200);
    expect(await res.text()).toContain("משפחת כהן");
  });
});
