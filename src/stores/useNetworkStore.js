import { create } from "zustand";

// Kept outside Zustand state so mounting/unmounting pages never triggers extra re-renders
const syncListeners = new Set();

const useNetworkStore = create((set, get) => ({
  isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
  isServerReachable: true,
  isSyncing: false,
  reconnectCount: 0,
  lastOnlineAt: Date.now(),
  lastSyncedAt: null,

  setOnline: (status) =>
    set((state) => ({
      isOnline: status,
      isServerReachable: status ? state.isServerReachable : false,
      lastOnlineAt: status ? Date.now() : state.lastOnlineAt,
    })),

  setServerReachable: (reachable) =>
    set({
      isServerReachable: reachable,
      ...(reachable ? { isOnline: true, lastOnlineAt: Date.now() } : {}),
    }),

  // Register a fetch function from any mounted page/component
  registerSyncTask: (taskFn) => {
    if (typeof taskFn !== "function") return () => {};
    syncListeners.add(taskFn);
    return () => {
      syncListeners.delete(taskFn);
    };
  },

  // Runs all active page fetch functions when connectivity returns
  runSyncTasks: async () => {
    if (get().isSyncing) return;

    set((state) => ({
      isSyncing: true,
      reconnectCount: state.reconnectCount + 1,
    }));

    try {
      const tasks = Array.from(syncListeners).map((fn) =>
        Promise.resolve().then(() => fn())
      );
      await Promise.allSettled(tasks);
      set({ lastSyncedAt: Date.now() });
    } finally {
      set({ isSyncing: false });
    }
  },
}));

export default useNetworkStore;