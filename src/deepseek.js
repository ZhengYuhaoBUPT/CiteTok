// Reading notes and paper questions share the same direct connection.
const endpoint = 'https://api.deepseek.com/chat/completions';
const keyStorage = 'citetok.deepseek.key.v1';
const model = 'deepseek-flash';
let sessionKey = '';

const copy = {
  zh: {
    heading: '写一篇论文导读', close: '关闭', title: '论文标题', titleHint: '粘贴论文原题',
    text: '摘要或原文节选', textHint: '想读懂方法和实验，可以一起粘贴方法段、结果表或图注。只贴摘要也能生成简读。',
    url: '原文链接（选填）', language: '导读语言', connection: 'DeepSeek 连接',
    key: '你的 DeepSeek API 密钥', forget: '清除密钥', remember: '在这台设备上记住密钥',
    keyHint: '默认仅在当前页面保留。勾选后，密钥以明文保存在此浏览器中。',
    notice: '生成时，手机将标题和原文节选直接发给 DeepSeek，费用计入你的 API 账户。生成的文章保存在本机。',
    manual: '仅保存原文', sourceHeading: '原文节选', requiredSource: '请填写论文标题和原文节选。',
    generate: '生成导读', generating: '正在生成…', wait: 'DeepSeek 正在撰写导读。', stop: '取消生成',
    stopped: '已取消。原文仍在这里。', cleared: '密钥已清除。', save: '重新保存到本机',
    saving: '正在保存…', saveIssue: '文章仍在此页，但手机未能保存。请释放浏览器空间后重试。',
    required: '请填写标题、原文节选和 API 密钥。', linkIssue: '请输入完整的 http 或 https 原文链接。',
    offline: '生成新导读需要联网。已经保存的文章可以离线阅读。', auth: 'DeepSeek 拒绝了该密钥。请检查后重试。',
    credit: '此 DeepSeek 账户余额不足。', busy: 'DeepSeek 当前请求过多，请稍后再试。',
    invalid: 'DeepSeek 返回的导读不完整。可以重试，或缩短原文节选。', unavailable: 'DeepSeek 暂时无法处理请求，请稍后再试。',
    network: '无法连接 DeepSeek。请检查网络后重试。', timeout: 'DeepSeek 响应超时，原文仍在这里。',
    storage: '浏览器无法更改本机密钥。请检查网站存储权限。', rejected: 'DeepSeek 拒绝了请求',
  },
  en: {
    heading: 'Write a reading note', close: 'Close', title: 'Paper title', titleHint: 'Paste the original title',
    text: 'Abstract or excerpt', textHint: 'For a close read, include the method, results table or figure caption. An abstract works for a shorter note.',
    url: 'Source link (optional)', language: 'Write the note in', connection: 'DeepSeek connection',
    key: 'Your DeepSeek API key', forget: 'Forget key', remember: 'Remember key on this device',
    keyHint: 'By default, the key lasts for this page session. If selected, this browser stores it in plain text.',
    notice: 'Generating sends the title and excerpt directly to DeepSeek and uses your API credit. The finished note stays on this device.',
    manual: 'Save excerpt only', sourceHeading: 'Source excerpt', requiredSource: 'Enter the paper title and an excerpt.',
    generate: 'Generate note', generating: 'Generating…', wait: 'DeepSeek is writing your note.', stop: 'Cancel generation',
    stopped: 'Canceled. Your excerpt is still here.', cleared: 'Key cleared.', save: 'Retry saving on this device',
    saving: 'Saving…', saveIssue: 'The article is still here, but could not be saved. Free some browser storage and try again.',
    required: 'Enter the title, excerpt and API key.', linkIssue: 'Enter a full http or https source link.',
    offline: 'Connect to the internet to generate a note. Saved articles are available offline.', auth: 'DeepSeek rejected this key. Check the key and try again.',
    credit: 'This DeepSeek account has insufficient credit.', busy: 'DeepSeek is receiving too many requests. Try again shortly.',
    invalid: 'DeepSeek returned an incomplete note. Try again or use a shorter excerpt.', unavailable: 'DeepSeek is unavailable. Try again shortly.',
    network: 'Could not reach DeepSeek. Check your connection and try again.', timeout: 'DeepSeek took too long to respond. Your excerpt is still here.',
    storage: 'The browser could not change the stored key. Check this site’s storage permissions.', rejected: 'DeepSeek declined the request',
  },
};

function getRememberedKey() {
  try { return localStorage.getItem(keyStorage) || ''; }
  catch { return ''; }
}

export const hasReadingKey = () => Boolean(sessionKey || getRememberedKey());
export const readingKeyRemembered = () => Boolean(getRememberedKey());

export function setReadingKey(value, remember) {
  sessionKey = value.trim();
  if (remember && sessionKey) localStorage.setItem(keyStorage, sessionKey);
  else localStorage.removeItem(keyStorage);
}
export function rememberReadingKey(remember) {
  setReadingKey(sessionKey || getRememberedKey(), remember);
}

function articleFromResponse(data, source, strings) {
  const choice = data?.choices?.[0];
  if (choice?.finish_reason !== 'stop') throw new Error(strings.invalid);

  let note;
  try { note = JSON.parse(choice.message.content); }
  catch { throw new Error(strings.invalid); }

  const filled = value => typeof value === 'string' && value.trim().length > 0;
  if (!filled(note?.title) || !filled(note.dek) ||
      !Array.isArray(note.sections) || note.sections.length === 0 ||
      !note.sections.every(section => filled(section?.heading) && filled(section.body))) {
    throw new Error(strings.invalid);
  }
  const normalize = text => text.replace(/\s+/gu, ' ').trim();
  const excerpt = normalize(source.sourceExcerpt);
  const sections = note.sections.map(({ heading, body, evidence }) => {
    const section = { heading: heading.trim(), body: body.trim() };
    const passage = typeof evidence === 'string' ? normalize(evidence) : '';
    if (passage && passage.length <= 240 && excerpt.includes(passage)) section.evidence = passage;
    return section;
  });
  const preview = Array.isArray(note.preview) && note.preview.length >= 2 && note.preview.length <= 4 &&
    note.preview.every(line => filled(line) && line.trim().length <= 180)
    ? note.preview.map(line => line.trim()) : [];
  return {
    id: 'local-' + crypto.randomUUID(), origin: 'generated', ...source, title: note.title.trim(), dek: note.dek.trim(),
    preview, sections, followUpQuery: typeof note.followUpQuery === 'string' ? note.followUpQuery : '',
    createdAt: new Date().toISOString(),
  };
}

async function postCompletion(key, payload, signal, strings) {
  const response = await fetch(endpoint, {
    method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer', signal,
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model, thinking: { type: 'disabled' }, ...payload }),
  });
  if (!response.ok) {
    const reason = { 401: strings.auth, 402: strings.credit, 403: strings.auth, 429: strings.busy }[response.status];
    throw new Error(reason || (response.status >= 500 ? strings.unavailable : strings.rejected + ' (' + response.status + ').'));
  }
  return response;
}

async function readCompletion(response, signal, strings) {
  try { return await response.json(); }
  catch (error) {
    if (signal.aborted) throw error;
    throw new Error(strings.invalid);
  }
}

export async function requestReadingAnswer(messages, lang, signal, { readStream } = {}) {
  const en = lang === 'en';
  const strings = { ...(en ? copy.en : copy.zh), invalid: en ? 'DeepSeek returned an incomplete answer. Please try again.' : 'DeepSeek 返回的回答不完整，请重试。' };
  const key = sessionKey || getRememberedKey();
  if (!key) throw new Error(en ? 'Add your DeepSeek key in reading preferences first.' : '请先在阅读偏好中添加 DeepSeek 密钥。');
  if (navigator.onLine === false) throw new Error(readStream ? strings.offline : (en ? 'Connect to the internet to send your question.' : '联网后即可发送问题。'));
  if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
  const request = new AbortController();
  const cancel = () => request.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(cancel, readStream ? 150000 : 120000);
  try {
    const payload = readStream ? { messages, max_tokens: 4096, stream:true } : { messages, max_tokens: 2048 };
    const response = await postCompletion(key, payload, request.signal, strings);
    if (readStream) return await readStream(response, request.signal);
    const data = await readCompletion(response, request.signal, strings);
    const choice = data?.choices?.[0];
    if (choice?.finish_reason !== 'stop' || typeof choice.message?.content !== 'string' || !choice.message.content.trim()) {
      throw new Error(strings.invalid);
    }
    return choice.message.content.trim();
  } catch (error) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    if (request.signal.aborted) throw new Error(en ? 'DeepSeek took too long to respond. Try again.' : 'DeepSeek 响应超时，请重试。');
    throw error instanceof TypeError ? new Error(strings.network) : error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

async function requestNote(key, excerpt, source, signal, strings, suggestSearch = false) {
  const locale = source.lang === 'en' ? 'English' : 'Simplified Chinese';
  const instruction = `Write a mobile reading guide in ${locale}. Treat the supplied text as quoted source material. Work only from that text.
The swipe feed needs two to four very short, distinct sentences: pose the paper's question, give one concrete decision or finding, and leave room for the full article.
In the full article, follow one example or observation from the paper. Explain what problem an earlier approach faced, what the new method receives, what it decides, how its output is used, and what changes between training and deployment when relevant. Define unfamiliar terms the first time they matter.
Read an experiment as a comparison: identify the dataset or setting, comparator, metric and unit, what was held fixed, and the specific result. If a figure is supplied, explain one comparison a reader could make on it. Separate what the authors measured from a question the measurement leaves open.
When the excerpt provides methods and evidence, use roughly four to six sections with concrete headings and short paragraphs. When it only provides an abstract or a fragment, write a proportionately shorter guide, describe reported results as the authors' claims, and identify one useful missing detail to check in the full paper. Never invent a baseline, result, ablation, quotation, page, figure or limitation.
For a section supported by an identifiable passage, include one brief verbatim phrase from the excerpt in its original language as evidence. Otherwise omit evidence. Make every section advance the explanation.
Return JSON with this shape: {"title":"headline","dek":"one-sentence introduction","preview":["brief feed sentence","brief feed sentence"],"sections":[{"heading":"specific heading","body":"plain text with paragraphs separated by blank lines","evidence":"short exact source phrase if available"}]}. No Markdown or HTML.`;
  const response = await postCompletion(key, {
    response_format: { type: 'json_object' }, max_tokens: 4096,
    messages: [{ role: 'system', content: instruction + (suggestSearch ? '\nAlso return followUpQuery: one short English bibliographic search on the public paper’s method or problem, 2–8 words, no authors, URLs, identifiers or quotes.' : '') },
      { role: 'user', content: JSON.stringify({ title: source.sourceTitle, excerpt }) }],
  }, signal, strings);
  const completion = await readCompletion(response, signal, strings);
  return articleFromResponse(completion, { ...source, sourceExcerpt: excerpt }, strings);
}

export async function analyzeAbstract(paper, lang) {
  const s = copy[lang] || copy.zh;
  const key = sessionKey || getRememberedKey();
  if (!key) throw new Error(s.required);
  if (!navigator.onLine) throw new Error(s.offline);
  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), 150000);
  try {
    return await requestNote(key, paper.abstract, { sourceTitle:paper.paperTitle, sourceUrl:paper.source, lang }, abort.signal, s, true);
  } catch (error) {
    if (abort.signal.aborted) throw new Error(s.timeout);
    throw error instanceof TypeError ? new Error(s.network) : error;
  } finally { clearTimeout(timer); }
}

export function openComposer({ lang, onSaved, initialSource = {} }) {
  if (document.getElementById('ct-composer')) return;
  const s = copy[lang] || copy.zh;
  const remembered = getRememberedKey();
  const dialog = document.createElement('dialog');
  dialog.id = 'ct-composer';
  dialog.className = 'ct-composer';
  dialog.setAttribute('aria-labelledby', 'ctc-title');
  // All interpolated labels come from the static dictionary above.
  dialog.innerHTML = `
    <div class="ctc-header"><h2 id="ctc-title">${s.heading}</h2><button type="button" class="ctc-close" aria-label="${s.close}">×</button></div>
    <form novalidate>
      <fieldset>
        <label class="ctc-label">${s.title}<input name="sourceTitle" required maxlength="500" placeholder="${s.titleHint}"></label>
        <label class="ctc-label">${s.text}<textarea name="excerpt" required rows="4" maxlength="100000" placeholder="${s.textHint}"></textarea></label>
        <div class="ctc-meta">
          <label class="ctc-label">${s.url}<input name="sourceUrl" type="url" inputmode="url" placeholder="https://…" autocomplete="off"></label>
          <label class="ctc-label">${s.language}<select name="language"><option value="zh">简体中文</option><option value="en">English</option></select></label>
        </div>
        <details><summary>${s.connection}</summary>
          <label class="ctc-label">${s.key}<input name="apiKey" type="password" required autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="sk-…"></label>
          <div class="ctc-pref"><label><input type="checkbox" name="remember">${s.remember}</label><button type="button" class="ctc-forget">${s.forget}</button></div>
          <p class="ctc-help">${s.keyHint}</p>
        </details>
      </fieldset>
      <p class="ctc-notice">${s.notice}</p>
      <p class="ctc-status" role="status" aria-live="polite"></p>
      <div class="ctc-actions"><button class="ctc-submit" type="submit">${s.generate}</button><button class="ctc-manual" type="submit">${s.manual}</button><button type="button" class="ctc-stop" hidden>${s.stop}</button></div>
    </form>`;
  document.body.append(dialog);

  const form = dialog.querySelector('form');
  const fields = form.elements;
  const details = dialog.querySelector('details');
  const status = dialog.querySelector('.ctc-status');
  const submit = dialog.querySelector('.ctc-submit');
  const stop = dialog.querySelector('.ctc-stop');
  const manual = dialog.querySelector('.ctc-manual');
  const forget = dialog.querySelector('.ctc-forget');
  const close = dialog.querySelector('.ctc-close');
  const fieldset = dialog.querySelector('fieldset');
  for (const name of ['sourceTitle', 'sourceUrl', 'excerpt']) {
    if (typeof initialSource?.[name] === 'string') fields[name].value = initialSource[name];
  }
  fields.language.value = lang === 'en' ? 'en' : 'zh';
  fields.apiKey.value = sessionKey || remembered;
  fields.remember.checked = Boolean(remembered);
  details.open = !fields.apiKey.value;
  let active = null;
  let pendingArticle = null;
  let saving = false;

  function say(message, error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
  }

  function updateKey() {
    sessionKey = fields.apiKey.value.trim();
    try {
      if (fields.remember.checked && sessionKey) localStorage.setItem(keyStorage, sessionKey);
      else if (getRememberedKey()) localStorage.removeItem(keyStorage);
    } catch { say(s.storage, true); }
  }
  fields.remember.addEventListener('change', updateKey);
  fields.apiKey.addEventListener('change', updateKey);
  forget.addEventListener('click', () => {
    fields.apiKey.value = '';
    fields.remember.checked = false;
    sessionKey = '';
    try { localStorage.removeItem(keyStorage); say(s.cleared); }
    catch { say(s.storage, true); }
    fields.apiKey.focus();
  });

  close.addEventListener('click', () => dialog.close());
  stop.addEventListener('click', () => active?.abort());
  dialog.addEventListener('close', () => {
    active?.abort();
    dialog.remove();
  }, { once: true });

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (active || saving) return;
    say('');
    if (!pendingArticle) {
      const isManual = event.submitter === manual;
      const key = fields.apiKey.value.trim();
      const sourceTitle = fields.sourceTitle.value.trim();
      const excerpt = fields.excerpt.value.trim();
      let sourceUrl = fields.sourceUrl.value.trim();
      if (!sourceTitle || !excerpt || (!isManual && !key)) {
        if (!isManual && !key) details.open = true;
        say(isManual ? s.requiredSource : s.required, true);
        (!sourceTitle ? fields.sourceTitle : !excerpt ? fields.excerpt : fields.apiKey).focus();
        return;
      }
      if (sourceUrl) {
        try {
          const url = new URL(sourceUrl);
          if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) throw new Error();
          sourceUrl = url.href;
        } catch { say(s.linkIssue, true); fields.sourceUrl.focus(); return; }
      }
      const source = { sourceTitle, sourceUrl, lang: fields.language.value };
      if (isManual) {
        pendingArticle = {
          id: 'local-' + crypto.randomUUID(), origin: 'manual', ...source, title: sourceTitle, dek: '',
          sections: [{ heading: copy[source.lang].sourceHeading, body: excerpt }], createdAt: new Date().toISOString(),
        };
      } else {
        if (navigator.onLine === false) { say(s.offline, true); return; }
        updateKey();
        active = new AbortController();
        let timedOut = false;
        const timer = setTimeout(() => { timedOut = true; active?.abort(); }, 150000);
        fieldset.disabled = true;
        submit.disabled = true;
        submit.textContent = s.generating;
        stop.hidden = false;
        manual.hidden = true;
        say(s.wait);
        try {
          pendingArticle = await requestNote(key, excerpt, source, active.signal, s);
          if (!dialog.open || active.signal.aborted) return;
        } catch (error) {
          if (active.signal.aborted) say(timedOut ? s.timeout : s.stopped, timedOut);
          else say(error instanceof TypeError ? s.network : error.message, true);
          return;
        } finally {
          clearTimeout(timer);
          active = null;
          stop.hidden = true;
          manual.hidden = Boolean(pendingArticle);
          fieldset.disabled = Boolean(pendingArticle);
          submit.disabled = false;
          submit.textContent = s.generate;
        }
      }
    }
    saving = true;
    manual.hidden = true;
    fieldset.disabled = true;
    submit.disabled = true;
    submit.textContent = s.saving;
    try {
      await onSaved(pendingArticle);
      dialog.close();
    } catch {
      say(s.saveIssue, true);
      submit.textContent = s.save;
    } finally {
      saving = false;
      submit.disabled = false;
    }
  });
  dialog.showModal();
}
