import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { toast } from "sonner";

createRoot(document.getElementById("root")!).render(<App />);

// Register the production worker only on a secure, top-level app origin.
const isInIframe = (() => {
  try { return window.self !== window.top; } catch { return true; }
})();
const isPreviewHost =
  window.location.hostname.includes("id-preview--") ||
  window.location.hostname.includes("lovableproject.com");
const canUseServiceWorker =
  "serviceWorker" in navigator &&
  window.isSecureContext &&
  !isInIframe &&
  !isPreviewHost &&
  import.meta.env.PROD;

if (isPreviewHost || isInIframe) {
  navigator.serviceWorker?.getRegistrations().then((registrations) => {
    registrations.forEach((registration) => registration.unregister());
  });
} else if (canUseServiceWorker) {
  let reloadAfterUpdate = false;
  let updatePromptOpen = false;

  const notifyUpdate = (worker: ServiceWorker) => {
    if (updatePromptOpen) return;
    updatePromptOpen = true;
    toast("A new Betwise version is ready", {
      description: "Refresh to load the latest app version.",
      duration: Infinity,
      action: {
        label: "Refresh",
        onClick: () => {
          reloadAfterUpdate = true;
          worker.postMessage({ type: "SKIP_WAITING" });
        },
      },
      onDismiss: () => { updatePromptOpen = false; },
    });
  };

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (reloadAfterUpdate) window.location.reload();
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
      .then((registration) => {
        if (registration.waiting && navigator.serviceWorker.controller) {
          notifyUpdate(registration.waiting);
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              const waitingWorker = registration.waiting ?? installing;
              notifyUpdate(waitingWorker);
            }
          });
        });

        registration.update().catch((error) => {
          console.warn("[SW] Update check failed:", error);
        });
      })
      .catch((error) => {
        console.warn("[SW] Registration failed:", error);
      });
  });
}
