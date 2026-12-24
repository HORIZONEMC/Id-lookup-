const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
const phoneClean=v=>String(v||"").replace(/\D/g,"");
const phoneValid=v=>/^[6-9]\d{9}$/.test(v);
const validUrl=(v,h)=>{if(!v)return true;try{const u=new URL(v);return u.protocol==="https:"&&(u.hostname===h||u.hostname.endsWith("."+h));}catch{return false;}};
async function digest(secret,value){const k=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);const b=await crypto.subtle.sign("HMAC",k,new TextEncoder().encode(value));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
async function limited(env,key,action,max){const win=Math.floor(Date.now()/600000);const row=await env.DB.prepare("SELECT hits FROM rate_limits WHERE bucket_key=? AND action=? AND window_start=?").bind(key,action,win).first();if(row&&row.hits>=max)return false;await env.DB.prepare("INSERT INTO rate_limits(bucket_key,action,window_start,hits) VALUES(?,?,?,1) ON CONFLICT(bucket_key,action,window_start) DO UPDATE SET hits=hits+1").bind(key,action,win).run();return true;}
async function verifyProvider(env,path,fields){const auth=btoa(env.TWILIO_ACCOUNT_SID+":"+env.TWILIO_AUTH_TOKEN);const r=await fetch("https://verify.twilio.com/v2/Services/"+env.TWILIO_VERIFY_SERVICE_SID+path,{method:"POST",headers:{"Authorization":"Basic "+auth,"Content-Type":"application/x-www-form-urlencoded"},body:new URLSearchParams(fields)});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.message||"SMS provider error.");return d;}
export default {async fetch(req,env){
 const origin=req.headers.get("Origin")||"",allowed=(env.ALLOWED_ORIGINS||"").split(",").map(x=>x.trim()).filter(Boolean);
 const cors={"Access-Control-Allow-Origin":allowed.includes(origin)?origin:"null","Access-Control-Allow-Methods":"GET,POST,DELETE,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Vary":"Origin"};
 const send=(d,s=200)=>{const r=json(d,s),h=new Headers(r.headers);Object.entries(cors).forEach(([k,v])=>h.set(k,v));return new Response(r.body,{status:s,headers:h});};
 if(req.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
 try{
  const u=new URL(req.url),ip=req.headers.get("CF-Connecting-IP")||"unknown",ipHash=await digest(env.HASH_SECRET,ip);
  if(u.pathname==="/api/stats"&&req.method==="GET"){const x=await env.DB.prepare("SELECT COUNT(*) AS n FROM listings").first();return send({listings:x.n});}
  if(u.pathname==="/api/lookup"&&req.method==="GET"){
   if(!await limited(env,ipHash,"lookup",30))return send({error:"Search limit reached. Try again later."},429);
   const p=phoneClean(u.searchParams.get("phone"));if(!phoneValid(p))return send({error:"Enter a valid Indian mobile number."},400);
   const h=await digest(env.HASH_SECRET,p),x=await env.DB.prepare("SELECT instagram_url,facebook_url FROM listings WHERE phone_hash=?").bind(h).first();
   return send(x?{found:true,instagram:x.instagram_url,facebook:x.facebook_url}:{found:false});
  }
  if(u.pathname==="/api/otp/start"&&req.method==="POST"){
   const b=await req.json(),p=phoneClean(b.phone);if(!phoneValid(p))return send({error:"Enter a valid Indian mobile number."},400);
   const ph=await digest(env.HASH_SECRET,p);
   if(!await limited(env,ipHash,"otp_ip",3)||!await limited(env,ph,"otp_phone",3))return send({error:"OTP request limit reached. Try later."},429);
   await verifyProvider(env,"/Verifications",{To:"+91"+p,Channel:"sms"});return send({sent:true});
  }
  if(u.pathname==="/api/listings"&&(req.method==="POST"||req.method==="DELETE")){
   const b=await req.json(),p=phoneClean(b.phone),code=String(b.code||"");if(!phoneValid(p)||!/^[0-9]{4,8}$/.test(code))return send({error:"Valid phone and SMS code are required."},400);
   if(req.method==="POST"&&(!b.consent||(!b.instagram&&!b.facebook)||!validUrl(b.instagram,"instagram.com")||!validUrl(b.facebook,"facebook.com")))return send({error:"Valid links and explicit owner consent are required."},400);
   const ph=await digest(env.HASH_SECRET,p);if(!await limited(env,ph,"otp_check",5))return send({error:"Too many verification attempts. Try later."},429);
   const check=await verifyProvider(env,"/VerificationCheck",{To:"+91"+p,Code:code});if(check.status!=="approved")return send({error:"Code invalid or expired."},403);
   if(req.method==="DELETE"){await env.DB.prepare("DELETE FROM listings WHERE phone_hash=?").bind(ph).run();return send({removed:true});}
   const now=new Date().toISOString();await env.DB.prepare("INSERT INTO listings(phone_hash,instagram_url,facebook_url,consent_at,created_at,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(phone_hash) DO UPDATE SET instagram_url=excluded.instagram_url,facebook_url=excluded.facebook_url,consent_at=excluded.consent_at,updated_at=excluded.updated_at").bind(ph,b.instagram||null,b.facebook||null,now,now,now).run();return send({published:true});
  }
  return send({error:"Not found."},404);
 }catch(e){return send({error:e.message||"Server error."},500);}
}};