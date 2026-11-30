(() => {
  "use strict";

  const papers = globalThis.CITETOK_PAPERS;
  const i18n = globalThis.CiteTokI18n;
  const languageKey = "citetok.language.v1";
  const isLanguage = value => value === "zh" || value === "en";
  function rememberLanguage(value) {
    try { localStorage.setItem(languageKey, value); } catch { /* The URL still preserves the choice. */ }
  }
  function initialLanguage() {
    const linked = new URL(location.href).searchParams.get("lang");
    if (isLanguage(linked)) {
      rememberLanguage(linked);
      return linked;
    }
    try {
      const saved = localStorage.getItem(languageKey);
      if (isLanguage(saved)) return saved;
    } catch { /* A language can still be chosen without persistent storage. */ }
    for (const locale of navigator.languages || [navigator.language]) {
      const code = locale.toLowerCase().split("-")[0];
      if (isLanguage(code)) return code;
    }
    return "zh";
  }
  function edition(language) {
    return new Map(papers.map(paper => {
      if (language === "en" && paper.en) {
        const cues = paper.cues.map((cue, i) => ({ ...cue, ...paper.en.cues[i] }));
        return [paper.id, { ...paper, ...paper.en, cues, film: `media/${paper.id}-en.mp4` }];
      }
      return [paper.id, { ...paper, film: `media/${paper.id}.mp4` }];
    }));
  }
  let language = initialLanguage();
  let byId = edition(language);
  const t = key => i18n.strings[language][key];
  const feed = document.querySelector("#feed");
  const library = document.querySelector("#library");
  const indexList = document.querySelector("#index-list");
  const details = document.querySelector("#details");
  const dialog = document.querySelector("#paper-dialog");
  const toast = document.querySelector("#toast");
  const storageKey = "citetok.library.v1";
  const icons = {
    like: '<path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8Z"/>',
    save: '<path d="M6 4.5A1.5 1.5 0 0 1 7.5 3h9A1.5 1.5 0 0 1 18 4.5V21l-6-4-6 4Z"/>',
    details: '<path d="M3 5.5c3.2-1.2 6-1 9 .8 3-1.8 5.8-2 9-.8v13c-3.2-1.2-6-1-9 .8-3-1.8-5.8-2-9-.8z"/><path d="M12 6.3v13"/>',
    play: '<path d="m7 3.8 13.5 8.2L7 20.2z" fill="currentColor" stroke="none"/>',
    pause: '<path d="M7.5 5v14m9-14v14" stroke-width="4"/>',
    sound: '<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
    muted: '<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="m16 9 5 6m0-6-5 6"/>',
    arrow: '<path d="m9 5 7 7-7 7"/>',
    external: '<path d="M14 4h6v6m0-6L10 14"/><path d="M10 5H6a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-4"/>'
  };
  const icon = name => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
  const escape = str => String(str).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[ch]);
  const pad = n => String(n).padStart(2, "0");
  const time = n => Math.floor(n / 60) + ":" + pad(Math.floor(n % 60));

  function loadState() {
    try {
      const data = JSON.parse(localStorage.getItem(storageKey) || "{}");
      const list = key => Array.isArray(data[key]) ? data[key].filter(id => byId.has(id)) : [];
      return { liked: list("liked"), saved: list("saved"), last: data.last, muted: data.muted === true };
    } catch {
      return { liked: [], saved: [], last: null, muted: false };
    }
  }
  let state = loadState();
  let view = "feed";
  let current = byId.has(location.hash.slice(1)) ? location.hash.slice(1) : (byId.has(state.last) ? state.last : papers[0].id);
  let continuePlaying = false;
  let toastTimer;
  const pendingSeeks = new Map();

  function notify(message) {
    clearTimeout(toastTimer);
    toast.textContent = message;
    toast.classList.add("show", "is-visible");
    toastTimer = setTimeout(() => {
      toast.classList.remove("show", "is-visible");
      toast.textContent = "";
    }, 2100);
  }
  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify(state)); }
    catch { notify(t("storageError")); }
  }
  function sideButton(action) {
    const pressed = action === "details" ? "" : ' aria-pressed="false"';
    return '<button type="button" data-action="' + action + '"' + pressed + '>' + icon(action) + '<span></span></button>';
  }
  function reel(p, i) {
    return `<article class="reel" data-id="${p.id}" aria-label="${escape(p.short)}">
      <video class="film" playsinline preload="metadata" poster="media/${p.id}.jpg"></video>
      <div class="shade" aria-hidden="true"></div>
      <div class="reel-top"><span class="reel-topic"></span><span class="reel-num">${pad(i + 1)} / ${pad(papers.length)}</span></div>
      <div class="reel-actions">${["like","save","details"].map(sideButton).join("")}</div>
      <div class="reel-bottom">
        <div class="reel-kicker">${escape(p.short)}</div><h2 class="reel-title"></h2>
        <div class="cue-label"></div><p class="caption"></p>
        <div class="film-controls"><button type="button" data-action="play">${icon("play")}</button>
        <input type="range" class="progress" min="0" max="100" step="0.1" value="0" disabled>
        <span class="clock">0:00</span><button type="button" data-action="mute">${icon("sound")}</button></div>
      </div></article>`;
  }
  function notes(p) {
    return `<span class="details-topic">${escape(p.topic)}</span><h2>${escape(p.short)}</h2>
      <p class="byline">${escape(p.authors)} · ${escape(p.date)}</p>
      <h3>${t("overview")}</h3><p>${escape(p.summary)}</p><h3>${t("question")}</h3><p>${escape(p.takeaway)}</p>
      <a class="source" href="${escape(p.source)}" target="_blank" rel="noopener noreferrer" aria-label="${t("readPaper")} · ${escape(p.title)} (${t("newWindow")})">${t("readPaper")} ${icon("external")}</a>`;
  }
  feed.innerHTML = papers.map(reel).join("");
  const articles = new Map([...feed.querySelectorAll(".reel")].map(el => [el.dataset.id, el]));
  const player = id => articles.get(id).querySelector("video");
  function renderEdition() {
    i18n.applyStatic(language);
    indexList.innerHTML = Array.from(byId.values(), (p,i) => `<button type="button" class="index-item" data-id="${p.id}"><span class="index-num">${pad(i+1)}</span><span class="index-copy"><span class="index-title">${escape(p.short)}</span><span class="index-topic">${escape(p.topic)}</span></span></button>`).join("");
    for (const [id, el] of articles) {
      const p = byId.get(id), video = player(id);
      el.querySelector(".reel-topic").textContent = p.topic;
      el.querySelector(".reel-title").textContent = p.headline;
      el.querySelector(".progress").setAttribute("aria-label", t("progress"));
      const button = el.querySelector('[data-action="details"]');
      button.setAttribute("aria-label", t("details"));
      button.querySelector("span").textContent = t("details");
      video.setAttribute("aria-label", p.short + " · " + t("talk"));
      if (video.getAttribute("src") !== p.film) {
        const position = pendingSeeks.get(id) ?? video.currentTime;
        if (position > 0) pendingSeeks.set(id, position);
        video.src = p.film;
        video.load();
      }
      updateReel(id);
    }
    details.innerHTML = notes(byId.get(current));
    if (dialog.open) document.querySelector("#dialog-body").innerHTML = notes(byId.get(current));
    drawLibrary();
    updateButtons();
  }
  function switchLanguage(next) {
    const shouldPlay = continuePlaying && view === "feed" && !dialog.open && !document.hidden;
    language = next;
    byId = edition(language);
    const url = new URL(location.href);
    url.searchParams.set("lang", language);
    history.replaceState(null, "", url);
    rememberLanguage(language);
    clearTimeout(toastTimer);
    toast.textContent = "";
    toast.classList.remove("show", "is-visible");
    renderEdition();
    if (shouldPlay) play(current);
  }

  function updateReel(id) {
    const el = articles.get(id), p = byId.get(id), video = player(id);
    const elapsed = pendingSeeks.get(id) ?? video.currentTime;
    const cue = p.cues.reduce((latest,c) => c.start <= elapsed ? c : latest, p.cues[0]);
    el.querySelector(".cue-label").textContent = cue.label;
    el.querySelector(".caption").textContent = cue.text;
    const duration = video.duration;
    const known = Number.isFinite(duration) && duration > 0;
    const range = el.querySelector(".progress");
    range.disabled = !known;
    range.max = known ? duration : 100;
    range.value = elapsed;
    range.setAttribute("aria-valuetext", time(elapsed) + (known ? " / " + time(duration) : ""));
    range.style.setProperty("--progress", (known ? elapsed / duration * 100 : 0) + "%");
    el.querySelector(".clock").textContent = known ? time(elapsed) + " / " + time(duration) : time(elapsed);
    const playButton = el.querySelector('[data-action="play"]');
    const playLabel = t(video.ended ? "replay" : video.paused ? "play" : "pause");
    if (playButton.getAttribute("aria-label") !== playLabel) {
      playButton.setAttribute("aria-label", playLabel);
      playButton.innerHTML = icon(video.paused || video.ended ? "play" : "pause");
    }
    el.classList.toggle("is-playing", !video.paused && !video.ended);
  }
  function updateButtons() {
    for (const [id,el] of articles) {
      for (const [action, key] of [["like","liked"],["save","saved"]]) {
        const on = state[key].includes(id);
        const b = el.querySelector('[data-action="' + action + '"]');
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", String(on));
        b.setAttribute("aria-label", t(on ? (action === "like" ? "unlike" : "unsave") : action));
        b.querySelector("span").textContent = t(on ? key : action);
      }
      const b = el.querySelector('[data-action="mute"]');
      b.setAttribute("aria-label", t(state.muted ? "unmute" : "mute"));
      b.innerHTML = icon(state.muted ? "muted" : "sound");
      player(id).muted = state.muted;
    }
    for (const item of indexList.querySelectorAll("[data-id]")) {
      const active = item.dataset.id === current;
      item.classList.toggle("is-active",active);
      if (active) item.setAttribute("aria-current","true"); else item.removeAttribute("aria-current");
    }
    const pos = papers.findIndex(p => p.id === current);
    document.querySelector("#position").textContent = pad(pos + 1) + " / " + pad(papers.length);
    for (const b of document.querySelectorAll("[data-nav]")) {
      b.disabled = view !== "feed" || (b.dataset.nav === "prev" ? pos === 0 : pos === papers.length - 1);
    }
  }
  function drawLibrary() {
    if (view === "feed") return;
    const ids = state[view];
    library.innerHTML = ids.length ? ids.map(id => {
      const p = byId.get(id);
      return `<button type="button" class="library-card" data-id="${id}"><img src="media/${id}.jpg" loading="lazy" alt=""><span class="card-info"><small>${escape(p.topic)}</small><strong>${escape(p.headline)}</strong><span>${escape(p.short)}</span></span>${icon("arrow")}</button>`;
    }).join("") : `<div class="empty">${icon(view === "liked" ? "like" : "save")}<h2>${t(view === "liked" ? "emptyLiked" : "emptySaved")}</h2><p>${t(view === "liked" ? "hintLiked" : "hintSaved")}</p><button type="button" data-view="feed">${t("discover")}</button></div>`;
  }
  function play(id) {
    const v = player(id);
    if (v.ended) v.currentTime = 0;
    v.play().catch(err => {
      if (id !== current || err.name === "AbortError") return;
      continuePlaying = false;
      notify(t(err.name === "NotAllowedError" ? "tapPlay" : "mediaError"));
    });
  }
  function setCurrent(id, scroll, auto = continuePlaying) {
    if (!byId.has(id)) return;
    if (current !== id) player(current).pause();
    current = id;
    state.last = id;
    persist();
    if (scroll && !feed.hidden) {
      const offset = articles.get(id).getBoundingClientRect().top - feed.getBoundingClientRect().top;
      feed.scrollTop += offset;
    }
    if (location.hash.slice(1) !== id) history.replaceState(null, "", "#" + id);
    details.innerHTML = notes(byId.get(id));
    updateButtons();
    if (auto && document.visibilityState === "visible" && !dialog.open) play(id);
  }
  function changeView(next, target = current, auto = false) {
    view = next;
    document.body.dataset.view = view;
    feed.hidden = next !== "feed";
    library.hidden = next === "feed";
    for (const b of document.querySelectorAll("#tabs [data-view]")) {
      const active = b.dataset.view === next;
      b.classList.toggle("is-active",active);
      b.setAttribute("aria-pressed",String(active));
      if (active) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current");
    }
    if (view === "feed") {
      setCurrent(target,true,auto);
    } else {
      continuePlaying = false;
      player(current).pause();
      drawLibrary();
      updateButtons();
    }
  }
  function move(delta) {
    const i = papers.findIndex(p => p.id === current) + delta;
    if (view === "feed" && papers[i]) setCurrent(papers[i].id,true);
  }
  function togglePlayback() {
    const v = player(current);
    if (v.paused || v.ended) { continuePlaying = true; play(current); }
    else { continuePlaying = false; v.pause(); }
  }
  document.addEventListener("click", event => {
    const b = event.target.closest("button");
    if (!b) {
      if (event.target.matches(".film, .shade") && view === "feed") togglePlayback();
      return;
    }
    if (b.hasAttribute("data-close")) { dialog.close(); return; }
    if (b.id === "language-switch") { switchLanguage(language === "zh" ? "en" : "zh"); return; }
    if (b.dataset.view) { changeView(b.dataset.view); return; }
    if (b.dataset.nav) { move(b.dataset.nav === "next" ? 1 : -1); return; }
    if (b.dataset.id && byId.has(b.dataset.id)) {
      changeView("feed", b.dataset.id, continuePlaying);
      return;
    }
    const el = b.closest(".reel");
    if (!el) return;
    const id = el.dataset.id, action = b.dataset.action;
    if (id !== current) setCurrent(id,false,false);
    if (action === "play") { togglePlayback(); return; }
    if (action === "mute") {
      state.muted = !state.muted;
      persist(); updateButtons();
      return;
    }
    if (action === "details") {
      continuePlaying = false;
      player(id).pause();
      document.querySelector("#dialog-body").innerHTML = notes(byId.get(id));
      dialog.showModal();
      return;
    }
    if (action === "like" || action === "save") {
      const key = action === "like" ? "liked" : "saved";
      const added = !state[key].includes(id);
      state[key] = added ? [id,...state[key]] : state[key].filter(value => value !== id);
      notify(t(action === "like" ? (added ? "addedLike" : "removedLike") : (added ? "addedSave" : "removedSave")));
      persist(); updateButtons();
    }
  });
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  for (const [id,el] of articles) {
    const v = player(id);
    v.addEventListener("loadedmetadata", () => {
      if (!pendingSeeks.has(id)) return;
      const position = pendingSeeks.get(id);
      pendingSeeks.delete(id);
      v.currentTime = Math.min(position, v.duration);
    });
    for (const type of ["timeupdate","loadedmetadata","play","pause","ended","durationchange","seeked"]) {
      v.addEventListener(type, () => updateReel(id));
    }
    v.addEventListener("ended", () => {
      if (id !== current || !continuePlaying || view !== "feed" || dialog.open || document.hidden) return;
      if (id === papers[papers.length - 1].id) continuePlaying = false;
      else move(1);
    });
    el.querySelector(".progress").addEventListener("input", event => {
      if (Number.isFinite(v.duration)) v.currentTime = Number(event.target.value);
      updateReel(id);
    });
  }
  let scrolling = false;
  feed.addEventListener("scroll", () => {
    if (scrolling || view !== "feed") return;
    scrolling = true;
    requestAnimationFrame(() => {
      scrolling = false;
      if (view !== "feed" || !feed.clientHeight) return;
      const center = feed.getBoundingClientRect().top + feed.clientHeight / 2;
      const item = [...articles.values()].find(el => {
        const r = el.getBoundingClientRect(); return r.top <= center && r.bottom > center;
      });
      if (item && item.dataset.id !== current) setCurrent(item.dataset.id,false);
    });
  }, {passive:true});
  document.addEventListener("keydown", event => {
    if (view !== "feed" || dialog.open || event.target.closest("input,button,a") || event.altKey || event.ctrlKey || event.metaKey) return;
    if (["ArrowDown","ArrowUp"," "].includes(event.key)) {
      event.preventDefault();
      if (event.key === " ") togglePlayback(); else move(event.key === "ArrowDown" ? 1 : -1);
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { continuePlaying = false; player(current).pause(); }
  });
  window.addEventListener("hashchange", () => {
    if (byId.has(location.hash.slice(1))) changeView("feed",location.hash.slice(1));
  });
  window.addEventListener("storage", event => {
    if (event.key === storageKey || !event.key) { state = loadState(); updateButtons(); drawLibrary(); }
  });
  renderEdition();
  changeView("feed",current);
})();
