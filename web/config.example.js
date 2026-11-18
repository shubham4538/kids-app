// Copy to web/config.js and fill in (used by web/checkout and web/delete-account). Only PUBLIC values belong here; the
// Razorpay secret stays in Supabase secrets (docs/subscriptions.md).
window.CHECKOUT_CONFIG = {
  supabaseUrl: "https://<project-ref>.supabase.co",
  supabaseKey: "sb_publishable_...", // the same publishable key as the app
  appName: "Lumio",
  countryCode: "+91",
};
