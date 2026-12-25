import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Download, Share, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

type ManualInstallGuide = "ios" | "android" | null;

function isIOSDevice() {
  return /iPhone|iPad|iPod/i.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isStandaloneMode() {
  const navigatorWithStandalone = navigator as Navigator & { standalone?: boolean };
  return window.matchMedia("(display-mode: standalone)").matches
    || navigatorWithStandalone.standalone === true;
}

const InstallBanner = () => {
  const [deferredPrompt, setDeferredPrompt] = useState<InstallPromptEvent | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [manualGuide, setManualGuide] = useState<ManualInstallGuide>(null);

  useEffect(() => {
    const standalone = isStandaloneMode();
    setIsStandalone(standalone);
    if (standalone) return;

    try {
      if (sessionStorage.getItem("betwise-install-dismissed") === "1") {
        setDismissed(true);
        return;
      }
    } catch {
      // The install guide remains available when browser storage is restricted.
    }

    if (isIOSDevice()) setManualGuide("ios");
    else if (/Android/i.test(navigator.userAgent)) setManualGuide("android");

    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as InstallPromptEvent);
      setManualGuide(null);
    };
    const handleInstalled = () => {
      setIsStandalone(true);
      setDeferredPrompt(null);
      setManualGuide(null);
    };

    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const dismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem("betwise-install-dismissed", "1");
    } catch {
      // Dismissal still applies for this mounted page.
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    try {
      await deferredPrompt.prompt();
      const result = await deferredPrompt.userChoice;
      if (result.outcome === "accepted") toast.success("Betwise install started");
    } catch {
      toast.error("The browser could not start installation", {
        description: "Use the browser menu to install Betwise when the option is available.",
      });
    } finally {
      setDeferredPrompt(null);
    }
  };

  if (isStandalone || dismissed || (!deferredPrompt && !manualGuide)) return null;

  return (
    <AnimatePresence>
      <motion.aside
        aria-label="Install Betwise"
        initial={{ y: 24, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 24, opacity: 0 }}
        className="fixed bottom-[calc(4.25rem+env(safe-area-inset-bottom))] left-2 right-2 z-50 sm:bottom-4 sm:left-auto sm:right-4 sm:max-w-sm"
      >
        <div className="flex items-start gap-3 rounded-xl border border-primary/30 bg-card/95 p-3 shadow-lg shadow-primary/5 backdrop-blur-lg">
          <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
            {manualGuide === "ios" ? <Share className="h-5 w-5 text-primary" /> : <Download className="h-5 w-5 text-primary" />}
          </div>
          <div className="min-w-0 flex-1">
            <p className="font-display text-xs font-bold">Add Betwise to your device</p>
            {deferredPrompt ? (
              <p className="mt-1 text-[10px] text-muted-foreground">Install for a home-screen icon and a standalone app window.</p>
            ) : manualGuide === "ios" ? (
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">In Safari, tap Share → Add to Home Screen, turn on “Open as Web App”, then tap Add.</p>
            ) : (
              <p className="mt-1 text-[10px] leading-4 text-muted-foreground">Open your browser menu and choose “Install app” or “Add to Home screen” when available.</p>
            )}
            {deferredPrompt && <Button size="sm" className="mt-2 min-h-10" onClick={handleInstall}>Install</Button>}
          </div>
          <button
            type="button"
            aria-label="Dismiss install help"
            onClick={dismiss}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-white/5 hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};

export default InstallBanner;
