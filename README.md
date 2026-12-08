# Shinku

Design a portfolio or link page, design an NFC card, pay once, and the shop prints, encodes and ships it.

| Part | Used |
|---|---|
| Pages and styling | HTML, CSS, JavaScript |
| Interface | React, written with `htm` templates so there is **no build step** |
| Database and login | Supabase (PostgreSQL + Auth) |
| Hosting | Any static host, for example GitHub Pages |

The libraries and fonts load from the internet (esm.sh and Google Fonts), so you need a connection even when running on your own computer.

## Card designs

The **Designs** page (also shown on the home page) has 35 card designs, front and back:

| Collection | Designs |
|---|---|
| Geometric | 10 |
| Tribal | 10 |
| Minimal | 10, including one upright (vertical) card |
| Japanese | 5 |

Every design can be shown in Shinku Red, Shinku White, Obsidian, Sunset, Ivory, Mint or Cobalt (the card designer also offers Aurora). Customers press **Use this design**, or pick one inside the card designer, then add their name, tagline, website and either the design's emblem or their initials. The patterns are drawn in code, so they stay sharp when printed. To add or change a design, edit the files in `js/designs/`.

The sample cards on the home and Designs pages carry the **Shinku logo**. It stays red on Shinku White and Ivory, turns dark green on Mint, and turns white on the darker colors, or takes the design's accent color (such as gold) on designs that use one. The color for each card color is the `logo` entry in `js/lib/themes.js`. When a visitor types a name, it replaces the "SHINKU" lettering, and an uploaded logo replaces the Shinku logo. Cards that customers order do not get the Shinku logo as their emblem.

### Customer logos

Customers can upload their own logo on the **Designs** page or in the card designer. A logo uploaded on the Designs page is carried into the card designer.

- A warning asks them to **remove the picture's background first** and upload a transparent PNG, for example with remove.bg or Canva's Background Remover. The site does not remove backgrounds itself.
- If a picture still looks like it has a solid background, a red message says so, and it is repeated in the order summary. It is a warning, not a block, so check logos before printing. The check looks at the edges of the picture and can be wrong.
- Empty space around the logo is trimmed so it fits the card well. JPG and WebP files are accepted too.
- **Color the logo to match the design** recolors a one-color logo, for example to make a black logo visible on a dark card.
- Before ordering, the customer confirms they have the right to print the logo. The owner can download it from the order's card files screen.

If you ran `supabase/schema.sql` before the card designs and logo upload were added, **run it again**. Otherwise orders will not keep them.

## About Us and policy pages

**About us** (`#/about`) has a "Tap the card" demo, the five steps of a card, and a few numbers taken from the code. The footer links to it and to **Privacy Policy**, **Terms of Service**, **Cookie & Tracking Disclosure** and **Data Privacy**. Customers' live pages and the card files screen have no footer. People creating an account must tick that they agree. That tick is checked in the browser and is not saved in the database.

Before you publish:

1. Put a contact email in [`js/config.js`](js/config.js) as `CONTACT_EMAIL`. Until then the policy pages show a highlighted placeholder. The address will be public.
2. Read every policy in [`js/lib/legal.js`](js/lib/legal.js) and change anything your shop will not do, especially the 7-day replacement, no refund for a change of mind once printing starts, and the age rule (18, or with a parent's permission).
3. These texts are drafts. They have not been reviewed by a lawyer and do not by themselves make the shop compliant with the Data Privacy Act or register it with the National Privacy Commission.
4. When the website starts collecting something new or uses a new service, update the texts and the `UPDATED` date.

## 1. Run it in VS Code

1. Open this folder in VS Code (**File > Open Folder**).
2. Install the **Live Server** extension (VS Code suggests it).
3. Right-click `index.html` and choose **Open with Live Server**. The site opens at `http://127.0.0.1:5500`.

Do not open `index.html` by double-clicking it. Browsers block this kind of page from a `file://` address.

Before Supabase is connected you can see the home page, the shipping calculator (with example prices) and the sample page. Accounts, cards and orders need step 2.

## 2. Connect Supabase (the database)

1. Create a free account at [supabase.com](https://supabase.com) and make a **New project**.
2. Open **SQL Editor**, paste the whole of [`supabase/schema.sql`](supabase/schema.sql), and press **Run**. This creates the tables, the security rules and the starting shipping prices. Running it again later keeps your data.
3. In the project's API settings, copy the **Project URL** and the **anon** (or **publishable**) key into [`js/config.js`](js/config.js):

   ```js
   export const SUPABASE_URL = "https://xxxx.supabase.co";
   export const SUPABASE_KEY = "your anon or publishable key";
   ```

   > **Never** paste the `service_role` or secret key into this project. Anyone could read it and take over your database.

4. In **Authentication > URL Configuration**, set **Site URL** to `http://127.0.0.1:5500/` and add the same address under **Redirect URLs**.
5. **Turn off the confirmation email (required).** Open **Authentication > Sign In / Providers**, switch **Confirm email** off and save. New accounts then work at once and no email is sent. If you signed up while it was still on, run [`supabase/confirm-accounts.sql`](supabase/confirm-accounts.sql) once so that account can log in. With this off, nobody has to prove they own the email address they type.

## 3. Make yourself the shop owner

1. Sign up on the website.
2. Open [`supabase/make-admin.sql`](supabase/make-admin.sql), change `you@example.com` to your email, and run it in the SQL Editor.
3. Log out and log in again. You now have **Orders**, **Users** and **Pricing** in the menu.

### Managing users

**Users** (`#/admin/users`) lists every account with its pages, cards, orders and money paid. Search by name or email, filter by customers, admins or suspended, and press **Manage** to:

- correct the person's name,
- see their pages, cards and orders,
- **Make admin** or **Remove admin**,
- **Suspend** or **Lift suspension**. A suspended account cannot change or order anything, and its public pages and cards stop opening. Nothing is deleted.
- **Change password** for a customer who is locked out. Their old password stops working and they are logged out on every device, so tell them the new one privately. It does not work on admin accounts, so no admin can take over another.
- **Delete account**, which asks you to type their email and cannot be undone. It erases the login, pages, cards, taps and order records, so keep any sales records you need. It is refused while an order is paid for or being made.

You cannot change your own role, suspend or delete yourself, and an admin must lose the admin role before being suspended or deleted. New accounts are still made by people signing up themselves, and there is no "forgot password" email. Use **Change password** instead.

**If your database was set up before this page or the Change password button existed, run `supabase/schema.sql` again.** Your data is kept.

On **Pricing** you can set the card price, shipping fees per zone, your GCash, Maya and bank accounts, and switch demo payments on or off.

## 4. Put it online with GitHub Pages

1. Create a new **public** repository on [github.com](https://github.com).
2. In the VS Code terminal, run these one at a time (use your own repository address):

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "Shinku website"
```

```powershell
git branch -M main
```

```powershell
git remote add origin https://github.com/YOUR-NAME/shinku.git
```

```powershell
git push -u origin main
```

   (VS Code's **Source Control > Publish to GitHub** button does the same.)

3. On GitHub open **Settings > Pages**, choose **Deploy from a branch**, then branch `main` and folder `/ (root)`. After a minute or two your site is at `https://YOUR-NAME.github.io/shinku/`.
4. Put that address in `js/config.js` as `SITE_URL`, commit and push again.
5. In Supabase **Authentication > URL Configuration**, make that address the **Site URL** and add it under **Redirect URLs** (keep the `127.0.0.1` one there too).

Your Supabase URL and anon key will be visible in the public repository. That is expected: they are public by design, and the database rules protect the data.

## Or: put it online with Vercel (no GitHub)

Vercel's free Hobby plan is for **non-commercial use only**. Before you sell cards, move to a paid plan or another host.

1. In the VS Code terminal, go to this folder:

```powershell
cd "C:\Users\MIKE\Desktop\Shinku Static"
```

2. Log in (or create your account) once. If asked to install `vercel`, type `y`:

```powershell
npx.cmd vercel login
```

3. Put the site online. The first time, pick your own team, create a new project named `shinku` (lowercase, no spaces), and answer **N** to changing settings:

```powershell
npx.cmd vercel --prod
```

4. Put the site's main address (like `https://shinku.vercel.app/`, not the long one made for a single upload) in `js/config.js` as `SITE_URL`, and run step 3 again.

**To update the site later**, save your changes and run step 3 again. The `.vercelignore` file makes sure only `index.html`, `assets`, `css` and `js` are uploaded.

## 5. Write an NFC card

1. Set `SITE_URL` **before** writing any card. The address is stored on the chip, and a card that points to your computer will not work on anyone's phone.
2. Use blank NTAG213 or NTAG215 cards.
3. Log in as the owner **on the live site**, open **Orders**, and copy the link under "Write this to the NFC chip". It is the customer's page address, for example `https://shinkucards.vercel.app/mike-tancontian`, and the QR code on the back holds the same address. Each visit to it counts as a tap. Once a card is ordered, the customer can no longer change that address. If the customer turns off all their cards for the page (a lost card), the address shows that the card is turned off. Cards written earlier with a `…/#/c/…` link keep working. On GitHub Pages (`SHORT_LINKS = false`) or on your own computer the chip link is the older `…/#/c/…` form. **Run `supabase/schema.sql` again** before using this, so the database counts these taps and keeps addresses fixed.
4. In a phone app such as **NFC Tools**, write it as a **URL** record, then tap the card to test it.
5. **Download card (PNG or PDF)** on the order opens the card files screen. **Download card (2 PNG files)** saves PNG 1, the front (`USERNAME_FRONT.png`), and PNG 2, the back with its QR code (`USERNAME_BACK.png`). USERNAME is the customer's page address, for example `mike-tancontian_FRONT.png`. Each is 2022 × 1276 px (1276 × 2022 for the upright design), which is 600 dpi on a standard card, with square corners and no shadow. If your browser asks about multiple downloads, allow it, or use the single download link under each side. **Save as PDF** saves one file (`USERNAME_CARD.pdf`) with the front on page 1 and the back on page 2, each page exactly 85.6 × 54 mm (54 × 85.6 mm for the upright design). If you print it, choose actual size (100%).

## Payments

| Method | How it works |
|---|---|
| Cash on Delivery | The owner presses **Cash collected** after delivery |
| GCash, Maya, bank transfer | Fill in your account on **Pricing**. The customer sends money and types the reference number, and you check your account and verify it |
| Demo | Any method without a real account runs as a clearly labelled simulation. No money moves |
| PayMongo (optional) | Online GCash, Maya and card checkout on PayMongo's own page |

**Before selling for real, turn demo payments off on the Pricing page.**

### Optional: PayMongo online payments

PayMongo needs a secret key, which cannot live in a website. It runs as a Supabase Edge Function. This part has not been tested against PayMongo, so try it with **test keys** first.

1. Create a [PayMongo](https://www.paymongo.com) account and copy your **test** secret key.
2. In Supabase **Edge Functions**, deploy a new function named `paymongo` with the contents of [`supabase/functions/paymongo/index.ts`](supabase/functions/paymongo/index.ts). Turn off its **Verify JWT** option: the function checks the login itself.
3. Add the function secrets `PAYMONGO_SECRET_KEY` (your key) and `SITE_URL` (your website address).
4. On the website, open **Pricing**, tick **Use PayMongo** and save.

A payment is confirmed when the customer returns to the order page or presses **I already paid, check now**.

## How the data is protected

A website like this runs entirely in the visitor's browser, so it is never trusted. In Supabase every table has row level security with no policies, and the website cannot read or write tables directly. It can only call the functions in `schema.sql`, which check who is asking and calculate prices and shipping fees inside the database.

## Folders

```
index.html            the one page that loads everything
css/styles.css        red and white design
js/config.js          your Supabase and site addresses, contact email
js/pages/             one file per screen
js/components/        shared pieces (card, profile, menu)
js/designs/           the card design collections
js/lib/               themes, shipping zones, helpers
js/api.js             every request to the database
supabase/schema.sql   database, security rules, starting prices
```

## Differences from the earlier Next.js version

- Accounts and orders from the old version are **not** copied over. This one starts with an empty database.
- On Vercel, customer pages have short addresses such as `…/your-name` (set up by `vercel.json`). On GitHub Pages, set `SHORT_LINKS = false` in `js/config.js`; pages then use `…/#/u/your-name`. Other pages always contain `#`.
- Logins are handled by Supabase Auth.
- There is no password reset screen yet. You can manage users in the Supabase dashboard.

## If something goes wrong

| What you see | What to do |
|---|---|
| "Setup needed" banner | Fill in `js/config.js` |
| "Could not load current prices" | Run `supabase/schema.sql`, and check the URL and key |
| Stuck on "Loading Shinku…" | Check your internet connection, and use Live Server instead of opening the file |
| "Confirm email is still on" when signing up, or a confirmation email arrives | Turn **Confirm email** off (step 2.5) |
| "This account was made while email confirmation was on" | Run `supabase/confirm-accounts.sql` once |
| No Orders, Users or Pricing menu | Run `make-admin.sql` with your email, then log in again |
| "User management is not in your database yet" | Run `supabase/schema.sql` again |
| GitHub Pages shows an old version | Wait a minute and press Ctrl+F5 |
