import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url("Must be a valid Postgres connection URL"),
  ADMIN_JWT_SECRET: z.string().min(8, "JWT secret must be at least 8 characters"),
  ADMIN_EMAIL: z.string().email("Must be a valid email for admin"),
  ADMIN_PASSWORD: z.string().min(6, "Admin password must be at least 6 characters"),
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  PORT: z.coerce.number().default(3000),
});

// Since Next.js might evaluate this both on client and server in some contexts,
// we ensure we only parse on the server where process.env is fully populated,
// OR we just use process.env and safely parse.
// Note: NEXT_PUBLIC_ variables could be added here if needed.

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {
  console.error("❌ Invalid environment variables:", parsedEnv.error.format());
  throw new Error("Invalid environment variables");
}

export const env = parsedEnv.data;
