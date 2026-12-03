-- Turns an account into the shop owner (Orders and Pricing pages).
-- 1. Sign up on the website first. 2. Change the email below. 3. Run this in the Supabase SQL Editor.
-- 4. Log out and log in again.
update public.accounts set is_admin = true where email = 'miketancontian2nd@gmail.com';

-- Check who is an admin:
select name, email from public.accounts where is_admin;
