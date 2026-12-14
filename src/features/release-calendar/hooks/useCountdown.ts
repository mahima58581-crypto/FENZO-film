import { useEffect, useState } from 'react';
import { CountdownBreakdown, ReleaseStatus } from '../models/releaseModel';
import { computeCountdownBreakdown } from '../utils/timezoneUtils';

/**
 * Live countdown hook that runs a 1-second interval ONLY when `mode === 'exact'`
 * (a verified future date + time + timezone exist) and cleans up on unmount.
 */
export function useCountdown(
  releaseDate: string | null,
  releaseTime: string | null,
  timezone: string | null,
  status: ReleaseStatus
): CountdownBreakdown {
  const [breakdown, setBreakdown] = useState<CountdownBreakdown>(() =>
    computeCountdownBreakdown(releaseDate, releaseTime, timezone, status, Date.now())
  );

  useEffect(() => {
    const initial = computeCountdownBreakdown(
      releaseDate,
      releaseTime,
      timezone,
      status,
      Date.now()
    );
    setBreakdown(initial);

    if (initial.mode !== 'exact') {
      return;
    }

    const intervalId = window.setInterval(() => {
      const next = computeCountdownBreakdown(
        releaseDate,
        releaseTime,
        timezone,
        status,
        Date.now()
      );
      setBreakdown(next);
      if (next.mode !== 'exact') {
        window.clearInterval(intervalId);
      }
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [releaseDate, releaseTime, timezone, status]);

  return breakdown;
}
