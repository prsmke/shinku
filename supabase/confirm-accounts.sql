-- Approves accounts that were created while "Confirm email" was still on, so they can log in.
-- Run it once in the Supabase SQL Editor, after turning "Confirm email" off.
-- It approves EVERY waiting account, so use it while practicing, before real customers sign up.
update auth.users set email_confirmed_at = now() where email_confirmed_at is null;
