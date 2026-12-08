# Shinku: panel presentation guide

## One-sentence pitch
Shinku lets a person or business design an online page and an NFC card, pay once, and have the printed and encoded card shipped to their province.

## Demo script (about 7 minutes)
1. **Home page.** (A nice opener: open **About** first and press **Tap the card**.) Show the color buttons, then pick a province in "Price and shipping to your province". Open **Designs**, type a panel member's business name, upload a transparent PNG logo (have one ready), switch collections and colors, and press **Use this design**.
2. **Sign up** as a new customer and choose a category: Business, Personal portfolio or One link only (their own website or one social account).
3. **Design the page.** Change template, palette and font. Add links. Save, then "View live".
4. **Design the card.** Change style and text, or upload a design.
5. **Checkout.** Choose a province and watch the fee change. Pick GCash and place the order.
6. **Pay.** Press the simulate button and say clearly that it is a simulation.
7. **Admin.** Log in as the owner. Show the order, open **Download card (PNG or PDF)** and press **Download card (2 PNG files)** or **Save as PDF** to get the front and the back, then show the chip link. Move the order to shipped with a tracking number.
8. **Users.** Open **Users**, press **Manage** on the demo customer, suspend them and show that their page stops opening, then **Lift suspension**.
9. **Pricing.** Change one shipping fee and show that the home page follows.
10. **Real tap.** Tap an encoded card with a phone.
11. **Lost card.** On the customer dashboard, turn the card off and tap it again.

Prepare two browsers (or one normal and one private window) so customer and owner stay logged in. Practice the whole script on the real, online site the day before. A free Supabase project pauses after a period without use, so open it that day. Keep a video of a working tap as a backup, and check the venue's internet.

## Technology
| Part | Used |
|---|---|
| Languages | HTML, CSS, JavaScript, SQL |
| Interface | React 19, with `htm` templates and no build step |
| Database | Supabase (PostgreSQL) |
| Login | Supabase Auth (email and password) |
| Hosting | GitHub Pages |
| Payments | Cash on Delivery, manual transfer, demo mode, optional PayMongo checkout |
| NFC | NTAG213/215 chip holding one web link |

## Database
```mermaid
erDiagram
  accounts ||--o{ pages : owns
  accounts ||--o{ cards : owns
  accounts ||--o{ orders : places
  pages ||--o{ cards : "is opened by"
  cards ||--o{ orders : "is bought in"
  cards ||--o{ taps : records
  orders ||--o{ order_events : logs
```
Three more tables, `provinces`, `shipping_rates` and `settings`, hold the delivery zones and the prices the owner controls. `accounts` is linked to Supabase's own login table.

## How shipping is priced
The 82 provinces and Metro Manila are grouped into 6 zones. Each zone has a standard and an express rate with delivery days. Total = card price + rate of the chosen zone and courier. The database calculates it, so a customer cannot change the price from the browser. This is a zone table that the shop maintains, not a live courier quote.

## Questions the panel may ask
**What happens when the card is tapped?** The phone opens a link like `…/#/c/abc123`. The database counts the tap and the site shows the customer's page, or opens their website or social account directly.

**Does the customer need a new card after editing?** No. The chip only holds the link.

**Your site is static. Where is the backend?** In Supabase. The rules that matter are SQL functions inside the database: who may see or change something, and what an order costs.

**Your database key is visible in the code. Is that safe?** That key is made to be public. All tables are locked with row level security, and the key can only call functions that check the logged-in user. The secret keys are never in the website.

**What if the customer's logo has a background?** The site warns them to remove it first and shows a red message when the picture still looks solid. It does not remove backgrounds itself, and the owner checks each logo before printing.

**Do you store card numbers?** No. With PayMongo, card and wallet details are typed on PayMongo's page. In demo mode nothing is asked.

**Are the payments real?** Cash on Delivery and manual transfer are real processes. Online checkout needs a PayMongo account. Without one it is a labelled simulation.

**Can the owner manage customers?** Yes, on the Users page: see an account's pages, cards and orders, correct a name, give or remove the admin role, suspend, or delete. The database checks that the caller is an admin, and an admin cannot suspend or delete their own account.

**What if the card is lost?** The owner of the card turns it off in the dashboard.

**Why Supabase?** It gives a real PostgreSQL database and login system without running our own server, so the website itself can be hosted for free.

**How do you handle privacy?** The footer has a Privacy Policy, Terms of Service, Cookie & Tracking Disclosure and Data Privacy page, and sign-up asks for agreement. The site uses no advertising or analytics trackers, and a card tap is saved with only the card and the time. The texts are our drafts based on what the site does and on the Data Privacy Act of 2012. A lawyer has not reviewed them.

**What are the limits?** No email confirmation at sign-up, no password reset screen, no button to delete your own account, the sign-up agreement tick is not saved, no automatic courier tracking, no PayMongo webhook or refunds, Philippine addresses only, and it needs an internet connection.
