# Holden CRM connection

Every "Book a Service" request is sent to the Holden CRM first. The office then gets an iPhone
notification right away, and the booking appears under **Leads & Bookings**.

## What was changed
| File | Change |
|---|---|
| `js/data.js` | `crm.url` (the CRM address), plus a `crm` service and optional `offer` code on each service |
| `js/site.js` | The booking form sends to the CRM first. If the CRM can't be reached, it falls back to email (EmailJS, or the customer's email app), so no booking is lost |
| all pages with the booking pop-up | `connect-src` in the Content-Security-Policy now allows `https://crm.callholden.com` |

## What the CRM receives
Name, phone, email, address, notes, the exact items picked (with prices), the listed total, how many
photos the customer attached (they're asked to text them), the offer code (for example `TUNEUP89` for the
$89 special or `FREEEST` for free estimates), and any `?utm_source=` / `?utm_campaign=` tags from Google Ads links.

## Before this goes live
1. The CRM must be online at `https://crm.callholden.com` (see the CRM's README).
2. On the CRM server, `ALLOWED_ORIGINS` must list the site's exact address(es):
   `https://callholden.com,https://www.callholden.com` (add any preview address you use too).
3. Run the CRM migration `db/migrations/003_website_items.sql` once.

## Turning it off
Set `crm: { url: '' }` in `js/data.js`. The form goes back to email only.

## Adding or renaming a service
Edit it in `js/data.js` as usual. Give it a `crm:` value from this list:
`ac-repair, furnace-repair, heat-pump-repair, mini-splits, cooling-install, heating-install,
commercial-hvac, air-quality, tune-up-maintenance, estimate, diagnostic, plumbing, electrical`.
The exact name and price are sent along too, so the office always sees what the customer picked.
