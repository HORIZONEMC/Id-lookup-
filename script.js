(() => {
"use strict";
const API=(window.ZENX_API_BASE||"").replace(/\/$/,"");
const $=id=>document.getElementById(id);
const form=$("lookup-form"), result=$("lookup-result"), count=$("profile-count");
const cleanPhone=v=>v.replace(/\D/g,"");
const validPhone=v=>/^[6-9]\d{9}$/.test(v);
form.addEventListener("submit",async e=>{
 e.preventDefault();
 const phone=cleanPhone($("lookup-phone").value);
 if(!validPhone(phone)){result.textContent="Enter a valid 10-digit Indian mobile number.";return;}
 if(!API){result.textContent="Directory API is not connected yet. Public search needs the backend deployment; no signup is required.";return;}
 result.textContent="Searching the public directory…";
 try{
  const response=await fetch(API+"/api/lookup?phone="+encodeURIComponent(phone),{headers:{"Accept":"application/json"}});
  const data=await response.json();
  if(!response.ok)throw new Error(data.error||"Search failed. Please try again.");
  if(!data.found){result.textContent="No voluntarily published listing found.";return;}
  const card=document.createElement("div");card.className="result-card";
  const title=document.createElement("span");title.className="result-title";title.textContent="Verified owner-published links";card.append(title);
  const links=document.createElement("div");
  for(const [label,url] of [["Instagram",data.instagram],["Facebook",data.facebook]]){
   if(!url)continue;const a=document.createElement("a");a.className="profile-link";a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label+" profile ↗";links.append(a);
  }
  card.append(links);const note=document.createElement("span");note.className="hint";note.textContent="Shared voluntarily by the verified number owner.";card.append(note);result.replaceChildren(card);
 }catch(err){result.textContent=err.message;}
});
if(API)fetch(API+"/api/stats").then(r=>r.ok?r.json():Promise.reject()).then(d=>count.textContent=String(d.listings??0)).catch(()=>count.textContent="—");
})();