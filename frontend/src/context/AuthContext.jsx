import { createContext, useContext, useMemo, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('medislot-session')) || {
        user: null,
        token: null,
        role: null,
      };
    } catch (error) {
      console.error('Unable to read the saved login session.', error);
      return { user: null, token: null, role: null };
    }
  });

  function login(user, token) {
    const nextSession = { user, token, role: user.role };
    localStorage.setItem('medislot-session', JSON.stringify(nextSession));
    setSession(nextSession);
  }

  function logout() {
    localStorage.removeItem('medislot-session');
    setSession({ user: null, token: null, role: null });
  }

  const value = useMemo(() => ({ ...session, login, logout }), [session]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
