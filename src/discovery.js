// These labels are shared by the public starter shelf and the local interest profile.
const topics = [
  ['Agent RL', 'large language model agents reinforcement learning', [/reinforcement learning|policy optimization/i, /agent/i]],
  ['LLM Inference', 'large language model inference serving scheduling', [/language model|\bLLM/i, /inference|serving|decoding/i]],
  ['Speculative Decoding', 'speculative decoding language models', [/speculative decod|speculative sampl/i]],
  ['Agent Planning', 'language model agents planning tool use', [/agent/i, /planning|tool.use|tool.call/i]],
  ['Agent Memory', 'memory language model agents', [/memor(?:y|ies)/i, /agent/i]],
  ['Tool Use', 'language models tool use calling agents', [/tool.use|tool.call|using tools/i, /language model|\bLLM|agent/i]],
  ['RL Systems', 'reinforcement learning distributed training systems', [/reinforcement learning/i, /distributed training|distributed reinforcement|parallel training|scalab|throughput|training infrastructure|resource schedul/i]],
  ['Retrieval', 'retrieval augmented generation language models', [/retriev/i, /language model|generation|question answering/i]],
  ['Multi-Agent', 'language model multi agent collaboration', [/multi[ -]agent|agent collaboration/i]],
  ['Robot Learning', 'robot manipulation imitation learning', [/robot/i, /imitation learning|reinforcement learning|manipulation polic/i]],
  ['Reasoning', 'language model inference time reasoning', [/reasoning/i, /language model|\bLLM/i]],
  ['Resource Scheduling', 'GPU resource scheduling language model inference', [/schedul|resource allocat/i, /GPU|language model|inference/i]],
  ['Multimodal', 'multimodal language model agents inference', [/multi[ -]?modal/i, /language model|inference|agent/i]],
  ['Credit Assignment', 'multi agent reinforcement learning credit assignment', [/credit assignment/i, /reinforcement|agent/i]],
  ['Tree Search', 'language model agents monte carlo tree search', [/tree search/i, /language model|agent/i]],
  ['Verbal Reinforcement', 'language model agents verbal reinforcement feedback', [/verbal reinforcement|verbal feedback/i, /agent|language model/i]],
];
const topicNames = topics.map(([name]) => name);
const prefix = 'citetok.discovery.v1.';
const rows = 20;
const unsaved = new Map();

// Keep a working shelf in browsers where site storage is disabled or full.
function read(key, fallback) {
  if (unsaved.has(key)) return unsaved.get(key);
  try {
    const raw = localStorage.getItem(prefix + key);
    if (raw !== null) return JSON.parse(raw);
  } catch { /* Use the in-memory shelf for this visit. */ }
  return fallback;
}
function write(key, value) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
    unsaved.delete(key);
  } catch { unsaved.set(key, value); }
}

function openArchive() {
  return new Promise(resolve => {
    let request;
    try { request = indexedDB.open('citetok.discovery.articles.v1', 1); }
    catch { resolve(null); return; }
    request.onupgradeneeded = () => request.result.createObjectStore('papers', { keyPath: 'id' });
    request.onerror = request.onblocked = () => resolve(null);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      resolve(db);
    };
  });
}
function archiveTransaction(db, papers) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction('papers', papers ? 'readwrite' : 'readonly');
    const store = tx.objectStore('papers');
    let read;
    if (papers) for (const paper of papers) store.put(paper);
    else read = store.getAll();
    tx.oncomplete = () => resolve(read?.result);
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}

function interests(marks, lookup) {
  const profile = new Map();
  const saved = new Set(marks?.saved || []);
  const liked = new Set(marks?.liked || []);
  for (const id of new Set([...liked, ...saved])) {
    const tags = new Set(lookup(id)?.tags || []);
    for (const tag of tags) {
      if (!topicNames.includes(tag)) continue;
      const current = profile.get(tag) || { score: 0, ids: new Set() };
      current.ids.add(id);
      current.score += (saved.has(id) ? 2 : 0) + (liked.has(id) ? 1 : 0);
      profile.set(tag, current);
    }
  }
  return profile;
}
export function stronglyFavors(candidate, marks, lookup) {
  const profile = interests(marks, lookup);
  return (candidate?.tags || []).some(tag => {
    const ids = profile.get(tag)?.ids;
    return ids && ids.size - Number(ids.has(candidate.id)) >= 2;
  });
}

function plainText(value) {
  if (typeof value !== 'string') return '';
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
  return value.replace(/<[^>]*>/g, ' ').replace(/&(amp|lt|gt|quot|apos|nbsp|#\d+|#x[\da-f]+);/gi, (_, entity) => {
    if (entity[0] !== '#') return named[entity.toLowerCase()];
    const hex = entity[1].toLowerCase() === 'x';
    const n = parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ' ';
  }).replace(/\s+/g, ' ').trim();
}
function asPaper(item) {
  const doi = String(item.DOI || '').toLowerCase();
  const title = plainText(item.title?.[0]);
  const abstract = plainText(item.abstract);
  if (!/^10\.\d{4,9}\/\S+$/.test(doi) || !title || abstract.length < 80) return null;
  if (item.language && !/^en(?:-|$)/i.test(item.language)) return null;
  if (!/\b(the|and|our|this|which|with|using|for)\b/i.test(abstract)) return null;
  const text = title + ' ' + abstract;
  const tags = topics.filter(([, , tests]) => tests.every(test => test.test(text))).map(([name]) => name);
  if (!tags.length) return null;
  const names = (item.author || []).map(a => plainText(a.name || [a.given, a.family].filter(Boolean).join(' '))).filter(Boolean);
  const authors = names.slice(0, 3).join(', ') + (names.length > 3 ? ', et al.' : '');
  const venue = plainText(item['container-title']?.[0]) ||
    (item.type === 'posted-content' ? 'Preprint' : '');
  const id = btoa(Array.from(new TextEncoder().encode(doi), byte => String.fromCharCode(byte)).join(''))
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return { id: 'doi-' + id, kind: 'discovered', paperTitle: title, title,
    subtitle: '', authors, year: item.published?.['date-parts']?.[0]?.[0] || '', venue,
    tags, topic: tags[0], source: 'https://doi.org/' + doi.split('/').map(encodeURIComponent).join('/'), abstract, locale: 'en' };
}
const normalizedTitle = p => (p.paperTitle || p.title || '').toLowerCase().normalize('NFKC').replace(/[^\p{L}\p{N}]/gu, '');

async function search(query, offset) {
  const url = new URL('https://api.crossref.org/works');
  url.search = new URLSearchParams({
    'query.title': query,
    filter: 'has-abstract:true,from-pub-date:2019-01-01,until-pub-date:' + new Date().toISOString().slice(0, 10),
    select: 'DOI,title,abstract,author,container-title,published,type',
    rows: String(rows), offset: String(offset),
  });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, { credentials: 'omit', signal: controller.signal });
    if (!response.ok) {
      const error = new Error('Crossref ' + response.status);
      const retry = response.headers.get('Retry-After');
      const seconds = retry && /^\d+$/.test(retry) ? Number(retry) * 1000 : Date.parse(retry) - Date.now();
      error.retryAfter = Number.isFinite(seconds) ? seconds : (response.status === 429 ? 5 * 60000 : 0);
      throw error;
    }
    const items = (await response.json()).message?.items;
    if (!Array.isArray(items)) throw new Error('Invalid Crossref response');
    return { papers: items.map(asPaper).filter(Boolean), next: items.length === rows ? offset + rows : 0 };
  } finally { clearTimeout(timer); }
}

export function createDiscovery({ getMarks, lookup, onChange, seedPapers }) {
  let candidates = read('papers', []);
  const archive = openArchive();
  async function refreshArchive() {
    const db = await archive;
    if (db) {
      try {
        const records = await archiveTransaction(db);
        const merged = new Map(records.map(p => [p.id, p]));
        for (const p of read('papers', [])) if (!merged.has(p.id)) merged.set(p.id, p);
        candidates = [...merged.values()].sort((a,b) => (a.listedAt || 0) - (b.listedAt || 0));
        return;
      } catch { /* Keep locally available papers if browser storage was revoked. */ }
    }
    candidates = read('papers', candidates);
  }
  const ready = refreshArchive();
  let inFlight = null;
  let destroyed = false;
  const seeds = () => typeof seedPapers === 'function' ? seedPapers() : seedPapers;
  const allKnown = () => [...seeds(), ...candidates];
  const resolve = id => lookup(id) || candidates.find(p => p.id === id);
  const isSeen = id => read('seen.' + id, false);

  function sync(event) {
    if (event.key !== prefix + 'revision') return;
    refreshArchive().then(() => { if (!destroyed) onChange?.(); });
  }
  window.addEventListener('storage', sync);
  function rememberQuery(paper, value) {
    if (!paper || paper.kind === 'local' || typeof value !== 'string') return;
    const query = value.trim().replace(/\s+/g, ' ');
    if (!/^[a-z][a-z0-9 -]{3,89}$/i.test(query) || query.split(' ').length > 10 || query.split(' ').length < 2) return;
    const hints = read('hints', []).filter(h => h.id !== paper.id && h.query.toLowerCase() !== query.toLowerCase());
    write('hints', [{ id: paper.id, query }, ...hints].slice(0, 16));
  }
  async function replenish() {
    await ready;
    if (destroyed || !navigator.onLine || allKnown().filter(p => !isSeen(p.id)).length > 3) return 0;
    await refreshArchive();
    const known = allKnown();
    const unread = known.filter(p => !isSeen(p.id)).length;
    const meta = read('state', { round: 0, after: 0, offsets: {} });
    if (destroyed || unread > 3 || !navigator.onLine || Date.now() < meta.after) return 0;
    // An expiring reservation also throttles overlapping legacy tabs without Web Locks.
    write('state', { ...meta, after: Date.now() + 30000 });
    const profile = interests(getMarks(), resolve);
    const ranked = [...profile].sort((a, b) => b[1].score - a[1].score).map(([tag]) => tag);
    const favorite = ranked.length ? ranked[meta.round % Math.min(2, ranked.length)] : topicNames[meta.round % topicNames.length];
    const alternatives = topicNames.filter(name => !profile.has(name) && name !== favorite);
    const pool = alternatives.length ? alternatives : topicNames.filter(name => name !== favorite);
    const explore = pool[meta.round % pool.length];
    const topicQuery = name => topics.find(([key]) => key === name)[1];
    const hints = read('hints', []).filter(h => stronglyFavors(resolve(h.id), getMarks(), resolve));
    const guided = hints.length && meta.round % 2 === 0 ? hints[Math.floor(meta.round / 2) % hints.length] : null;
    const plans = [[favorite, guided ? guided.query : topicQuery(favorite)], [explore, topicQuery(explore)]];
    const batches = [];
    const offsets = { ...meta.offsets };
    let retryAfter = 0;
    for (const [tag, query] of plans) {
      try {
        if (batches.length) await new Promise(resolve => setTimeout(resolve, 1100));
        const hit = await search(query, offsets[query] || 0);
        offsets[query] = hit.next;
        const affinity = p => p.tags.reduce((sum, t) => sum + (profile.get(t)?.score || 0), 0);
        const group = hit.papers.filter(p => p.tags.includes(tag) || query === guided?.query);
        const exploreBatch = batches.length === 1;
        const terms = query.toLowerCase().split(' ').filter(t => t.length > 2);
        const relevance = p => terms.filter(term => p.title.toLowerCase().includes(term)).length;
        group.sort((a, b) => (exploreBatch ? affinity(a) - affinity(b) : affinity(b) - affinity(a)) ||
          relevance(b) - relevance(a));
        batches.push(group);
      } catch (error) {
        const failures = Math.min(6, (meta.failures || 0) + 1);
        retryAfter = Math.max(error.retryAfter || 0, 60000 * 2 ** (failures - 1));
        break;
      }
    }
    if (destroyed) return 0;
    const count = 6 - unread;
    const additions = [];
    const ids = new Set(known.map(p => p.id));
    const titles = new Set(known.map(normalizedTitle));
    function take(batch, limit) {
      for (const paper of batch || []) {
        if (additions.length >= limit) break;
        const title = normalizedTitle(paper);
        if (ids.has(paper.id) || titles.has(title)) continue;
        ids.add(paper.id);
        titles.add(title);
        additions.push(paper);
      }
    }
    take(batches[0], count - 1);
    take(batches[1], count);
    take(batches[0], count);
    write('state', { round: meta.round + 1, offsets, failures: retryAfter ? (meta.failures || 0) + 1 : 0,
      after: Date.now() + (retryAfter || 10000) });
    if (additions.length) {
      const stamp = Date.now();
      additions.forEach((p, i) => { p.listedAt = stamp + i; });
      candidates = [...candidates, ...additions];
      try {
        const db = await archive;
        if (!db) throw new Error('Archive unavailable');
        await archiveTransaction(db, additions);
      } catch {
        const archived = read('papers', []);
        write('papers', [...archived, ...additions]);
      }
      write('revision', stamp);
      onChange?.();
    }
    return additions.length;
  }
  function refill() {
    if (!inFlight) {
      const attempt = navigator.locks
        ? navigator.locks.request(prefix + 'refill', { ifAvailable: true }, lock => lock ? replenish() : 0)
        : replenish();
      inFlight = attempt.finally(() => { inFlight = null; });
    }
    return inFlight;
  }
  return {
    list: () => candidates.slice(), isSeen, ready,
    markSeen(id) { if (id && !isSeen(id)) write('seen.' + id, true); },
    refill, rememberQuery, stronglyFavors: p => stronglyFavors(p, getMarks(), resolve),
    destroy() { destroyed = true; window.removeEventListener('storage', sync); },
  };
}
