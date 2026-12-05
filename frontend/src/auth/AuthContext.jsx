/* ============================================================
   Holds the logged-in user for the whole app.

   On startup it checks the stored token with GET /api/auth/me, so a
   page refresh keeps you signed in (until the token expires).
   ============================================================ */
import { createContext, useContext, useEffect, useState } from 'react';
import { fetchMe, getToken, loginUser, registerUser, setToken } from '../api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);   // false while the session is being restored

  useEffect(() => {
    let cancelled = false;

    async function restoreSession() {
      if (!getToken()) {
        setReady(true);
        return;
      }
      try {
        const data = await fetchMe();
        if (!cancelled) setUser(data.user);
      } catch {
        setToken(null);           // expired or invalid token
      } finally {
        if (!cancelled) setReady(true);
      }
    }
    restoreSession();

    // api.js fires this when any request comes back 401.
    const onUnauthorized = () => setUser(null);
    window.addEventListener('jobtracker:unauthorized', onUnauthorized);

    return () => {
      cancelled = true;
      window.removeEventListener('jobtracker:unauthorized', onUnauthorized);
    };
  }, []);

  async function signIn(credentials) {
    const { token, user: signedIn } = await loginUser(credentials);
    setToken(token);
    setUser(signedIn);
    return signedIn;
  }

  async function signUp(details) {
    const { token, user: created } = await registerUser(details);
    setToken(token);
    setUser(created);
    return created;
  }

  function signOut() {
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, ready, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
