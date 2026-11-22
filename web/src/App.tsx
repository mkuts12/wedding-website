import { useEffect, useState } from "react";
import { type EventDetails, fetchInvite, type Invite, NotFoundError } from "./api.ts";
import { wedding } from "./content.ts";
import { DECOR } from "./decor/index.ts";
import type { Decor } from "./decor/types.ts";
import { RsvpForm, RsvpSummary } from "./Rsvp.tsx";
import { showThemePicker, useTheme } from "./theme.ts";
import { ThemePicker } from "./ThemePicker.tsx";

const inviteCode = new URLSearchParams(window.location.search).get("code");

type LoadState =
  | { status: "no_code" }
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error" }
  | { status: "ready"; invite: Invite; editing: boolean };

export const App = () => {
  const [theme, setTheme] = useTheme();
  const [state, setState] = useState<LoadState>(inviteCode ? { status: "loading" } : { status: "no_code" });
  const decor = DECOR[theme];

  const load = () => {
    if (!inviteCode) return;
    setState({ status: "loading" });
    fetchInvite(inviteCode)
      .then((invite) => setState({ status: "ready", invite, editing: invite.attending === null }))
      .catch((err) => setState({ status: err instanceof NotFoundError ? "not_found" : "error" }));
  };

  useEffect(load, []);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      {decor.Backdrop && <decor.Backdrop />}
      <main className={`relative mx-auto w-full max-w-xl flex-1 px-4 pt-12 sm:pt-20 ${showThemePicker ? "pb-28" : "pb-12"}`}>
        <Hero decor={decor} />
        {state.status === "ready" && <Details event={state.invite.event} />}
        <section className="card mt-12 p-6 sm:p-8">
          <h2 className="mb-6 text-center font-display text-3xl">אישור הגעה</h2>
          <RsvpBody state={state} setState={setState} onRetry={load} decor={decor} />
        </section>
      </main>
      {decor.Footer && <decor.Footer />}
      {showThemePicker && <ThemePicker theme={theme} onChange={setTheme} />}
    </div>
  );
};

const Hero = ({ decor }: { decor: Decor }) => (
  <header className="relative text-center">
    {decor.HeroTop && <decor.HeroTop />}
    <p className="hero-kicker text-sm tracking-widest text-muted">מתחתנים!</p>
    <h1 className="hero-title mt-3 font-display text-5xl leading-tight sm:text-6xl">{wedding.couple}</h1>
    {decor.HeroBelowTitle && <decor.HeroBelowTitle />}
    <p className="hero-date mt-4 text-lg">{wedding.dateLabel}</p>
  </header>
);

const Details = ({ event }: { event: EventDetails }) => (
  <section className="mt-10 grid gap-4 text-center sm:grid-cols-2">
    <DetailCard title="מתי">{event.timeLabel}</DetailCard>
    <DetailCard title="איפה">
      <span className="block">{event.venue}</span>
      <span className="block text-muted">{event.address}</span>
      <a className="link mt-2 inline-block" href={event.wazeUrl} target="_blank" rel="noreferrer">
        ניווט ב-Waze
      </a>
    </DetailCard>
  </section>
);

const DetailCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="card p-5">
    <h3 className="mb-2 font-display text-xl">{title}</h3>
    <div>{children}</div>
  </div>
);

const Notice = ({ children }: { children: React.ReactNode }) => <p className="text-center text-muted">{children}</p>;

type BodyProps = { state: LoadState; setState: (state: LoadState) => void; onRetry: () => void; decor: Decor };

const RsvpBody = ({ state, setState, onRetry, decor }: BodyProps) => {
  const showSaved = (invite: Invite) => setState({ status: "ready", invite, editing: false });

  switch (state.status) {
    case "no_code":
      return <Notice>לפרטים ולאישור הגעה, השתמשו בקישור האישי ששלחנו לכם.</Notice>;
    case "loading":
      return <Notice>טוען…</Notice>;
    case "not_found":
      return <Notice>הקישור לא תקין. בדקו את הקישור ששלחנו או צרו איתנו קשר.</Notice>;
    case "error":
      return (
        <div className="text-center">
          <Notice>משהו השתבש. נסו שוב בעוד רגע.</Notice>
          <button className="link mt-4" onClick={onRetry}>
            נסו שוב
          </button>
        </div>
      );
    case "ready":
      return state.editing ? (
        <RsvpForm code={inviteCode!} invite={state.invite} onSaved={showSaved} />
      ) : (
        <RsvpSummary
          invite={state.invite}
          onEdit={() => setState({ ...state, editing: true })}
          accent={state.invite.attending && decor.Celebrate ? <decor.Celebrate /> : null}
        />
      );
  }
};
