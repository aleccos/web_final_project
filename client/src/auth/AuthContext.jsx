// Remembers who is logged in, for the whole app. Feature 1 Auth (Alex).
// Any component can read it with:  const { token, user, login, logout } = useAuth();
import { createContext, useContext, useState } from 'react';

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

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
