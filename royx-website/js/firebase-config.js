/* ============================================================
   ROYX LOGISTICS — Firebase Configuration
   ============================================================
   SETUP INSTRUCTIONS (takes about 10 minutes):

   1. Go to https://console.firebase.google.com
   2. Click "Add project" → name it "royx-logistics" → Continue
   3. Disable Google Analytics (not needed) → Create project
   4. Click the </> (Web) icon to add a web app
   5. Name it "ROYX Website" → Register app
   6. COPY the firebaseConfig values and PASTE them below
   7. Click "Continue to console"

   Then set up the database:
   8. Left menu → "Build" → "Realtime Database" → "Create Database"
   9. Choose "Start in test mode" → Enable

   Then set up login:
   10. Left menu → "Build" → "Authentication" → "Get started"
   11. Click "Email/Password" → Enable → Save
   12. Click "Users" tab → "Add user"
   13. Email: royxlogistics@gmail.com | Password: choose a strong password
   14. Click "Add user" — this is your admin login

   Then set up file storage (for photo uploads):
   15. Left menu → "Build" → "Storage" → "Get started"
   16. Click "Next" → "Done"

   DONE! Paste your config values below and you're connected.
   ============================================================ */

const FIREBASE_CONFIG = {
  apiKey:            "AIzaSyAJdZx-V9zBRRcpCUX3KWUylzSFa8JUFL4",
  authDomain:        "royx-logistics.firebaseapp.com",
  databaseURL:       "https://royx-logistics-default-rtdb.firebaseio.com/",
  projectId:         "royx-logistics",
  storageBucket:     "royx-logistics.firebasestorage.app",
  messagingSenderId: "1027634149829",
  appId:             "1:1027634149829:web:65f8a9538c531d65de73ac",
};

/* ============================================================
   DO NOT EDIT BELOW THIS LINE
   ============================================================ */
window.FIREBASE_READY = false;

const _configured = !FIREBASE_CONFIG.apiKey.includes('YOUR_');

if (_configured) {
  try {
    if (!firebase.apps || !firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    window.RoyxDB      = firebase.database();
    window.RoyxAuth    = firebase.auth();
    window.RoyxStorage = (typeof firebase.storage === 'function') ? firebase.storage() : null;
    window.FIREBASE_READY = true;
    console.log('%c✅ ROYX Firebase Connected', 'color:#1a4d9e;font-weight:bold;');
  } catch (e) {
    console.error('Firebase failed to initialise:', e);
    window.FIREBASE_READY = false;
  }
} else {
  console.info('%cℹ️ Firebase not configured yet — using local storage', 'color:#d97706;');
}
