'use strict';

document.documentElement.classList.add('js');
const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
const links = [...nav.querySelectorAll('a')];
const sections = links.map(link => document.querySelector(link.hash));
const header = document.querySelector('header');

function toggleMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', chinese
    ? (open ? '关闭菜单' : '打开菜单')
    : (open ? 'Close menu' : 'Open menu'));
}
menu.addEventListener('click', () => {
  const opening = !nav.classList.contains('open');
  toggleMenu(opening);
  if (opening) nav.querySelector('a').focus({preventScroll:true});
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false);
});
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleMenu(false);
});
matchMedia('(max-width:760px)').addEventListener('change', () => toggleMenu(false));

// Keep English in the HTML for visitors without JavaScript. Translate text nodes
// in place so links, embedded icons, focus and the running canvas stay intact.
const language=document.querySelector('.language');
const translations=[];
for (const root of [document,...Array.from(document.querySelectorAll('template'), t=>t.content)]) {
  for (const el of root.querySelectorAll('[data-zh]')) {
    const node=Array.from(el.childNodes).find(n=>n.nodeType===Node.TEXT_NODE && n.data.trim());
    const en=node.data;
    translations.push(zh=>{node.data=zh ? el.dataset.zh : en});
  }
  for (const el of root.querySelectorAll('[data-zh-label]')) {
    const en=el.getAttribute('aria-label');
    translations.push(zh=>{
      const label=zh ? el.dataset.zhLabel : en;
      el.setAttribute('aria-label',label);
      if (el.hasAttribute('title')) el.title=label;
    });
  }
  for (const el of root.querySelectorAll('[data-zh-content]')) {
    const en=el.content;
    translations.push(zh=>{el.content=zh ? el.dataset.zhContent : en});
  }
}

let chinese=false;
const languageKey='zhenchao-language';
function setLanguage(zh) {
  chinese=zh;
  document.documentElement.lang=zh ? 'zh-CN' : 'en';
  for (const update of translations) update(zh);
  for (const bio of document.querySelectorAll('.bio')) {
    bio.hidden=bio.lang!==document.documentElement.lang;
  }
  language.querySelector('span').textContent=zh ? 'EN' : '中文';
  language.lang=zh ? 'en' : 'zh-CN';
  language.setAttribute('aria-label',zh ? 'Switch to English' : '切换到中文');
  document.querySelector('.contacts [role="status"]').textContent='';
  toggleMenu(false);
}
const requestedLanguage=new URLSearchParams(location.search).get('lang');
let preferredLanguage=requestedLanguage;
if (!['zh','en'].includes(preferredLanguage)) {
  try { preferredLanguage=localStorage.getItem(languageKey) } catch {}
}
setLanguage(preferredLanguage==='zh');
language.hidden=false;
language.addEventListener('click',()=>{
  // Hold the section in place even when a translated paragraph takes fewer lines.
  const nearTop=header.offsetHeight+12;
  const anchor=sections.find(section=>section.getBoundingClientRect().bottom>nearTop);
  const previousTop=anchor?.getBoundingClientRect().top;
  setLanguage(!chinese);
  const code=chinese ? 'zh' : 'en';
  try { localStorage.setItem(languageKey,code) } catch {}
  const url=new URL(location.href);
  url.searchParams.set('lang',code);
  history.replaceState(history.state,'',url);
  if (anchor) window.scrollBy({top:anchor.getBoundingClientRect().top-previousTop,behavior:'instant'});
  showCurrentSection();
});

let current = -1;
function showCurrentSection() {
  const line = header.offsetHeight + window.innerHeight * .28;
  let i = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= line) i = index;
  });
  if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) i = sections.length-1;
  if (i === current) return;
  current = i;
  links.forEach((link, index) => {
    if (i === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
showCurrentSection();
window.addEventListener('scroll', showCurrentSection, {passive:true});
window.addEventListener('resize', showCurrentSection);

const dialog = document.querySelector('dialog');
for (const button of document.querySelectorAll('[data-details]')) {
  button.addEventListener('click', () => {
    const detail = document.getElementById(button.dataset.details).content.cloneNode(true);
    dialog.querySelector('.detail').replaceChildren(detail);
    dialog.showModal();
    dialog.scrollTop = 0;
  });
}
dialog.addEventListener('click', e => {
  if (e.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
});

const copy = document.querySelector('.copy');
if (navigator.clipboard?.writeText) {
  copy.hidden = false;
  let timer;
  copy.addEventListener('click', async () => {
    const address = document.querySelector('.address');
    const status = document.querySelector('[role="status"]');
    try {
      await navigator.clipboard.writeText(address.textContent);
      status.textContent = chinese ? '邮箱地址已复制' : 'Copied';
    } catch {
      const selection = window.getSelection();
      selection.selectAllChildren(address);
      status.textContent = chinese ? '已选中邮箱地址，请手动复制。' : 'Email selected. Copy it to your clipboard.';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { status.textContent = '' }, 3000);
  });
}

// Two original illustrations use the same point and curve motifs as the hero.
function drawCovers() {
  const svg = shapes => '<svg viewBox="0 0 640 252" preserveAspectRatio="xMidYMid slice" fill="none" xmlns="http://www.w3.org/2000/svg">' + shapes + '</svg>';
  let ranking = '', reasoning = '';
  for (let i = 0; i < 42; i++) {
    const y = 11*i-94, wave = Math.cos(i*.19);
    const d = 'M-10 '+y+' C166 '+(y+wave*120)+' 216 '+(286-i*3)+' 350 '+(140+wave*52)+' S505 '+(y-65)+' 670 '+(y-37);
    ranking += '<path d="'+d+'" stroke="#94e8ff" stroke-width="1.4" stroke-opacity=".67" stroke-dasharray=".01 5.8" stroke-linecap="round"/>';
    if (i%7===1) ranking += '<path d="'+d+'" stroke="#fff" stroke-width="1.1" stroke-opacity=".84"/>';
  }
  for (let i=0; i<66; i++) {
    const x=75+7.6*i, y=126+39*Math.sin(i*.085);
    const angle = -38+1.85*i;
    reasoning += '<rect x="-114" y="-92" width="228" height="184" rx="46" transform="translate('+x+' '+y+') rotate('+angle+')" stroke="#fff" stroke-opacity="'+(.4+.35*i/65)+'" stroke-width="1.25"/>';
  }
  document.querySelector('.ranking').innerHTML=svg(ranking);
  document.querySelector('.reasoning').innerHTML=svg(reasoning);
}
drawCovers();

// A decorative wireframe of network traffic, independent of the research datasets.
function drawSignal() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox', '0 0 600 340');
  svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  function add(tag, attributes) {
    const el = document.createElementNS(svg.namespaceURI,tag);
    for (const [key,value] of Object.entries(attributes)) el.setAttribute(key, value);
    svg.appendChild(el);
  }
  function point(x, row) {
    const u = x - row*2.9;
    const wave = 18*Math.sin(.019*u+row*.063) + 10*Math.cos(.048*u-row*.052);
    const spike = Math.exp(-(((x-354-(row-18)*3)/47)**2 + ((row-18)/10)**2));
    const y = 118 + row*4.35 + wave - 139*spike;
    return [x, +y.toFixed(1)];
  }
  for (let row=0; row<40; row++) {
    const path = [];
    for (let x=-4; x<=604; x+=4) path.push(point(x,row).join(','));
    add('polyline', {points:path.join(' '), stroke:'currentColor', 'stroke-width':1.35, opacity: .26+.47*row/40});
    for (let x=14+(row%4)*23; x<602; x+=92) {
      const [cx,cy]=point(x,row);
      add('circle', {cx,cy,r:1.45,fill:'currentColor',opacity:.76});
    }
  }
  const [cx,cy]=point(354,18);
  for (const r of [22,13]) add('circle',{cx,cy,r,stroke:'currentColor',opacity:r === 22 ? .35 : .6});
  add('circle',{cx,cy,r:6,fill:'currentColor'});
  document.querySelector('.signal').appendChild(svg);
}
drawSignal();
