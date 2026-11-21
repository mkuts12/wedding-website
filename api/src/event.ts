import { readFileSync } from "node:fs";
import { z } from "zod";

// Venue and times stay off the public page and repo; only valid invite links receive them.
const eventDetailsSchema = z.object({
  timeLabel: z.string().min(1),
  venue: z.string().min(1),
  address: z.string().min(1),
  wazeUrl: z.url(),
});

export type EventDetails = z.infer<typeof eventDetailsSchema>;

export const loadEventDetails = (path: string): EventDetails =>
  eventDetailsSchema.parse(JSON.parse(readFileSync(path, "utf8")));
