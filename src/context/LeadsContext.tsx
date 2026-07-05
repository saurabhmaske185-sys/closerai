import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, onSnapshot, orderBy } from 'firebase/firestore';
import { useAuth } from './AuthContext';
import { guestStorage } from '../lib/guestStorage';

interface Lead {
  id: string;
  createdAt?: { toMillis: () => number };
  [key: string]: any;
}

interface LeadsContextType {
  leads: Lead[];
  isLoading: boolean;
  error: string | null;
  refreshLeads: () => Promise<void>;
}

const LeadsContext = createContext<LeadsContextType | undefined>(undefined);

export function LeadsProvider({ children }: { children: ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { currentUser, isGuest } = useAuth();

  useEffect(() => {
    if (isGuest) {
      const loadLocalLeads = () => {
        const localLeads = guestStorage.getLeads();
        setLeads(localLeads);
        setIsLoading(false);
      };
      loadLocalLeads();

      window.addEventListener('storage_guest_leads', loadLocalLeads);
      return () => {
        window.removeEventListener('storage_guest_leads', loadLocalLeads);
      };
    }

    if (!currentUser?.uid || !db) {
      setLeads([]);
      setIsLoading(false);
      return;
    }

    const q = query(
      collection(db, 'leads'),
      where('userId', '==', currentUser.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedLeads: Lead[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // Sort in memory by createdAt descending since we don't have a composite index
      fetchedLeads.sort((a, b) => {
        const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return bTime - aTime;
      });
      setLeads(fetchedLeads);
      setIsLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching leads:", err);
      setError("Failed to fetch leads.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [currentUser, isGuest]);

  const refreshLeads = async () => {
    if (isGuest) {
      setLeads(guestStorage.getLeads());
      return;
    }
    if (!currentUser?.uid || !db) return;
    setIsLoading(true);
    try {
      const q = query(collection(db, 'leads'), where('userId', '==', currentUser.uid));
      const snapshot = await getDocs(q);
      const fetchedLeads: Lead[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetchedLeads.sort((a, b) => {
        const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
        const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
        return bTime - aTime;
      });
      setLeads(fetchedLeads);
      setError(null);
    } catch (err) {
      console.error("Error fetching leads:", err);
      setError("Failed to fetch leads.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <LeadsContext.Provider value={{ leads, isLoading, error, refreshLeads }}>
      {children}
    </LeadsContext.Provider>
  );
}

export function useLeads() {
  const context = useContext(LeadsContext);
  if (context === undefined) {
    throw new Error('useLeads must be used within a LeadsProvider');
  }
  return context;
}
