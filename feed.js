const labels = {
  zh: {
    feed: '论文图文', read: '阅读全文', swipe: '上滑换篇', like: '点赞', liked: '已点赞',
    save: '收藏', saved: '已收藏', source: '原文', openSource: '打开论文原文（新窗口）',
    local: '本机导入', notes: '我的笔记',
  },
  en: {
    feed: 'Paper feed', read: 'Read full article', swipe: 'Swipe up', like: 'Like', liked: 'Liked',
    save: 'Save', saved: 'Saved', source: 'Paper', openSource: 'Open source paper in a new tab',
    local: 'On this device', notes: 'My notes',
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
  swipe: '<path d="m5.5 15 6.5-6.5 6.5 6.5"/>',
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

function previewParagraphs(paper) {
  if (paper.preview?.length) return paper.preview;
  const isChinese = paper.locale === 'zh';
  const limit = isChinese ? 73 : 160;
  const blocks = [];
  const append = (raw) => {
    let text = raw.trim();
    while (text && blocks.length < 4) {
      if (text.length <= limit) {
        blocks.push(text);
        return;
      }
      // Favor a complete sentence or clause, then a word boundary.
      const prefix = text.slice(0, limit);
      const punctuation = /[。！？；，]|[.!?;,](?=\s|$)/g;
      const matches = Array.from(prefix.matchAll(punctuation));
      const lastStop = matches.length ? matches[matches.length - 1].index + 1 : 0;
      const lastSpace = prefix.lastIndexOf(' ');
      let cut = limit;
      if (lastStop >= limit / 3) cut = lastStop;
      else if (lastSpace >= limit / 3) cut = lastSpace;
      if (cut === limit && /[\uD800-\uDBFF]/.test(text.charAt(cut - 1))) cut--;
      blocks.push(text.slice(0, cut).trimEnd());
      text = text.slice(cut).trimStart();
      if (blocks.length === 4 && text && !/[。！？.!?]$/.test(blocks[3])) blocks[3] += '…';
    }
  };
  if (paper.subtitle && paper.subtitle !== paper.title) append(paper.subtitle);
  for (const section of paper.sections || []) {
    for (const paragraph of section.paragraphs || []) {
      if (blocks.length === 4) return blocks;
      if (paragraph !== paper.subtitle && paragraph !== paper.title) append(paragraph);
    }
  }
  return blocks;
}

function markButton(id, mark) {
  const button = element('button', 'rail-action');
  button.type = 'button';
  button.dataset.id = id;
  button.dataset.mark = mark;
  button.append(icon(mark), element('span'));
  return button;
}

function post(paper, index, words, hasNext) {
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
  const paragraphs = element('div', 'post-paragraphs');
  for (const paragraph of previewParagraphs(paper)) paragraphs.append(element('p', '', paragraph));
  copy.append(title, paragraphs);

  const [initials, name] = publication[paper.kind] || ['Ct', words.notes];
  const rail = element('div', 'post-rail');
  const seal = element('span', 'post-seal', initials);
  seal.dataset.kind = paper.kind;
  seal.setAttribute('aria-hidden', 'true');
  rail.append(seal, markButton(paper.id, 'liked'), markButton(paper.id, 'saved'));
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

  const footer = element('footer', 'post-footer');
  const open = element('a', 'post-open', words.read);
  open.href = '#/read/' + encodeURIComponent(paper.id);
  const credit = element('div', 'post-credit');
  const local = paper.kind === 'local';
  const byline = local ? words.notes : '@CiteTok';
  const detail = [local ? paper.topic || words.local : name, paper.year].filter(Boolean).join(' · ');
  credit.append(element('strong', '', byline), element('span', '', detail));
  footer.append(open, credit);
  if (hasNext) {
    const hint = element('span', 'swipe-hint');
    hint.append(icon('swipe'), element('span', '', words.swipe));
    footer.append(hint);
  }
  inner.append(copy, rail, footer);
  article.append(inner);
  return article;
}

export function renderFeed(container, {
  papers, lang, marks, initialId, onActive, emptyTitle, emptyText, emptyAction,
}) {
  const words = labels[lang] || labels.zh;
  const feed = element('div', 'text-feed');
  feed.setAttribute('role', 'region');
  feed.setAttribute('aria-label', words.feed);
  feed.tabIndex = 0;
  const posts = papers.map((paper, i) => post(paper, i, words, i < papers.length - 1));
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

  let active = -1;
  let frame = 0;
  let destroyed = false;
  let lastHeight = feed.clientHeight;
  function activate(i) {
    const previous = posts[active];
    active = i;
    if (previous && previous !== posts[i] && previous.contains(document.activeElement)) {
      feed.focus({preventScroll:true});
    }
    // Offscreen actions should not catch Tab or receive screen-reader focus.
    if (previous) previous.inert = previous !== posts[i];
    if (posts[i]) posts[i].inert = false;
    onActive?.(papers[i]?.id ?? null, i, papers.length);
  }
  function align(i) {
    if (!posts[i]) return;
    const top = posts[i].getBoundingClientRect().top - feed.getBoundingClientRect().top + feed.scrollTop - feed.clientTop;
    feed.scrollTo({top, behavior:'instant'});
  }
  function syncPosition() {
    frame = 0;
    if (destroyed || !posts.length || !feed.clientHeight) return;
    if (feed.clientHeight !== lastHeight) {
      lastHeight = feed.clientHeight;
      align(active);
      return;
    }
    const i = Math.max(0, Math.min(posts.length - 1, Math.round(feed.scrollTop / feed.clientHeight)));
    if (i !== active) activate(i);
  }
  function scheduleSync() {
    if (!frame) frame = requestAnimationFrame(syncPosition);
  }
  function goTo(id) {
    const i = papers.findIndex(paper => paper.id === id);
    if (i < 0 || destroyed) return;
    align(i);
    if (i !== active) activate(i);
  }
  function updateMarks(next = {}) {
    for (const btn of feed.querySelectorAll('button[data-mark]')) {
      const mark = btn.dataset.mark;
      const pressed = (next[mark] || []).includes(btn.dataset.id);
      const label = pressed ? words[mark] : (mark === 'liked' ? words.like : words.save);
      btn.setAttribute('aria-pressed', String(pressed));
      btn.setAttribute('aria-label', label);
      btn.querySelector('span').textContent = label;
    }
  }

  for (const slide of posts) slide.inert = true;
  updateMarks(marks);
  if (posts.length) {
    const start = Math.max(0, papers.findIndex(paper => paper.id === initialId));
    align(start);
    activate(start);
  } else {
    activate(-1);
  }
  feed.addEventListener('scroll', scheduleSync, {passive:true});
  const resize = new ResizeObserver(scheduleSync);
  resize.observe(feed);
  return {
    get currentId() { return papers[active]?.id ?? null; },
    step(direction) {
      const delta = direction === 'next' ? 1 : direction === 'prev' ? -1 : direction;
      const next = active + delta;
      if (Math.abs(delta) === 1 && papers[next]) goTo(papers[next].id);
    },
    goTo,
    updateMarks,
    destroy() {
      destroyed = true;
      feed.removeEventListener('scroll', scheduleSync);
      resize.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
