import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

export interface ConnectivityProbeResult {
  reachable: boolean;
  isServerError: boolean;
  checkedAt: number;
}

export interface NetworkStatusState {
  isOnline: boolean;
  isOffline: boolean;
  isChecking: boolean;
  justRestored: boolean;
  recoveryCount: number;
  lastCheckedAt: number | null;
  checkConnection: () => Promise<boolean>;
  reportNetworkFailure: (error?: unknown) => Promise<boolean>;
}

const HEALTH_ENDPOINTS = ['/api/health', '/manifest.webmanifest', '/'];
const DEFAULT_TIMEOUT_MS = 4500;
const RESTORED_BANNER_DURATION_MS = 3500;

/**
 * Verifies real application connectivity rather than trusting navigator.onLine alone.
 * Distinguishes network disconnection (TypeError / AbortError) from server 5xx failures
 * so a reachable server returning HTTP 500 never masquerades as an internet outage.
 */
export async function verifyAppConnectivity(
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<ConnectivityProbeResult> {
  const checkedAt = Date.now();

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return { reachable: false, isServerError: false, checkedAt };
  }

  if (typeof fetch !== 'function' || typeof window === 'undefined') {
    return { reachable: true, isServerError: false, checkedAt };
  }

  for (let i = 0; i < HEALTH_ENDPOINTS.length; i++) {
    const url = HEALTH_ENDPOINTS[i];
    const controller =
      typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer =
      controller && typeof window !== 'undefined'
        ? window.setTimeout(() => controller.abort(), timeoutMs)
        : null;

    try {
      const response = await fetch(url, {
        method: i === 0 ? 'GET' : 'HEAD',
        cache: 'no-store',
        credentials: 'same-origin',
        headers: {
          'Cache-Control': 'no-cache, no-store',
        },
        signal: controller?.signal,
      });

      if (response.status >= 200 && response.status < 400) {
        return { reachable: true, isServerError: false, checkedAt: Date.now() };
      }

      if (response.status >= 500) {
        // Server is reachable on the network, even though it returned a server-side error.
        return { reachable: true, isServerError: true, checkedAt: Date.now() };
      }

      // If /api/health isn't present in a static deployment (404), fall back to next endpoint.
      if (i < HEALTH_ENDPOINTS.length - 1) {
        continue;
      }

      return { reachable: true, isServerError: false, checkedAt: Date.now() };
    } catch {
      // Network transport error or timeout — try no fallback if navigator reports offline
      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        return { reachable: false, isServerError: false, checkedAt: Date.now() };
      }
      if (i === HEALTH_ENDPOINTS.length - 1) {
        return { reachable: false, isServerError: false, checkedAt: Date.now() };
      }
    } finally {
      if (timer !== null && typeof window !== 'undefined') {
        window.clearTimeout(timer);
      }
    }
  }

  return { reachable: false, isServerError: false, checkedAt: Date.now() };
}

const NetworkStatusContext = createContext<NetworkStatusState | null>(null);

function useNetworkStatusController(): NetworkStatusState {
  const initialOnline =
    typeof navigator !== 'undefined' ? navigator.onLine !== false : true;

  const [isOnline, setIsOnline] = useState<boolean>(initialOnline);
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [justRestored, setJustRestored] = useState<boolean>(false);
  const [recoveryCount, setRecoveryCount] = useState<number>(0);
  const [lastCheckedAt, setLastCheckedAt] = useState<number | null>(null);

  const isOnlineRef = useRef<boolean>(initialOnline);
  const inflightCheckRef = useRef<Promise<boolean> | null>(null);
  const restoredTimerRef = useRef<number | null>(null);
  const mountedRef = useRef<boolean>(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (restoredTimerRef.current !== null && typeof window !== 'undefined') {
        window.clearTimeout(restoredTimerRef.current);
      }
    };
  }, []);

  const scheduleRestoredReset = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (restoredTimerRef.current !== null) {
      window.clearTimeout(restoredTimerRef.current);
    }
    setJustRestored(true);
    restoredTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        setJustRestored(false);
      }
      restoredTimerRef.current = null;
    }, RESTORED_BANNER_DURATION_MS);
  }, []);

  const checkConnection = useCallback(async (): Promise<boolean> => {
    if (inflightCheckRef.current) {
      return inflightCheckRef.current;
    }

    const promise = (async () => {
      if (mountedRef.current) {
        setIsChecking(true);
      }
      try {
        const probe = await verifyAppConnectivity();
        if (!mountedRef.current) {
          return probe.reachable;
        }

        const wasOffline = !isOnlineRef.current;
        isOnlineRef.current = probe.reachable;
        setLastCheckedAt(probe.checkedAt);
        setIsOnline(probe.reachable);

        if (!probe.reachable) {
          setJustRestored(false);
        } else if (wasOffline) {
          setRecoveryCount((prev) => prev + 1);
          scheduleRestoredReset();
        }

        return probe.reachable;
      } finally {
        inflightCheckRef.current = null;
        if (mountedRef.current) {
          setIsChecking(false);
        }
      }
    })();

    inflightCheckRef.current = promise;
    return promise;
  }, [scheduleRestoredReset]);

  const reportNetworkFailure = useCallback(async (): Promise<boolean> => {
    return checkConnection();
  }, [checkConnection]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOffline = () => {
      if (restoredTimerRef.current !== null) {
        window.clearTimeout(restoredTimerRef.current);
        restoredTimerRef.current = null;
      }
      isOnlineRef.current = false;
      setIsOnline(false);
      setJustRestored(false);
      setLastCheckedAt(Date.now());
    };

    const handleOnline = () => {
      // Do not blindly trust navigator.onLine on 'online' — verify actual connectivity first.
      void checkConnection();
    };

    window.addEventListener('offline', handleOffline);
    window.addEventListener('online', handleOnline);

    // If the app started while offline, verify once without spinning up polling loops.
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      handleOffline();
    }

    return () => {
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('online', handleOnline);
    };
  }, [checkConnection]);

  return useMemo(
    () => ({
      isOnline,
      isOffline: !isOnline,
      isChecking,
      justRestored,
      recoveryCount,
      lastCheckedAt,
      checkConnection,
      reportNetworkFailure,
    }),
    [
      checkConnection,
      isChecking,
      isOnline,
      justRestored,
      lastCheckedAt,
      recoveryCount,
      reportNetworkFailure,
    ]
  );
}

/**
 * Provides a single shared network status state across the entire FENZO app,
 * avoiding duplicate probes or conflicting offline indicators across views.
 */
export const NetworkStatusProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const value = useNetworkStatusController();
  return React.createElement(NetworkStatusContext.Provider, { value }, children);
};

/**
 * Reusable FENZO network status hook.
 * Uses shared app-wide NetworkStatusProvider when mounted inside the app,
 * and gracefully operates standalone for isolated tests/components.
 */
export function useNetworkStatus(): NetworkStatusState {
  const ctx = useContext(NetworkStatusContext);
  const standalone = useNetworkStatusController();
  return ctx ?? standalone;
}
