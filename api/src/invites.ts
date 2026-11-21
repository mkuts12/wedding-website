import { randomInt } from "node:crypto";
import { z } from "zod";

// No 0/o/1/l/i, so codes survive being read aloud or retyped.
const CODE_ALPHABET = "23456789abcdefghjkmnpqrstuvwxyz";
const CODE_LENGTH = 10;

export const generateCode = (): string =>
  Array.from({ length: CODE_LENGTH }, () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]).join("");

export const isWellFormedCode = (code: string): boolean =>
  code.length === CODE_LENGTH && [...code].every((ch) => CODE_ALPHABET.includes(ch));

export type Invite = {
  code: string;
  name: string;
  maxGuests: number;
  phone: string | null;
  attending: boolean | null;
  guestCount: number | null;
  message: string | null;
  respondedAt: Date | null;
};

export type RsvpAnswer = { attending: boolean; guestCount: number; message: string | null };

export interface InviteStore {
  findByCode(code: string): Promise<Invite | null>;
  saveAnswer(code: string, answer: RsvpAnswer): Promise<Invite>;
  list(): Promise<Invite[]>;
}

export const rsvpBodySchema = z.object({
  attending: z.boolean(),
  guestCount: z.number().int().min(0),
  message: z.string().trim().max(1000).optional(),
  turnstileToken: z.string().max(2048).optional(),
});

export type RsvpBody = z.infer<typeof rsvpBodySchema>;

// Returns the answer to store, or an error string when the body breaks the invite's limits.
export const toAnswer = (invite: Invite, body: RsvpBody): RsvpAnswer | string => {
  if (body.attending && (body.guestCount < 1 || body.guestCount > invite.maxGuests)) {
    return `guestCount must be between 1 and ${invite.maxGuests}`;
  }
  return {
    attending: body.attending,
    guestCount: body.attending ? body.guestCount : 0,
    message: body.message || null,
  };
};

export const toPublicInvite = ({ name, maxGuests, attending, guestCount, message, respondedAt }: Invite) => ({
  name,
  maxGuests,
  attending,
  guestCount,
  message,
  respondedAt: respondedAt?.toISOString() ?? null,
});
