import { createClient } from "@supabase/supabase-js";
import { config } from "dotenv";

// Load secrets from the .env file
config();

// Create and export the Supabase connection
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default supabase;
