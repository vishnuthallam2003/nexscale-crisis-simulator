/* ═══════════════════════════════════════════════════
   CrisisAI — Authentication Module (Google Only)
   ═══════════════════════════════════════════════════ */

'use strict';

// ─── MODAL ELEMENTS ──────────────────────────────────
const authOverlay = document.getElementById('auth-overlay');

// Google buttons
const googleLoginBtn = document.getElementById('google-login-btn');
const authError = document.getElementById('login-error');

// Navbar elements
const navUserBtn = document.getElementById('nav-user-btn');
const navUserAvatar = document.getElementById('nav-user-avatar');
const navUserName = document.getElementById('nav-user-name');
const logoutBtn = document.getElementById('logout-btn');

// ─── GOOGLE PROVIDER ─────────────────────────────────
const googleProvider = new firebase.auth.GoogleAuthProvider();

// ─── AUTH STATE LISTENER ─────────────────────────────
auth.onAuthStateChanged(user => {
    if (user) {
        // Logged in — hide modal, show app
        authOverlay.classList.add('hidden');
        showNavUser(user);
        // Trigger app's onUserLogin hook (defined in app.js)
        if (typeof onUserLogin === 'function') onUserLogin(user);
    } else {
        // Logged out — show modal, hide user nav
        authOverlay.classList.remove('hidden');
        hideNavUser();
        if (typeof onUserLogout === 'function') onUserLogout();
    }
});

// ─── SHOW / HIDE NAV USER ─────────────────────────────
function showNavUser(user) {
    const initials = (user.displayName || user.email || '?')
        .split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    navUserAvatar.textContent = initials;
    navUserName.textContent = user.displayName ? user.displayName.split(' ')[0] : 'User';
    navUserBtn.style.display = 'flex';
}

function hideNavUser() {
    navUserBtn.style.display = 'none';
}

// ─── GOOGLE SIGN IN ───────────────────────────────────
async function signInWithGoogle() {
    try {
        clearErrors();
        const result = await auth.signInWithPopup(googleProvider);
        const user = result.user;
        // Upsert user doc in Firestore
        await db.collection('users').doc(user.uid).set({
            displayName: user.displayName,
            email: user.email,
            lastLogin: firebase.firestore.FieldValue.serverTimestamp()
        }, { merge: true });
    } catch (e) {
        console.error('Google Auth Error:', e);
        setError(authError, friendlyError(e.code));
    }
}

if (googleLoginBtn) {
    googleLoginBtn.addEventListener('click', signInWithGoogle);
}

// ─── LOGOUT ───────────────────────────────────────────
if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
        await auth.signOut();
    });
}

// ─── HELPERS ─────────────────────────────────────────
function setError(el, msg) {
    if (el) {
        el.textContent = msg;
        el.style.display = 'block';
    }
}

function clearErrors() {
    if (authError) {
        authError.textContent = '';
        authError.style.display = 'none';
    }
}

function friendlyError(code) {
    const map = {
        'auth/popup-closed-by-user': 'Google sign-in was cancelled.',
        'auth/network-request-failed': 'Network error. Check your connection.',
        'auth/too-many-requests': 'Too many attempts. Please wait a moment.',
        'auth/operation-not-allowed': 'Google sign-in is not enabled in Firebase console.',
        'auth/unauthorized-domain': 'This domain is not authorized for Google sign-in.',
        'auth/operation-not-supported-in-this-environment': 'Google Sign-In requires a web server. Please run via "Live Server" or "localhost" instead of opening the file directly.'
    };
    return map[code] || 'Something went wrong. Please try again.';
}
