// 1. Create a project at supabase.com and run supabase/schema.sql in its SQL Editor.
// 2. Paste the two values below from your project's API settings.
// The anon (publishable) key is meant to be public: the database rules protect your data.
// NEVER put the service_role or secret key in this file.
export const SUPABASE_URL = "https://fmkdkcapqaglswokruyx.supabase.co";
export const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZta2RrY2FwcWFnbHN3b2tydXl4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYzMjY4MTYsImV4cCI6MjExMTkwMjgxNn0._Z45phNFK7swgAUuNA1U1neePjOcU8kLuB8lJ8EFaSY";

// Public address of your site, written onto NFC cards and QR codes, for example
// "https://yourname.github.io/shinku-static/". Leave empty to use the address you are viewing.
export const SITE_URL = "";

// Customer pages open at a short address such as https://shinkucards.vercel.app/your-name.
// That needs vercel.json, so set this to false on GitHub Pages. On your own computer
// (localhost or 127.0.0.1) pages always use the #/u/your-name address instead.
export const SHORT_LINKS = true;

// Shown on the policy pages so people can reach you about their data and orders. It will be public.
export const CONTACT_EMAIL = "";
