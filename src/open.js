import { activated, registerReader } from "./edition.js";

// Older offline readers cache the home page including its query string.
// This distinct entry point can fetch a new edition even while an old tab is open.
const target = new URL("./", location.href);
target.search = location.search;
target.hash = location.hash;
document.querySelector("#read").href = target.href;
const english = target.searchParams.get("lang") === "en";
document.documentElement.lang = english ? "en" : "zh-CN";
document.querySelector("#status").textContent = english ? "Opening the latest edition…" : "正在打开最新版…";
document.querySelector("#read").textContent = english ? "Read now" : "直接阅读";

async function openReader() {
  if (navigator.onLine && window.isSecureContext && "serviceWorker" in navigator) {
    const registration = await registerReader();
    await registration.update();
    await activated(registration.installing || registration.waiting || registration.active);
  }
}

openReader().catch(() => {}).finally(() => location.replace(target.href));
