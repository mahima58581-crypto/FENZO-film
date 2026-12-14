import { useEffect, useState } from 'react';

/**
 * Prevents unnecessary skeleton flashes for extremely fast (<120ms) local or cached requests.
 * Clears immediately once loading becomes false.
 */
export function useDelayedLoading(isLoading: boolean, delayMs = 120): boolean {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      setVisible(false);
      return;
    }

    if (delayMs <= 0) {
      setVisible(true);
      return;
    }

    const timer = window.setTimeout(() => {
      setVisible(true);
    }, delayMs);

    return () => window.clearTimeout(timer);
  }, [isLoading, delayMs]);

  return isLoading && visible;
}
