import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

/** null when Supabase isn't configured, so the rest of the app still runs. */
export const db = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;