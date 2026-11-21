const API_URL = import.meta.env.VITE_API_URL;

export type EventDetails = { timeLabel: string; venue: string; address: string; wazeUrl: string };

export type Invite = {
  event: EventDetails;
  name: string;
  maxGuests: number;
  attending: boolean | null;
  guestCount: number | null;
  message: string | null;
  respondedAt: string | null;
};

export type RsvpAnswer = { attending: boolean; guestCount: number; message?: string; turnstileToken?: string };

export class NotFoundError extends Error {}

const parse = async (res: Response): Promise<Invite> => {
  if (res.status === 404) throw new NotFoundError();
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
};

export const fetchInvite = (code: string) => fetch(`${API_URL}/invites/${encodeURIComponent(code)}`).then(parse);

export const submitRsvp = (code: string, answer: RsvpAnswer) =>
  fetch(`${API_URL}/invites/${encodeURIComponent(code)}/rsvp`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(answer),
  }).then(parse);
