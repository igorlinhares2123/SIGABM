// =========================================================================
// MODULO: BLINDAGEM COM FIREBASE AUTHENTICATION (REST API)
// =========================================================================
window.SIGABM_Auth = (() => {
  const FB_CONFIG = {
    apiKey: "AIzaSyDDM-Kvebnqyn3BYAteboG-nnyHkN0oWlY",
    authDomain: "sigabm-abm.firebaseapp.com",
    databaseURL: "https://sigabm-abm-default-rtdb.firebaseio.com",
    projectId: "sigabm-abm",
    storageBucket: "sigabm-abm.firebasestorage.app",
    messagingSenderId: "305560892108",
    appId: "1:305560892108:web:5aa79002b6cf14a97ec869"
  };

  const TOKEN_KEY = 'sigabm_fb_id_token_v1';
  const REFRESH_KEY = 'sigabm_fb_refresh_token_v1';
  const EXP_KEY = 'sigabm_fb_token_exp_v1';

  let cachedToken = '';
  let cachedRefresh = '';
  let tokenExpMs = 0;

  function normUserKey(u) {
    return String(u || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '') || 'usuario';
  }

  function toInternalEmail(userKey) {
    return `${normUserKey(userKey)}@sigabm.internal`;
  }

  // Firebase email/password requires at least 6 chars; pad short legacy passwords safely only for Auth
  function toAuthPassword(rawPass) {
    const p = String(rawPass || '');
    if (p.length >= 6) return p;
    return (p + '______').slice(0, 6);
  }

  function loadStoredSession() {
    try {
      cachedToken = sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || '';
      cachedRefresh = localStorage.getItem(REFRESH_KEY) || '';
      tokenExpMs = Number(localStorage.getItem(EXP_KEY) || '0') || 0;
    } catch (e) {}
  }

  function saveTokenSession(idToken, refreshToken, expiresInSec) {
    cachedToken = idToken || '';
    if (refreshToken) cachedRefresh = refreshToken;
    tokenExpMs = Date.now() + Math.max(60, (Number(expiresInSec) || 3600) - 60) * 1000;
    try {
      sessionStorage.setItem(TOKEN_KEY, cachedToken);
      localStorage.setItem(TOKEN_KEY, cachedToken);
      if (cachedRefresh) localStorage.setItem(REFRESH_KEY, cachedRefresh);
      localStorage.setItem(EXP_KEY, String(tokenExpMs));
    } catch (e) {}
  }

  function clearTokenSession() {
    cachedToken = '';
    cachedRefresh = '';
    tokenExpMs = 0;
    try {
      sessionStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(REFRESH_KEY);
      localStorage.removeItem(EXP_KEY);
    } catch (e) {}
  }

  async function refreshIdToken() {
    if (!cachedRefresh) return '';
    try {
      const url = `https://securetoken.googleapis.com/v1/token?key=${encodeURIComponent(FB_CONFIG.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ grant_type: 'refresh_token', refresh_token: cachedRefresh })
      });
      if (!res.ok) return '';
      const data = await res.json();
      if (data && data.id_token) {
        saveTokenSession(data.id_token, data.refresh_token || cachedRefresh, data.expires_in);
        return data.id_token;
      }
    } catch (e) {}
    return '';
  }

  async function getIdToken() {
    if (!cachedToken) loadStoredSession();
    if (cachedToken && Date.now() < tokenExpMs) return cachedToken;
    if (cachedRefresh) {
      const ref = await refreshIdToken();
      if (ref) return ref;
    }
    return cachedToken || '';
  }

  async function appendAuthQuery(url) {
    const u = String(url || '');
    if (!u.includes('firebaseio.com')) return u;
    const tok = await getIdToken();
    if (!tok) return u;
    const sep = u.includes('?') ? '&' : '?';
    return `${u}${sep}auth=${encodeURIComponent(tok)}`;
  }

  async function signInWithPasswordApi(email, password) {
    const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(FB_CONFIG.apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && !!data.idToken, data };
  }

  async function signUpWithPasswordApi(email, password) {
    const endpoint = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${encodeURIComponent(FB_CONFIG.apiKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, returnSecureToken: true })
    });
    const data = await res.json().catch(() => ({}));
    return { ok: res.ok && !!data.idToken, data };
  }

  async function signInUserAccount(userKey, rawPassword) {
    const email = toInternalEmail(userKey);
    const authPass = toAuthPassword(rawPassword);

    // 1. Try existing Firebase Auth account first
    const loginRes = await signInWithPasswordApi(email, authPass);
    if (loginRes.ok) {
      saveTokenSession(loginRes.data.idToken, loginRes.data.refreshToken, loginRes.data.expiresIn);
      return { ok: true, migrated: false };
    }

    // 2. If user does not exist yet in Firebase Auth, verify against local account table and auto-provision
    const errCode = loginRes.data?.error?.message || '';
    const acc = (typeof state !== 'undefined' && state.adminAccounts) ? state.adminAccounts[userKey] : null;
    const hasCustomPass = acc && acc.pass && acc.pass.toLowerCase() !== '193' && acc.pass.toLowerCase() !== 'espadartes';
    const localValid = acc && (
      String(rawPassword).toLowerCase() === String(acc.pass).toLowerCase() ||
      (!hasCustomPass && acc.altPass && String(rawPassword).toLowerCase() === String(acc.altPass).toLowerCase())
    );

    if (localValid && (errCode.includes('EMAIL_NOT_FOUND') || errCode.includes('INVALID_LOGIN_CREDENTIALS') || errCode.includes('INVALID_PASSWORD'))) {
      const regRes = await signUpWithPasswordApi(email, authPass);
      if (regRes.ok) {
        saveTokenSession(regRes.data.idToken, regRes.data.refreshToken, regRes.data.expiresIn);
        return { ok: true, migrated: true };
      }
      // Account already existed in Auth with a newer password set on another device
      const reLogin = await signInWithPasswordApi(email, authPass);
      if (reLogin.ok) {
        saveTokenSession(reLogin.data.idToken, reLogin.data.refreshToken, reLogin.data.expiresIn);
        return { ok: true, migrated: false };
      }
    }

    return { ok: false, errorCode: errCode };
  }

  async function syncPasswordInAuth(userKey, newRawPassword) {
    const email = toInternalEmail(userKey);
    const authPass = toAuthPassword(newRawPassword);
    let tok = await getIdToken();
    if (!tok) {
      const s = await signInUserAccount(userKey, newRawPassword);
      if (s.ok) tok = await getIdToken();
    }
    if (!tok) return false;
    try {
      const res = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:update?key=${encodeURIComponent(FB_CONFIG.apiKey)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: tok, password: authPass, returnSecureToken: true })
      });
      if (!res.ok) return false;
      const data = await res.json();
      if (data && data.idToken) {
        saveTokenSession(data.idToken, data.refreshToken || cachedRefresh, data.expiresIn);
      }
      return true;
    } catch (e) {
      return false;
    }
  }

  function signOut() {
    clearTokenSession();
  }

  loadStoredSession();

  return {
    config: FB_CONFIG,
    toInternalEmail,
    getIdToken,
    appendAuthQuery,
    signInUserAccount,
    syncPasswordInAuth,
    signOut
  };
})();
