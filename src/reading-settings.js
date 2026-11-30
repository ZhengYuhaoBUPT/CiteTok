import { hasReadingKey, readingKeyRemembered, rememberReadingKey, setReadingKey } from './deepseek.js';

const autoKey = 'citetok.discovery.preRead.v1';
export function autoPreRead() {
  try { return localStorage.getItem(autoKey) === 'yes'; } catch { return false; }
}
const words = {
  zh: {
    chatTitle:'连接 DeepSeek', chatHint:'保存后会回到刚才的问题。点击「发送」才会使用你的 API 额度。',
    longHint:'保存后回到这篇论文。点击「生成长版」会使用你的 DeepSeek 额度。',
    title:'阅读偏好', key:'DeepSeek API Key', configured:'已配置密钥，留空可继续使用', missing:'输入自己的 API Key',
    remember:'在此设备记住密钥（以明文保存在浏览器中）', forget:'清除密钥', auto:'提前生成高兴趣主题的导读',
    explain:'喜欢或收藏同一主题的两篇论文后，开启此项可在下次阅读时提前准备一篇。每天最多自动请求一次，费用计入你的 DeepSeek 账户。其他论文先显示作者摘要。',
    disclose:'生成时，标题和作者摘要会直接发送给 DeepSeek。推荐从 Crossref 获取，使用的主题词来自本机阅读偏好。', save:'保存', cancel:'取消', error:'浏览器未能保存设置。'
  },
  en: {
    chatTitle:'Connect to DeepSeek', chatHint:'Saving brings you back to your question. Your API credit is used when you press Send.',
    longHint:'Saving takes you back to the paper. Choose Generate long read to use your DeepSeek credit.',
    title:'Reading preferences', key:'DeepSeek API key', configured:'A key is configured. Leave blank to keep it.', missing:'Enter your own API key',
    remember:'Remember key on this device (stored as plain text in this browser)', forget:'Forget key', auto:'Prepare guides on favorite topics',
    explain:'Like or save two papers on a topic to qualify. When enabled, the reader may prepare one guide while you browse, with at most one automatic request per day billed to your DeepSeek account. Other papers start with the author abstract.',
    disclose:'Generating a guide sends the paper title and author abstract directly to DeepSeek. Recommendations query Crossref with topic terms selected on this device.', save:'Save', cancel:'Cancel', error:'This browser could not save the settings.'
  }
};
export function openReadingSettings(lang, onSave, { forGuide = false, forChat = false, forLongRead = false, onClose } = {}) {
  if (document.querySelector('#reading-settings')) return;
  const t = words[lang] || words.en;
  const connectionOnly = forChat || forLongRead;
  const dialog = document.createElement('dialog');
  dialog.id = 'reading-settings';
  dialog.className = 'ct-composer';
  dialog.setAttribute('aria-labelledby','prefs-title');
  dialog.innerHTML = `<div class="ctc-header"><h2 id="prefs-title">${connectionOnly ? t.chatTitle : t.title}</h2></div>
    <form><label class="ctc-label">${t.key}<input name="key" type="password" autocomplete="off" spellcheck="false"></label>
    <div class="ctc-pref"><label><input type="checkbox" name="remember">${t.remember}</label><button type="button" class="ctc-forget">${t.forget}</button></div>
    ${connectionOnly ? `<p class="ctc-help">${forLongRead ? t.longHint : t.chatHint}</p>` :
      `<label class="prefs-auto"><input type="checkbox" name="auto"> ${t.auto}</label><p class="ctc-help">${t.explain}</p>
       <p class="ctc-notice">${t.disclose}</p>`}
    <p role="status" class="ctc-status"></p>
    <div class="ctc-actions"><button type="submit" class="ctc-submit">${t.save}</button><button type="button" class="ctc-manual">${t.cancel}</button></div></form>`;
  document.body.append(dialog);
  const form = dialog.querySelector('form'), fields = form.elements;
  fields.remember.checked = readingKeyRemembered();
  if (fields.auto) fields.auto.checked = autoPreRead();
  if (forGuide) {
    fields.key.required = !hasReadingKey();
    dialog.querySelector('.ctc-submit').textContent = lang==='zh' ? '保存并生成导读' : 'Save and generate guide';
  }
  fields.key.placeholder = hasReadingKey() ? t.configured : t.missing;
  dialog.querySelector('.ctc-manual').onclick = () => dialog.close();
  dialog.querySelector('.ctc-forget').onclick = () => {
    try { setReadingKey('', false); } catch { dialog.querySelector('[role=status]').textContent=t.error; return; }
    fields.key.value=''; fields.key.placeholder=t.missing; fields.remember.checked=false;
  };
  form.onsubmit = event => {
    event.preventDefault();
    try {
      if (fields.key.value.trim()) setReadingKey(fields.key.value, fields.remember.checked);
      else if (fields.remember.checked !== readingKeyRemembered()) {
        if (fields.remember.checked && !hasReadingKey()) { fields.key.required=true; fields.key.reportValidity(); return; }
        rememberReadingKey(fields.remember.checked);
      }
      if (fields.auto) localStorage.setItem(autoKey, fields.auto.checked ? 'yes' : 'no');
    } catch { dialog.querySelector('[role=status]').textContent=t.error; return; }
    dialog.close();
    onSave?.();
  };
  dialog.addEventListener('close', () => { dialog.remove(); onClose?.(); }, {once:true});
  dialog.showModal();
}
