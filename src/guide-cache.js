// Use one read/write transaction to reserve a billable request across browser tabs.
// A separate database lets older installed editions keep their personal article library open.
const db = new Promise((resolve, reject) => {
  const request = indexedDB.open('citetok.recommendation-guides.v1', 1);
  request.onupgradeneeded = () => request.result.createObjectStore('records');
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
const keyFor = (id, lang) => 'guide/' + lang + '/' + id;
export const guideKey = (id, lang) => lang + '/' + id;
function readRequest(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function transaction(mode, work) {
  const tx = (await db).transaction('records', mode);
  const done = new Promise((resolve, reject) => {
    tx.oncomplete = resolve;
    tx.onabort = () => reject(tx.error || new Error('Reading storage unavailable'));
  });
  const [value] = await Promise.all([work(tx.objectStore('records')), done]);
  return value;
}
export async function savedGuides() {
  const rows = await transaction('readonly', s => readRequest(s.getAll()));
  return rows.filter(row => row.type === 'guide');
}
export function getSavedGuide(id, lang) {
  return transaction('readonly', async store => {
    const row = await readRequest(store.get(keyFor(id, lang)));
    return row?.type === 'guide' ? row : null;
  });
}
export async function acquireGuide(id, lang, automatic) {
  return transaction('readwrite', async store => {
    const key = keyFor(id, lang);
    const [prior, lastDay] = await Promise.all([readRequest(store.get(key)), readRequest(store.get('last-auto-day'))]);
    if (prior?.type === 'guide') return { cached:prior };
    if (prior?.expires > Date.now()) return { busy:true };
    const today = new Date().toLocaleDateString('en-CA');
    if (automatic && lastDay === today) return { limited:true };
    const token = crypto.randomUUID();
    store.put({ token, expires:Date.now() + 180000 }, key);
    if (automatic) store.put(today, 'last-auto-day');
    return { token };
  });
}
export async function finishGuide(id, lang, token, note) {
  return transaction('readwrite', async store => {
    const key = keyFor(id, lang);
    if ((await readRequest(store.get(key)))?.token !== token) return null;
    if (!note) { store.delete(key); return null; }
    const guide = {type:'guide', id, lang, title:note.title, dek:note.dek, sections:note.sections, followUpQuery:note.followUpQuery};
    store.put(guide, key);
    return guide;
  });
}
