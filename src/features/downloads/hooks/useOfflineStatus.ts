import { useCallback, useEffect, useState } from 'react';
import { serviceWorkerService } from '../services/serviceWorkerService';
import { useNetworkStatus } from '../../../hooks/useNetworkStatus';

export function useOfflineStatus() {
  const network = useNetworkStatus();
  const [canInstallPwa, setCanInstallPwa] = useState<boolean>(() =>
    serviceWorkerService.canInstall()
  );

  useEffect(() => {
    const unsubscribeInstall =
      serviceWorkerService.subscribeInstallAvailability(setCanInstallPwa);

    return () => {
      unsubscribeInstall();
    };
  }, []);

  const promptInstall = useCallback(async () => {
    return serviceWorkerService.promptInstall();
  }, []);

  return {
    isOnline: network.isOnline,
    isOffline: network.isOffline,
    isChecking: network.isChecking,
    checkConnection: network.checkConnection,
    canInstallPwa,
    promptInstall,
  };
}
