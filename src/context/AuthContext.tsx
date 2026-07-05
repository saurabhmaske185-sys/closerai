import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, onAuthStateChanged } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';

export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  planStatus?: string;
  planId?: string;
  currentPeriodEnd?: any;
  cancelAtPeriodEnd?: boolean;
  aiGenerationsUsed?: number;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  loginAsGuest: (name?: string, company?: string, email?: string) => void;
  logout: () => Promise<void>;
  isGuest: boolean;
}

const AuthContext = createContext<AuthContextType>({ 
  currentUser: null, 
  userProfile: null, 
  loading: true,
  loginAsGuest: () => {},
  logout: async () => {},
  isGuest: false,
});

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGuest, setIsGuest] = useState(() => {
    return localStorage.getItem('isGuest') === 'true';
  });

  const loginAsGuest = (name?: string, company?: string, email?: string) => {
    const guestName = name || 'Saurabh Maske';
    const guestEmail = email || 'saurabhmaske185@gmail.com';
    const guestCompany = company || 'Acme Corp';
    localStorage.setItem('isGuest', 'true');
    localStorage.setItem('guest_name', guestName);
    localStorage.setItem('guest_email', guestEmail);
    localStorage.setItem('guest_company', guestCompany);
    setIsGuest(true);
  };

  const logout = async () => {
    localStorage.removeItem('isGuest');
    localStorage.removeItem('guest_name');
    localStorage.removeItem('guest_email');
    localStorage.removeItem('guest_company');
    setIsGuest(false);
    setCurrentUser(null);
    setUserProfile(null);
    if (auth) {
      const { signOut } = await import('firebase/auth');
      await signOut(auth);
    }
  };

  useEffect(() => {
    if (isGuest) {
      const guestName = localStorage.getItem('guest_name') || 'Saurabh Maske';
      const guestEmail = localStorage.getItem('guest_email') || 'saurabhmaske185@gmail.com';
      setCurrentUser({
        uid: 'guest-user-id',
        email: guestEmail,
        displayName: guestName,
        photoURL: null,
        emailVerified: true,
      } as any);
      setUserProfile({
        uid: 'guest-user-id',
        email: guestEmail,
        displayName: guestName,
        photoURL: null,
        planId: 'free',
        planStatus: 'active',
        aiGenerationsUsed: 0,
      });
      setLoading(false);
      return;
    }

    if (!auth) {
      setLoading(false);
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user && db) {
        try {
          const userRef = doc(db, 'users', user.uid);
          const userSnap = await getDoc(userRef);
          if (!userSnap.exists()) {
            await setDoc(userRef, {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              photoURL: user.photoURL,
              createdAt: serverTimestamp(),
              planId: 'free',
              planStatus: 'active',
              aiGenerationsUsed: 0,
            });
          }
        } catch (error) {
          console.error("Error creating user document", error);
        }
      } else {
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [isGuest]);

  useEffect(() => {
    if (currentUser && db && !isGuest) {
      const userRef = doc(db, 'users', currentUser.uid);
      const unsubscribeSnap = onSnapshot(userRef, (doc) => {
        if (doc.exists()) {
          setUserProfile(doc.data() as UserProfile);
        }
      });
      return unsubscribeSnap;
    }
  }, [currentUser, isGuest]);

  if (!auth) {
    return (
      <div className="min-h-screen bg-brand-dark flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-[#0F0F0F] rounded-2xl border border-white/5 p-8 text-center space-y-4">
          <h2 className="text-xl font-semibold text-white">Firebase Not Configured</h2>
          <p className="text-neutral-400 text-sm">
            Please add your Firebase configuration to your environment variables to continue.
          </p>
          <div className="bg-white/5 p-4 rounded-lg text-left text-xs text-neutral-300 font-mono overflow-x-auto">
            VITE_FIREBASE_API_KEY=...<br/>
            VITE_FIREBASE_AUTH_DOMAIN=...<br/>
            VITE_FIREBASE_PROJECT_ID=...<br/>
            ...
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-dark flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        >
          <Loader2 className="w-8 h-8 text-blue-500" />
        </motion.div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ currentUser, userProfile, loading, loginAsGuest, logout, isGuest }}>
      {children}
    </AuthContext.Provider>
  );
};
