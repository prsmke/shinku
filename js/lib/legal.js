// The wording of the policy pages. It describes what this website actually does, so update it when that changes.
// "{contact}" is replaced by CONTACT_EMAIL from js/config.js. A list inside a section becomes bullet points.
export const UPDATED = "December 4, 2026";

export const LEGAL = {
  privacy: {
    title: "Privacy Policy",
    intro: "This explains what information Shinku collects when you design a page and order an NFC card, why we need it, and who can see it.",
    sections: [
      ["Information we collect", [[
        "Account: your name, email address and password. Our login provider stores the password in scrambled (hashed) form.",
        "Your page: the name, headline, bio, photo, links, skills and projects you add.",
        "Your card: the text, colors and design you choose, and any design or logo you upload.",
        "Orders: the recipient's name, mobile number, delivery address, delivery option, payment method, any payment reference number you type, and the order history.",
        "Card taps: which card was tapped or scanned, and when. We do not record who tapped it or where they were.",
      ]]],
      ["Why we use it", [[
        "To create your account and keep you logged in.",
        "To show your page to people you share it with.",
        "To print, encode and deliver your card, and to check your payment.",
        "To show you how many times your card was tapped.",
        "To answer your questions and to meet our legal duties.",
      ]]],
      ["Your page is public", ["Anyone who has your page address, taps your card or scans its code can see your page. Add only what you are happy for others to see. You can edit your page at any time."]],
      ["Who else receives information", [
        "We do not sell your personal information. It is shared only as needed to run the service:",
        [
          "Shop administrators can see accounts and orders, including your name, email, pages, delivery details and card design. They can correct your name, suspend an account or delete it.",
          "A courier receives the delivery name, mobile number and address.",
          "Supabase hosts our database and login system.",
          "PayMongo processes online payments when that option is offered. Card and wallet details are typed on its page, and we do not store them.",
          "Our web host, Google Fonts and esm.sh deliver the website's files. Like any web server, they receive technical details such as your IP address.",
        ],
        "These services may store or process information outside the Philippines.",
      ]],
      ["How long we keep it", ["We keep your information while your account exists and for as long as your orders need it. It is not deleted automatically. You can ask us to delete your account. We may keep records that the law requires us to keep."]],
      ["How we protect it", ["The website cannot read our database tables directly. It can only use controlled functions that check who is signed in. No system is perfectly secure, so use a password you do not use anywhere else."]],
      ["Children", ["Shinku is meant for people aged 18 and over. A younger person may use it only with the permission and supervision of a parent or guardian."]],
      ["Changes and contact", ["If we change this policy, we will update the date on this page. Questions and requests: {contact}."]],
    ],
  },

  terms: {
    title: "Terms of Service",
    intro: "These are the rules for using Shinku and ordering a card. By creating an account or placing an order, you agree to them.",
    sections: [
      ["What Shinku does", ["You design an online page and an NFC card. You pay once per card, and the shop prints the card, writes your link to its chip and ships it. There is no subscription. We work to keep pages available but cannot promise the service will never be interrupted."]],
      ["Your account", ["Give accurate details, keep your password to yourself and tell us if someone else uses your account. You must be 18 or older, or have a parent's or guardian's permission."]],
      ["Your content", [
        "What you upload stays yours. You allow us to store it, show it on your page and print it on your card. You confirm that you have the right to use every picture, logo, font and design in it.",
        "Do not use Shinku for:",
        [
          "Anything illegal, hateful, harassing or sexually explicit.",
          "Pretending to be another person or business.",
          "Scams, harmful software or misleading links.",
          "Logos, artwork or personal information you are not allowed to use.",
        ],
        "We may suspend or delete an account that breaks these rules. While an account is suspended, its pages and cards are offline.",
      ]],
      ["Prices and orders", ["The card price and shipping fee for your province are shown before you place an order. Delivery times are estimates counted from the day of shipping. Please check your card's spelling, design and address before ordering."]],
      ["Payments", [[
        "Cash on Delivery: you pay the courier when the card arrives.",
        "GCash, Maya or bank transfer: send the amount, then enter your reference number so the shop can verify it.",
        "Online checkout: handled by PayMongo when offered.",
        "Demo payment: a clearly labelled simulation. No money moves.",
        "Except for Cash on Delivery, we start producing a card after payment is confirmed.",
      ]]],
      ["Cancellations", ["You can cancel on the order page while the order is still unpaid and not yet in production. If you have already paid and printing has not started, contact us."]],
      ["Replacements and refunds", ["If your card arrives damaged, does not match the design you ordered or does not open your page when tapped, contact us within 7 days of delivery with a photo, and we will replace it at no cost. Because each card is made for you, we do not refund a change of mind once printing has started. Nothing here limits your rights under the Consumer Act of the Philippines."]],
      ["Lost cards", ["Anyone holding an active card can open your page. If you lose it, turn it off in your dashboard."]],
      ["Our brand and designs", ["The Shinku name, logo, website and card designs belong to Shinku. Ordering a card lets you use that card. It does not let you resell our designs."]],
      ["Responsibility", ["As far as the law allows, we are not responsible for indirect losses, for the content customers publish, or for other websites that a page links to."]],
      ["Law, changes and contact", ["These terms follow the laws of the Republic of the Philippines. If we change them, we will update the date on this page. Questions: {contact}."]],
    ],
  },

  cookies: {
    title: "Cookie & Tracking Disclosure",
    intro: "Short version: Shinku sets no advertising cookies and uses no analytics trackers. It saves a few things in your browser so the site works.",
    sections: [
      ["What is saved in your browser", [
        "Shinku uses your browser's local storage, which works much like a cookie but stays on your device:",
        [
          "Your login session, so you stay signed in until you log out.",
          "A logo you upload while trying designs, so it carries over to the card designer. It is cleared when you remove it or log out.",
          "The design and color you last picked. It stays until you clear your browser data.",
        ],
      ]],
      ["Card tap counting", ["When someone taps a Shinku card or scans its code, we record which card it was and the time, so the owner can see a tap count. We do not use this to follow people across websites."]],
      ["Other services your browser contacts", [
        "Loading the site connects your browser to these services, which receive technical details such as your IP address and browser type and have their own policies:",
        [
          "Supabase, for login and data.",
          "Google Fonts, for the fonts.",
          "esm.sh, for the code libraries the site is built with.",
          "Our web host, for the website itself.",
          "PayMongo, only if you choose online checkout. Its page may set its own cookies.",
        ],
        "Links on a customer's page, and cards that open a website or social account directly, take you to other websites with their own cookies.",
      ]],
      ["Your choices", ["You can log out, or clear the site's data in your browser settings. If you block storage, you may not be able to stay logged in or keep a chosen design."]],
      ["Contact", ["Questions about tracking: {contact}."]],
    ],
  },

  "data-privacy": {
    title: "Data Privacy",
    intro: "Your rights under the Data Privacy Act of 2012 (Republic Act No. 10173), and how to use them with Shinku.",
    sections: [
      ["Our principles", [[
        "Transparency: we tell you what we collect and why.",
        "Legitimate purpose: we use it only for the reasons we told you.",
        "Proportionality: we ask only for what the service needs.",
      ]]],
      ["Why we may process your information", ["You give consent when you create an account, and we need your order and delivery details to make and send the card you asked for. We may also have to keep or disclose information when the law requires it."]],
      ["Your rights", [[
        "To be informed about how your information is used.",
        "To access the information we hold about you.",
        "To object to processing, or to withdraw your consent.",
        "To correct information that is wrong.",
        "To have information blocked or erased.",
        "To receive a copy of your information in a usable format.",
        "To claim damages if you are harmed by misuse of your information.",
        "To file a complaint with the National Privacy Commission.",
      ]]],
      ["How to use your rights", [
        "You can edit your page and turn your card off yourself. To see, correct, copy or delete other information, or to delete your account, contact {contact} from the email address on your account. We may ask you to confirm who you are.",
        "Deleting your account or withdrawing consent may stop your page and card from working.",
      ]],
      ["Keeping information safe", [[
        "Database tables are locked, and access goes through functions that check who is signed in.",
        "Only you and shop administrators can see your orders.",
        "Card and wallet numbers are never stored by Shinku.",
        "The live website and database are reached over encrypted (HTTPS) connections.",
      ], "If a data breach puts you at risk, we will notify you and the National Privacy Commission as the law requires."]],
      ["Complaints", ["Please tell us first at {contact} so we can fix the problem. You may also go to the National Privacy Commission at privacy.gov.ph."]],
    ],
  },
};
