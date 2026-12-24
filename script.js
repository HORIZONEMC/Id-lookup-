(() => {
  "use strict";
  // Session-only prototype data. Nothing is sent to a server or persisted.
  const listings = new Map();
  const lookupForm = document.getElementById("lookup-form");
  const registerForm = document.getElementById("register-form");
  const result = document.getElementById("lookup-result");
  const count = document.getElementById("profile-count");
  const message = document.getElementById("register-message");
  const cleanPhone = value => value.replace(/\D/g, "");
  const validPhone = value => /^[6-9]\d{9}$/.test(value);
  const validProfile = (value, host) => {
    if (!value) return true;
    try { const url = new URL(value); return url.protocol === "https:" && (url.hostname === host || url.hostname.endsWith("." + host)); }
    catch { return false; }
  };

  lookupForm.addEventListener("submit", event => {
    event.preventDefault();
    const phone = cleanPhone(document.getElementById("lookup-phone").value);
    if (!validPhone(phone)) {
      result.innerHTML = '<div class="result-empty">Enter a valid 10-digit Indian mobile number.</div>';
      return;
    }
    const listing = listings.get(phone);
    if (!listing) {
      result.innerHTML = '<div class="result-empty"><span class="empty-icon">◎</span><span>No voluntarily shared listing found in this browser session.</span></div>';
      return;
    }
    const links = [];
    if (listing.instagram) links.push('<a class="profile-link" target="_blank" rel="noopener noreferrer" href="' + listing.instagram + '">◎ Instagram profile ↗</a>');
    if (listing.facebook) links.push('<a class="profile-link" target="_blank" rel="noopener noreferrer" href="' + listing.facebook + '">f Facebook profile ↗</a>');
    result.innerHTML = '<div class="result-card"><span class="result-title">1 opt-in directory listing found</span><div>' + links.join("") + '</div><span class="hint">These links were submitted by the number owner in this demo.</span></div>';
  });

  registerForm.addEventListener("submit", event => {
    event.preventDefault();
    const phone = cleanPhone(document.getElementById("owner-phone").value);
    const instagram = document.getElementById("instagram-url").value.trim();
    const facebook = document.getElementById("facebook-url").value.trim();
    const consent = document.getElementById("consent").checked;
    if (!validPhone(phone)) { message.textContent = "Enter a valid 10-digit Indian mobile number."; return; }
    if (!instagram && !facebook) { message.textContent = "Add at least one social profile link."; return; }
    if (!validProfile(instagram, "instagram.com") || !validProfile(facebook, "facebook.com")) {
      message.textContent = "Use a valid HTTPS Instagram or Facebook profile URL."; return;
    }
    if (!consent) { message.textContent = "Consent is required to publish your own links."; return; }
    listings.set(phone, { instagram, facebook });
    count.textContent = String(listings.size);
    message.textContent = "Your opt-in listing was added for this browser session.";
    registerForm.reset();
  });
})();