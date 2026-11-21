// Usage: npm run import -- guests.csv [links.csv]
// guests.csv columns: name,maxGuests,phone. Re-running is safe: existing names keep their code.
import { readFileSync, writeFileSync } from "node:fs";
import { parse } from "csv-parse/sync";
import { toCsv } from "../src/csv.ts";
import { createPrisma } from "../src/db.ts";
import { requireEnv } from "../src/env.ts";
import { generateCode } from "../src/invites.ts";

type GuestRow = { name: string; maxGuests: string; phone?: string };

const [inputPath, outputPath = "links.csv"] = process.argv.slice(2);
if (!inputPath) throw new Error("Usage: npm run import -- guests.csv [links.csv]");

const siteUrl = requireEnv("SITE_URL");
const prisma = createPrisma(requireEnv("DATABASE_URL"));

const rows: GuestRow[] = parse(readFileSync(inputPath), { columns: true, skip_empty_lines: true, trim: true, bom: true });

const toInviteData = (row: GuestRow) => {
  const maxGuests = Number(row.maxGuests);
  if (!row.name || !Number.isInteger(maxGuests) || maxGuests < 1) throw new Error(`Bad row: ${JSON.stringify(row)}`);
  return { name: row.name, maxGuests, phone: row.phone || null };
};

const upsertInvite = (data: ReturnType<typeof toInviteData>) =>
  prisma.invite.upsert({
    where: { name: data.name },
    create: { ...data, code: generateCode() },
    update: { maxGuests: data.maxGuests, phone: data.phone },
  });

const invites = await Promise.all(rows.map(toInviteData).map(upsertInvite));

const linkFor = (code: string) => `${siteUrl}?code=${code}`;
writeFileSync(outputPath, toCsv([["name", "phone", "link"], ...invites.map((i) => [i.name, i.phone, linkFor(i.code)])]));

console.log(`Upserted ${invites.length} invites; links written to ${outputPath}`);
await prisma.$disconnect();
