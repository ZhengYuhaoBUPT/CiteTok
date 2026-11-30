import { ARTICLES } from './articles.js';
import { drawCovers } from './artwork.js';
import { openComposer } from './deepseek.js';
import { prepareOffline } from './offline.js';

const copy = {
  zh: {
    shelf:'论文书架', liked:'已点赞', saved:'收藏夹', add:'添加论文', feature:'本期精读', more:'更多文章', read:'阅读导读',
    min:'分钟阅读', library:'我的书架', all:'全部文章', lang:'English', changeLang:'Switch to English', next:'下一篇', back:'返回书架',
    like:'点赞', unlike:'已点赞', save:'收藏', unsave:'已收藏', newText:'我的文章', local:'本机文章', generated:'DeepSeek 导读',
    writeFromSource:'用这段原文生成导读', viewExcerpt:'展开已保存的原文', source:'阅读原论文', original:'原文', localSource:'保存的来源', emptySaved:'还没有收藏。阅读时点书签，下次就能从这里找到它。',
    emptyLiked:'还没有点赞。读到喜欢的文章，点一下心形就能留在这里。', browse:'去书架看看',
    cachePrepare:'正在准备离线书架', cacheReady:'可离线阅读', cacheError:'离线缓存尚未就绪', install:'安装到手机',
    installTitle:'把书架放到手机桌面', iphone:'iPhone 或 iPad', iphoneHelp:'用 Safari 打开本站，点「分享」→「添加到主屏幕」。',
    android:'Android', androidHelp:'用 Chrome 打开本站，点菜单中的「安装应用」或「添加到主屏幕」。',
    offlineHelp:'第一次联网打开后，等页脚显示「可离线阅读」，再断网。生成新导读时需要联网。', installNow:'安装 CiteTok', close:'关闭',
    noStorage:'设备未能保存这次更改。请检查浏览器的存储权限和剩余空间。', missing:'找不到这篇文章', missingDetail:'它可能保存在另一台设备，或已经从本机清除。',
    localUnavailable:'本机文章库无法打开，请检查浏览器的存储权限。', contents:'本文目录', pastEnd:'下一篇文章', about:'关于这篇论文',
    remove:'从本机移除', confirmRemove:'移除这篇文章及它的本地收藏记录？', stay:'保留', removed:'已从本机移除', nav:'书架导航', count:n => n+' 篇', infoTitle:'CiteTok · 论文书架'
  },
  en: {
    shelf:'Reading shelf', liked:'Liked', saved:'Bookmarks', add:'Add a paper', feature:'Featured read', more:'More to read', read:'Read article',
    min:'min read', library:'My library', all:'All articles', lang:'中文', changeLang:'切换为中文', next:'Next read', back:'Back to shelf',
    like:'Like', unlike:'Liked', save:'Bookmark', unsave:'Bookmarked', newText:'My articles', local:'On this device', generated:'DeepSeek reading guide',
    writeFromSource:'Generate a guide from this excerpt', viewExcerpt:'View saved excerpt', source:'Read the paper', original:'Original paper', localSource:'Saved source', emptySaved:'Tap the bookmark on any article to keep it here for later.',
    emptyLiked:'Tap the heart on an article you enjoy to find it here again.', browse:'Browse the shelf',
    cachePrepare:'Preparing offline library', cacheReady:'Available offline', cacheError:'Offline library not ready', install:'Install on phone',
    installTitle:'Keep CiteTok on your home screen', iphone:'iPhone or iPad', iphoneHelp:'Open this site in Safari, tap Share, then Add to Home Screen.',
    android:'Android', androidHelp:'Open this site in Chrome. Choose Install app or Add to home screen from the menu.',
    offlineHelp:'On your first visit, stay online until the footer says “Available offline”. Generating a new guide requires internet.',
    installNow:'Install CiteTok', close:'Close', noStorage:'Your change could not be saved. Check browser storage permissions and available space.',
    missing:'Article not found', missingDetail:'This article may be on another device, or its local copy may have been cleared.',
    localUnavailable:'Your local article library could not be opened. Check browser storage permissions.', contents:'In this article', pastEnd:'Read next', about:'Source paper',
    remove:'Remove from device', confirmRemove:'Remove this article and its library marks from this device?', stay:'Keep article', removed:'Article removed',
    nav:'Library navigation', count:n=>n+(n===1?' article':' articles'), infoTitle:'CiteTok · Reading shelf'
  }
};

const paths = {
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
  if(h.startsWith('/read/')) return {page:'read',id:h.slice(6)};
  const tab=h.slice(1);
  return {page:['liked','saved'].includes(tab)?tab:'shelf'};
}
function safeUrl(url) {
  try {const v=new URL(url); return ['https:','http:'].includes(v.protocol)?v.href:null;}catch{return null;}
}
function article(id) {
  const paper=builtIn.get(id);
  if(paper) return {...paper,...paper[lang],locale:lang};
  const p=userArticles.get(id);
  if(!p) return null;
  return {id:p.id, kind:'local', year:new Date(p.createdAt).getFullYear(), paperTitle:p.sourceTitle, source:p.sourceUrl,
    title:p.title, subtitle:p.dek || '', authors:'', topic:p.origin==='manual'?t('local'):t('generated'), locale:p.lang,
    sections:p.sections.map(s=>({heading:s.heading,paragraphs:s.body.split(/\n\s*\n/)}))};
}
function minutes(p) {
  const text=p.sections.flatMap(s=>[s.heading,...s.paragraphs]).join(' ');
  return Math.max(1,Math.ceil(p.locale==='zh'?Array.from(text).length/430:text.trim().split(/\s+/).length/215));
}
const shortName = p => ({infra:'InfraMind',kimi:'Kimi K2.5',avalon:'Avalon-M1',mcpp:'On Time, Within Budget'})[p.kind] || (p.locale==='zh'?'中文':'English');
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
function card(p) {
  return '<article class="card"><a class="thumb" href="'+readPath(p.id)+'" aria-label="'+esc(p.title)+'">'+cover(p)+'</a><div class="card-note"><span class="small-name">'+esc(shortName(p))+'</span>'+markButton(p.id,'saved')+'</div><h3 lang="'+esc(p.locale)+'"><a href="'+readPath(p.id)+'">'+esc(p.title)+'</a></h3>'+metadata(p)+'</article>';
}
function featured(p) {
  return '<article class="featured"><div class="featured-text"><p class="kicker"><span class="blue-rule"></span>'+t('feature')+' <span class="kicker-div">/</span> '+esc(shortName(p))+'</p><h2><a href="'+readPath(p.id)+'">'+esc(p.title)+'</a></h2><p class="dek">'+esc(p.subtitle)+'</p>'+metadata(p)+'<div class="featured-cta"><a class="primary read" href="'+readPath(p.id)+'">'+icon('book')+t('read')+'</a>'+markButton(p.id,'saved')+'</div></div><a class="hero-art" href="'+readPath(p.id)+'" aria-label="'+esc(p.title)+'">'+cover(p)+'</a></article>';
}
function header() {
  const r=route(); const tab=r.page==='read'?lastShelf:r.page;
  document.documentElement.lang=lang==='zh'?'zh-CN':'en';
  document.body.dataset.lang=lang;
  $('#nav').setAttribute('aria-label',t('nav'));
  $('#nav').innerHTML=['shelf','liked','saved'].map(v=>'<a href="'+tabPath(v)+'"'+(v===tab?' aria-current="page"':'')+'>'+t(v)+'</a>').join('');
  $('#language-switch').innerHTML=icon('lang')+'<span>'+t('lang')+'</span>'; $('#language-switch').setAttribute('aria-label',t('changeLang'));
  $('#add').innerHTML=icon('add')+'<span>'+t('add')+'</span>';
  $('#install').innerHTML=icon('download')+t('install');
  $('#local-state').textContent=t(cacheState); $('#local-state').dataset.ready=String(cacheState==='cacheReady');
  $('#install-panel .close').innerHTML=icon('close'); $('#install-panel .close').setAttribute('aria-label',t('close'));
}
function allIds() { return [...userArticles.values()].sort((a,b)=>b.createdAt.localeCompare(a.createdAt)).map(p=>p.id).concat([...builtIn.keys()]); }
function shelf(tab) {
  const ids=tab==='shelf'?allIds():marks[tab].slice().reverse().filter(id=>article(id));
  const remaining=ids.filter(id=>id!==ARTICLES[0].id);
  const heading='<div class="section-head"><h1>'+t(tab)+'</h1><span>'+copy[lang].count(ids.length)+'</span></div>';
  const grid=list=>'<div class="cards">'+list.map(id=>card(article(id))).join('')+'</div>';
  if(tab==='shelf') return '<div class="shelf">'+heading+featured(article(ARTICLES[0].id))+'<section class="more"><h2>'+t('more')+'</h2>'+grid(remaining)+'</section></div>';
  return '<div class="shelf collection">'+heading+(ids.length?grid(ids):'<div class="empty">'+icon(tab)+'<p>'+t(tab==='liked'?'emptyLiked':'emptySaved')+'</p><a href="#/" class="text-link">'+t('browse')+'</a></div>')+'</div>';
}
function reader(id) {
  const p=article(id);
  if(!p) return '<section class="empty"><h1>'+t('missing')+'</h1><p>'+t('missingDetail')+'</p><a class="text-link" href="#/">'+t('back')+'</a></section>';
  const link=safeUrl(p.source), ids=allIds(), next=article(ids[(ids.indexOf(id)+1)%ids.length]);
  const sections=p.sections.map((s,i)=>'<section id="section-'+i+'"><h2>'+esc(s.heading)+'</h2>'+s.paragraphs.map(txt=>'<p>'+esc(txt)+'</p>').join('')+'</section>').join('');
  const contents=p.sections.map((s,i)=>'<button data-section="'+i+'">'+esc(s.heading)+'</button>').join('');
  const stored = userArticles.get(id);
  const sourceActions = [
    link ? `<a class="text-link" target="_blank" rel="noopener noreferrer" href="${esc(link)}">${t('source')}</a>` : '',
    stored?.origin === 'manual' ? `<button class="text-link" type="button" data-compose-from>${t('writeFromSource')}</button>` : '',
  ].join(' ');
  const excerpt = stored?.sourceExcerpt
    ? `<details class="source-excerpt"><summary>${t('viewExcerpt')}</summary><p>${esc(stored.sourceExcerpt)}</p></details>` : '';
  return `<article class="reader">
    <a class="crumb" href="${tabPath(lastShelf)}">${t('back')}</a>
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
    <div class="prose-layout">
      <aside class="toc"><strong>${t('contents')}</strong>${contents}</aside>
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
function render({focus=false}={}) {
  const r=route(); if(r.page!=='read') lastShelf=r.page;
  header();
  const p=r.page==='read'?article(r.id):null;
  document.title=p?p.title+' · CiteTok':t('infoTitle');
  main.innerHTML=r.page==='read'?reader(r.id):shelf(r.page);
  drawCovers(main);
  if(previousRoute!==location.hash) {
    window.scrollTo(0,0);
    if(focus) main.focus({preventScroll:true});
  }
  previousRoute=location.hash;
}
window.addEventListener('hashchange',()=>render({focus:true}));
window.addEventListener('storage',e=>{if(e.key===marksKey || e.key===null){marks=readMarks();render();}});
$('#language-switch').onclick=()=>{
  lang=lang==='zh'?'en':'zh';writePref(languageKey,lang);
  const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);render();
};
function compose(initialSource) {
  openComposer({lang, initialSource, onSaved:async p=>{
    await storeOp('readwrite',store=>store.add(p));
    userArticles.set(p.id,p);
    location.hash=readPath(p.id);
  }});
}
$('#add').onclick=()=>compose();
$('.skip').onclick=e=>{e.preventDefault(); main.focus();};
main.onclick=async event=>{
  const btn=event.target.closest('button'); if(!btn) return;
  if(btn.dataset.mark) {
    const {mark,id}=btn.dataset; const updated=readMarks();
    updated[mark]=updated[mark].includes(id)?updated[mark].filter(v=>v!==id):[...updated[mark],id];
    if(!writePref(marksKey,JSON.stringify(updated))){toast(t('noStorage'));return;}
    marks=updated;
    const r=route();
    if(r.page==='saved'||r.page==='liked') render(); else {
      const replacement=document.createElement('template');
      replacement.innerHTML=markButton(id,mark,btn.classList.contains('label-mark'));
      const fresh=replacement.content.firstElementChild;btn.replaceWith(fresh);fresh.focus({preventScroll:true});
    }
  } else if(btn.hasAttribute('data-compose-from')) {
    const source = userArticles.get(route().id);
    if (source?.origin === 'manual') {
      compose({sourceTitle:source.sourceTitle,sourceUrl:source.sourceUrl,excerpt:source.sections[0].body});
    }
  } else if(btn.dataset.section!==undefined) {
    document.getElementById('section-'+btn.dataset.section)?.scrollIntoView({block:'start'});
  } else if(btn.hasAttribute('data-remove') && confirm(t('confirmRemove'))) {
    const id=route().id; if(!userArticles.has(id))return;
    try {await storeOp('readwrite',store=>store.delete(id));}catch{toast(t('noStorage'));return;}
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
render();
storeOp('readonly',s=>s.getAll()).then(rows=>{for(const p of rows)userArticles.set(p.id,p);render();}).catch(()=>toast(t('localUnavailable')));
prepareOffline().then(ok=>{cacheState=ok?'cacheReady':'cacheError';header();}).catch(()=>{cacheState='cacheError';header();});
