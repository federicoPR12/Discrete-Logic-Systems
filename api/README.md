# Booking API

Small Cloudflare Worker behind the "Book a call" page. It:

- lists open call times (business hours, minus your Google Calendar busy times and existing bookings)
- books a time atomically, so two visitors can never get the same slot
- creates the event on your Google Calendar
- texts you (Twilio) and emails you (Resend) for every new, moved or cancelled booking
- falls back to **request mode** ("Request a call", pending confirmation) if the calendar is down but alerts can still reach you
- checks every submission on the server, limits submissions to 5 an hour per visitor, and never logs names or phone numbers
- deletes booking records 90 days after the call

The site stays on GitHub Pages. Only this API runs on Cloudflare.

## Go live

1. **Cloudflare account** with multi-factor authentication on. Add the `discretelogicsystems.com` DNS zone to Cloudflare if you want the API at `api.discretelogicsystems.com` (recommended).
2. **Google Calendar** (done 19 Dec 2026 except the key): project "Discrete Logic Bookings", Calendar API on, service account `website-bookings`. Because Workspace blocks outside accounts from editing calendars, the service account uses **domain-wide delegation**: Admin console > Security > Access and data control > API controls > Domain-wide delegation, with the service account's client ID and the scopes `https://www.googleapis.com/auth/calendar.events,https://www.googleapis.com/auth/calendar.freebusy`. Create a JSON key for the service account (IAM & Admin > Service accounts > website-bookings > Keys) and keep it private.
3. **Twilio**: a number that can send SMS to your phone. US numbers need A2P 10DLC registration before carriers deliver texts reliably.
4. **Resend**: verify `discretelogicsystems.com` as a sending domain and create an API key.
5. Set the secrets (run inside `api/`):

   ```
   npm install
   npx wrangler login
   npx wrangler secret put GOOGLE_SA_EMAIL      # service account email
   npx wrangler secret put GOOGLE_SA_KEY        # the "private_key" value from the JSON key
   npx wrangler secret put GOOGLE_CALENDAR_ID   # federico@discretelogicsystems.com
   npx wrangler secret put GOOGLE_IMPERSONATE   # federico@discretelogicsystems.com
   npx wrangler secret put TWILIO_ACCOUNT_SID
   npx wrangler secret put TWILIO_AUTH_TOKEN
   npx wrangler secret put TWILIO_FROM          # your Twilio number, +1...
   npx wrangler secret put OWNER_SMS_TO         # the phone that receives booking texts, E.164
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put MAIL_FROM            # e.g. Bookings <bookings@discretelogicsystems.com>
   npx wrangler secret put IP_SALT              # any long random string
   npx wrangler deploy
   ```

6. In the Cloudflare dashboard, add the custom domain `api.discretelogicsystems.com` to the `dls-booking-api` Worker.
7. In `assets/js/config.js`, set `window.DLS_API = 'https://api.discretelogicsystems.com';` and push the site.

You can also connect only some of these. With alerts but no calendar, the page runs in request mode. With nothing connected, the page stays in preview mode and sends nothing.

Business hours, call length, notice period and retention are in `wrangler.toml` under `[vars]`.

## Tests

```
node test/mock-services.mjs &          # fake Google, Twilio and Resend on :9999
npx wrangler dev --local --port 8787 & # needs a .dev.vars pointing at the mocks
OWNER_SMS_TO=+1... node test/api.test.mjs  # API rules: double-booking, outages, validation, rate limits
python3 test/e2e.py                    # (set OWNER_SMS_TO to the number in .dev.vars) browser: full journey in English and Spanish, phone and desktop, plus an accessibility scan
```
