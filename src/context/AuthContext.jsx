import { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword, signInWithEmailAndPassword,
  onAuthStateChanged, sendEmailVerification, signOut, updateProfile,
} from 'firebase/auth';
import { auth } from '../lib/firebase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u?.emailVerified ? u : null);
      setLoading(false);
    });
    return unsub;
  }, []);

  const login = async (email, pass) => {
    const res = await signInWithEmailAndPassword(auth, email, pass);
    if (!res.user.emailVerified) {
      await signOut(auth);
      const err = new Error(); err.code = 'auth/email-not-verified'; throw err;
    }
  };

  const register = async (name, email, pass) => {
    const res = await createUserWithEmailAndPassword(auth, email, pass);
    await updateProfile(res.user, { displayName: name });
    await sendEmailVerification(res.user);
  };

  const logout = () => signOut(auth);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
