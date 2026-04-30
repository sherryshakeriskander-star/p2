import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { markLoginActivity } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const lastTrackedLoginUidRef = useRef(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        if (!firebaseUser) {
          setUser(null);
          lastTrackedLoginUidRef.current = null;
          setLoading(false);
          return;
        }

        if (lastTrackedLoginUidRef.current !== firebaseUser.uid) {
          lastTrackedLoginUidRef.current = firebaseUser.uid;
          markLoginActivity(firebaseUser.uid).catch((error) => {
            console.error('Error tracking login activity:', error);
          });
        }

        setUser({
          id: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || 'User',
        });
        setLoading(false);

        getDoc(doc(db, 'users', firebaseUser.uid))
          .then((userDoc) => {
            if (!userDoc.exists()) return;

            setUser({
              id: firebaseUser.uid,
              ...userDoc.data(),
              email: firebaseUser.email,
              name: firebaseUser.displayName || 'User',
            });
          })
          .catch((error) => {
            console.error("Error fetching user data:", error);
          });
      },
      (error) => {
        console.error("Error reading auth state:", error);
        setUser(null);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  if (loading) return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: 'var(--text-main)' }}>Loading Auth...</div>;

  return (
    <AuthContext.Provider value={{ user, handleLogout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
