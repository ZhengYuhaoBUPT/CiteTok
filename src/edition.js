export function registerReader() {
  return navigator.serviceWorker.register(new URL("../sw.js", import.meta.url), { updateViaCache: "none" });
}

export function activated(worker) {
  if (!worker) return Promise.resolve(false);
  return new Promise((resolve) => {
    function check() {
      if (worker.state !== "activated" && worker.state !== "redundant") return;
      worker.removeEventListener("statechange", check);
      resolve(worker.state === "activated");
    }
    worker.addEventListener("statechange", check);
    check();
  });
}
