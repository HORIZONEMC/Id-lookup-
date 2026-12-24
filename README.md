# ZENX Social Lookup

A privacy-first, opt-in social profile directory prototype.

## Current prototype
- Responsive black-and-purple interface.
- People can add their own Instagram/Facebook profile links with an explicit consent checkbox.
- Lookup returns only entries voluntarily added during the current browser session.
- The directory count reflects only these session entries.
- No Instagram/Facebook account discovery API, hidden-account lookup, scraping, or private-data extraction.

## Run
Open `index.html` in a browser, or enable GitHub Pages for the repository (Settings → Pages → Deploy from a branch → `main` → `/ (root)`).

## Important limitations
This is a front-end demonstration only. Entries are held in memory and disappear when the page reloads. It does not verify phone ownership or contact Meta platforms. Before production, add a secure backend, OTP verification, rate limiting, abuse reporting, data deletion, and a documented consent/retention policy. Never claim that the displayed count is the number of Instagram or Facebook accounts created with a phone number.
