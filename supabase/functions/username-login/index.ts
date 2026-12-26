/*
 * Anonymous-entry authentication endpoint. The only privileged operations are the
 * allowlist alias lookup, Auth admin getUserById, and server-only rate limiter.
 * Passwords are checked by Supabase Auth, never stored or logged here.
 */
import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const projectUrl = Deno.env.get("SUPABASE_URL") ?? "";
function defaultKey(name: string): string {
  try {
    const keys = JSON.parse(Deno.env.get(name) ?? "{}");
    const result = keys.default;
    return typeof result === "string" ? result : "";
  } catch { return ""; }
}
// Supabase provides these secret dictionaries to hosted Edge Functions.
const adminKey = defaultKey("SUPABASE_SECRET_KEYS") || Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";
const browserKey = defaultKey("SUPABASE_PUBLISHABLE_KEYS") || Deno.env.get("SUPABASE_ANON_KEY") || "";
const allowedOrigins = new Set((Deno.env.get("STUDY_ALLOWED_ORIGINS") ?? "").split(",").map(x=>x.trim()).filter(Boolean));
const authOptions = { persistSession:false, autoRefreshToken:false, detectSessionInUrl:false };

async function hash(text: string): Promise<string> {
  const b = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(text));
  return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
}
Deno.serve(async (req:Request) => {
  const origin=req.headers.get("origin") ?? "";
  const headers:Record<string,string> = {
    "Content-Type":"application/json; charset=utf-8",
    "Cache-Control":"no-store", "Vary":"Origin",
    "X-Content-Type-Options":"nosniff"
  };
  if (allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"]=origin;
    headers["Access-Control-Allow-Methods"]="POST, OPTIONS";
    headers["Access-Control-Allow-Headers"]="apikey, authorization, x-client-info, content-type";
  }
  const reply=(status:number,body:Record<string,unknown>)=>new Response(JSON.stringify(body),{status,headers});
  // CORS is origin protection for browsers, not an authentication mechanism.
  if (!allowedOrigins.has(origin)) return reply(403,{error:"not_allowed"});
  if (req.method==="OPTIONS") return new Response(null,{status:204,headers});
  if (req.method!=="POST") return reply(405,{error:"not_allowed"});
  if (!projectUrl || !adminKey || !browserKey) return reply(503,{error:"unavailable"});
  const generic=()=>reply(401,{error:"invalid_credentials"});
  try {
    // Limit request size before JSON parsing. The stream is cancelled once the cap is exceeded.
    const reader=req.body?.getReader();
    if (!reader) return reply(400,{error:"invalid_request"});
    const chunks:Uint8Array[]=[]; let size=0;
    while(true) {
      const {done,value}=await reader.read();
      if(done)break;
      size+=value.byteLength;
      if(size>8192) { await reader.cancel(); return reply(413,{error:"invalid_request"}); }
      chunks.push(value);
    }
    const raw=new Uint8Array(size);
    let at=0; for(const b of chunks){raw.set(b,at);at+=b.byteLength}
    const input=JSON.parse(new TextDecoder().decode(raw));
    if(typeof input?.username!=="string"||typeof input?.password!=="string") return generic();
    const username=input.username.trim().toLowerCase(), password=input.password;
    if(!/^[a-z0-9_][a-z0-9_.-]{2,31}$/.test(username)||!password||password.length>512) return generic();
    const admin=createClient(projectUrl,adminKey,{auth:authOptions});
    // Per-user/global limits are independent of proxy headers. The IP limit is additional;
    // a forwarded header is not treated as proof of identity.
    const requestIp=(req.headers.get("x-forwarded-for")?.split(",")[0] ?? "unknown").trim().slice(0,128);
    const {data:allowed,error:lError}=await admin.rpc("study_login_allow",{
      p_identifier_hash:await hash(username),
      p_ip_hash:await hash(requestIp)
    });
    if(lError) return reply(503,{error:"unavailable"});
    if(allowed!==true) return reply(429,{error:"try_later"});

    const {data:member,error:mError}=await admin.from("study_members")
      .select("user_id,enabled").eq("username",username).maybeSingle();
    if(mError) return reply(503,{error:"unavailable"});
    let email="unassigned-study-account@invalid.invalid";
    let authorized=false;
    if(member?.enabled===true){
      const {data,error}=await admin.auth.admin.getUserById(member.user_id);
      if(!error&&data.user?.email){email=data.user.email;authorized=true}
    }
    // Even unavailable usernames go through an Auth password check, without revealing
    // the email mapping or whether the account exists. This also applies Auth's limits.
    const anonClient=createClient(projectUrl,browserKey,{auth:authOptions});
    const {data:auth,error:aError}=await anonClient.auth.signInWithPassword({email,password});
    if(aError?.status===429) return reply(429,{error:"try_later"});
    if(!authorized || aError || !auth.session || auth.user?.id!==member?.user_id) return generic();
    // Return only this authenticated person's standard Auth session tokens.
    return reply(200,{access_token:auth.session.access_token,refresh_token:auth.session.refresh_token});
  } catch {
    // Do not log request data, credentials, email mappings or session tokens.
    return generic();
  }
});
