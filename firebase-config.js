// ═══════════════════════════════════════════════════
// CrisisAI — Firebase Configuration
// ═══════════════════════════════════════════════════
// These values are intentionally public — Firebase web config
// is safe to expose. Security is enforced via Firestore Rules.

const firebaseConfig = {
    apiKey: "AIzaSyCrYXMtzwcXSep9UA4cky1KsSio2W5HAn4",
    authDomain: "crisisai-7adae.firebaseapp.com",
    projectId: "crisisai-7adae",
    storageBucket: "crisisai-7adae.firebasestorage.app",
    messagingSenderId: "716580274345",
    appId: "1:716580274345:web:f141df76af792ef0e569b8",
    measurementId: "G-6H2PED3XJL"
};

// Initialize Firebase (compat SDK — no bundler needed)
firebase.initializeApp(firebaseConfig);

// Expose shared instances globally
const auth = firebase.auth();
const db = firebase.firestore();

// API Keys moved to env.js
