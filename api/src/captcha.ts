const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

export type CaptchaVerifier = (token: string | undefined) => Promise<boolean>;

// Same rules as ILM's src/lib/captcha.ts: no secret (dev) passes everything; errors fail closed.
export const createCaptchaVerifier =
  (secret: string | undefined): CaptchaVerifier =>
  async (token) => {
    if (!secret) return true;
    if (!token) return false;
    try {
      const res = await fetch(SITEVERIFY_URL, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({ secret, response: token }),
      });
      const data = (await res.json()) as { success?: boolean };
      return data.success === true;
    } catch {
      return false;
    }
  };
