// Csak publikus klienskulcs! SOHA ne másolj ide sb_secret_... vagy service_role kulcsot.
window.BIONIKA_CONFIG = Object.freeze({
  supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
  publishableKey: "YOUR_SUPABASE_PUBLISHABLE_KEY",
  bucket: "study-materials",
  loginFunction: "username-login"
});
