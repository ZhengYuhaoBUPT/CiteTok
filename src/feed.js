const labels = {
  zh: {
    feed: '论文图文', read: '独立阅读', next: '下一篇', like: '点赞', liked: '已点赞',
    save: '收藏', saved: '已收藏', source: '原文', openSource: '打开论文原文（新窗口）',
    local: '本机导入', notes: '我的笔记', auto: '自动滚动', pause: '暂停滚动',
    analyze: '生成精读', analyzing: '正在生成…', abstract: '原文摘要', evidence: '对照所贴原文', page: n => 'PDF 第 ' + n + ' 页',
  },
  en: {
    feed: 'Paper feed', read: 'Reader view', next: 'Next paper', like: 'Like', liked: 'Liked',
    save: 'Save', saved: 'Saved', source: 'Paper', openSource: 'Open source paper in a new tab',
    local: 'On this device', notes: 'My notes', auto: 'Auto-scroll', pause: 'Pause scrolling',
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
  if (tags.childElementCount) copy.append(tags);
  copy.append(title);
  if (paper.subtitle && paper.subtitle !== paper.title && paper.subtitle !== paper.abstract) {
    copy.append(element('p', 'post-dek', paper.subtitle));
  }
  copy.append(body);

  const rail = element('div', 'post-rail');
  const brand = publication[paper.kind];
  if (brand) {
    const seal = element('span', 'post-seal', brand[0]);
    seal.dataset.kind = paper.kind;
    seal.setAttribute('aria-hidden', 'true');
    rail.append(seal);
  }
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
  inner.append(copy, rail, footer);
  article.append(inner);
  return article;
}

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
  const toolbar = container.parentElement.querySelector('.feed-toolbar');
  if (toolbar) toolbar.insertBefore(auto, toolbar.querySelector('#feed-counter'));
  else container.prepend(auto);
  const events = new AbortController();
  const signal = events.signal;
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let active = -1;
  let syncFrame = 0;
  let animation = 0;
  let scrolling = false;
  let lastFrame = 0;
  let traveled = 0;
  let pixelsPerSecond = 14;
  let latestMarks = marks;

  function activate(index) {
    if (posts[active]) posts[active].removeAttribute('data-active');
    active = index;
    if (posts[active]) posts[active].dataset.active = 'true';
    if (scrolling) pixelsPerSecond = readingSpeed();
    onActive?.(items[active]?.id ?? null, active, items.length);
  }

  function indexAtTop() {
    let low = 0, high = posts.length - 1;
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      if (posts[middle].offsetTop <= feed.scrollTop + 2) low = middle;
      else high = middle - 1;
    }
    return high;
  }

  function position() {
    const index = indexAtTop();
    return index < 0 ? null : {id:items[index].id, offset:Math.max(0, feed.scrollTop - posts[index].offsetTop)};
  }

  function syncPosition() {
    syncFrame = 0;
    const index = indexAtTop();
    if (index !== active) activate(index);
  }
  function scheduleSync() {
    if (!syncFrame) syncFrame = requestAnimationFrame(syncPosition);
  }

  function showAutoState() {
    auto.setAttribute('aria-pressed', String(scrolling));
    auto.disabled = !items.length;
    auto.replaceChildren(icon(scrolling ? 'pause' : 'play'), element('span', '', scrolling ? words.pause : words.auto));
  }
  function pause() {
    if (!scrolling) return;
    scrolling = false;
    cancelAnimationFrame(animation);
    showAutoState();
  }

  function readingSpeed() {
    const paragraph = posts[active]?.querySelector('.post-paragraphs p');
    if (!paragraph || !paragraph.clientWidth) return 14;
    const style = getComputedStyle(paragraph);
    const chinese = items[active].locale === 'zh';
    // Match the reader's time estimate to the actual column width and line height.
    const unitWidth = parseFloat(style.fontSize) * (chinese ? 1 : 2.7);
    const unitsPerLine = paragraph.clientWidth / unitWidth;
    return (chinese ? 430 : 215) / 60 * parseFloat(style.lineHeight) / unitsPerLine;
  }

  function advance(time) {
    if (!scrolling) return;
    if (document.hidden || document.querySelector('dialog[open]') || feed.scrollTop + feed.clientHeight >= feed.scrollHeight - 1) {
      pause();
      return;
    }
    // Sub-pixel scroll assignments round on some screens. Accumulate elapsed
    // distance so a high refresh rate cannot stall a slow reading speed.
    const elapsed = lastFrame ? Math.min(80, time - lastFrame) : 0;
    lastFrame = time;
    traveled += elapsed * pixelsPerSecond / 1000;
    if (traveled >= 1) {
      const pixels = Math.floor(traveled);
      feed.scrollTop += pixels;
      traveled -= pixels;
    }
    animation = requestAnimationFrame(advance);
  }
  auto.addEventListener('click', () => {
    if (scrolling) { pause(); return; }
    scrolling = true;
    lastFrame = 0;
    traveled = 0;
    pixelsPerSecond = readingSpeed();
    showAutoState();
    animation = requestAnimationFrame(advance);
  }, {signal});
  document.addEventListener('pointerdown', e => { if (!auto.contains(e.target)) pause(); }, {capture:true, signal});
  document.addEventListener('wheel', pause, {capture:true, passive:true, signal});
  document.addEventListener('touchstart', e => { if (!auto.contains(e.target)) pause(); }, {passive:true, signal});
  document.addEventListener('keydown', e => { if (!auto.contains(e.target) || e.key === 'Escape') pause(); }, {signal});
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); }, {signal});
  motion.addEventListener('change', e => { if (e.matches) pause(); }, {signal});

  function goTo(id, offset = 0) {
    const index = items.findIndex(p => p.id === id);
    if (index < 0) return;
    pause();
    const top = posts[index].offsetTop + Math.min(Math.max(0, offset), posts[index].offsetHeight - 1);
    feed.scrollTo({top, behavior:'instant'});
    activate(indexAtTop());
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
    const next = indexAtTop() + delta;
    if (Math.abs(delta) === 1 && items[next]) goTo(items[next].id);
  }
  feed.addEventListener('click', event => {
    const btn = event.target.closest('button');
    if (btn?.dataset.analyze) onAnalyze?.(btn.dataset.analyze);
    if (btn?.dataset.nextFrom) {
      const next = items.findIndex(paper => paper.id === btn.dataset.nextFrom) + 1;
      if (items[next]) goTo(items[next].id);
    }
  }, {signal});
  feed.addEventListener('scroll', scheduleSync, {passive:true, signal});
  const resize = new ResizeObserver(scheduleSync);
  resize.observe(feed);
  updateMarks(marks);
  showAutoState();
  if (posts.length) {
    const start = Math.max(0, items.findIndex(p => p.id === initialId));
    const offset = items[start].id === initialId && Number.isFinite(initialOffset) ? initialOffset : 0;
    goTo(items[start].id, offset);
  } else activate(-1);

  return {
    get currentId() { return items[active]?.id ?? null; },
    goTo, step, updateMarks, position,
    scrollByKey(key) {
      const amount = {ArrowDown:48, ArrowUp:-48, PageDown:feed.clientHeight * .88, PageUp:-feed.clientHeight * .88,
        ' ':feed.clientHeight * .88}[key];
      if (!amount) return false;
      pause();
      feed.scrollBy({top:amount, behavior:'instant'});
      return true;
    },
    replacePaper(paper) {
      const index = items.findIndex(item => item.id === paper.id);
      if (index < 0) return;
      const readingIndex = indexAtTop();
      const reading = position();
      const replacement = post(paper, index, words);
      const old = posts[index];
      items[index] = paper;
      posts[index] = replacement;
      old.replaceWith(replacement);
      if (index <= readingIndex && reading) {
        const offset = Math.min(reading.offset, posts[readingIndex].offsetHeight - 1);
        feed.scrollTop = posts[readingIndex].offsetTop + offset;
      }
      updateMarks(latestMarks);
      if (index === active) replacement.dataset.active = 'true';
      scheduleSync();
    },
    appendPapers(incoming) {
      const seen = new Set(items.map(p => p.id));
      const added = [];
      for (const paper of incoming) {
        if (!paper || seen.has(paper.id)) continue;
        seen.add(paper.id);
        const node = post(paper, items.length, words);
        added.push(node);
        posts.push(node);
        items.push(paper);
      }
      if (!added.length) return;
      feed.querySelector('.feed-empty')?.remove();
      feed.append(...added);
      updateMarks(latestMarks);
      showAutoState();
      activate(indexAtTop());
    },
    destroy() {
      pause();
      cancelAnimationFrame(syncFrame);
      events.abort();
      resize.disconnect();
      auto.remove();
    },
  };
}
