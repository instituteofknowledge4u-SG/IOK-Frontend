import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { registerSW } from "virtual:pwa-register";
import "@vitejs/plugin-react/preamble";

if (import.meta.env.PROD) {
  const updateSW = registerSW({
    onNeedRefresh() {
      if (confirm("New application updates available! Reload to apply?")) {
        updateSW(true);
      }
    },
    onOfflineReady() {
      console.log(
        "App resources successfully cached. App ready for offline use."
      );
    },
  });
} else if ("serviceWorker" in navigator) {
  // Automatically clear any leftover dev/preview Service Worker on localhost
  navigator.serviceWorker.getRegistrations().then((regs) => {
    regs.forEach((reg) => reg.unregister());
  });
  if ("caches" in window) {
    caches.keys().then((keys) => keys.forEach((key) => caches.delete(key)));
  }
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);