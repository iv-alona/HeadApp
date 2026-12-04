import { useSQLiteContext } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

import { getSetting, setSetting } from '@/db/repository';

/** Bump when the Privacy Policy or Terms of Use change, so users confirm again. */
export const TERMS_VERSION = '2026-12-01';
const KEY = 'consent.termsVersion';

type ConsentState = { loaded: boolean; accepted: boolean; accept: () => Promise<void> };

const ConsentContext = createContext<ConsentState | null>(null);

export function ConsentProvider({ children }: { children: ReactNode }) {
  const db = useSQLiteContext();
  const [loaded, setLoaded] = useState(false);
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    getSetting(db, KEY).then((v) => {
      setAccepted(v === TERMS_VERSION);
      setLoaded(true);
    });
  }, [db]);

  const accept = useCallback(async () => {
    await setSetting(db, KEY, TERMS_VERSION);
    setAccepted(true);
  }, [db]);

  return <ConsentContext.Provider value={{ loaded, accepted, accept }}>{children}</ConsentContext.Provider>;
}

export function useConsent(): ConsentState {
  const ctx = useContext(ConsentContext);
  if (!ctx) throw new Error('useConsent must be used inside ConsentProvider');
  return ctx;
}
