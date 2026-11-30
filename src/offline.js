/** Resolves after the browser has installed the full, scoped reading bundle. */
export async function prepareOffline() {
  if (!window.isSecureContext || !("serviceWorker" in navigator)) return false;
  try {
    const registration = await navigator.serviceWorker.register(
      new URL("../sw.js", import.meta.url), { updateViaCache: "none" }
    );
    if (registration.active) return true;
    const worker = registration.installing || registration.waiting;
    if (!worker) return false;
    return await new Promise((resolve) => {
      const check = () => {
        if (worker.state !== "activated" && worker.state !== "redundant") return;
        worker.removeEventListener("statechange", check);
        resolve(worker.state === "activated");
      };
      worker.addEventListener("statechange", check);
      check();
    });
  } catch {
    return false;
  }
}
