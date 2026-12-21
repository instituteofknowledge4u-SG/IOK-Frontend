import { useEffect, useRef } from "react";
import useNetworkStore from "../stores/useNetworkStore";

/**
 * Automatically re-runs `fetchFn` whenever the app reconnects online
 * or when the user clicks "Retry" after a server outage.
 *
 * @param {Function} fetchFn - The async/sync data loader for the current page
 * @param {Object} options
 * @param {boolean} options.enabled - Set false to pause auto-refetch (default: true)
 */
export const useOnReconnect = (fetchFn, { enabled = true } = {}) => {
  const fnRef = useRef(fetchFn);
  fnRef.current = fetchFn;

  useEffect(() => {
    if (!enabled) return;

    const registerSyncTask = useNetworkStore.getState().registerSyncTask;
    const unsubscribe = registerSyncTask(() => fnRef.current?.());

    return unsubscribe;
  }, [enabled]);
};