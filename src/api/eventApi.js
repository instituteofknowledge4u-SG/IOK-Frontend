// import axios from "axios";
// import toast from "react-hot-toast";
// import useNetworkStore from "../stores/useNetworkStore";

// const MAX_GET_RETRIES = 2;
// const BASE_RETRY_DELAY_MS = 700;

// export const eventApi = axios.create({
//   baseURL: import.meta.env.VITE_EVENT_API_URL || "http://localhost:5000/api/v1",
//   timeout: 15000,
// });

// const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// const createOfflineError = (config) => {
//   const err = new Error("You are currently offline.");
//   err.config = config;
//   err.code = "ERR_OFFLINE";
//   err.isOffline = true;
//   err.isNetworkError = true;
//   err.userMessage = "You're offline. Reconnect to sync event data.";
//   return err;
// };

// eventApi.interceptors.request.use(
//   (config) => {
//     if (
//       typeof navigator !== "undefined" &&
//       !navigator.onLine &&
//       !config.allowOfflineAttempt
//     ) {
//       useNetworkStore.getState().setOnline(false);
//       if (!config.silentError) {
//         toast.error("You're offline. Check your internet connection.", {
//           id: "event-offline-toast",
//         });
//       }
//       return Promise.reject(createOfflineError(config));
//     }

//     // Let the browser automatically attach the multipart boundary for FormData
//     if (config.data instanceof FormData && config.headers) {
//       delete config.headers["Content-Type"];
//     }

//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// eventApi.interceptors.response.use(
//   (response) => response,
//   async (error) => {
//     const originalRequest = error.config || {};
//     if (error.isOffline) return Promise.reject(error);

//     const isOfflineNow = typeof navigator !== "undefined" && !navigator.onLine;
//     const isNetworkError =
//       !error.response ||
//       error.code === "ERR_NETWORK" ||
//       error.code === "ECONNABORTED";

//     const method = (originalRequest.method || "get").toLowerCase();
//     const retryCount = originalRequest._retryCount || 0;

//     if (isNetworkError) {
//       error.isOffline = isOfflineNow;
//       error.isNetworkError = true;
//       error.userMessage = isOfflineNow
//         ? "You're offline. Check your internet connection."
//         : "Event Management API is temporarily unreachable.";

//       if (
//         !isOfflineNow &&
//         method === "get" &&
//         retryCount < MAX_GET_RETRIES &&
//         !originalRequest.noRetry
//       ) {
//         originalRequest._retryCount = retryCount + 1;
//         await sleep(BASE_RETRY_DELAY_MS * Math.pow(2, retryCount));
//         return eventApi(originalRequest);
//       }

//       if (!originalRequest.silentError) {
//         toast.error(error.userMessage, { id: "event-network-toast" });
//       }
//       return Promise.reject(error);
//     }

//     const status = error.response.status;
//     if (
//       [502, 503, 504].includes(status) &&
//       method === "get" &&
//       retryCount < MAX_GET_RETRIES &&
//       !originalRequest.noRetry
//     ) {
//       originalRequest._retryCount = retryCount + 1;
//       await sleep(BASE_RETRY_DELAY_MS * Math.pow(2, retryCount));
//       return eventApi(originalRequest);
//     }

//     error.userMessage =
//       error.response?.data?.message ||
//       "Request failed. Please verify the inputs and try again.";

//     return Promise.reject(error);
//   }
// );





import axios from "axios";
import toast from "react-hot-toast";
import useNetworkStore from "../stores/useNetworkStore";
import { eventMockAdapter } from "./eventMockAdapter";

export const IS_EVENT_MOCK_MODE =
  String(import.meta.env.VITE_EVENT_USE_MOCK).toLowerCase() === "true";

const MAX_GET_RETRIES = 2;
const BASE_RETRY_DELAY_MS = 700;

export const eventApi = axios.create({
  baseURL: import.meta.env.VITE_EVENT_API_URL || "http://localhost:5000/api/v1",
  timeout: 15000,
  ...(IS_EVENT_MOCK_MODE ? { adapter: eventMockAdapter } : {}),
});

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const createOfflineError = (config) => {
  const err = new Error("You are currently offline.");
  err.config = config;
  err.code = "ERR_OFFLINE";
  err.isOffline = true;
  err.isNetworkError = true;
  err.userMessage = "You're offline. Reconnect to sync event data.";
  return err;
};

eventApi.interceptors.request.use(
  (config) => {
    // Allow mock demo mode to keep working even if the browser is offline
    if (
      !IS_EVENT_MOCK_MODE &&
      typeof navigator !== "undefined" &&
      !navigator.onLine &&
      !config.allowOfflineAttempt
    ) {
      useNetworkStore.getState().setOnline(false);
      if (!config.silentError) {
        toast.error("You're offline. Check your internet connection.", {
          id: "event-offline-toast",
        });
      }
      return Promise.reject(createOfflineError(config));
    }

    if (config.data instanceof FormData && config.headers) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

eventApi.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config || {};
    if (error.isOffline) return Promise.reject(error);

    const isOfflineNow = typeof navigator !== "undefined" && !navigator.onLine;
    const isNetworkError =
      !error.response ||
      error.code === "ERR_NETWORK" ||
      error.code === "ECONNABORTED";

    const method = (originalRequest.method || "get").toLowerCase();
    const retryCount = originalRequest._retryCount || 0;

    if (isNetworkError && !IS_EVENT_MOCK_MODE) {
      error.isOffline = isOfflineNow;
      error.isNetworkError = true;
      error.userMessage = isOfflineNow
        ? "You're offline. Check your internet connection."
        : "Event Management API is temporarily unreachable.";

      if (
        !isOfflineNow &&
        method === "get" &&
        retryCount < MAX_GET_RETRIES &&
        !originalRequest.noRetry
      ) {
        originalRequest._retryCount = retryCount + 1;
        await sleep(BASE_RETRY_DELAY_MS * Math.pow(2, retryCount));
        return eventApi(originalRequest);
      }

      if (!originalRequest.silentError) {
        toast.error(error.userMessage, { id: "event-network-toast" });
      }
      return Promise.reject(error);
    }

    const status = error.response?.status;
    if (
      !IS_EVENT_MOCK_MODE &&
      [502, 503, 504].includes(status) &&
      method === "get" &&
      retryCount < MAX_GET_RETRIES &&
      !originalRequest.noRetry
    ) {
      originalRequest._retryCount = retryCount + 1;
      await sleep(BASE_RETRY_DELAY_MS * Math.pow(2, retryCount));
      return eventApi(originalRequest);
    }

    error.userMessage =
      error.response?.data?.message ||
      "Request failed. Please verify the inputs and try again.";

    return Promise.reject(error);
  }
);