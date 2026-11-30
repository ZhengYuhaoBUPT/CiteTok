import { activated, registerReader } from "./edition.js";

export async function prepareOffline() {
  if (!window.isSecureContext || !("serviceWorker" in navigator)) return false;
  try {
    const workers = navigator.serviceWorker;
    let previous = workers.controller;
    workers.addEventListener("controllerchange", () => {
      const updated = previous && workers.controller && workers.controller !== previous;
      previous = workers.controller;
      if (updated) {
        // Finish the current article or draft. The next in-app navigation uses the new bundle.
        window.addEventListener("hashchange", function reopen() {
          const composer = document.querySelector("#ct-composer[open]");
          if (composer) composer.addEventListener("close", () => location.reload(), { once: true });
          else location.reload();
        }, { once: true });
      }
    });
    const registration = await registerReader();
    let lastCheck = 0;
    function checkUpdate() {
      if (document.hidden || !navigator.onLine || Date.now() - lastCheck < 60000) return;
      lastCheck = Date.now();
      registration.update().catch(() => {});
    }
    if (registration.active) checkUpdate();
    document.addEventListener("visibilitychange", checkUpdate);
    window.addEventListener("online", checkUpdate);
    return activated(registration.active || registration.installing || registration.waiting);
  } catch {
    return false;
  }
}
