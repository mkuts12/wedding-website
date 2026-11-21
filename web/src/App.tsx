import { useEffect, useState } from "react";
import { fetchInvite, type Invite, NotFoundError } from "./api.ts";
import { wedding } from "./content.ts";
import { RsvpForm, RsvpSummary } from "./Rsvp.tsx";

const inviteCode = new URLSearchParams(window.location.search).get("code");

type LoadState =
  | { status: "loading" }
  | { status: "not_found" }
  | { status: "error" }
  | { status: "ready"; invite: Invite; editing: boolean };

export const App = () => (
  <main className="mx-auto max-w-xl px-4 py-12 sm:py-20">
    <Hero />
    <Details />
    <section className="mt-12 rounded-2xl border border-line bg-white/70 p-6 shadow-sm sm:p-8">
      <h2 className="mb-6 text-center font-display text-3xl">אישור הגעה</h2>
      {inviteCode ? <RsvpSection code={inviteCode} /> : <Notice>לאישור הגעה, השתמשו בקישור האישי ששלחנו לכם.</Notice>}
    </section>
  </main>
);

const Hero = () => (
  <header className="text-center">
    <p className="text-sm tracking-widest text-muted">מתחתנים!</p>
    <h1 className="mt-3 font-display text-5xl leading-tight sm:text-6xl">{wedding.couple}</h1>
    <p className="mt-4 text-lg">{wedding.dateLabel}</p>
  </header>
);

const Details = () => (
  <section className="mt-10 grid gap-4 text-center sm:grid-cols-2">
    <DetailCard title="מתי">{wedding.timeLabel}</DetailCard>
    <DetailCard title="איפה">
      <span className="block">{wedding.venue}</span>
      <span className="block text-muted">{wedding.address}</span>
      <a className="mt-2 inline-block text-accent underline underline-offset-4" href={wedding.wazeUrl} target="_blank" rel="noreferrer">
        ניווט ב-Waze
      </a>
    </DetailCard>
  </section>
);

const DetailCard = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl border border-line p-5">
    <h3 className="mb-2 font-display text-xl">{title}</h3>
    <div>{children}</div>
  </div>
);

const Notice = ({ children }: { children: React.ReactNode }) => <p className="text-center text-muted">{children}</p>;

const RsvpSection = ({ code }: { code: string }) => {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  const load = () => {
    setState({ status: "loading" });
    fetchInvite(code)
      .then((invite) => setState({ status: "ready", invite, editing: invite.attending === null }))
      .catch((err) => setState({ status: err instanceof NotFoundError ? "not_found" : "error" }));
  };

  useEffect(load, [code]);

  const showSaved = (invite: Invite) => setState({ status: "ready", invite, editing: false });
  const startEditing = () => state.status === "ready" && setState({ ...state, editing: true });

  switch (state.status) {
    case "loading":
      return <Notice>טוען…</Notice>;
    case "not_found":
      return <Notice>הקישור לא תקין. בדקו את הקישור ששלחנו או צרו איתנו קשר.</Notice>;
    case "error":
      return (
        <div className="text-center">
          <Notice>משהו השתבש. נסו שוב בעוד רגע.</Notice>
          <button className="mt-4 text-accent underline underline-offset-4" onClick={load}>
            נסו שוב
          </button>
        </div>
      );
    case "ready":
      return state.editing ? (
        <RsvpForm code={code} invite={state.invite} onSaved={showSaved} />
      ) : (
        <RsvpSummary invite={state.invite} onEdit={startEditing} />
      );
  }
};
