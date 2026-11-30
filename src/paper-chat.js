import { hasReadingKey } from './deepseek.js';
import {
  PAPER_CHAT_QUESTION_LIMIT, askPaperQuestion, loadPaperChat, appendPaperExchange,
} from './paper-chat-service.js';

const labels = {
  zh: {
    title: '问这篇论文', close: '关闭问答', transcript: '本篇论文的对话',
    starters: ['用一个例子解释论文的方法。', '哪些实验证据支持作者的结论？'],
    you: '你', question: '你的问题', placeholder: '哪一步想再弄清楚？',
    send: '发送', thinking: 'DeepSeek 正在回答…', settings: '设置 API Key',
    disclosure: '发送时，本篇材料和近期对话会交给 DeepSeek，费用计入你的账户。',
    missingKey: '添加自己的 DeepSeek API Key 后即可发送。', offline: '当前离线。联网后可以发送问题。',
    sessionOnly: '浏览器未能保存这次问答。你在当前页面仍可继续追问。',
  },
  en: {
    title: 'Ask about this paper', close: 'Close chat', transcript: 'Conversation about this paper',
    starters: ['Walk me through the method with an example.', 'Which experiments support the main claim?'],
    you: 'You', question: 'Your question', placeholder: 'What would you like to dig into?',
    send: 'Send', thinking: 'DeepSeek is thinking…', settings: 'API key settings',
    disclosure: 'Sending shares this paper’s material and recent conversation with DeepSeek and uses your account credit.',
    missingKey: 'Add your DeepSeek API key to send a question.', offline: 'You’re offline. Reconnect to send a question.',
    sessionOnly: 'Browser storage is unavailable. This exchange will stay in this tab for now.',
  },
};

const drafts = new Map();
let active;

export function closePaperChat() {
  active?.close();
}

export function openPaperChat({paper, lang, onSettings}) {
  const key = JSON.stringify([paper.id, lang]);
  if (active?.key === key) return;
  closePaperChat();
  const t = labels[lang] || labels.en;
  let turns = loadPaperChat(paper.id, lang);
  const opener = document.activeElement;
  const dialog = document.createElement('dialog');
  dialog.id = 'paper-chat';
  dialog.lang = lang;
  dialog.setAttribute('aria-labelledby', 'paper-chat-title');
  dialog.setAttribute('aria-describedby', 'paper-chat-paper');
  dialog.innerHTML = `<header class="pc-head">
      <div><h2 id="paper-chat-title" tabindex="-1" autofocus>${t.title}</h2><p id="paper-chat-paper"></p></div>
      <button type="button" data-chat-close aria-label="${t.close}"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
    </header>
    <div class="pc-conversation" tabindex="0" role="region" aria-label="${t.transcript}">
      <div class="pc-starters"></div><div class="pc-turns" role="log" aria-label="${t.transcript}"></div>
    </div>
    <form class="pc-form">
      <p data-chat-status role="status"></p>
      <div class="pc-compose"><textarea rows="2" name="question" aria-label="${t.question}" placeholder="${t.placeholder}"></textarea><button type="submit">${t.send}</button></div>
      <div class="pc-meta"><small>${t.disclosure}</small><button type="button" data-chat-settings>${t.settings}</button></div>
    </form>`;
  const find = selector => dialog.querySelector(selector);
  const form = find('form');
  const input = form.elements.question;
  const send = find('[type=submit]');
  const conversation = find('.pc-conversation');
  const starters = find('.pc-starters');
  const log = find('.pc-turns');
  const status = find('[data-chat-status]');
  const settings = find('[data-chat-settings]');
  const paperName = paper.paperTitle || paper.title;
  find('#paper-chat-paper').textContent = paperName;
  find('#paper-chat-paper').title = paperName;
  input.maxLength = PAPER_CHAT_QUESTION_LIMIT;
  input.value = drafts.get(key) || '';
  let controller;
  let pendingQuestion = '';

  function rememberDraft() {
    const text = pendingQuestion || input.value;
    if (text) drafts.set(key, text);
    else drafts.delete(key);
  }
  function appendTurn({role, content}) {
    const row = document.createElement('div');
    row.dataset.chatRole = role;
    const by = document.createElement('span');
    by.className = 'pc-by';
    by.textContent = role === 'user' ? t.you : 'DeepSeek';
    const message = document.createElement('p');
    message.textContent = content;
    row.append(by, message);
    log.append(row);
    return row;
  }
  function scrollToLatest() {
    conversation.scrollTop = conversation.scrollHeight;
  }
  function updateComposer() {
    input.readOnly = Boolean(controller);
    send.disabled = Boolean(controller) || !input.value.trim();
    settings.disabled = Boolean(controller);
  }
  function say(message, error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
  }
  function hint() {
    say(!navigator.onLine ? t.offline : hasReadingKey() ? '' : t.missingKey);
  }
  function syncViewport() {
    const view = window.visualViewport;
    if (!view) return;
    dialog.style.setProperty('--pc-view-height', view.height + 'px');
    dialog.style.setProperty('--pc-bottom', Math.max(0, window.innerHeight - view.height - view.offsetTop) + 'px');
  }
  function close() {
    if (active?.dialog !== dialog) return;
    rememberDraft();
    controller?.abort();
    active = undefined;
    window.removeEventListener('online', hint);
    window.removeEventListener('offline', hint);
    window.visualViewport?.removeEventListener('resize', syncViewport);
    window.visualViewport?.removeEventListener('scroll', syncViewport);
    if (dialog.open) dialog.close();
    dialog.remove();
    if (opener?.isConnected) opener.focus({preventScroll:true});
  }
  function configure() {
    close();
    onSettings(() => openPaperChat({paper, lang, onSettings}));
  }

  turns.forEach(appendTurn);
  starters.hidden = Boolean(turns.length);
  for (const example of t.starters) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = example;
    button.onclick = () => { input.value = example; updateComposer(); input.focus(); };
    starters.append(button);
  }
  input.oninput = updateComposer;
  input.onkeydown = event => {
    if (event.key === 'Enter' && (event.ctrlKey || event.metaKey) && !event.isComposing) {
      event.preventDefault();
      if (!send.disabled) form.requestSubmit();
    }
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const question = input.value.trim();
    if (!question || controller) return;
    if (!hasReadingKey()) { configure(); return; }
    if (!navigator.onLine) { hint(); return; }
    controller = new AbortController();
    const {signal} = controller;
    pendingQuestion = question;
    starters.hidden = true;
    const mine = appendTurn({role:'user', content:question});
    input.value = '';
    updateComposer();
    say(t.thinking);
    scrollToLatest();
    try {
      const content = await askPaperQuestion(paper, lang, turns, question, {signal});
      if (signal.aborted) return;
      const follow = conversation.scrollHeight - conversation.scrollTop - conversation.clientHeight < 60;
      const persisted = appendPaperExchange(paper.id, lang, question, content);
      const saved = loadPaperChat(paper.id, lang);
      const expected = [...turns, {role:'user', content:question}, {role:'assistant', content}];
      const inOrder = saved.length === expected.length && expected.every((turn, n) =>
        turn.role === saved[n].role && turn.content === saved[n].content);
      let answerRow;
      if (inOrder) answerRow = appendTurn(saved.at(-1));
      else {
        // Another tab may have added an exchange. Show the same turns the next question will use.
        log.replaceChildren();
        for (const turn of saved) {
          const row = appendTurn(turn);
          if (turn.role === 'assistant' && turn.content === content) answerRow = row;
        }
      }
      turns = saved;
      // Keep the beginning of a long answer in view when the user is at the latest turn.
      if (follow && answerRow) conversation.scrollTop += Math.max(0, answerRow.getBoundingClientRect().top - conversation.getBoundingClientRect().top - 12);
      drafts.delete(key);
      say(persisted ? '' : t.sessionOnly, !persisted);
    } catch (error) {
      if (signal.aborted) return;
      mine.remove();
      input.value = question;
      starters.hidden = Boolean(turns.length);
      say(error.message, true);
    } finally {
      if (!signal.aborted) {
        controller = undefined;
        pendingQuestion = '';
        rememberDraft();
        updateComposer();
      }
    }
  };
  find('[data-chat-close]').onclick = close;
  settings.onclick = configure;
  dialog.addEventListener('cancel', event => { event.preventDefault(); close(); });
  dialog.addEventListener('close', close);
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
  });
  window.addEventListener('online', hint);
  window.addEventListener('offline', hint);
  window.visualViewport?.addEventListener('resize', syncViewport);
  window.visualViewport?.addEventListener('scroll', syncViewport);
  active = {key, dialog, close};
  syncViewport();
  updateComposer();
  hint();
  document.body.append(dialog);
  dialog.showModal();
  scrollToLatest();
}
