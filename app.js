(() => {
  "use strict";

  const papers = globalThis.CITETOK_PAPERS;
  const byId = new Map(papers.map(paper => [paper.id, paper]));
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
  const labels = {like:"喜欢", save:"收藏", details:"详情"};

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
    catch { notify("浏览器无法保存，本次选择会保留到页面关闭。"); }
  }
  function sideButton(action) {
    const pressed = action === "details" ? "" : ' aria-pressed="false"';
    return '<button type="button" data-action="' + action + '" aria-label="' + labels[action] + '"' + pressed + '>' + icon(action) + '<span>' + labels[action] + '</span></button>';
  }
  function reel(p, i) {
    return `<article class="reel" data-id="${p.id}" aria-label="${escape(p.short)}">
      <video class="film" playsinline preload="metadata" poster="media/${p.id}.jpg" src="media/${p.id}.mp4" aria-label="${escape(p.short)} 中文短讲"></video>
      <div class="shade" aria-hidden="true"></div>
      <div class="reel-top"><span class="reel-topic">${escape(p.topic)}</span><span class="reel-num">${pad(i + 1)} / ${pad(papers.length)}</span></div>
      <div class="reel-actions">${["like","save","details"].map(sideButton).join("")}</div>
      <div class="reel-bottom">
        <div class="reel-kicker">${escape(p.short)}</div><h2 class="reel-title">${escape(p.headline)}</h2>
        <div class="cue-label">${escape(p.cues[0].label)}</div><p class="caption">${escape(p.cues[0].text)}</p>
        <div class="film-controls"><button type="button" data-action="play" aria-label="播放短讲">${icon("play")}</button>
        <input type="range" class="progress" min="0" max="100" step="0.1" value="0" aria-label="短讲进度" disabled>
        <span class="clock">0:00</span><button type="button" data-action="mute" aria-label="静音">${icon("sound")}</button></div>
      </div></article>`;
  }
  function notes(p) {
    return `<span class="details-topic">${escape(p.topic)}</span><h2>${escape(p.short)}</h2>
      <p class="byline">${escape(p.authors)} · ${escape(p.date)}</p>
      <h3>论文概要</h3><p>${escape(p.summary)}</p><h3>带着问题读</h3><p>${escape(p.takeaway)}</p>
      <a class="source" href="${escape(p.source)}" target="_blank" rel="noopener noreferrer" aria-label="查看原论文：${escape(p.title)}（新窗口）">查看原论文 ${icon("external")}</a>`;
  }
  feed.innerHTML = papers.map(reel).join("");
  const articles = new Map([...feed.querySelectorAll(".reel")].map(el => [el.dataset.id, el]));
  const player = id => articles.get(id).querySelector("video");
  indexList.innerHTML = papers.map((p,i) => `<button type="button" class="index-item" data-id="${p.id}"><span class="index-num">${pad(i+1)}</span><span class="index-copy"><span class="index-title">${escape(p.short)}</span><span class="index-topic">${escape(p.topic)}</span></span></button>`).join("");

  function updateReel(id) {
    const el = articles.get(id), p = byId.get(id), video = player(id);
    const elapsed = video.currentTime || 0;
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
    const playLabel = video.ended ? "重新播放" : video.paused ? "播放短讲" : "暂停";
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
        b.setAttribute("aria-label", (on ? "取消" : "") + labels[action]);
        b.querySelector("span").textContent = (on ? "已" : "") + labels[action];
      }
      const b = el.querySelector('[data-action="mute"]');
      b.setAttribute("aria-label", state.muted ? "开启声音" : "静音");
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
    const noun = view === "liked" ? "喜欢" : "收藏";
    library.innerHTML = ids.length ? ids.map(id => {
      const p = byId.get(id);
      return `<button type="button" class="library-card" data-id="${id}"><img src="media/${id}.jpg" loading="lazy" alt=""><span class="card-info"><small>${escape(p.topic)}</small><strong>${escape(p.headline)}</strong><span>${escape(p.short)}</span></span>${icon("arrow")}</button>`;
    }).join("") : `<div class="empty">${icon(view === "liked" ? "like" : "save")}<h2>还没有${noun}的论文</h2><p>在短讲旁点「${noun}」，就能在这里找到它。</p><button type="button" data-view="feed">去看短讲</button></div>`;
  }
  function play(id) {
    const v = player(id);
    if (v.ended) v.currentTime = 0;
    v.play().catch(err => {
      if (id !== current || err.name === "AbortError") return;
      continuePlaying = false;
      notify(err.name === "NotAllowedError" ? "点播放按钮，开始这篇短讲。" : "视频暂时无法播放，请检查网络后再试。");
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
      notify((added ? "已" : "已取消") + labels[action]);
      persist(); updateButtons();
    }
  });
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  for (const [id,el] of articles) {
    const v = player(id);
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
  changeView("feed",current);
})();
