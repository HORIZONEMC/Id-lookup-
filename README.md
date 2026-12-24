# ZENX Social Lookup

A mobile-first, privacy-first opt-in social profile directory.

## Public user experience
- **No signup, login or account creation is required to search.**
- Search returns only social links deliberately published by the verified owner of that phone number.
- Publishing or removing a listing requires SMS ownership verification and explicit consent; this is not an account-registration system.
- No Instagram/Facebook account enumeration, scraping, hidden-account lookup or private-data extraction.

## Frontend
Open `index.html` or publish the repository with GitHub Pages. Set `window.ZENX_API_BASE` in `config.js` to the deployed API URL. Until the API is deployed and configured, the website UI loads but persistent search results are unavailable.

## Backend setup (Cloudflare Worker + D1)
Backend source: `worker/index.js`; database schema: `database/schema.sql`; deployment config: `wrangler.toml`.

1. Create a Cloudflare D1 database named `zenx-social-lookup`.
2. Apply `database/schema.sql` to that database.
3. Replace `REPLACE_WITH_YOUR_D1_DATABASE_ID` in `wrangler.toml` with the real D1 database ID.
4. Create a Twilio Verify service and configure Worker secrets: `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, and `HASH_SECRET` (a long random secret).
5. Deploy the Worker with Wrangler.
6. Set the deployed Worker URL in `config.js` as `window.ZENX_API_BASE`.
7. Keep `ALLOWED_ORIGINS` limited to the exact published website origin.

SMS OTP requires a configured Twilio Verify service and may incur provider charges. Do not commit credentials, API tokens or secret values to GitHub.

## API routes
- `GET /api/lookup?phone=10digits` — public, rate-limited lookup.
- `GET /api/stats` — public count of opt-in listings.
- `POST /api/otp/start` — sends an owner-verification SMS.
- `POST /api/listings` — verifies OTP and consent, then publishes the owner's links.
- `DELETE /api/listings` — verifies OTP and removes the owner's listing.

## Privacy and limitations
The count is only the number of listings in this ZENX directory. It is never the number of Instagram/Facebook accounts created with a phone number. Phone numbers are stored as keyed HMAC hashes, not plaintext. Directory lookup reveals only links the owner chose to publish. Never submit another person's phone number or profile links. Before public launch, test the Worker, D1 binding, OTP provider, rate limits, deletion flow and privacy notice.
