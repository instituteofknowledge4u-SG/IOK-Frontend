// import axios from "axios";
// import useAuthStore from "../stores/useAuthStore";

// export const api = axios.create({
//   baseURL: import.meta.env.VITE_BACKEND_URL,
//   withCredentials: true,
// });

// // interceptors for validate authorization

// // Request interceptor

// api.interceptors.request.use(
//   (config) => {
//     const token = useAuthStore.getState().token;
//     if (token) {
//       config.headers = config.headers || {};
//       config.headers.Authorization = `Bearer ${token}`;
//     }
//     return config;
//   },
//   (error) => Promise.reject(error),
// );

// // Response interceptor

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     // if ((error?.response?.status = 401)) {
//     //   useAuthStore.getState().logout();
//     // }
//     return Promise.reject(error);
//   },
// );


import axios from "axios";
import toast from "react-hot-toast";
import useAuthStore from "../stores/useAuthStore";
import useNetworkStore from "../stores/useNetworkStore";

const MAX_GET_RETRIES = 2;
const BASE_RETRY_DELAY_MS = 800;

// Flip to true if your backend implements POST /auth/refresh with an httpOnly cookie
const ENABLE_TOKEN_REFRESH = false;
const REFRESH_ENDPOINT = "/auth/refresh";

// Routes where 401 means invalid email/OTP rather than an expired session
const AUTH_EXCLUDED_PATHS = [
  "/auth/sendotp",
  "/auth/verifyotp",
  REFRESH_ENDPOINT,
];

export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL,
  withCredentials: true,
  timeout: 15000,
});

let isRefreshing = false;
let failedQueue = [];
let isHandlingLogout = false;

const processQueue = (error, newToken = null) => {
  failedQueue.forEach(({ resolve, reject }) => {
    if (error) reject(error);
    else resolve(newToken);
  });
  failedQueue = [];
};

const isAuthExcludedRequest = (url = "") =>
  AUTH_EXCLUDED_PATHS.some((path) => url.includes(path));

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const createOfflineError = (config, message = "You are currently offline.") => {
  const err = new Error(message);
  err.config = config;
  err.code = "ERR_OFFLINE";
  err.isOffline = true;
  err.isNetworkError = true;
  err.userMessage = message;
  return err;
};

const handleSessionExpired = () => {
  if (isHandlingLogout) return;
  const auth = useAuthStore.getState();
  if (!auth.isAuthenticated && !auth.token) return;

  isHandlingLogout = true;
  toast.error("Your session has expired. Please log in again.", {
    id: "session-expired-toast",
  });

  auth.clearSession();

  setTimeout(() => {
    isHandlingLogout = false;
  }, 1500);
};

/* ============================================================================
   REQUEST INTERCEPTOR
============================================================================ */
api.interceptors.request.use(
  (config) => {
    // Block outbound calls cleanly while offline without logging the user out
    if (
      typeof navigator !== "undefined" &&
      !navigator.onLine &&
      !config.allowOfflineAttempt
    ) {
      useNetworkStore.getState().setOnline(false);

      if (!config.silentError) {
        toast.error("You're offline. Check your internet connection.", {
          id: "network-offline-toast",
        });
      }

      return Promise.reject(createOfflineError(config));
    }

    const token = useAuthStore.getState().token;
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

/* ============================================================================
   RESPONSE INTERCEPTOR
============================================================================ */
api.interceptors.response.use(
  (response) => {
    const net = useNetworkStore.getState();
    if (!net.isServerReachable || !net.isOnline) {
      net.setServerReachable(true);
    }
    return response;
  },
  async (error) => {
    const originalRequest = error.config || {};

    if (error.isOffline) {
      return Promise.reject(error);
    }

    // 1. Network / Timeout / Server-Unreachable Errors (No HTTP response)
    const isOfflineNow =
      typeof navigator !== "undefined" && !navigator.onLine;
    const isNetworkError =
      !error.response ||
      error.code === "ERR_NETWORK" ||
      error.code === "ECONNABORTED";

    if (isNetworkError) {
      error.isOffline = isOfflineNow;
      error.isNetworkError = true;
      error.userMessage = isOfflineNow
        ? "You're offline. Your session is preserved."
        : "Cannot reach the server right now. Please try again shortly.";

      if (isOfflineNow) {
        useNetworkStore.getState().setOnline(false);
      } else {
        useNetworkStore.getState().setServerReachable(false);
      }

      // Auto-retry safe GET requests when online on flaky connections
      const method = (originalRequest.method || "get").toLowerCase();
      const retryCount = originalRequest._retryCount || 0;

      if (
        !isOfflineNow &&
        method === "get" &&
        retryCount < MAX_GET_RETRIES &&
        !originalRequest.noRetry
      ) {
        originalRequest._retryCount = retryCount + 1;
        await sleep(BASE_RETRY_DELAY_MS * Math.pow(2, retryCount));
        return api(originalRequest);
      }

      if (!originalRequest.silentError) {
        toast.error(
          isOfflineNow
            ? "You're offline. Reconnect to sync changes."
            : "Server is temporarily unreachable. Please try again shortly.",
          { id: "network-error-toast" }
        );
      }

      return Promise.reject(error);
    }

    // 2. Server responded -> mark reachable
    const status = error.response.status;
    useNetworkStore.getState().setServerReachable(true);

    // Retry transient 502/503/504 errors on GET requests
    const method = (originalRequest.method || "get").toLowerCase();
    const retryCount = originalRequest._retryCount || 0;
    if (
      [502, 503, 504].includes(status) &&
      method === "get" &&
      retryCount < MAX_GET_RETRIES &&
      !originalRequest.noRetry
    ) {
      originalRequest._retryCount = retryCount + 1;
      await sleep(BASE_RETRY_DELAY_MS * Math.pow(2, retryCount));
      return api(originalRequest);
    }

    // 3. Genuine 401 Unauthorized from server (never triggered by offline state)
    if (status === 401 && !isAuthExcludedRequest(originalRequest.url)) {
      if (ENABLE_TOKEN_REFRESH && !originalRequest._authRetry) {
        if (isRefreshing) {
          return new Promise((resolve, reject) => {
            failedQueue.push({ resolve, reject });
          }).then((newToken) => {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          });
        }

        originalRequest._authRetry = true;
        isRefreshing = true;

        try {
          const { data } = await axios.post(
            `${import.meta.env.VITE_BACKEND_URL}${REFRESH_ENDPOINT}`,
            {},
            { withCredentials: true }
          );
          const newToken =
            data?.data?.token || data?.token || data?.accessToken;
          if (!newToken) throw new Error("No refreshed token returned");

          useAuthStore.getState().setToken(newToken);
          processQueue(null, newToken);

          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return api(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError, null);
          const refreshStatus = refreshError?.response?.status;
          if (refreshStatus === 401 || refreshStatus === 403) {
            handleSessionExpired();
          }
          return Promise.reject(refreshError);
        } finally {
          isRefreshing = false;
        }
      }

      handleSessionExpired();
    }

    error.userMessage =
      error.response?.data?.message ||
      "Something went wrong. Please try again.";

    return Promise.reject(error);
  }
);