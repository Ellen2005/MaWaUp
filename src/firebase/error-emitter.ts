import { FirestorePermissionError } from './errors';

type Listener = (error: FirestorePermissionError) => void;
const listeners: Listener[] = [];

export const errorEmitter = {
  emit: (event: 'permission-error', error: FirestorePermissionError) => {
    if (event === 'permission-error') {
      listeners.forEach((listener) => listener(error));
    }
  },
  on: (event: 'permission-error', listener: Listener) => {
    if (event === 'permission-error') {
      listeners.push(listener);
    }
    // Return an unsubscribe function
    return () => {
        const index = listeners.indexOf(listener);
        if (index > -1) {
            listeners.splice(index, 1);
        }
    };
  },
};
