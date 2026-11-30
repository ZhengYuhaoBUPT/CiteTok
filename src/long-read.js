import { hasReadingKey } from './deepseek.js';
import { acquireGuide, finishGuide, getSavedGuide } from './guide-cache.js';
import { streamLongRead } from './long-read-stream.js';

const labels = {
  zh: {
    title:'长版精读', generate:'生成长版', retry:'重新生成', cancel:'停止生成', show:'展开长版', hide:'收起长版',
    source:'DeepSeek 会根据本篇短导读和核对过的原文笔记展开讲解，生成使用你的 API 额度。',
    saved:'DeepSeek 长版已保存在本机，可离线阅读。', loading:'正在查看本机记录…', working:'正在生成，可以边生成边读。',
    busy:'另一页面正在生成本篇长版。完成后会自动显示。', canceled:'生成已停止。短导读仍可继续阅读。',
    offline:'联网后即可生成。', storage:'本机存储暂时不可用，请重试。', unsaved:'长版已生成，暂时无法保存到本机。', empty:'DeepSeek 没有返回正文，请重试。',
  },
  en: {
    title:'Long read', generate:'Generate long read', retry:'Try again', cancel:'Stop generating', show:'Show long read', hide:'Collapse long read',
    source:'DeepSeek expands the short guide using notes checked against the paper. Generation uses your API credit.',
    saved:'DeepSeek long read saved on this device for offline reading.', loading:'Checking this device…', working:'Generating. You can start reading now.',
    busy:'Another tab is generating this long read. It will appear here when ready.', canceled:'Generation stopped. You can still read the short guide.',
    offline:'Connect to the internet to generate a long read.', storage:'Device storage is unavailable. Please try again.', unsaved:'Long read ready. This device could not save it.', empty:'DeepSeek returned no article text. Try again.',
  },
};

const sessions = new Map();
const noticeKey = 'citetok.long-read.update.v1';
const noteId = id => 'longread-v1/' + id;

function sectionsFrom(text) {
  const sections = [];
  let heading = '', lines = [];
  function flush() {
    const body = lines.join('\n').trim();
    if (heading || body) sections.push({heading, body});
    lines = [];
  }
  for (const line of text.split(/\r?\n/)) {
    const match = /^#{1,3}\s+(.+)/.exec(line);
    if (match) { flush(); heading = match[1].trim(); }
    else lines.push(line);
  }
  flush();
  return sections;
}

function sourcePages(paper) {
  const pages = new Map();
  let pdf;
  try { pdf = new URL(paper.pdf); } catch { return pages; }
  if (!['https:', 'http:'].includes(pdf.protocol)) return pages;
  for (const item of [...paper.sections, ...(paper.longReadEvidence || [])]) {
    if (!Number.isInteger(item.page) || item.page < 1) continue;
    pdf.hash = 'page=' + item.page;
    pages.set(item.page, pdf.href);
  }
  return pages;
}

function updateBody(body, sections, pages) {
  let index = 0;
  function block(tag, text) {
    let node = body.children[index++];
    if (!node || node.localName !== tag) {
      const next = document.createElement(tag);
      if (node) node.replaceWith(next); else body.append(next);
      node = next;
    }
    if (node.textContent === text) return;
    const parts = document.createDocumentFragment();
    let start = 0;
    for (const match of text.matchAll(/\[p\.\s*(\d+)\]/gi)) {
      const href = pages.get(Number(match[1]));
      if (!href) continue;
      const link = document.createElement('a');
      link.href = href;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.className = 'section-source';
      link.textContent = match[0];
      parts.append(text.slice(start, match.index), link);
      start = match.index + match[0].length;
    }
    parts.append(text.slice(start));
    node.replaceChildren(parts);
  }
  for (const s of sections) {
    if (s.heading) block('h3', s.heading);
    for (const p of s.body.split(/\n\s*\n/).filter(Boolean)) block('p', p);
  }
  while (body.children.length > index) body.lastElementChild.remove();
}

function repaint(s) { for (const notify of s.views) notify(); }

function showSaved(s, row) {
  s.sections = row.sections;
  s.phase = 'complete';
  s.message = s.labels.saved;
  s.expanded = true;
  repaint(s);
}

async function checkLocal(s) {
  try {
    const row = await getSavedGuide(s.id, s.lang);
    if (s.job || s.phase === 'complete') return;
    if (row) { showSaved(s, row); return; }
    if (s.phase === 'loading') { s.phase = 'idle'; s.message = ''; }
  } catch {
    if (s.phase === 'loading') { s.phase = 'error'; s.message = s.labels.storage; }
  }
  repaint(s);
}

function notifyOtherTabs(s, saved) {
  try { localStorage.setItem(noticeKey, JSON.stringify([s.id, s.lang, saved, Date.now()])); }
  catch { /* Refocusing the reader also checks its stored guide. */ }
}

async function generate(s, paper) {
  if (s.job) return;
  const ctrl = new AbortController();
  s.job = ctrl;
  s.phase = 'streaming';
  s.expanded = true;
  s.sections = [];
  s.liveText = '';
  s.message = s.labels.working;
  repaint(s);
  let token;
  let saving = false;
  try {
    const claim = await acquireGuide(s.id, s.lang, false);
    token = claim.token;
    if (ctrl.signal.aborted) throw new DOMException('Aborted','AbortError');
    if (claim.cached) { showSaved(s, claim.cached); return; }
    if (!token) { s.phase = 'busy'; s.message = s.labels.busy; return; }
    const text = await streamLongRead(paper, s.lang, {
      signal:ctrl.signal,
      onText(text) {
        if (ctrl.signal.aborted) return;
        s.liveText = text;
        repaint(s);
      },
    });
    if (ctrl.signal.aborted) throw new DOMException('Aborted','AbortError');
    s.sections = sectionsFrom(text);
    if (!s.sections.some(section => section.body.length)) throw new Error(s.labels.empty);
    saving = true;
    s.phase = 'saving';
    repaint(s);
    const row = await finishGuide(s.id, s.lang, token, {title:paper.title, sections:s.sections});
    if (!row) throw new Error(s.labels.unsaved);
    token = null;
    showSaved(s, row);
    notifyOtherTabs(s, true);
    s.onSaved?.(row);
  } catch (error) {
    if (saving) { s.phase = 'complete'; s.message = s.labels.unsaved; }
    else if (ctrl.signal.aborted) { s.phase = 'canceled'; s.message = s.labels.canceled; s.sections = []; }
    else { s.phase = 'error'; s.message = token ? error.message : s.labels.storage; s.sections = []; }
  } finally {
    if (token) {
      await finishGuide(s.id, s.lang, token, null).catch(()=>{});
      notifyOtherTabs(s, false);
    }
    s.job = null;
    s.liveText = '';
    repaint(s);
  }
}

export function mountLongRead(host, paper, lang, {configure, onSaved}) {
  const t = labels[lang] || labels.en;
  const pages = sourcePages(paper);
  const key = JSON.stringify([paper.id, lang]);
  let s = sessions.get(key);
  if (!s) {
    s = { id:noteId(paper.id), lang, labels:t, phase:'loading', message:t.loading, sections:[], expanded:false, views:new Set() };
    sessions.set(key, s);
    void checkLocal(s);
  }
  s.onSaved = onSaved;
  host.innerHTML = `<section class="long-panel" aria-labelledby="long-title">
    <div class="long-tools"><h2 id="long-title"></h2><button type="button" class="label-mark" data-long-action></button><button type="button" class="label-mark" data-long-cancel hidden></button></div>
    <p class="long-source"></p><p data-long-status role="status"></p><div id="long-text" data-long-body hidden></div></section>`;
  host.querySelector('h2').textContent = t.title;
  const source = host.querySelector('.long-source'), status = host.querySelector('[data-long-status]');
  const action = host.querySelector('[data-long-action]'), cancel = host.querySelector('[data-long-cancel]');
  const body = host.querySelector('[data-long-body]');
  body.lang = lang;
  action.setAttribute('aria-controls', body.id);
  source.textContent = t.source;
  cancel.textContent = t.cancel;
  let frame = 0;
  function paint() {
    frame = 0;
    const complete = s.phase === 'complete', streaming = s.phase === 'streaming', saving = s.phase === 'saving';
    host.dataset.state = s.phase;
    action.hidden = streaming || saving;
    cancel.hidden = !streaming;
    action.disabled = s.phase === 'loading';
    action.textContent = complete ? (s.expanded ? t.hide : t.show) : ['error','busy','canceled'].includes(s.phase) ? t.retry : t.generate;
    if (complete) action.setAttribute('aria-expanded', String(s.expanded)); else action.removeAttribute('aria-expanded');
    const message = s.phase === 'idle' && !navigator.onLine ? t.offline : s.message;
    if (status.textContent !== message) status.textContent = message;
    source.hidden = complete;
    const sections = streaming ? sectionsFrom(s.liveText) : s.sections;
    body.hidden = !(s.expanded && sections.length);
    if (!body.hidden) updateBody(body, sections, pages);
  }
  function schedulePaint() { if (!frame) frame = requestAnimationFrame(paint); }
  s.views.add(schedulePaint);
  paint();
  action.onclick = () => {
    if (s.job || s.phase === 'loading') return;
    if (s.phase === 'complete') { s.expanded = !s.expanded; repaint(s); return; }
    if (!navigator.onLine) { s.message = t.offline; repaint(s); return; }
    if (!hasReadingKey()) { configure(() => { if (host.isConnected) action.focus({preventScroll:true}); }); return; }
    void generate(s, paper);
  };
  cancel.onclick = () => s.job?.abort();
  function onStorage(event) {
    if (event.key !== noticeKey || !event.newValue) return;
    let info;
    try { info = JSON.parse(event.newValue); } catch { return; }
    if (!Array.isArray(info) || info[0] !== s.id || info[1] !== lang) return;
    if (!info[2] && s.phase === 'busy') { s.phase = 'idle'; s.message = ''; repaint(s); }
    void checkLocal(s);
  }
  function refresh() { if (s.phase !== 'complete' && !s.job) void checkLocal(s); }
  function network() { if (s.phase === 'idle') s.message = ''; repaint(s); }
  window.addEventListener('storage', onStorage);
  window.addEventListener('focus', refresh);
  window.addEventListener('online', network);
  window.addEventListener('offline', network);
  return () => {
    s.views.delete(schedulePaint);
    cancelAnimationFrame(frame);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('focus', refresh);
    window.removeEventListener('online', network);
    window.removeEventListener('offline', network);
    // A synchronous re-render of this article can reconnect before retiring its request.
    queueMicrotask(() => {
      if (!s.views.size && sessions.get(key) === s) {
        if (s.phase !== 'saving') s.job?.abort();
        sessions.delete(key);
      }
    });
  };
}
