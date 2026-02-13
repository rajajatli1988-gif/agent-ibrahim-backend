import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";
import { AppError } from "../utils/AppError.js";

config();

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY;

// Middleware: read JWT from header, create per-request Supabase client
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return next(new AppError(401, "UNAUTHORIZED", "Missing or invalid Authorization header. Use: Bearer <token>"));
  }

  const token = header.split(" ")[1];

  // Create a Supabase client that "acts as" this user
  req.supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    global: {
      headers: { Authorization: `Bearer ${token}` },
    },
  });

  next();
}
