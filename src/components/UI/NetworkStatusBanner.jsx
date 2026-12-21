import React, { useEffect, useState, useCallback, useRef } from "react";
import { WifiOff, Wifi, RefreshCw } from "lucide-react";
import useNetworkStore from "../../stores/useNetworkStore";
import useAuthStore from "../../stores/useAuthStore";

export const NetworkStatusBanner = () => {
  const isOnline = useNetworkStore((s) => s.isOnline);
  const isServerReachable = useNetworkStore((s) => s.isServerReachable);
  const isSyncing = useNetworkStore((s) => s.isSyncing);
  const setOnline = useNetworkStore((s) => s.setOnline);
  const setServerReachable = useNetworkStore((s) => s.setServerReachable);
  const runSyncTasks = useNetworkStore((s) => s.runSyncTasks);

  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isOfflineSession = useAuthStore((s) => s.isOfflineSession);
  const loadUser = useAuthStore((s) => s.loadUser);

  const [justSynced, setJustSynced] = useState(false);
  const hideTimerRef = useRef(null);

  const performReconnectSync = useCallback(async () => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setJustSynced(false);
    setOnline(true);

    const wasAuthenticated = useAuthStore.getState().isAuthenticated;

    // 1. Re-verify auth session first so expired tokens don't race with page fetches
    if (wasAuthenticated) {
      const stillValid = await loadUser({ silent: true });
      if (!stillValid && !useAuthStore.getState().isAuthenticated) {
        return; // Session genuinely expired while offline -> user was logged out cleanly
      }
    }

    // 2. Automatically re-fetch data for all currently mounted pages
    await runSyncTasks();

    if (navigator.onLine) {
      setServerReachable(true);
      setJustSynced(true);
      hideTimerRef.current = setTimeout(() => setJustSynced(false), 3000);
    }
  }, [setOnline, setServerReachable, loadUser, runSyncTasks]);

  useEffect(() => {
    const handleOnline = () => {
      performReconnectSync();
    };

    const handleOffline = () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      setJustSynced(false);
      setOnline(false);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [performReconnectSync, setOnline]);

  if (!isOnline) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[150] flex items-center gap-2.5 px-4 py-2.5 rounded-full status-warning shadow-xl text-xs font-medium backdrop-blur-md whitespace-nowrap"
      >
        <WifiOff size={15} className="shrink-0" />
        <span>
          You&apos;re offline
          {isAuthenticated
            ? " — staying signed in. Data will sync when online."
            : " — check your internet connection."}
        </span>
      </div>
    );
  }

  if (isSyncing || (isOfflineSession && isAuthenticated)) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[150] flex items-center gap-2 px-4 py-2.5 rounded-full status-info shadow-xl text-xs font-medium backdrop-blur-md whitespace-nowrap"
      >
        <RefreshCw size={14} className="shrink-0 animate-spin" />
        <span>Back online — syncing latest data...</span>
      </div>
    );
  }

  if (!isServerReachable) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[150] flex items-center gap-3 px-4 py-2 rounded-full status-warning shadow-xl text-xs font-medium backdrop-blur-md whitespace-nowrap"
      >
        <WifiOff size={14} className="shrink-0" />
        <span>Server unreachable</span>
        <button
          type="button"
          onClick={performReconnectSync}
          className="px-2.5 py-1 rounded-full bg-background/80 hover:bg-background text-foreground text-[11px] font-semibold transition-colors cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  if (justSynced) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[150] flex items-center gap-2 px-4 py-2 rounded-full status-success shadow-xl text-xs font-medium backdrop-blur-md whitespace-nowrap"
      >
        <Wifi size={15} className="shrink-0" />
        <span>Back online — all data synced.</span>
      </div>
    );
  }

  return null;
};