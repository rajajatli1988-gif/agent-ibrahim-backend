import { config as loadEnv } from "dotenv";

loadEnv();

const required = ["SUPABASE_URL", "SUPABASE_ANON_KEY", "NODE_ENV"];

if (process.env.NODE_ENV === "production") {
  required.push("ALLOWED_ORIGIN");
}

const missing = required.filter((key) => !process.env[key]);

if (missing.length > 0) {
  console.error(`Missing required environment variables: ${missing.join(", ")}`);
  process.exit(1);
}

export const env = {
  SUPABASE_URL: process.env.SUPABASE_URL,
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY,
  NODE_ENV: process.env.NODE_ENV,
  ALLOWED_ORIGIN: process.env.ALLOWED_ORIGIN,
};
