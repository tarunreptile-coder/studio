export function getOrCreateSessionId(forceNew: boolean = false): string {
  // This function should only be called on the client side.
  if (typeof window === 'undefined') {
    // Return a placeholder or throw an error if called on the server.
    // This helps in preventing accidental server-side execution.
    console.warn("getOrCreateSessionId called on the server. A temporary ID will be used.");
    return `server-side-id-${Date.now()}`;
  }

  const SESSION_ID_KEY = 'the_bmj_session_id';
  let sessionId = localStorage.getItem(SESSION_ID_KEY);

  if (!sessionId || forceNew) {
    // Use crypto.randomUUID() for a robust, unique ID.
    sessionId = crypto.randomUUID();
    localStorage.setItem(SESSION_ID_KEY, sessionId);
  }

  return sessionId;
}

    