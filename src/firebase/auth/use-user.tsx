'use client';
import { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useAuth } from '@/firebase/provider';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { useFirestore } from '../provider';

export function useUser() {
  const auth = useAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!auth || !firestore) {
      if (auth === null) setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        // This logic ensures user documents are created for any logged-in user,
        // which is a good fallback for users created before all signup logic was in place.
        const userRef = doc(firestore, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
            try {
                // Create user profile document
                await setDoc(userRef, {
                    name: user.displayName || 'Anonymous User',
                    email: user.email,
                    level: 1, // Add default gamification fields
                    xp: 0,
                    badges: [],
                });
                
                // Also create the email lookup document
                if (user.email) {
                    const userEmail = user.email.toLowerCase();
                    const userByEmailRef = doc(firestore, "usersByEmail", userEmail);
                    await setDoc(userByEmailRef, {
                        uid: user.uid,
                    });
                }
            } catch (error) {
                console.error("Failed to create user document:", error);
            }
        }
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [auth, firestore]);

  return { user, isLoading };
}
