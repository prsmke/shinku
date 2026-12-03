import { createClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "./config.js";

export const configured = /^https?:\/\//.test(SUPABASE_URL) && SUPABASE_KEY.length > 20;

// "pkce" keeps sign-in links from colliding with the #/ page addresses.
export const supabase = configured ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: "pkce" } }) : null;
