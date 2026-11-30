import { renderFeed } from './feed.js';
import { ARTICLES } from '../content/index.js';
import { drawCovers } from './artwork.js';
import { openComposer, analyzeAbstract, hasReadingKey } from './deepseek.js';
import { autoPreRead, openReadingSettings } from './reading-settings.js';
import { openPaperChat, closePaperChat } from './paper-chat.js';
import { mountLongRead } from './long-read.js';
import { clearPaperChat } from './paper-chat-service.js';
import { savedGuides, getSavedGuide, guideKey, acquireGuide, finishGuide } from './guide-cache.js';
import { createDiscovery } from './discovery.js';
import { prepareOffline } from './offline.js';

const copy = {
  zh: {
    askPaper:'问这篇论文',
    preferences:'阅读偏好', abstract:'作者摘要', analyze:'用 DeepSeek 生成导读', generating:'正在生成导读…', basedOn:'根据作者摘要生成', elsewhere:'另一页面正在生成这篇导读。', guideReady:'导读已保存，可离线阅读。',
    shelf:'发现', liked:'喜欢', saved:'收藏', add:'添加论文', feature:'本期精读', more:'更多文章', read:'阅读导读',
    min:'分钟阅读', library:'我的书架', all:'全部文章', lang:'English', changeLang:'Switch to English', next:'下一篇', back:'返回文字流',
    like:'点赞', unlike:'已点赞', save:'收藏', unsave:'已收藏', newText:'我的文章', local:'本机文章', generated:'DeepSeek 导读',
    writeFromSource:'用这段原文生成导读', viewExcerpt:'展开已保存的原文', compareExcerpt:'对照所贴原文', pdfPage:n=>'PDF 第 '+n+' 页', source:'阅读原论文', original:'原文', localSource:'保存的来源', emptySaved:'还没有收藏。阅读时点书签，下次就能从这里找到它。',
    emptyLiked:'还没有点赞。读到喜欢的文章，点一下心形就能留在这里。', browse:'去发现论文',
    cachePrepare:'正在准备离线书架', cacheReady:'可离线阅读', cacheError:'离线缓存尚未就绪', install:'安装到手机',
    installTitle:'把书架放到手机桌面', iphone:'iPhone 或 iPad', iphoneHelp:'用 Safari 打开本站，点「分享」→「添加到主屏幕」。',
    android:'Android', androidHelp:'用 Chrome 打开本站，点菜单中的「安装应用」或「添加到主屏幕」。',
    offlineHelp:'第一次联网打开后，等菜单显示「可离线阅读」，再断网。生成新导读时需要联网。', installNow:'安装 CiteTok', close:'关闭',
    noStorage:'设备未能保存这次更改。请检查浏览器的存储权限和剩余空间。', missing:'找不到这篇文章', missingDetail:'它可能保存在另一台设备，或已经从本机清除。',
    localUnavailable:'本机文章库无法打开，请检查浏览器的存储权限。', contents:n=>'本文目录 · '+n+' 节', pastEnd:'下一篇文章', about:'关于这篇论文',
    remove:'从本机移除', confirmRemove:'移除这篇文章及其本机问答、点赞和收藏记录？', stay:'保留', removed:'已从本机移除', nav:'论文导航', search:'搜索', placeholder:'搜索论文、作者或主题', menu:'CiteTok 菜单',
    prevPost:'上一篇论文', nextPost:'下一篇论文', noMatches:'没有找到相关论文', tryAnother:'换个关键词，或清空搜索看所有论文。', clear:'清空搜索',
    noLikes:'还没有喜欢的论文', noSaves:'还没有收藏的论文', count:n => n+' 篇', infoTitle:'CiteTok · 刷论文'
  },
  en: {
    askPaper:'Ask about this paper',
    preferences:'Reading preferences', abstract:'Author abstract', analyze:'Generate a guide with DeepSeek', generating:'Preparing guide…', basedOn:'Guide based on the author abstract', elsewhere:'Another tab is generating this guide.', guideReady:'Guide saved for offline reading.',
    shelf:'Discover', liked:'Liked', saved:'Bookmarks', add:'Add a paper', feature:'Featured read', more:'More to read', read:'Read article',
    min:'min read', library:'My library', all:'All articles', lang:'中文', changeLang:'切换为中文', next:'Next read', back:'Back to feed',
    like:'Like', unlike:'Liked', save:'Bookmark', unsave:'Bookmarked', newText:'My articles', local:'On this device', generated:'DeepSeek reading guide',
    writeFromSource:'Generate a guide from this excerpt', viewExcerpt:'View saved excerpt', compareExcerpt:'Compare with the excerpt', pdfPage:n=>'PDF p. '+n, source:'Read the paper', original:'Original paper', localSource:'Saved source', emptySaved:'Tap the bookmark on any article to keep it here for later.',
    emptyLiked:'Tap the heart on an article you enjoy to find it here again.', browse:'Discover papers',
    cachePrepare:'Preparing offline library', cacheReady:'Available offline', cacheError:'Offline library not ready', install:'Install on phone',
    installTitle:'Keep CiteTok on your home screen', iphone:'iPhone or iPad', iphoneHelp:'Open this site in Safari, tap Share, then Add to Home Screen.',
    android:'Android', androidHelp:'Open this site in Chrome. Choose Install app or Add to home screen from the menu.',
    offlineHelp:'On your first visit, stay online until the menu shows “Available offline”. Generating a new guide requires internet.',
    installNow:'Install CiteTok', close:'Close', noStorage:'Your change could not be saved. Check browser storage permissions and available space.',
    missing:'Article not found', missingDetail:'This article may be on another device, or its local copy may have been cleared.',
    localUnavailable:'Your local article library could not be opened. Check browser storage permissions.', contents:n=>'Contents · '+n+(n===1?' section':' sections'), pastEnd:'Read next', about:'Source paper',
    remove:'Remove from device', confirmRemove:'Remove this article, its conversations, likes and bookmarks from this device?', stay:'Keep article', removed:'Article removed',
    nav:'Feed navigation', search:'Search', placeholder:'Search papers, authors or topics', menu:'CiteTok menu',
    prevPost:'Previous paper', nextPost:'Next paper', noMatches:'No matching papers', tryAnother:'Try another term or clear the search.', clear:'Clear search',
    noLikes:'No liked papers yet', noSaves:'No bookmarks yet', count:n=>n+(n===1?' article':' articles'), infoTitle:'CiteTok · Paper feed'
  }
};

const paths = {
  chat:'<path d="M20.5 11.5c0 4.4-3.8 7.6-8.5 7.6-1.3 0-2.6-.2-3.7-.7l-4.5 1.4 1.3-4a7.1 7.1 0 0 1-1.6-4.3C3.5 7.2 7.3 4 12 4s8.5 3.2 8.5 7.5Z"/><path d="M8.5 10h7M8.5 13h4"/>',
  shelf:'<path d="m13 2-8 12h6l-1 8 9-13h-6z"/>',
  up:'<path d="m5 14 7-7 7 7"/>', down:'<path d="m5 10 7 7 7-7"/>',
  liked:'<path d="M20.7 4.8c-2.3-2.2-5.8-1.8-7.7.6l-1 1.2-1-1.2C9.1 3 5.6 2.6 3.3 4.8c-2.4 2.3-2.2 6 .1 8.4L12 21l8.6-7.8c2.3-2.4 2.5-6.1.1-8.4Z"/>',
  saved:'<path d="M6 4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17l-6-4-6 4z"/>',
  add:'<path d="M12 5v14M5 12h14"/>', lang:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 1.8"/>',
  download:'<path d="M12 3v12m-4-4 4 4 4-4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  book:'<path d="M4 4.5c3.1-1.1 5.7-.6 8 1.2 2.3-1.8 4.9-2.3 8-1.2v13c-2.7-.8-5.6-.5-8 1.3-2.4-1.8-5.3-2.1-8-1.3zM12 6v12"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>', check:'<path d="m4 12 5 5L20 6"/>'
};
const icon = name => '<svg class="glyph" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
const $ = sel => document.querySelector(sel);
const esc = value => String(value ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const languageKey = 'citetok.language.v1';
const marksKey = 'citetok.library.v1';
function readPref(key) { try { return localStorage.getItem(key); } catch { return null; } }
function writePref(key, value) { try { localStorage.setItem(key,value); return true; } catch { return false; } }
function readMarks() {
  try {
    const m = JSON.parse(readPref(marksKey)) || {};
    return {liked:Array.isArray(m.liked)?m.liked:[],saved:Array.isArray(m.saved)?m.saved:[]};
  } catch { return {liked:[],saved:[]}; }
}
const validLang = s => s === 'zh' || s === 'en';
const linkedLang = new URL(location.href).searchParams.get('lang');
if(validLang(linkedLang)) writePref(languageKey,linkedLang);
let lang = [linkedLang, readPref(languageKey), ...(navigator.languages || [navigator.language]).map(s=>s.split('-')[0])].find(validLang) || 'zh';
const t = key => copy[lang][key];
const builtIn = new Map(ARTICLES.map(p=>[p.id,p]));
const userArticles = new Map();
let cacheState = 'cachePrepare', installEvent, timer, lastShelf = 'shelf', previousRoute = '', marks = readMarks();
const main = $('#main');
const search = $('#search-input');
const positions = new Map();
const readingOffsets = new Map();
const positionKey = 'citetok.feed.position.v1';
const progressKey = 'citetok.feed.offset.v1';
const guides = new Map(), analyzing = new Set();
let unmountLongRead;
let initialized = false, autoBusy = false;
const discovery = createDiscovery({
  seedPapers: ARTICLES, getMarks:readMarks, lookup:id=>article(id),
  onChange:() => { if (initialized) updateRecommendations(); },
});
let controller = null;
let visibleIds = [];
let query = '';
let readingShelf = false, feedLang = lang, feedSlot = '';
function positionSlot() { return lastShelf + '\n' + query.trim().toLowerCase(); }
const libraryDB = new Promise((resolve,reject) => {
  const req = indexedDB.open('citetok.articles.v1',1);
  req.onupgradeneeded = () => req.result.createObjectStore('articles',{keyPath:'id'});
  req.onsuccess = () => { req.result.onversionchange=()=>req.result.close(); resolve(req.result); };
  req.onerror = () => reject(req.error);
});
async function storeOp(mode, run) {
  const db = await libraryDB;
  return new Promise((resolve,reject)=>{
    const tx = db.transaction('articles',mode);
    const req = run(tx.objectStore('articles'));
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(tx.error || new Error('Storage aborted'));
    tx.onerror = () => reject(tx.error);
  });
}
function toast(message) {
  clearTimeout(timer); const el=$('#message'); el.textContent=message; el.classList.add('visible');
  timer=setTimeout(()=>{el.classList.remove('visible');el.textContent='';},3100);
}
function route() {
  const h=location.hash.slice(1);
  if(builtIn.has(h)) return {page:'read',id:h};
  if(h.startsWith('/read/')) {
    try { return {page:'read',id:decodeURIComponent(h.slice(6))}; } catch { return {page:'read',id:h.slice(6)}; }
  }
  const tab=h.slice(1);
  return {page:['liked','saved'].includes(tab)?tab:'shelf'};
}
function safeUrl(url) {
  try {const v=new URL(url); return ['https:','http:'].includes(v.protocol)?v.href:null;}catch{return null;}
}
function article(id) {
  const paper=builtIn.get(id);
  if(paper) return {...paper,...paper[lang],locale:lang};
  const candidate = discovery.list().find(p=>p.id===id);
  if (candidate) {
    const note = guides.get(guideKey(id,lang));
    const sections = note ? note.sections.map(s=>({heading:s.heading,paragraphs:s.body.split(/\n\s*\n/),evidence:s.evidence}))
      : [{heading:t('abstract'),paragraphs:[candidate.abstract]}];
    return {...candidate, stage:note?'guide':'abstract', locale:note?lang:candidate.locale,
      title:note?.title || candidate.paperTitle, subtitle:note?t('basedOn'):'', sections,
      analyzing:analyzing.has(guideKey(id,lang)), shortName:candidate.venue || 'Crossref'};
  }
  const p=userArticles.get(id);
  if(!p) return null;
  return {id:p.id, kind:'local', year:new Date(p.createdAt).getFullYear(), paperTitle:p.sourceTitle, source:p.sourceUrl,
    title:p.title, subtitle:p.dek || '', authors:'', topic:p.origin==='manual'?t('local'):t('generated'), locale:p.lang,
    origin:p.origin, sourceExcerpt:p.sourceExcerpt, preview:p.preview,
    sections:p.sections.map(s=>({heading:s.heading,paragraphs:s.body.split(/\n\s*\n/),evidence:s.evidence}))};
}
function minutes(p) {
  const text=p.sections.flatMap(s=>[s.heading,...s.paragraphs]).join(' ');
  return Math.max(1,Math.ceil(p.locale==='zh'?Array.from(text).length/430:text.trim().split(/\s+/).length/215));
}
function withSavedLongRead(p) {
  if (!p?.longReadEvidence) return p;
  const row = guides.get(guideKey('longread-v1/'+p.id,lang));
  if (!row?.sections.length) return p;
  const more = row.sections.map((s,i)=>({
    generated:true,
    heading: i===0 ? [(lang==='zh'?'长版导读':'Long read'),s.heading].filter(Boolean).join(' · ') : s.heading,
    paragraphs: s.body.split(/\n\s*\n/),
  }));
  return {...p, sections:[...p.sections,...more]};
}
const shortName = p => p.shortName || ({infra:'InfraMind',kimi:'Kimi K2.5',avalon:'Avalon-M1',mcpp:'On Time, Within Budget'})[p.kind] || (p.locale==='zh'?'中文':'English');
const cover = p => '<canvas data-art="'+esc(p.kind)+'" aria-hidden="true"></canvas>';
const readPath = id => '#/read/'+encodeURIComponent(id);
const tabPath = tab => tab==='shelf'?'#/':'#/'+tab;
function metadata(p) {
  return '<span class="meta"><span>'+esc(p.topic)+'</span><i></i><span>'+icon('clock')+minutes(p)+' '+t('min')+'</span></span>';
}
function markButton(id, mark, label=false) {
  const on=marks[mark].includes(id), txt = mark==='liked'?(on?t('unlike'):t('like')):(on?t('unsave'):t('save'));
  return '<button type="button" class="'+(label?'label-mark':'icon-button')+'" data-mark="'+mark+'" data-id="'+esc(id)+'" aria-pressed="'+on+'" aria-label="'+esc(txt)+'" title="'+esc(txt)+'">'+icon(mark)+(label?'<span>'+esc(txt)+'</span>':'')+'</button>';
}
function header() {
  const r=route();
  const activeTab=r.page==='read'?lastShelf:r.page;
  document.body.dataset.mode=r.page==='read'?'reader':'feed';
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.body.dataset.lang=lang;
  $('#nav').setAttribute('aria-label',t('nav'));
  $('#nav').innerHTML=['shelf','liked','saved'].map(tab => {
    const current=tab===activeTab?' aria-current="page"':'';
    return `<a href="${tabPath(tab)}"${current}>${icon(tab)}<span>${t(tab)}</span></a>`;
  }).join('');
  const languageButton=icon('lang')+'<span>'+t('lang')+'</span>';
  for(const button of [$('#language-switch'),$('#mobile-language-switch')]) {
    button.innerHTML=languageButton;button.setAttribute('aria-label',t('changeLang'));
  }
  $('#add').innerHTML=icon('add')+'<span>'+t('add')+'</span>';
  $('#add').setAttribute('aria-label',t('add'));
  for (const tab of ['shelf','liked','saved','add']) {
    const button=$('[data-mobile-action="'+tab+'"]');
    button.innerHTML=icon(tab)+'<span>'+t(tab)+'</span>';
    if (tab===activeTab) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  for(const button of [$('#install'),$('[data-mobile-action="install"]')]) button.innerHTML=icon('download')+'<span>'+t('install')+'</span>';
  for(const button of [$('#preferences'),$('[data-mobile-action="preferences"]')]) button.textContent=t('preferences');
  for(const button of document.querySelectorAll('dialog .close')) {
    button.innerHTML=icon('close');button.setAttribute('aria-label',t('close'));
  }
  $('#mobile-menu').setAttribute('aria-label',t('menu'));
  $('#menu-panel').setAttribute('aria-label',t('menu'));
  search.placeholder=t('placeholder'); search.setAttribute('aria-label',t('placeholder'));
  $('#feed-search button').textContent=t('search');
  for (const button of document.querySelectorAll('[data-step]')) {
    const prev=button.dataset.step==='prev';
    button.innerHTML=icon(prev?'up':'down');
    button.setAttribute('aria-label',t(prev?'prevPost':'nextPost'));
  }
  offlineStatus();
}
function offlineStatus() {
  for(const el of [$('#local-state'),$('#mobile-state')]) {
    el.textContent=t(cacheState); el.dataset.ready=String(cacheState==='cacheReady');
  }
}
function allIds() {
  const local=[...userArticles.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt));
  return local.map(p=>p.id).concat([...builtIn.keys()],discovery.list().map(p=>p.id));
}
function papersForTab(tab) {
  const ids=tab==='shelf'?allIds():marks[tab].slice().reverse();
  const list=ids.map(article).filter(Boolean).map(withSavedLongRead);
  const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return list;
  return list.filter(p=>{
    const paper=builtIn.get(p.id);
    const text=[p.title,p.paperTitle,p.subtitle,p.topic,p.authors,p.year,p.venue,...(p.tags||[]),
      paper?.en.title,paper?.zh.title,paper?.en.topic,paper?.zh.topic,
      ...p.sections.flatMap(section=>[section.heading,...section.paragraphs])].join(' ').toLowerCase();
    return terms.every(term=>text.includes(term));
  });
}
function showFeed(tab, requestedId) {
  const papers=papersForTab(tab);
  visibleIds=papers.map(p=>p.id);
  const slot=positionSlot();
  const remembered=positions.get(slot) || (tab==='shelf' && !query && readPref(positionKey));
  feedSlot=lang+'\n'+slot;
  let progress=readingOffsets.get(feedSlot);
  if (!progress && tab==='shelf' && !query) { try {progress=JSON.parse(readPref(progressKey));} catch {} }
  const startId=requestedId || remembered;
  readingShelf = tab==='shelf' && !query;
  feedLang = lang;
  const emptySearch=Boolean(query.trim());
  controller=renderFeed(main,{
    papers,lang,marks,initialId:startId,initialOffset:progress?.id===startId && progress.lang===lang ? progress.offset : 0,
    onAnalyze:id=>generateGuide(id),
    emptyTitle:emptySearch?t('noMatches'):t(tab==='liked'?'noLikes':'noSaves'),
    emptyText:emptySearch?t('tryAnother'):t(tab==='liked'?'emptyLiked':'emptySaved'),
    emptyAction:emptySearch?{href:tabPath(tab),label:t('clear')}:{href:'#/',label:t('browse')},
    onActive(id,index,total) {
      if(id) {
        positions.set(slot,id);
        if(tab==='shelf' && !query) {
          writePref(positionKey,id);
          discovery.markSeen(id);
          queueMicrotask(replenish);
        }
      }
      const counter=$('#feed-counter');
      counter.textContent=total?`${String(index+1).padStart(2,'0')} / ${String(total).padStart(2,'0')}`:'';
      $('[data-step="prev"]').disabled=index<=0;
      $('[data-step="next"]').disabled=index<0 || index>=total-1;
    }
  });
}
function saveProgress() {
  const point = controller?.position();
  if (!point) return;
  const progress = {...point, lang:feedLang};
  readingOffsets.set(feedSlot,progress);
  if (readingShelf) writePref(progressKey,JSON.stringify(progress));
}
window.addEventListener('pagehide',saveProgress);
document.addEventListener('visibilitychange',()=>{
  if (document.hidden) saveProgress();
  else if (initialized) replenish();
});
window.addEventListener('online',()=>{ if (initialized) replenish(); });
// Retry a depleted shelf even when the reader stays on the last article.
window.setInterval(replenish,60000);

function updateRecommendations() {
  if (controller && readingShelf) {
    const additions = discovery.list().filter(p=>!visibleIds.includes(p.id)).map(p=>article(p.id));
    if (additions.length) {
      visibleIds.push(...additions.map(p=>p.id));
      controller.appendPapers(additions);
    }
  }
  void preRead();
}
async function replenish() {
  if (!initialized || document.hidden || !navigator.onLine || route().page!=='shelf' || query) return;
  try { await discovery.refill(); } catch { /* The existing shelf remains readable. */ }
  await preRead();
}
function refreshGuide(id) {
  const r=route(), paper=article(id);
  if (!paper) return;
  if (r.page==='read' && r.id===id) render();
  else controller?.replacePaper(paper);
}
async function generateGuide(id, automatic=false) {
  const candidate=discovery.list().find(p=>p.id===id);
  if (!candidate) return;
  const language=lang, key=guideKey(id,language);
  if (guides.has(key) || analyzing.has(key)) return;
  if (!hasReadingKey()) {
    if (!automatic) openReadingSettings(lang,()=>{ if (hasReadingKey()) void generateGuide(id); },{forGuide:true});
    return;
  }
  if (!navigator.onLine) { if (!automatic) toast(t('offlineHelp')); return; }
  analyzing.add(key);
  let token, painted=false;
  try {
    const claim=await acquireGuide(id,language,automatic);
    if (claim.cached) { guides.set(key,claim.cached); return; }
    if (!claim.token) { if(!automatic && claim.busy)toast(t('elsewhere')); return; }
    token=claim.token;
    if (automatic && (!autoPreRead() || document.hidden)) return;
    refreshGuide(id);
    painted=true;
    const note=await analyzeAbstract(candidate,language);
    const row=await finishGuide(id,language,token,note);
    if (row) {
      guides.set(key,row);
      discovery.rememberQuery(candidate,row.followUpQuery);
      writePref('citetok.guide-update.v1',JSON.stringify([id,language,Date.now()]));
      if (!automatic) toast(t('guideReady'));
    }
    token=null;
  } catch (error) {
    if (!automatic) toast(error.message || t('noStorage'));
  } finally {
    if (token) await finishGuide(id,language,token,null).catch(()=>{});
    analyzing.delete(key);
    if (lang===language && (painted || guides.has(key))) refreshGuide(id);
  }
}
async function preRead() {
  if (autoBusy || !initialized || document.hidden || !navigator.onLine || !autoPreRead() || !hasReadingKey()) return;
  const next = discovery.list().find(p=>!discovery.isSeen(p.id) && !guides.has(guideKey(p.id,lang)) && discovery.stronglyFavors(p));
  if (!next) return;
  autoBusy=true;
  try { await generateGuide(next.id,true); } finally { autoBusy=false; }
}
function readingSection(section, index, pdf) {
  const paragraphs = section.paragraphs.map(text => `<p>${esc(text)}</p>`).join('');
  let reference = '';
  if (pdf && section.locator && Number.isInteger(section.page) && section.page > 0) {
    const url = new URL(pdf);
    url.hash = 'page=' + section.page;
    reference = `<a class="section-source" href="${esc(url.href)}" target="_blank" rel="noopener noreferrer">${esc(section.locator)} · ${esc(t('pdfPage')(section.page))}</a>`;
  } else if (section.evidence) {
    reference = `<details class="section-evidence"><summary>${t('compareExcerpt')}</summary><blockquote>${esc(section.evidence)}</blockquote></details>`;
  }
  return `<section id="section-${index}"><h2>${esc(section.heading)}</h2>${paragraphs}${reference}</section>`;
}
function reader(id) {
  const p=article(id);
  if(!p) return '<section class="empty"><h1>'+t('missing')+'</h1><p>'+t('missingDetail')+'</p><a class="text-link" href="#/">'+t('back')+'</a></section>';
  const link=safeUrl(p.source), ids=allIds(), next=article(ids[(ids.indexOf(id)+1)%ids.length]);
  const pdf=safeUrl(p.pdf);
  const sections=p.sections.map((section,index)=>readingSection(section,index,pdf)).join('');
  const contents=p.sections.map((s,i)=>'<button data-section="'+i+'">'+esc(s.heading)+'</button>').join('');
  const stored = userArticles.get(id);
  const sourceActions = [
    link ? `<a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(link)}">${t('source')}</a>` : '',
    stored?.origin === 'manual' ? `<button class="text-link" type="button" data-compose-from>${t('writeFromSource')}</button>` : '',
  ].join(' ');
  const excerpt = stored?.sourceExcerpt
    ? `<details class="source-excerpt"><summary>${t('viewExcerpt')}</summary><p>${esc(stored.sourceExcerpt)}</p></details>` : '';
  return `<article class="reader">
    <div class="reader-tools"><a class="crumb" href="${tabPath(lastShelf)}">${t('back')}</a>
      <button class="reader-ask" type="button" data-open-paper-chat aria-haspopup="dialog">${icon('chat')} ${t('askPaper')}</button>
      <button class="reader-lang" type="button" aria-label="${t('changeLang')}">${icon('lang')} ${t('lang')}</button></div>
    <div class="reader-top">
      <div class="reader-intro">
        <span class="kicker"><span class="blue-rule"></span>${esc(shortName(p))}</span>
        <h1 lang="${p.locale}">${esc(p.title)}</h1><p class="dek" lang="${p.locale}">${esc(p.subtitle)}</p>${metadata(p)}
      </div>
      <div class="reader-art">${cover(p)}</div>
    </div>
    <div class="reader-bar">
      <span>${esc(p.authors || t('local'))} · ${esc(p.year)}</span>
      <div>${markButton(id,'liked',true)}${markButton(id,'saved',true)}</div>
    </div>
    ${(p.venue || p.tags?.length) ? '<div class="reader-tags">'+[p.venue,...(p.tags||[])].filter(Boolean).map(tag=>'<span>'+esc(tag)+'</span>').join('')+'</div>' : ''}
    ${p.stage==='abstract'?'<button type="button" class="reader-analyze primary" data-analyze '+(p.analyzing?'disabled':'')+'>'+t(p.analyzing?'generating':'analyze')+'</button>':''}
    ${p.longReadEvidence?'<div data-long-read></div>':''}
    <div class="prose-layout">
      <details class="toc" ${matchMedia('(min-width:651px)').matches?'open':''}><summary>${t('contents')(p.sections.length)}</summary><div>${contents}</div></details>
      <div class="prose" lang="${p.locale}">${sections}
        <div class="source"><span class="small-name">${p.kind==='local'?t('localSource'):t('original')}</span>
          <p>${esc(p.paperTitle)}</p><div class="source-actions">${sourceActions}</div>${excerpt}
        </div>
      </div>
    </div>
    <div class="reader-end"><a href="${readPath(next.id)}"><span class="small-name">${t('pastEnd')}</span><strong>${esc(next.title)}</strong></a>
      ${stored ? `<button class="delete-local" data-remove>${t('remove')}</button>` : ''}
    </div>
  </article>`;
}
function render({focus=false,initialId}={}) {
  const r=route();
  unmountLongRead?.();
  unmountLongRead=undefined;
  saveProgress();
  controller?.destroy();
  controller=null;
  if(r.page!=='read') {
    if(lastShelf!==r.page) { query='';search.value=''; }
    lastShelf=r.page;
  }
  header();
  const p=r.page==='read'?article(r.id):null;
  document.title=p?p.title+' · CiteTok':t('infoTitle');
  if(r.page==='read') {
    main.innerHTML=reader(r.id);
    drawCovers(main);
    if (p?.longReadEvidence) {
      const language=lang;
      unmountLongRead=mountLongRead(main.querySelector('[data-long-read]'),p,language,{
        configure:onReturn=>openReadingSettings(language,undefined,{
          forLongRead:true, onClose:()=>{ if (route().id===p.id && lang===language) onReturn(); }
        }),
        onSaved:row=>guides.set(guideKey(row.id,row.lang),row),
      });
    }
    if (p && !positions.has(positionSlot())) positions.set(positionSlot(),r.id);
  } else {
    showFeed(r.page,initialId);
  }
  if(previousRoute!==location.hash) {
    window.scrollTo(0,0);
    if(focus) main.focus({preventScroll:true});
  }
  previousRoute=location.hash;
}
window.addEventListener('hashchange',()=>{
  closePaperChat();
  render({focus:true});
});
window.addEventListener('storage',e=>{
  if (e.key==='citetok.long-read.update.v1' && e.newValue) {
    let change;
    try { change=JSON.parse(e.newValue); } catch { return; }
    if (!Array.isArray(change)) return;
    const [id,language,complete]=change;
    if (!complete || typeof id!=='string' || !id.startsWith('longread-v1/')) return;
    const paperId=id.slice('longread-v1/'.length);
    if (!builtIn.get(paperId)?.longReadEvidence || !validLang(language)) return;
    getSavedGuide(id,language).then(row=>{
      if (!row) return;
      guides.set(guideKey(id,language),row);
      if (controller && language===lang) controller.replacePaper(withSavedLongRead(article(paperId)));
    }).catch(()=>{});
    return;
  }
  if (e.key==='citetok.guide-update.v1' && e.newValue) {
    savedGuides().then(rows=>{
      for(const row of rows)guides.set(guideKey(row.id,row.lang),row);
      const [id,language]=JSON.parse(e.newValue);
      if(language===lang)refreshGuide(id);
    }).catch(()=>{});
    return;
  }
  if(e.key!==marksKey && e.key!==null)return;
  marks=readMarks();
  if(route().page==='shelf' && controller) controller.updateMarks(marks);
  else render();
});
function switchLanguage() {
  closePaperChat();
  lang=lang==='zh'?'en':'zh'; writePref(languageKey,lang);
  const url=new URL(location.href); url.searchParams.set('lang',lang); history.replaceState(null,'',url);
  render();
}
$('#language-switch').onclick=switchLanguage;
const menu=$('#menu-panel');
$('#mobile-menu').onclick=()=>menu.showModal();
menu.onclick=e=>{
  const action=e.target.closest('[data-mobile-action]')?.dataset.mobileAction;
  if(action || e.target===menu || e.target.closest('.close'))menu.close();
  if(action==='language')switchLanguage();
  if(action==='install')$('#install').click();
  if(action==='preferences')$('#preferences').click();
  if(action==='add')$('#add').click();
  if(['shelf','liked','saved'].includes(action))location.hash=tabPath(action);
};
$('#preferences').onclick=()=>openReadingSettings(lang,()=>{ void preRead(); });
function applySearch() {
  const value=search.value.trim();
  if(value===query)return;
  query=value;
  render();
}
search.oninput=e=>{if(!e.isComposing)applySearch();};
search.addEventListener('compositionend',applySearch);
$('#feed-search').onsubmit=e=>{e.preventDefault();applySearch();search.blur();};
$('.feed-steps').onclick=e=>{
  const button=e.target.closest('[data-step]');
  if(button && !button.disabled)controller?.step(button.dataset.step);
};
window.addEventListener('keydown',e=>{
  if(!controller || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.querySelector('dialog[open]'))return;
  if(e.target.closest('input,textarea,select,[contenteditable=true]'))return;
  if(e.key===' ' && e.target.closest('a,button,summary'))return;
  if(controller.scrollByKey(e.key))e.preventDefault();
});
function compose(initialSource) {
  openComposer({lang, initialSource, onSaved:async p=>{
    await storeOp('readwrite',store=>store.add(p));
    userArticles.set(p.id,p);
    lastShelf='shelf'; query=''; search.value='';
    positions.set(positionSlot(),p.id);
    location.hash=readPath(p.id);
  }});
}
$('#add').onclick=()=>compose();
$('.skip').onclick=e=>{e.preventDefault(); main.focus();};
main.onclick=async event=>{
  if (query && event.target.closest('.feed-empty a')) {
    event.preventDefault();search.value='';applySearch();return;
  }
  const readLink=event.target.closest('.post-open');
  if (readLink) positions.set(positionSlot(), readLink.closest('.text-post').dataset.id);
  const btn=event.target.closest('button'); if(!btn) return;
  if(btn.dataset.mark) {
    const {mark,id}=btn.dataset; const updated=readMarks();
    updated[mark]=updated[mark].includes(id)?updated[mark].filter(v=>v!==id):[...updated[mark],id];
    if(!writePref(marksKey,JSON.stringify(updated))){toast(t('noStorage'));return;}
    marks=updated;
    void preRead();
    const r=route();
    if(controller) {
      if(r.page===mark) {
        const index=visibleIds.indexOf(id);
        render({initialId:visibleIds[index+1] || visibleIds[index-1]});
      } else {
        controller.updateMarks(marks);
      }
    } else {
      const replacement=document.createElement('template');
      replacement.innerHTML=markButton(id,mark,btn.classList.contains('label-mark'));
      const fresh=replacement.content.firstElementChild;btn.replaceWith(fresh);fresh.focus({preventScroll:true});
    }
  } else if(btn.classList.contains('reader-lang')) {
    switchLanguage();
  } else if(btn.hasAttribute('data-open-paper-chat')) {
    const {id} = route();
    const paper = withSavedLongRead(article(id)), language = lang;
    if (paper) openPaperChat({
      paper, lang:language,
      onSettings:onReturn=>openReadingSettings(language, undefined, {
        forChat:true,
        onClose:()=>{ if (route().id===id && lang===language) onReturn(); }
      })
    });
  } else if(btn.hasAttribute('data-analyze') && route().page==='read') {
    void generateGuide(route().id);
  } else if(btn.hasAttribute('data-compose-from')) {
    const source = userArticles.get(route().id);
    if (source?.origin === 'manual') {
      compose({sourceTitle:source.sourceTitle,sourceUrl:source.sourceUrl,excerpt:source.sections[0].body});
    }
  } else if(btn.dataset.section!==undefined) {
    if (matchMedia('(max-width:650px)').matches) btn.closest('.toc').open=false;
    document.getElementById('section-'+btn.dataset.section)?.scrollIntoView({block:'start'});
  } else if(btn.hasAttribute('data-remove') && confirm(t('confirmRemove'))) {
    const id=route().id; if(!userArticles.has(id))return;
    try {await storeOp('readwrite',store=>store.delete(id));}catch{toast(t('noStorage'));return;}
    for (const language of ['zh','en']) clearPaperChat(id,language);
    userArticles.delete(id); marks=readMarks();
    for(const k of ['liked','saved']) marks[k]=marks[k].filter(i=>i!==id);
    writePref(marksKey,JSON.stringify(marks));location.hash=tabPath(lastShelf);toast(t('removed'));
  }
};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e;});
window.addEventListener('appinstalled',()=>{installEvent=null;$('#install-panel').close();});
$('#install').onclick=()=>{
  const d=$('#install-panel');d.querySelector('h2').textContent=t('installTitle');
  d.setAttribute('aria-label',t('installTitle'));
  d.querySelector('.install-copy').innerHTML='<h3>'+t('iphone')+'</h3><p>'+t('iphoneHelp')+'</p><h3>'+t('android')+'</h3><p>'+t('androidHelp')+'</p><p class="offline-tip">'+t('offlineHelp')+'</p>'+(installEvent?'<button class="primary" data-install-now>'+t('installNow')+'</button>':'');
  d.showModal();
};
$('#install-panel').onclick=async e=>{
  if(e.target.closest('.close') || e.target===$('#install-panel')) $('#install-panel').close();
  if(e.target.closest('[data-install-now]') && installEvent) {
    const prompt=installEvent; installEvent=null; $('#install-panel').close(); await prompt.prompt();
  }
};
Promise.allSettled([storeOp('readonly',s=>s.getAll()),savedGuides(),discovery.ready]).then(([personal,notes])=>{
  if(personal.status==='fulfilled')for(const p of personal.value)userArticles.set(p.id,p);
  else toast(t('localUnavailable'));
  if(notes.status==='fulfilled')for(const row of notes.value)guides.set(guideKey(row.id,row.lang),row);
  initialized=true;
  render();
});
prepareOffline().then(ok=>{cacheState=ok?'cacheReady':'cacheError';offlineStatus();})
  .catch(()=>{cacheState='cacheError';offlineStatus();});
