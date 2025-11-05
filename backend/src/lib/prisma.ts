import { PrismaClient } from "@prisma/client";

import { env } from "../config/env.js";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

const createClient = () =>
  new PrismaClient({
    log: env.NODE_ENV === "development" ? ["query", "warn", "error"] : ["warn", "error"]
  });

export const prisma = global.prisma ?? createClient();

if (env.NODE_ENV !== "production") {
  global.prisma = prisma;
}
