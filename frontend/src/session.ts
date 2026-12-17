const SESSION_KEY = "calcCarbo:sessionToken";

export function readSessionToken(): string | null {
  try {
    const token = window.sessionStorage.getItem(SESSION_KEY);
    return token && /^[a-f0-9]{64}$/.test(token) ? token : null;
  } catch {
    return null;
  }
}

export function saveSessionToken(token: string): void {
  try {
    window.sessionStorage.setItem(SESSION_KEY, token);
  } catch {
    // The app remains usable when browser storage is disabled.
  }
}

export function clearSessionToken(): void {
  try {
    window.sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // The server session is also revoked on logout.
  }
}
