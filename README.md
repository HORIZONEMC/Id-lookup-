# ZENX Social Lookup

A mobile-first, privacy-first opt-in social profile directory.

## Public user experience
- **No signup, login or account creation is required to search.**
- Search returns only social links deliberately published by the verified owner of that phone number.
- Publishing or removing a listing must require SMS ownership verification and explicit consent; it is not an account-registration system.
- No Instagram/Facebook account enumeration, scraping, hidden-account lookup or private-data extraction.

## Frontend
Open `index.html` or publish the repository with GitHub Pages. Set `window.ZENX_API_BASE` in `config.js` to the deployed API URL. Until the API is deployed, the page is a frontend shell and cannot return persistent directory results.

## Privacy and limitations
The count is only the number of listings in this ZENX directory. It is never the number of Instagram/Facebook accounts created with a phone number. Do not collect or publish another person's number or profile links. A production backend must use OTP verification, keyed phone hashes, rate limits, deletion controls, abuse monitoring and a clear privacy notice. Never store phone numbers in public frontend code or claim that ZENX can reveal accounts on external platforms.
