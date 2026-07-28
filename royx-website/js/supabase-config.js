/* ============================================================
   ROYX DRIVE — Supabase Configuration
   ============================================================ */

const SUPABASE_URL  = 'https://zsixwqrvdupgkiqazdkc.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpzaXh3cXJ2ZHVwZ2tpcWF6ZGtjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQxMDczNjQsImV4cCI6MjA5OTY4MzM2NH0.BWaKwf7op_6l-MDIvBZgR4zgv_rNQN1I4rV4OWzy47g';

window.FIREBASE_READY = false; // kept false — site now uses Supabase
window.SUPABASE_READY = false;

try {
  window.RoyxSB = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
  window.SUPABASE_READY = true;
  console.log('%c✅ ROYX Supabase Connected', 'color:#1a4d9e;font-weight:bold;');
} catch (e) {
  console.error('Supabase init failed:', e);
}
