import { config } from "dotenv";
import { z } from "zod";

config({ path: process.env.NODE_ENV === "test" ? ".env.test" : ".env" });

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().min(1).max(65535).default(4000),
  DATABASE_URL: z.string().nonempty("DATABASE_URL is required").default("file:./dev.db"),
  FRONTEND_ORIGIN: z.string().url().optional()
});

export const env = envSchema.parse(process.env);
