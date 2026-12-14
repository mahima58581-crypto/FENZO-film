import { useCallback, useEffect, useState } from 'react';
import { serviceWorkerService } from '../services/serviceWorkerService';

export function useOfflineStatus() {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [canInstallPwa, setCanInstallPwa] = useState<boolean>(() =>
    serviceWorkerService.canInstall()
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const unsubscribeInstall = serviceWorkerService.subscribeInstallAvailability(setCanInstallPwa);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      unsubscribeInstall();
    };
  }, []);

  const promptInstall = useCallback(async () => {
    return serviceWorkerService.promptInstall();
  }, []);

  return {
    isOnline,
    isOffline: !isOnline,
    canInstallPwa,
    promptInstall,
  };
}
