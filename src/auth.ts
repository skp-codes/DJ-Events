// Browser half of Netlify Identity. The classic app script (public/app.js) waits for `window.ReyAuth`.
// Handles email links (confirmation / password recovery), keeps the session cookie fresh, and signs out.
import { getUser, handleAuthCallback, hydrateSession, logout, refreshSession, updateUser } from "@netlify/identity";

type CallbackInfo = { type: string } | null;

let callback: CallbackInfo = null;

async function start() {
  try {
    const result = await handleAuthCallback();
    if (result) callback = { type: result.type };
  } catch (error) {
    console.warn("auth callback failed", error);
    callback = { type: "error" };
  }
  try {
    await hydrateSession();
  } catch {
    // not signed in
  }
}

/**
 * The library stores the sign-in as session cookies, which an installed phone app loses when it is closed.
 * Re-save them with an expiry (the server does the same on every request; this covers the gap in between,
 * e.g. right after the library refreshes the token in the background).
 */
const KEEP_SIGNED_IN_S = 90 * 86400;
function readCookie(name: string): string | null {
  const m = new RegExp("(?:^|; )" + name + "=([^;]*)").exec(document.cookie);
  return m ? m[1] : null;
}
function persistCookies() {
  for (const name of ["nf_jwt", "nf_refresh"]) {
    const v = readCookie(name);
    if (v) document.cookie = `${name}=${v}; path=/; secure; samesite=lax; max-age=${KEEP_SIGNED_IN_S}`;
  }
}

const ready = start().then(persistCookies);
setInterval(persistCookies, 5 * 60 * 1000);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") persistCookies();
});

const ReyAuth = {
  ready: () => ready,
  callback: () => callback,
  clearCallback: () => {
    callback = null;
  },
  /** Sets a new password for the session opened by a recovery email link. */
  setPassword: async (password: string) => {
    await updateUser({ password });
  },
  refresh: async () => {
    try {
      await hydrateSession();
      await refreshSession();
      persistCookies();
      return !!(await getUser());
    } catch {
      return false;
    }
  },
  signOut: async () => {
    try {
      await logout();
    } catch {
      // cookies are cleared server-side below as a fallback
    }
  },
};

declare global {
  interface Window {
    ReyAuth: typeof ReyAuth;
  }
}

window.ReyAuth = ReyAuth;
window.dispatchEvent(new Event("reyauth-ready"));
