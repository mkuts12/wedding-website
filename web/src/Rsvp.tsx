import { type FormEvent, type ReactNode, useRef, useState } from "react";
import { type Invite, submitRsvp } from "./api.ts";
import { type CaptchaHandle, CaptchaWidget } from "./CaptchaWidget.tsx";
import { wedding } from "./content.ts";

const seatsLabel = (count: number) => (count === 1 ? "מקום אחד" : `${count} מקומות`);
const guestsLabel = (count: number) => (count === 1 ? "אורח אחד" : `${count} אורחים`);

type FormProps = { code: string; invite: Invite; onSaved: (invite: Invite) => void };

export const RsvpForm = ({ code, invite, onSaved }: FormProps) => {
  const [attending, setAttending] = useState<boolean | null>(invite.attending);
  const [guestCount, setGuestCount] = useState(invite.guestCount || invite.maxGuests);
  const [message, setMessage] = useState(invite.message ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [failed, setFailed] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const captchaRef = useRef<CaptchaHandle>(null);

  const handleFailure = () => {
    setFailed(true);
    captchaRef.current?.reset();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (attending === null || captchaToken === null) return;
    setSubmitting(true);
    setFailed(false);
    submitRsvp(code, {
      attending,
      guestCount: attending ? guestCount : 0,
      message: message.trim() || undefined,
      turnstileToken: captchaToken || undefined,
    })
      .then(onSaved)
      .catch(handleFailure)
      .finally(() => setSubmitting(false));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <p className="text-center">
        שלום {invite.name},
        <br />
        <span className="text-muted">נשמח לדעת אם תגיעו, עד {wedding.rsvpBy}.</span>
      </p>

      <div className="grid grid-cols-2 gap-3">
        <ChoiceButton selected={attending === true} onClick={() => setAttending(true)}>
          מגיעים!
        </ChoiceButton>
        <ChoiceButton selected={attending === false} onClick={() => setAttending(false)}>
          לא נוכל להגיע
        </ChoiceButton>
      </div>

      {attending && invite.maxGuests > 1 && (
        <label className="block">
          <span className="mb-1 block font-semibold">כמה תהיו?</span>
          <select className="field" value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))}>
            {Array.from({ length: invite.maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {guestsLabel(n)}
              </option>
            ))}
          </select>
        </label>
      )}

      <label className="block">
        <span className="mb-1 block font-semibold">רוצים להוסיף משהו?</span>
        <textarea
          className="field"
          rows={3}
          maxLength={1000}
          placeholder="העדפות תזונה, ברכה, כל דבר"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </label>

      <CaptchaWidget ref={captchaRef} onVerify={setCaptchaToken} />

      {failed && <p className="text-center text-red-700">השליחה נכשלה. נסו שוב.</p>}

      <button type="submit" disabled={attending === null || captchaToken === null || submitting} className="btn">
        {submitting ? "שולחים…" : "שליחה"}
      </button>
    </form>
  );
};

type ChoiceProps = { selected: boolean; onClick: () => void; children: ReactNode };

const ChoiceButton = ({ selected, onClick, children }: ChoiceProps) => (
  <button type="button" onClick={onClick} aria-pressed={selected} className="choice">
    {children}
  </button>
);

type SummaryProps = { invite: Invite; onEdit: () => void; accent: ReactNode };

export const RsvpSummary = ({ invite, onEdit, accent }: SummaryProps) => (
  <div className="space-y-4 text-center">
    {accent}
    {invite.attending ? (
      <p className="text-lg">
        תודה {invite.name}! שמרנו לכם {seatsLabel(invite.guestCount ?? 0)}.
        <br />
        מחכים לראותכם 🎉
      </p>
    ) : (
      <p className="text-lg">תודה שעדכנתם, {invite.name}. נתגעגע!</p>
    )}
    <button className="link" onClick={onEdit}>
      שינוי תשובה
    </button>
  </div>
);
