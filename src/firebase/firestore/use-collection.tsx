'use client';
import { useState, useEffect } from 'react';
import { onSnapshot, Query, DocumentData, FirestoreError } from 'firebase/firestore';
import { errorEmitter } from '../error-emitter';
import { FirestorePermissionError } from '../errors';

export function useCollection<T extends DocumentData>(query: Query<T> | null) {
  const [data, setData] = useState<T[] | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!query) {
        setIsLoading(false);
        setData(null);
        return;
    }
    
    // Extract the collection path from the query
    const path = (query as any)._query?.path?.segments?.join('/') ?? 'unknown collection';
    
    setIsLoading(true);
    const unsubscribe = onSnapshot(
      query,
      (snapshot) => {
        const data = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id })) as T[];
        setData(data);
        setIsLoading(false);
      },
      (err) => {
        setError(err);
        setIsLoading(false);
        console.error(`Firestore permission denied on: ${path}`); // 👈 now you'll see the real path
        errorEmitter.emit('permission-error', new FirestorePermissionError({
            path,
            operation: 'list',
        }));
      }
    );

    return () => unsubscribe();
  }, [query]);

  return { data, isLoading, error };
}