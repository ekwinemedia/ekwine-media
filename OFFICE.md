# The Office page: sessions and invoices

**ekwinemedia.com/office** is your private page for sessions and invoices. Add a session there, and 2 days after the session date the invoice goes out by itself through Stripe.

- **Clients with email:** Stripe emails the invoice with a pay-by-card link.
- **Clients without email (paper):** the invoice appears under **To print**. Print it, hand it over or mail it, and tick it off. When they pay cash or check, press **Paid: cash or check**.

Client details are kept in your Stripe account, not in the website files.

## Setting it up (once)

1. **Get your Stripe key.** In Stripe, go to **Developers → API keys** and copy the **Secret key**.
   - Try it in **test mode** first: switch on **Test mode** in Stripe, and the key starts with `sk_test_`. Test invoices are pretend, so no money moves.
   - When you're happy with it, switch to the live key (`sk_live_`).
2. **Add your settings in Netlify.** Go to **Site configuration → Environment variables → Add a variable** and add:
   - `STRIPE_SECRET_KEY`: the key from step 1
   - `OFFICE_PASSWORD`: a long password only you know. Changing it later signs you out everywhere.
   - `OFFICE_TIMEZONE` (optional): only needed if you're not on US Eastern time, e.g. `America/Chicago`
3. **Redeploy:** go to **Deploys → Trigger deploy → Deploy site**.
4. Open **ekwinemedia.com/office** and sign in.
5. **The morning email ("Today's list")** comes from your own Zoho mailbox:
   - In Zoho, go to **accounts.zoho.com → Security → App Passwords → Generate New Password**. Name it "EKWINE Office" and copy the password it shows.
   - In Netlify, add `SMTP_USER` = `ella@ekwinemedia.com` and `SMTP_PASSWORD` = that app password. If your Zoho account is on zoho.eu, also add `SMTP_HOST` = `smtp.zoho.eu`.
   - Redeploy, then press **Email it to me now** at the top of the Office page to check it arrives.
6. **Stripe's email settings:** in Stripe, open **Settings → Billing → Invoices** and **Settings → Branding**. Add your logo and colors, and make sure **Email finalized invoices to customers** is on.

## Day to day

- **Add a session:** type the client's name. Returning clients are suggested as you type, and their details are filled in for you. Pick a service and its starting price fills in from your Services & Booking page. You can change it.
- **More than one service:** set **How many** for repeats (for example, 3 sale horses), and press **+ Add another service** for different ones. The total updates as you go. The invoice shows each one on its own line, e.g. "Sale horse photos × 3 ($200.00 each)  $600.00".
- **Add to Google Calendar:** appears after you add a session, and on every session under **Coming up**.
- **Coming up:** sessions whose invoices haven't gone out yet. You can **Edit** (services, quantities, prices, date, place, notes), **Send now**, mark it **Paid already** (for example, cash at the session, so no invoice is emailed), or **Remove** it.
- **The morning run:** every morning at about 7 am Eastern (8 am in summer), invoices whose day has come are sent, then **Today's list** is emailed to you: galleries due within 3 days or late, today's and tomorrow's sessions, paper invoices to print, anyone unpaid for more than 2 weeks, and the invoices that just went out. If there's nothing, it says so.
- **Editing & delivery:** once a session's date has passed, it shows here, soonest due first, with **Due in 3 days**, **Due today** or **2 days late**. Press **Started editing** when you begin and **Delivered** when the gallery is sent (there's an **Undo**). The due date is 7 days after the session; change it on the form or right on the row.
- **Waiting for payment:** card payments move to **Paid** on their own. For cash or check, press **Paid: cash or check**.

Everything also shows in Stripe under **Invoices**, so you can always check or change things there.

## Income for taxes

At the bottom of the Office page (or **Income** in the top bar), pick a year and press **Show**. You'll see:

- **Total earned**, split into **paid by card** and **cash or check**, plus **Stripe fees** and **refunds**
- a **month-by-month** table and a **by-service** table

**Download spreadsheet** saves a file your accountant can open in Excel, Numbers or Google Sheets. It lists every payment (date, invoice, client, services, how it was paid, amount), then the totals. **Print** prints just the summary.

It counts every paid invoice in your Stripe account, including ones made before the Office page, by the day it was paid. Cash and check only count if the invoice was marked paid, so press **Paid: cash or check** when you're paid. Card payments that weren't invoices (such as Stripe payment links) aren't in the tables; the page tells you if there are any, and Stripe's own reports have them.
