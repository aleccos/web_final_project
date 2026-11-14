// Remembers who is logged in, for the whole app. Feature 1 Auth (Alex).
// Any component can read it with:  const { token, user, login, logout } = useAuth();
import { createContext, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

// Reads the saved user back from localStorage (it is saved as text)
function loadSavedUser() {
  const saved = localStorage.getItem('user');
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch (err) {
    console.log('Saved user could not be read:', err.message);
    return null;
  }
}

export function AuthProvider({ children }) {
  // Start with what was saved, so a page refresh keeps the person logged in
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [user, setUser] = useState(loadSavedUser);

  // Called after a successful login or signup with the API's answer
  function login(newToken, newUser) {
    localStorage.setItem('token', newToken);
    localStorage.setItem('user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }

  // apiFetch (api/client.js) sends a "session-expired" event when the API answers 401
  // to our token. apiFetch is not a component and cannot change this state itself,
  // so we listen for its event here and log out.
  useEffect(() => {
    function handleExpired() {
      setToken(null);
      setUser(null);
    }
    window.addEventListener('session-expired', handleExpired);
    // Stop listening when the provider is removed (cleanup, ch20)
    return () => window.removeEventListener('session-expired', handleExpired);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
