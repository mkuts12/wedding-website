import { type Ref, useEffect, useImperativeHandle, useRef } from "react";

type TurnstileOptions = {
  sitekey: string;
  language: string;
  callback: (token: string) => void;
  "expired-callback": () => void;
  "error-callback": () => void;
};

declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, opts: TurnstileOptions) => string;
      reset: (widgetId: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

const SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

let scriptPromise: Promise<void> | null = null;

const loadTurnstile = () =>
  (scriptPromise ??= new Promise((resolve, reject) => {
    const script = Object.assign(document.createElement("script"), { src: SCRIPT_URL, async: true });
    script.onload = () => resolve();
    script.onerror = reject;
    document.head.append(script);
  }));

// Re-arms the widget after a failed submit: Turnstile tokens are single-use.
export type CaptchaHandle = { reset: () => void };

// null = no usable token yet; "" = no site key configured (dev), which the API's stub accepts.
type Props = { onVerify: (token: string | null) => void; ref?: Ref<CaptchaHandle> };

// Cloudflare Turnstile, same setup as ILM's CaptchaWidget.
export const CaptchaWidget = ({ onVerify, ref }: Props) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
      onVerify(SITE_KEY ? null : "");
    },
  }));

  useEffect(() => {
    if (!SITE_KEY) {
      onVerify("");
      return;
    }
    let cancelled = false;
    loadTurnstile().then(() => {
      if (cancelled || !containerRef.current) return;
      widgetIdRef.current = window.turnstile!.render(containerRef.current, {
        sitekey: SITE_KEY,
        language: "he",
        callback: onVerify,
        "expired-callback": () => onVerify(null),
        "error-callback": () => onVerify(null),
      });
    });
    return () => {
      cancelled = true;
      if (widgetIdRef.current) window.turnstile?.remove(widgetIdRef.current);
      widgetIdRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return SITE_KEY ? <div ref={containerRef} className="flex justify-center" /> : null;
};
