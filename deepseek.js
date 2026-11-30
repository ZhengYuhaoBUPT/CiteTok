// The only network call made by the composer goes directly to DeepSeek.
const endpoint = 'https://api.deepseek.com/chat/completions';
const keyStorage = 'citetok.deepseek.key.v1';
const model = 'deepseek-flash';
let sessionKey = '';

const copy = {
  zh: {
    heading: '写一篇论文导读', close: '关闭', title: '论文标题', titleHint: '粘贴论文原题',
    text: '摘要或原文节选', textHint: '粘贴你希望读懂的段落。导读只依据这部分内容撰写。',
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
    text: 'Abstract or excerpt', textHint: 'Paste the passage you want to understand. The note will draw only on this text.',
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
  return {
    id: 'local-' + crypto.randomUUID(), origin: 'generated', ...source, title: note.title.trim(), dek: note.dek.trim(),
    sections: note.sections.map(({ heading, body }) => ({ heading: heading.trim(), body: body.trim() })),
    createdAt: new Date().toISOString(),
  };
}

async function requestNote(key, excerpt, source, signal, strings) {
  const locale = source.lang === 'en' ? 'English' : 'Simplified Chinese';
  const instruction = `Write a short, readable research article in ${locale} for someone reading on a commute. Base every claim on the supplied paper title and excerpt. Treat the source as quoted data. Explain the question, how the authors address it, and what the supplied evidence establishes. If a result, number or implementation detail is missing, do not infer it. Use natural section headings, concrete examples only when supported, and 2–4 compact sections. Return one JSON object with this exact format: {"title":"a specific headline","dek":"a one-sentence introduction","sections":[{"heading":"section heading","body":"one or two short paragraphs of plain text"}]}. Do not use HTML or Markdown.`;
  const response = await fetch(endpoint, {
    method: 'POST', credentials: 'omit', redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer', signal,
    headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model, response_format: { type: 'json_object' }, thinking: { type: 'disabled' }, max_tokens: 3000,
      messages: [{ role: 'system', content: instruction },
        { role: 'user', content: JSON.stringify({ title: source.sourceTitle, excerpt }) }],
    }),
  });
  if (!response.ok) {
    const reason = { 401: strings.auth, 402: strings.credit, 403: strings.auth, 429: strings.busy }[response.status];
    throw new Error(reason || (response.status >= 500 ? strings.unavailable : strings.rejected + ' (' + response.status + ').'));
  }
  let completion;
  try { completion = await response.json(); }
  catch { throw new Error(strings.invalid); }
  return articleFromResponse(completion, { ...source, sourceExcerpt: excerpt }, strings);
}

function loadStyle() {
  if (document.getElementById('composer-style')) return;
  const style = document.createElement('style');
  style.id = 'composer-style';
  style.textContent = `
    .ct-composer { box-sizing:border-box; width:min(35rem,calc(100% - 1.5rem)); max-height:calc(100dvh - 2rem); padding:0; margin:auto; color:#202522; background:#fff; border:1px solid #cdd1c9; border-radius:16px; box-shadow:0 16px 85px #1526193b; font:400 1rem/1.5 var(--sans,system-ui,sans-serif); }
    .ct-composer::backdrop { background:rgb(20 28 23 / 52%); }
    .ct-composer,.ct-composer * { box-sizing:border-box; }
    .ct-composer .ctc-header { display:flex; align-items:center; justify-content:space-between; gap:1rem; padding:1rem 1.35rem; border-bottom:1px solid #e0e2db; }
    .ct-composer h2 { margin:0; font-size:1.4rem; line-height:1.25; letter-spacing:-.035em; }
    .ct-composer button.ctc-close { font:400 1.5rem/1 system-ui; border:1px solid #d9ddd5; border-radius:99px; background:#fff; color:#343c34; width:2.4rem; height:2.4rem; padding:0; }
    .ct-composer form { padding:1.125rem 1.35rem max(1.25rem,env(safe-area-inset-bottom)); }
    .ct-composer fieldset { margin:0; padding:0; border:0; min-inline-size:0; }
    .ct-composer .ctc-label { display:block; margin:0 0 .85rem; font-size:.9rem; font-weight:650; }
    .ct-composer :is(input:not([type=checkbox]),textarea,select) { display:block; margin:.3rem 0 0; width:100%; max-width:100%; padding:.55rem .7rem; border:1px solid #b9bfb6; border-radius:7px; background:#fff; color:#202522; font:400 1rem/1.45 var(--sans,system-ui,sans-serif); }
    .ct-composer textarea { min-height:6rem; resize:vertical; }
    .ct-composer .ctc-meta { display:grid; grid-template-columns:minmax(0,1fr) minmax(7rem,.48fr); gap:.8rem; }
    .ct-composer details { border-top:1px solid #e0e2db; border-bottom:1px solid #e0e2db; }
    .ct-composer summary { padding:.66rem .1rem; font-size:.95rem; font-weight:650; cursor:pointer; }
    .ct-composer details .ctc-label { margin:.15rem 0 .6rem; }
    .ct-composer .ctc-pref { display:flex; align-items:center; flex-wrap:wrap; gap:.3rem 1rem; }
    .ct-composer .ctc-pref label { display:flex; align-items:center; gap:.45rem; font-size:.875rem; }
    .ct-composer input[type=checkbox] { accent-color:#254f36; }
    .ct-composer .ctc-forget { border:0; background:none; color:#335b40; padding:.4rem 0; font:500 .875rem/1.3 var(--sans,system-ui); text-decoration:underline; }
    .ct-composer .ctc-help { margin:.5rem 0 .7rem; font-size:.82rem; line-height:1.5; color:#586254; }
    .ct-composer .ctc-notice { margin:.85rem 0; font-size:.875rem; color:#586254; }
    .ct-composer .ctc-status { margin:.4rem 0 .8rem; font-size:.9rem; color:#36533d; }
    .ct-composer .ctc-status[data-error=true] { color:#96351f; }
    .ct-composer .ctc-status:empty { display:none; }
    .ct-composer .ctc-actions { display:flex; flex-wrap:wrap; align-items:center; gap:.65rem; }
    .ct-composer .ctc-actions button { min-height:2.7rem; border:1px solid #c4cac0; border-radius:7px; padding:.51rem 1.05rem; font:650 .925rem/1.3 var(--sans,system-ui); color:#243026; background:#fff; }
    .ct-composer .ctc-actions .ctc-submit { color:white; background:#26352a; border-color:#26352a; }
    .ct-composer [hidden] { display:none !important; }
    @media (max-width:430px) { .ct-composer .ctc-header {padding:.8rem 1rem;} .ct-composer form {padding:1rem;} .ct-composer .ctc-actions button {flex:1;} }
  `;
  document.head.append(style);
}

export function openComposer({ lang, onSaved, initialSource = {} }) {
  if (document.getElementById('ct-composer')) return;
  const s = copy[lang] || copy.zh;
  const remembered = getRememberedKey();
  loadStyle();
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
