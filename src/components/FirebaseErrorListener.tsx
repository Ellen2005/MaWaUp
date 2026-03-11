'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  useEffect(() => {
    const unsubscribe = errorEmitter.on('permission-error', (error: FirestorePermissionError) => {
        if (process.env.NODE_ENV === 'development') {
            // In development, we throw the error to show the Next.js overlay
            throw error;
        } else {
            // In production, you might want to log this to a service
            console.error(error);
        }
    });

    return () => {
      unsubscribe();
    };
  }, []);

  return null;
}
