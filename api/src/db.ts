import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/prisma/client.ts";
import type { InviteStore } from "./invites.ts";

export const createPrisma = (databaseUrl: string) =>
  new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

export const createPrismaStore = (prisma: PrismaClient): InviteStore => ({
  findByCode: (code) => prisma.invite.findUnique({ where: { code } }),
  saveAnswer: (code, answer) => prisma.invite.update({ where: { code }, data: { ...answer, respondedAt: new Date() } }),
  list: () => prisma.invite.findMany({ orderBy: { name: "asc" } }),
});
