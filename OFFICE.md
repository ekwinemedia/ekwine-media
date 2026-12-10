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

## The four tabs

At the top of the Office page: **Today** (sessions, printing, editing), **Calendar**, **Contacts**, **Inquiries** (with a count of ones waiting) and **Money** (income, expenses, settings).

## Day to day

- **Add a session:** type the client's name. Returning clients are suggested as you type, and their details are filled in for you. Pick a service and its starting price fills in from your Services & Booking page. You can change it.
- **More than one service:** set **How many** for repeats (for example, 3 sale horses), and press **+ Add another service** for different ones. The total updates as you go. The invoice shows each one on its own line, e.g. "Sale horse photos × 3 ($200.00 each)  $600.00".
- **Add to Google Calendar:** appears after you add a session, and on every session under **Coming up**.
- **Coming up:** sessions whose invoices haven't gone out yet. You can **Edit** (services, quantities, prices, date, place, notes), **Send now**, mark it **Paid already** (for example, cash at the session, so no invoice is emailed), or **Remove** it.
- **The morning run:** every morning at about 7 am Eastern (8 am in summer), invoices whose day has come are sent, then **Today's list** is emailed to you: galleries due within 3 days or late, today's and tomorrow's sessions, paper invoices to print, anyone unpaid for more than 2 weeks, and the invoices that just went out. If there's nothing, it says so.
- **Editing & delivery:** once a session's date has passed, it shows here, soonest due first, with **Due in 3 days**, **Due today** or **2 days late**. Press **Started editing** when you begin and **Delivered** when the gallery is sent (there's an **Undo**). The due date is 7 days after the session; change it on the form or right on the row.
- **Waiting for payment:** card payments move to **Paid** on their own. For cash or check, press **Paid: cash or check**.
- **Miles and travel fee:** on the session form, type the round-trip **Miles**. They go into your mileage log automatically. Tick **Add a travel fee** to put "Travel: 40 miles at $0.75 a mile" on the invoice. Set your per-mile fee once under **Money → Settings**.
- **Several clients at one session** (a farm visit or a show): the button next to "Add a session". Fill in the farm or show, date, time and place once. Then add one row per client: pick a returning client from the list (their email fills in), or type a new one. Each client gets their own invoice. To put two services on one client's invoice, add them twice with the same name. On the calendar the whole visit shows as one entry, e.g. "10am Beiler Farm (3)".

## Calendar

A month view (or **Week**, for more detail) of every session and every gallery due date. Use the arrows to move between months and **Today** to jump back.

- **Sessions** are green, **not paid yet** gold, **paid** sage. **Gallery due** has a gold outline, and a **late** gallery is red.
- Click a day (or anything on it) to see that day underneath, with the usual buttons: Edit, Send now, Paid, Print and so on.
- **Add a session on this day** opens the form with the date already filled in.
- On a phone, days show small colored bars; tap a day to see what's on it.
- **Add a reminder** (next to "Add a session on this day"): a note on that day, with an optional time, for anything that isn't a session. Reminders show on the calendar with a dashed border, on the Today tab on their day, and in that morning's email. Press **Done** when it's handled. A reminder that isn't done stays in the morning email for up to 2 weeks.

## Contacts

Everyone in one list, sorted into categories: **Clients** (from Stripe), **Barns & farms**, **Shows & show secretaries**, **Trainers & riders**, **Vets & farriers**, **Print lab & vendors**, **Photographers** and **Other**. Press a category button to see just that group, or search by name, phone, email or notes.

- **+ Add a contact** for anyone who isn't a client: pick the category, then fill in the name, person to ask for, phone, email, address, website and notes (gate code, where to park, hours…).
- Each contact has **Call**, **Text**, **Email**, **Directions** and **Website** buttons for whatever you've filled in.
- **Clients** have a page for **Horses**, **Barn or farm**, **Best way to reach them** and **Notes**, plus every session they've had and what they've paid or still owe. **New session for them** opens the form with their details filled in. Contact details changed here also change on their invoices.
- **Barns and clients are linked:** type a barn's name under a client's **Barn or farm**, and the barn's page lists them under **Clients at this barn**.
- Barns and shows are suggested in the **Where** box when you add a session, with their address.

## Inquiries

When someone sends the booking form on your website, it shows here, and in the morning email until you answer it.

- **Book it** fills in the session form with their details. Once you add the session, the inquiry is marked booked.
- **Replied** once you've answered them, or **Not a fit**. **Back to waiting** undoes either one.
- **Waiting / All** switches between the ones still to answer and everything.

Netlify also keeps a copy under **Forms** in your Netlify dashboard.

## Expenses & mileage (Money tab)

- **Add an expense** when you pay for something: date, amount, what it was for, a note, and a photo of the receipt (optional). Receipts are kept privately with the site, and only you can open them, from the Office page.
- **Add a drive** for business trips that weren't sessions, such as scouting a show or going to the bank. Session miles are logged for you and marked "From a session".
- **Settings:** your travel fee per mile, and the IRS mileage rate for each year (2026 is $0.725, already filled in). The IRS announces the next year's rate each December; type it in when it comes out.

Everything also shows in Stripe under **Invoices**, so you can always check or change things there.

## Income for taxes

On the **Money** tab, pick a year and press **Show**. You'll see:

- **Total earned**, split into **paid by card** and **cash or check**, plus **Stripe fees** and **refunds**
- a **month-by-month** table and a **by-service** table
- **Expenses**, the **mileage deduction** (business miles × the IRS rate) and an **estimated profit**. That's a guide for planning; your accountant has the final word.

**Download spreadsheet** saves a file your accountant can open in Excel, Numbers or Google Sheets. It lists every payment (date, invoice, client, services, how it was paid, amount), then the totals, expenses by category, and the mileage log. **Print** prints just the summary.

It counts every paid invoice in your Stripe account, including ones made before the Office page, by the day it was paid. Cash and check only count if the invoice was marked paid, so press **Paid: cash or check** when you're paid. Card payments that weren't invoices (such as Stripe payment links) aren't in the tables; the page tells you if there are any, and Stripe's own reports have them.
