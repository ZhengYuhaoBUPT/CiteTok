const labels = {
  zh: {
    feed: '论文图文', read: '阅读文章', next: '下一篇', like: '点赞', liked: '已点赞',
    save: '收藏', saved: '已收藏', source: '原文', openSource: '打开论文原文（新窗口）',
    local: '本机导入', notes: '我的笔记', auto: '自动滚动', pause: '暂停滚动', replay: '重读本篇', progress: '本文阅读进度',
    analyze: '生成精读', analyzing: '正在生成…', abstract: '原文摘要', evidence: '对照所贴原文', page: n => 'PDF 第 ' + n + ' 页',
  },
  en: {
    feed: 'Paper feed', read: 'Read article', next: 'Next paper', like: 'Like', liked: 'Liked',
    save: 'Save', saved: 'Saved', source: 'Paper', openSource: 'Open source paper in a new tab',
    local: 'On this device', notes: 'My notes', auto: 'Auto-scroll', pause: 'Pause scrolling', replay: 'Read again', progress: 'Article reading progress',
    analyze: 'Generate guide', analyzing: 'Generating…', abstract: 'Source abstract', evidence: 'Compare with excerpt', page: n => 'PDF p. ' + n,
  },
};

const publication = {
  infra: ['IM', 'InfraMind'], kimi: ['K₂', 'Kimi K2.5'],
  avalon: ['A₁', 'Avalon-M1'], mcpp: ['MP', 'MCPP'],
};

const shapes = {
  liked: '<path d="M20.4 4.8a5.35 5.35 0 0 0-7.6.35L12 6l-.8-.85a5.35 5.35 0 0 0-7.6-.35 5.5 5.5 0 0 0-.1 7.8L12 21l8.5-8.4a5.5 5.5 0 0 0-.1-7.8Z"/>',
  saved: '<path d="m12 2.4 2.93 6.05 6.67.98-4.83 4.72 1.13 6.65L12 17.64l-5.9 3.16 1.13-6.65L2.4 9.43l6.67-.98z"/>',
  source: '<path d="M13 4H6a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h13a2 2 0 0 0 2-2v-7M13 3h8v8M21 3 10 14"/>',
  next: '<path d="m5.5 9 6.5 6.5L18.5 9M5 20h14"/>',
  play: '<path d="m7 4 13 8-13 8z"/>', pause: '<path d="M8 5v14m8-14v14"/>',
};

function element(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('class', 'glyph');
  svg.setAttribute('fill', name === 'liked' || name === 'saved' ? 'currentColor' : 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', name === 'source' ? '1.9' : '1.5');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('aria-hidden', 'true');
  // Paths are fixed application assets. Article text is assigned via textContent.
  svg.innerHTML = shapes[name];
  return svg;
}

function sourceLink(value) {
  try {
    const url = new URL(value);
    if (url.protocol === 'https:' || url.protocol === 'http:') return url.href;
  } catch { /* A locally pasted article may have no public link. */ }
  return null;
}

function reportSection(section, pdf, words) {
  const body = element('section', 'post-section');
  if (section.heading) body.append(element('h2', '', section.heading));
  for (const paragraph of section.paragraphs || []) body.append(element('p', '', paragraph));
  if (pdf && Number.isInteger(section.page) && section.page > 0 && section.locator) {
    const target = new URL(pdf);
    target.hash = 'page=' + section.page;
    const source = element('a', 'post-locator', section.locator + ' · ' + words.page(section.page));
    source.href = target.href;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    body.append(source);
  } else if (section.evidence) {
    const compare = element('details', 'post-evidence');
    compare.append(element('summary', '', words.evidence), element('blockquote', '', section.evidence));
    body.append(compare);
  }
  return body;
}

function markButton(id, mark) {
  const button = element('button', 'rail-action');
  button.type = 'button';
  button.dataset.id = id;
  button.dataset.mark = mark;
  button.append(icon(mark), element('span'));
  return button;
}

function post(paper, index, words) {
  const article = element('article', 'text-post');
  article.dataset.id = paper.id;
  article.dataset.kind = paper.kind;
  const inner = element('div', 'post-inner');
  const copy = element('div', 'post-copy');
  copy.lang = paper.locale;
  const title = element('h1');
  // Keep short Chinese clauses together when a headline wraps in portrait.
  if (publication[paper.kind] && paper.locale === 'zh') {
    for (const phrase of paper.title.match(/[^，]+，?/gu) || [paper.title]) {
      title.append(element('span', 'headline-phrase', phrase));
    }
  } else {
    title.textContent = paper.title;
  }
  title.id = 'feed-title-' + index;
  article.setAttribute('aria-labelledby', title.id);
  const tags = element('div', 'post-tags');
  if (paper.shortName && paper.shortName !== paper.venue) tags.append(element('strong', '', paper.shortName));
  if (paper.venue) tags.append(element('span', 'post-venue', paper.venue));
  const topics = paper.tags?.length ? paper.tags : [paper.topic];
  for (const topic of new Set(topics.filter(Boolean))) tags.append(element('span', '', '#' + topic));
  const body = element('div', 'post-paragraphs');
  const pdf = sourceLink(paper.pdf);
  const sections = paper.sections || [];
  if (sections.length) {
    for (const section of sections) body.append(reportSection(section, pdf, words));
  } else if (paper.abstract) {
    body.append(reportSection({heading: words.abstract, paragraphs: [paper.abstract]}, null, words));
  } else {
    for (const paragraph of paper.preview || []) body.append(element('p', '', paragraph));
  }
  copy.append(title);
  if (paper.subtitle && paper.subtitle !== paper.title && paper.subtitle !== paper.abstract) {
    copy.append(element('p', 'post-dek', paper.subtitle));
  }
  copy.append(body);

  const rail = element('div', 'post-rail');
  const brand = publication[paper.kind];
  const creditName = paper.shortName || paper.venue || paper.paperTitle || 'CiteTok';
  const initials = brand?.[0] || creditName.trim().split(/[\s-]+/).slice(0, 2).map(word => Array.from(word)[0]).join('').toUpperCase();
  const seal = element('span', 'post-seal', initials);
  seal.dataset.kind = paper.kind;
  seal.setAttribute('aria-hidden', 'true');
  rail.append(seal);
  rail.append(markButton(paper.id, 'liked'), markButton(paper.id, 'saved'));
  const url = sourceLink(paper.source);
  if (url) {
    const source = element('a', 'rail-action post-source');
    source.href = url;
    source.target = '_blank';
    source.rel = 'noopener noreferrer';
    source.setAttribute('aria-label', words.openSource);
    source.append(icon('source'), element('span', '', words.source));
    rail.append(source);
  }

  const jump = element('button', 'rail-action post-next');
  jump.type = 'button';
  jump.append(icon('next'), element('span', '', words.next));
  jump.dataset.nextFrom = paper.id;
  rail.append(jump);

  const footer = element('footer', 'post-footer');
  if (paper.stage === 'abstract') {
    const analyze = element('button', 'post-analyze', paper.analyzing ? words.analyzing : words.analyze);
    analyze.type = 'button';
    analyze.dataset.analyze = paper.id;
    analyze.disabled = Boolean(paper.analyzing);
    footer.append(analyze);
  }
  const open = element('a', 'post-open', words.read);
  open.href = '#/read/' + encodeURIComponent(paper.id);
  const credit = element('div', 'post-credit');
  const byline = paper.authors || (paper.kind === 'local' ? words.notes : '');
  if (byline) credit.append(element('strong', '', byline));
  if (paper.year) credit.append(element('span', '', String(paper.year)));
  footer.append(open, credit);
  if (tags.childElementCount) footer.append(tags);
  inner.append(copy, rail, footer);
  article.append(inner);
  return article;
}

// Keep the reader's explicit play/pause choice on in-app navigation.
let playbackChoice = null;

export function renderFeed(container, {
  papers, lang, marks, initialId, initialOffset, onActive, onAnalyze, emptyTitle, emptyText, emptyAction,
}) {
  const words = labels[lang] || labels.zh;
  const feed = element('div', 'text-feed');
  feed.setAttribute('role', 'region');
  feed.setAttribute('aria-label', words.feed);
  feed.tabIndex = 0;
  const items = [...papers];
  const posts = items.map((paper, index) => post(paper, index, words));
  if (posts.length) {
    feed.append(...posts);
  } else {
    const empty = element('section', 'feed-empty');
    empty.append(element('h1', '', emptyTitle), element('p', '', emptyText));
    if (emptyAction) {
      const link = element('a', 'text-link', emptyAction.label);
      link.href = emptyAction.href;
      empty.append(link);
    }
    feed.append(empty);
  }
  container.replaceChildren(feed);

  const auto = element('button', 'feed-auto');
  auto.type = 'button';
  const scrub = element('input', 'feed-scrub');
  scrub.type = 'range';
  scrub.min = '0';
  scrub.max = '100';
  scrub.step = '0.1';
  scrub.setAttribute('aria-label', words.progress);
  const playbackBar = container.parentElement.querySelector('#feed-playback');
  if (playbackBar) playbackBar.append(auto, scrub);
  else container.prepend(auto, scrub);
  const events = new AbortController();
  const signal = events.signal;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  let syncFrame = 0;
  let animation = 0;
  let lastFrame = 0;
  let traveled = 0;
  let startAfter = 0;
  let speed = 12;
  let latestMarks = marks;
  let drag = null;
  let suppressTapUntil = 0;
  function activeCopy() { return posts[active]?.querySelector('.post-copy'); }
  function atEnd(copy) { return copy.scrollTop >= copy.scrollHeight - copy.clientHeight - 1; }
  function wantsPlay() { return playbackChoice ?? !motion.matches; }
  function showProgress(copy) {
    const distance = copy ? copy.scrollHeight - copy.clientHeight : 0;
    scrub.disabled = distance <= 1;
    const value = distance > 1 ? Math.min(100, Math.round(copy.scrollTop / distance * 1000) / 10) : 0;
    if (scrub.valueAsNumber !== value) {
      scrub.value = String(value);
      scrub.setAttribute('aria-valuetext', Math.round(value) + '%');
    }
  }
  function showAutoState() {
    const copy = activeCopy();
    showProgress(copy);
    const canScroll = copy && copy.scrollHeight > copy.clientHeight + 1;
    const ended = canScroll && atEnd(copy);
    const playing = canScroll && !ended && wantsPlay();
    const label = ended ? words.replay : playing ? words.pause : words.auto;
    auto.disabled = !canScroll;
    auto.setAttribute('aria-pressed', String(Boolean(playing)));
    auto.setAttribute('aria-label', label);
    auto.title = label;
    auto.replaceChildren(icon(playing ? 'pause' : 'play'), element('span', '', label));
  }
  function readingSpeed(copy) {
    const paragraph = copy.querySelector('p');
    if (!paragraph || !paragraph.clientWidth) return 12;
    const style = getComputedStyle(paragraph);
    const chinese = items[active].locale === 'zh';
    const unitWidth = parseFloat(style.fontSize) * (chinese ? 1 : 2.7);
    const unitsPerLine = paragraph.clientWidth / unitWidth;
    // Scale the pace to the reading column. Narrow phones still get a slow crawl.
    const pace = (chinese ? 330 : 175) / 60 * parseFloat(style.lineHeight) / unitsPerLine;
    return Math.min(22, Math.max(8, pace || 12));
  }
  function restartPlayback(leadIn = 0) {
    cancelAnimationFrame(animation);
    lastFrame = 0;
    traveled = 0;
    const copy = activeCopy();
    showAutoState();
    if (!copy || !wantsPlay() || atEnd(copy) || document.hidden || document.querySelector('dialog[open]')) return;
    speed = readingSpeed(copy);
    startAfter = performance.now() + leadIn;
    animation = requestAnimationFrame(advance);
  }
  function advance(time) {
    const copy = activeCopy();
    if (!copy || !wantsPlay() || document.hidden || document.querySelector('dialog[open]')) return;
    if (time >= startAfter) {
      const elapsed = lastFrame ? Math.min(80, time - lastFrame) : 0;
      lastFrame = time;
      traveled += elapsed * speed / 1000;
      if (traveled >= 1) {
        const pixels = Math.floor(traveled);
        copy.scrollTop += pixels;
        traveled -= pixels;
        showProgress(copy);
        if (atEnd(copy)) { showAutoState(); return; }
      }
    }
    animation = requestAnimationFrame(advance);
  }
  function togglePlayback() {
    const copy = activeCopy();
    if (!copy || copy.scrollHeight <= copy.clientHeight + 1) return;
    if (atEnd(copy)) {
      copy.scrollTop = 0;
      playbackChoice = true;
    } else {
      playbackChoice = !wantsPlay();
    }
    restartPlayback();
  }
  auto.addEventListener('click', togglePlayback, {signal});
  scrub.addEventListener('input', () => {
    const copy = activeCopy();
    if (!copy) return;
    copy.scrollTop = (copy.scrollHeight - copy.clientHeight) * scrub.valueAsNumber / 100;
    restartPlayback(500);
  }, {signal});
  document.addEventListener('visibilitychange', () => restartPlayback(400), {signal});
  // Both the native composer and preferences dialogs live outside the feed.
  const dialogs = new MutationObserver(entries => {
    if (entries.some(entry => entry.target instanceof HTMLDialogElement)) restartPlayback(400);
  });
  dialogs.observe(document.body, {subtree:true, attributes:true, attributeFilter:['open']});
  motion.addEventListener('change', () => {
    if (motion.matches && playbackChoice === true) playbackChoice = null;
    restartPlayback();
  }, {signal});

  function nearestCard() {
    if (!items.length) return -1;
    const height = posts[0].getBoundingClientRect().height;
    if (!height) return Math.max(0, active);
    return Math.max(0, Math.min(posts.length - 1, Math.round(feed.scrollTop / height)));
  }
  function position() {
    const i = nearestCard();
    return i < 0 ? null : {id:items[i].id, offset:posts[i].querySelector('.post-copy').scrollTop};
  }
  function activate(index) {
    if (active !== index && posts[active]) {
      if (posts[active].contains(document.activeElement)) feed.focus({preventScroll:true});
      posts[active].inert = true;
      posts[active].removeAttribute('data-active');
    }
    active = index;
    if (posts[index]) {
      posts[index].inert = false;
      posts[index].dataset.active = 'true';
    }
    restartPlayback(750);
    onActive?.(items[active]?.id ?? null, active, items.length);
  }
  function syncPosition() {
    syncFrame = 0;
    if (drag?.moving) return;
    const index = nearestCard();
    if (index !== active) activate(index);
  }
  function scheduleSync() {
    if (!syncFrame) syncFrame = requestAnimationFrame(syncPosition);
  }
  function goTo(id, offset) {
    const index = items.findIndex(p => p.id === id);
    if (index < 0) return;
    feed.scrollTo({top: posts[index].offsetTop - posts[0].offsetTop, behavior:'instant'});
    const copy = posts[index].querySelector('.post-copy');
    if (Number.isFinite(offset)) copy.scrollTop = Math.max(0, offset);
    activate(index);
  }
  function updateMarks(next = {}) {
    latestMarks = next;
    for (const btn of feed.querySelectorAll('button[data-mark]')) {
      const mark = btn.dataset.mark;
      const pressed = (next[mark] || []).includes(btn.dataset.id);
      const label = pressed ? words[mark] : (mark === 'liked' ? words.like : words.save);
      btn.setAttribute('aria-pressed', String(pressed));
      btn.setAttribute('aria-label', label);
      btn.querySelector('span').textContent = label;
    }
  }

  function step(direction) {
    const delta = direction === 'next' ? 1 : direction === 'prev' ? -1 : direction;
    const next = nearestCard() + delta;
    if (Math.abs(delta) === 1 && items[next]) goTo(items[next].id);
  }

  // Scroll snap alone can return a deliberate short swipe to the original
  // paper. Track its starting card so each vertical gesture turns one page.
  function finishDrag(cancelled) {
    if (!drag) return;
    const {moving, distance, index} = drag;
    drag = null;
    if (!moving) return;
    feed.style.scrollSnapType = '';
    suppressTapUntil = performance.now() + 350;
    const threshold = Math.min(48, feed.clientHeight * .09);
    const change = !cancelled && Math.abs(distance) >= threshold ? Math.sign(distance) : 0;
    const target = Math.max(0, Math.min(items.length - 1, index + change));
    const top = posts[target].offsetTop - posts[0].offsetTop;
    feed.scrollTo({top, behavior:motion.matches ? 'instant' : 'smooth'});
    scheduleSync();
  }
  feed.addEventListener('touchstart', e => {
    if (e.touches.length !== 1) { finishDrag(true); return; }
    if (!posts.length) return;
    suppressTapUntil = 0;
    const finger = e.touches[0];
    drag = {x:finger.clientX, y:finger.clientY, index:nearestCard(), top:feed.scrollTop, distance:0, moving:false};
  }, {signal, passive:true});
  feed.addEventListener('touchmove', e => {
    if (!drag || e.touches.length !== 1) return;
    const finger = e.touches[0];
    const dy = drag.y - finger.clientY;
    if (!drag.moving) {
      if (Math.abs(dy) < 6) return;
      if (Math.abs(dy) < Math.abs(drag.x - finger.clientX)) { drag = null; return; }
      drag.moving = true;
      feed.style.scrollSnapType = 'none';
    }
    if (e.cancelable) e.preventDefault();
    drag.distance = dy;
    feed.scrollTop = drag.top + dy;
  }, {signal, passive:false});
  feed.addEventListener('touchend', e => {
    if (drag?.moving && e.changedTouches.length) drag.distance = drag.y - e.changedTouches[0].clientY;
    finishDrag(false);
  }, {signal, passive:true});
  feed.addEventListener('touchcancel', () => finishDrag(true), {signal, passive:true});
  feed.addEventListener('click', e => {
    if (performance.now() < suppressTapUntil && e.detail) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, {signal, capture:true});

  let wheelAt = -Infinity, wheelTotal = 0, wheelTurned = false, wheelDirection = 0;
  feed.addEventListener('wheel', e => {
    if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaY) < Math.abs(e.deltaX) || !posts.length) return;
    if (e.cancelable) e.preventDefault();
    const now = performance.now(), direction = Math.sign(e.deltaY);
    if (now - wheelAt > 180 || direction !== wheelDirection) {
      wheelTotal = 0;
      wheelTurned = false;
    }
    wheelAt = now;
    wheelDirection = direction;
    const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? feed.clientHeight : 1;
    wheelTotal += Math.abs(e.deltaY) * unit;
    if (!wheelTurned && wheelTotal >= 38) {
      step(direction);
      wheelTurned = true;
    }
  }, {signal, passive:false});
  feed.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (btn?.dataset.analyze) onAnalyze?.(btn.dataset.analyze);
    else if (btn?.dataset.nextFrom) step('next');
    else if (event.target.closest('.post-copy') && !event.target.closest('a,button,summary,details,input,select,textarea')
        && !window.getSelection()?.toString()) togglePlayback();
  }, {signal});
  feed.addEventListener('scroll', scheduleSync, {passive:true, signal});
  const resize = new ResizeObserver(() => {
    if (active >= 0) feed.scrollTo({top:posts[active].offsetTop - posts[0].offsetTop, behavior:'instant'});
    restartPlayback(400);
  });
  resize.observe(feed);
  for (const slide of posts) slide.inert = true;
  updateMarks(marks);
  if (posts.length) {
    const start = Math.max(0, items.findIndex(p => p.id === initialId));
    const offset = items[start].id === initialId && Number.isFinite(initialOffset) ? initialOffset : 0;
    goTo(items[start].id, offset);
  } else activate(-1);

  return {
    get currentId() { return items[active]?.id ?? null; },
    goTo, step, updateMarks, position,
    scrollByKey(key) {
      if (key === ' ') { togglePlayback(); return true; }
      const delta = {ArrowDown:1, ArrowUp:-1, PageDown:1, PageUp:-1}[key];
      if (!delta) return false;
      step(delta);
      return true;
    },
    replacePaper(paper) {
      const index = items.findIndex(item => item.id === paper.id);
      if (index < 0) return;
      const old = posts[index];
      const offset = old.querySelector('.post-copy').scrollTop;
      const replacement = post(paper, index, words);
      replacement.inert = index !== active;
      items[index] = paper;
      posts[index] = replacement;
      old.replaceWith(replacement);
      replacement.querySelector('.post-copy').scrollTop = offset;
      if (index === active) {
        replacement.dataset.active = 'true';
        restartPlayback(400);
      }
      updateMarks(latestMarks);
    },
    appendPapers(incoming) {
      const seen = new Set(items.map(p => p.id));
      const added = [];
      for (const paper of incoming) {
        if (!paper || seen.has(paper.id)) continue;
        seen.add(paper.id);
        const node = post(paper, items.length, words);
        node.inert = true;
        added.push(node);
        posts.push(node);
        items.push(paper);
      }
      if (!added.length) return;
      feed.querySelector('.feed-empty')?.remove();
      feed.append(...added);
      updateMarks(latestMarks);
      showAutoState();
      if (active < 0) activate(0);
      else onActive?.(items[active].id, active, items.length);
    },
    destroy() {
      cancelAnimationFrame(animation);
      cancelAnimationFrame(syncFrame);
      dialogs.disconnect();
      events.abort();
      resize.disconnect();
      auto.remove();
      scrub.remove();
    },
  };
}
