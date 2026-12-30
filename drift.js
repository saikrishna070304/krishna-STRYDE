
(() => {
const host=document.getElementById('showcase');
const root=host.attachShadow({mode:'open'});
root.append(document.getElementById('drift-template').content.cloneNode(true));
const HF=u=>u;
const SHOES=[{"key": "glacier", "name": "Glacier", "url": "assets/drift-glacier.webp", "w": 998, "h": 892, "bbox": [0, 0, 1, 1], "isNew": false, "sheet": true}, {"key": "aqua", "name": "Aqua", "url": "assets/drift-aqua.webp", "w": 1054, "h": 946, "bbox": [0, 0, 1, 1], "isNew": true, "sheet": true}, {"key": "olive", "name": "Olive", "url": "assets/drift-olive.webp", "w": 1058, "h": 942, "bbox": [0, 0, 1, 1], "isNew": false, "sheet": true}, {"key": "volt", "name": "Volt", "url": "assets/drift-volt.webp", "w": 1364, "h": 1152, "bbox": [0, 0, 1, 1], "isNew": false}, {"key": "sandstone", "name": "Sandstone", "url": "assets/drift-sandstone.webp", "w": 1054, "h": 938, "bbox": [0, 0, 1, 1], "isNew": false, "sheet": true}, {"key": "ember", "name": "Ember", "url": "assets/drift-ember.webp", "w": 1004, "h": 888, "bbox": [0, 0, 1, 1], "isNew": false, "sheet": true}, {"key": "coral", "name": "Coral", "url": "assets/drift-coral.webp", "w": 1006, "h": 896, "bbox": [0, 0, 1, 1], "isNew": true, "sheet": true}, {"key": "rose", "name": "Rose", "url": "assets/drift-rose.webp", "w": 1058, "h": 944, "bbox": [0, 0, 1, 1], "isNew": true, "sheet": true}, {"key": "burgundy", "name": "Burgundy", "url": "assets/drift-burgundy.webp", "w": 1056, "h": 942, "bbox": [0, 0, 1, 1], "isNew": false, "sheet": true}, {"key": "lavender", "name": "Lavender", "url": "assets/drift-lavender.webp", "w": 1008, "h": 890, "bbox": [0, 0, 1, 1], "isNew": false, "sheet": true}, {"key": "navy", "name": "Navy", "url": "assets/drift-navy.webp", "w": 994, "h": 900, "bbox": [0, 0, 1, 1], "isNew": false, "sheet": true}, {"key": "panda", "name": "Panda", "url": "assets/drift-panda.webp", "w": 1054, "h": 942, "bbox": [0, 0, 1, 1], "isNew": true, "sheet": true}];
const THEMES = {"glacier":{"bgA":"#9AA8BD","bgB":"#E2E8F1","bgDeep":"#6F7F99","glow":"#F2F6FB","ink":"#1E2A44","sub":"#3E4E6A","esp":"#1E2A44","gold":"#A9C3E6","burnt":"#5E7690","tip":"#7FA6D6","pale":"#EEF2F8","sh":"#1E2A44","disc":"#EAF0F7","keyInk":"#1E2A44","hexS":"#1E2A44"},"aqua":{"bgA":"#7DB4D6","bgB":"#DDEFF8","bgDeep":"#4C8DB8","glow":"#F0FAFF","ink":"#12304A","sub":"#2D5470","esp":"#12304A","gold":"#6FE0DE","burnt":"#1E6E74","tip":"#3CC1C0","pale":"#EAF6FC","sh":"#12304A","disc":"#E6F4FA","keyInk":"#12304A","hexS":"#12304A"},"olive":{"bgA":"#BFAF78","bgB":"#EFE6C6","bgDeep":"#9A8A50","glow":"#FBF6E2","ink":"#33300F","sub":"#57532A","esp":"#33300F","gold":"#D9D08A","burnt":"#5F6A2E","tip":"#A3B04E","pale":"#F8F3DE","sh":"#3D3510","disc":"#F3EEDB","keyInk":"#33300F","hexS":"#33300F"},"volt":{"bgA":"#2B2D2A","bgB":"#4A4D47","bgDeep":"#1A1B19","glow":"#5E625A","ink":"#F1F0E6","sub":"#B9BBAE","esp":"#1E1E1E","gold":"#C8F04A","burnt":"#C8F04A","tip":"#C8F04A","pale":"#E4F5A8","sh":"#000000","disc":"#ECEDE6","keyInk":"#1E1E1E","hexS":"#C8F04A"},"sandstone":{"bgA":"#D2A47A","bgB":"#F4DEC4","bgDeep":"#B07E52","glow":"#FFF0DE","ink":"#3B2416","sub":"#6A4630","esp":"#3B2416","gold":"#E8BE8C","burnt":"#7A4A2A","tip":"#C98A55","pale":"#FBEBDA","sh":"#5A3418","disc":"#F6ECE2","keyInk":"#3B2416","hexS":"#3B2416"},"ember":{"bgA":"#EC8961","bgB":"#FBCDAA","bgDeep":"#CD5C34","glow":"#FFE2C8","ink":"#2A1A14","sub":"#5A3426","esp":"#3A1D0E","gold":"#F6A35C","burnt":"#C2461A","tip":"#FF8A3C","pale":"#FCE4D4","sh":"#78280E","disc":"#F4E9E2","keyInk":"#2A1A14","hexS":"#3A1D0E"},"coral":{"bgA":"#E9705F","bgB":"#FCCBC0","bgDeep":"#C94A3C","glow":"#FFE4DC","ink":"#4A1410","sub":"#7A2C24","esp":"#4A1410","gold":"#FF9C88","burnt":"#B8322A","tip":"#FF6F5B","pale":"#FDE3DC","sh":"#7A1E14","disc":"#FAEAE6","keyInk":"#4A1410","hexS":"#4A1410"},"rose":{"bgA":"#E99CB1","bgB":"#FBDDE6","bgDeep":"#CC6F8A","glow":"#FFF0F4","ink":"#4A1626","sub":"#7A3A4E","esp":"#4A1626","gold":"#F7A9BE","burnt":"#D0607A","tip":"#E57D98","pale":"#FDEAF0","sh":"#6E2238","disc":"#FBEFF3","keyInk":"#4A1626","hexS":"#4A1626"},"burgundy":{"bgA":"#B5586B","bgB":"#EDB5C0","bgDeep":"#8E3446","glow":"#F8DDE3","ink":"#3A0E18","sub":"#5E2232","esp":"#3A0E18","gold":"#F3C3C8","burnt":"#6E1F2E","tip":"#D9707F","pale":"#F6DCE1","sh":"#4A0E1C","disc":"#F6E8EB","keyInk":"#3A0E18","hexS":"#3A0E18"},"lavender":{"bgA":"#AA97DD","bgB":"#E8DFF8","bgDeep":"#8670C4","glow":"#F6F1FF","ink":"#2A1E52","sub":"#4C3E7A","esp":"#2A1E52","gold":"#C9B8F2","burnt":"#6A4FB8","tip":"#9A80E0","pale":"#F1ECFC","sh":"#2A1E52","disc":"#F1ECFA","keyInk":"#2A1E52","hexS":"#2A1E52"},"navy":{"bgA":"#22305E","bgB":"#3E5191","bgDeep":"#141D3E","glow":"#5468A8","ink":"#F4EFE2","sub":"#B9C0D8","esp":"#1D2C5A","gold":"#F4C430","burnt":"#F4C430","tip":"#F4C430","pale":"#F4D35E","sh":"#05091A","disc":"#E9ECF4","keyInk":"#1D2C5A","hexS":"#F4C430"},"panda":{"bgA":"#A9A9A9","bgB":"#EFEFEF","bgDeep":"#858585","glow":"#FFFFFF","ink":"#151515","sub":"#444444","esp":"#151515","gold":"#E6E6E6","burnt":"#151515","tip":"#5A5A5A","pale":"#F4F4F4","sh":"#111111","disc":"#F2F2F2","keyInk":"#151515","hexS":"#151515"}};
function applyTheme(i, instant) {
  const t = THEMES[SHOES[i].key]; if (!t) return; const r = host;
  if (instant||reduce) r.classList.add('notr');
  for (const k in t) r.style.setProperty(k==='ink'?'--driftInk':'--'+k,t[k]);
  document.documentElement.style.setProperty('--wash',t.bgB);document.documentElement.style.setProperty('--pop',t.bgA);document.documentElement.style.setProperty('--strong',t.esp);
  const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = t.bgA;
  if (instant||reduce) { r.offsetWidth; r.classList.remove('notr'); }
}
const START = 5;let target=START;
const stage = root.getElementById('stage');
let reduce = !motion();
const $ = id => root.getElementById(id);
const softOut = 'cubic-bezier(.22,1,.36,1)';

/* giant name: per-letter masked spans */
const giant = $('giant');
/* every colourway is its own model */
const MODELS = { glacier: 'Polar Glide', aqua: 'Wave Shift', olive: 'Moss Trail', volt: 'Volt Surge', sandstone: 'Dune Pacer', ember: 'Aero Drift',
  coral: 'Reef Dash', rose: 'Bloom Rise', burgundy: 'Ruby Pulse', lavender: 'Lilac Float', navy: 'Dusk Racer', panda: 'Mono Flux' };
const modelOf = i => MODELS[SHOES[i].key] || 'Aero Drift';
let chars = [];
function buildGiant(name) {
  giant.textContent = ''; giant.setAttribute('aria-label', name);
  name.split(' ').forEach((word, wi) => {
    if (wi) { const s = document.createElement('span'); s.className = 'sp'; giant.appendChild(s); }
    const w = document.createElement('span'); w.className = 'w';
    [...word].forEach(ch => { const c = document.createElement('span'); c.className = 'ch'; c.textContent = ch; w.appendChild(c); });
    giant.appendChild(w);
  });
  chars = [...giant.querySelectorAll('.ch')];
  fitGiant();
}
/* every name is scaled to the width of "Aero Drift" (the mockup's word), so none runs under the side panel */
let refEm = 0;
function wordsEm(el) { return el.offsetWidth / parseFloat(getComputedStyle(el).fontSize); }
function measureRef() {
  const k = giant.cloneNode(false); k.removeAttribute('id'); k.style.cssText = 'visibility:hidden;--gk:1';
  'Aero Drift'.split(' ').forEach((w, wi) => { if (wi) { const sp = document.createElement('span'); sp.className = 'sp'; k.appendChild(sp); } const e = document.createElement('span'); e.className = 'w'; e.textContent = w; k.appendChild(e); });
  giant.parentNode.appendChild(k); refEm = wordsEm(k); k.remove();
}
function fitGiant() {
  if (!refEm) return;
  giant.style.setProperty('--gk', 1);
  giant.style.setProperty('--gk', Math.min(1, refEm / wordsEm(giant)).toFixed(4));
}
addEventListener('resize', () => fitGiant());
buildGiant(modelOf(START)); measureRef(); fitGiant();
document.fonts.ready.then(() => { measureRef(); fitGiant(); });
/* old word sinks under its mask letter by letter, then the new word rises in */
let giantTok = 0;
function swapGiant(name) {
  const tok = ++giantTok, old = chars, outStep = 16, outDur = 320;
  old.forEach((c, k) => { const y = getComputedStyle(c).transform; c.getAnimations().forEach(a => a.cancel());
    c.animate([{ transform: y === 'none' ? 'translateY(0)' : y }, { transform: 'translateY(105%)' }], { duration: outDur, delay: k * outStep, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' }); });
  setTimeout(() => {
    if (tok !== giantTok) return;
    buildGiant(name);
    chars.forEach((c, k) => c.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 820, delay: k * 34, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }, outDur + old.length * outStep);
}
function slideText(el, text) {
  el.getAnimations().forEach(a => a.cancel());
  el.animate([{ transform: 'translateY(0)', opacity: 1 }, { transform: 'translateY(-100%)', opacity: 0 }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = (e) => {
    el.textContent = text; e.target.cancel();
    el.animate([{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'translateY(0)', opacity: 1 }], { duration: 420, easing: softOut });
  };
}
function setLabels(i) { $('modelName').textContent = modelOf(i); $('modelNum').textContent = String(i + 1).padStart(2, '0'); $('cwName').textContent = SHOES[i].name.toUpperCase();  }

/* image placed so the shoe's alpha bbox fills its box */
function fitImg(s, w, boxAr) {
  const fit = document.createElement('div'); fit.className = 'fit';
  const img = new Image(); img.alt = ''; img.decoding = 'async'; img.src = HF(s.url, w);
  const [x0, y0, x1, y1] = s.bbox, bw = x1 - x0, bh = y1 - y0;
  img.style.width = (100 / bw) + '%'; img.style.left = (-x0 / bw * 100) + '%';
  img.style.top = (-y0 / bh * 100) + '%'; img.style.height = (100 / bh) + '%';
  fit.appendChild(img); fit._ar = (bw * s.w) / (bh * s.h);
  /* contain inside a box of another aspect: sole on the box bottom, centred */
  if (boxAr) {
    const ar = fit._ar;
    if (ar >= boxAr) { const h = boxAr / ar * 100; Object.assign(fit.style, { left: 0, width: '100%', height: h + '%', top: (100 - h) + '%' }); }
    else { const wd = ar / boxAr * 100; Object.assign(fit.style, { top: 0, height: '100%', width: wd + '%', left: (100 - wd) / 2 + '%' }); }
  }
  return fit;
}
/* sheet shoes share one big image; single cut-outs are smaller */
const mainW = s => s.sheet ? 3504 : 1600, thumbW = s => s.sheet ? 1600 : 420;
function setAvatar(i) { const a = $('avatar'); a.textContent = ''; const f = fitImg(SHOES[i], thumbW(SHOES[i])); f.style.paddingTop = (100 / f._ar) + '%'; a.appendChild(f); }

/* shoes in the stage: one layer per colourway */
const float = $('shoeFloat');
const boxAr = SHOES.reduce((m, s) => Math.max(m, ((s.bbox[2] - s.bbox[0]) * s.w) / ((s.bbox[3] - s.bbox[1]) * s.h)), 0);
const layers = SHOES.map((s, i) => {
  const d = document.createElement('div'); d.className = 'shoe'; d.appendChild(fitImg(s, mainW(s), boxAr));
  d.style.opacity = i === START ? 1 : 0; float.appendChild(d); return d;
});
/* box aspect from the first shoe so every colourway lands on the same spot */
$('shoeWrap').style.height = 'calc(var(--sw) / ' + boxAr.toFixed(4) + ')';

/* thumbnails */
const track = $('track');
const thumbs = SHOES.map((s, i) => {
  const b = document.createElement('button'); b.className = 'th'; b.setAttribute('aria-label', s.name + ' colourway');
  const disc = document.createElement('span'); disc.className = 'disc';
  const mini = document.createElement('span'); mini.className = 'mini';
  const f = fitImg(s, thumbW(s)); f.style.paddingTop = (100 / f._ar) + '%'; f.style.position = 'relative'; mini.appendChild(f);
  disc.appendChild(mini); b.appendChild(disc);
  if (s.isNew) { const dot = document.createElement('span'); dot.className = 'dot'; b.appendChild(dot); }
  b.addEventListener('click', () => { stopAuto(); go(i); });
  track.appendChild(b); return b;
});
setAvatar(START);

/* pill follows the selected thumb */
const pill = $('pill');
const rail = $('rail');
function placeRail(i, animate) {
  const t = thumbs[i]; if (!t) return;
  const cs = getComputedStyle(rail), view = rail.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
  const max = Math.max(0, track.scrollWidth - view);
  const off = Math.min(max, Math.max(0, t.offsetLeft + t.offsetWidth / 2 - view / 2));
  if (!animate) { track.style.transition = 'none'; track.style.transform = `translateX(${-off}px)`; track.offsetWidth; track.style.transition = ''; }
  else track.style.transform = `translateX(${-off}px)`;
}
function placePill(i, animate) {
  const t = thumbs[i]; if (!t) return;
  placeRail(i, animate);
  const x = t.offsetLeft + t.offsetWidth / 2 - pill.offsetWidth / 2;
  if (animate && !reduce) pill.animate([{ transform: getComputedStyle(pill).transform }, { transform: `translateX(${x}px)` }], { duration: 750, easing: softOut, fill: 'forwards' });
  pill.style.transform = `translateX(${x}px)`;
}

/* ---------- colourway switch ---------- */
/* old shoe leaves completely before the new one enters (no cross-fade overlap) */
const OUT_MS = 380, IN_MS = 820;
let cur = START, busy = false, queued = null;
function setOn(i) { thumbs.forEach((t, k) => t.classList.toggle('on', k === i)); }
function go(i) {
  if(!started)begin();
  i = (i + SHOES.length) % SHOES.length; target = i; if (i === cur && !busy) return;
  if (i === cur) { queued = null; return; }
  if (busy) { queued = i; return; }
  busy = true; const dir = (i > cur) ? 1 : -1; const from = layers[cur], to = layers[i]; cur = i;
  setOn(i); placePill(i, !reduce); applyTheme(i);
  setAvatar(i);sync();
  const name = $('cwName');
  if (reduce) {
    from.style.opacity = 0; to.style.opacity = 1; setLabels(i); buildGiant(modelOf(i)); busy = false; return;
  }
  from.animate([{ transform: 'translateX(0) rotate(0deg)', opacity: 1 }, { transform: `translateX(${-dir * 34}%) rotate(${-dir * 7}deg)`, opacity: 0 }], { duration: OUT_MS, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' }).onfinish = () => { from.style.opacity = 0; from.getAnimations().forEach(a => a.cancel()); };
  to.style.opacity = 0;
  const inA = to.animate([{ transform: `translateX(${dir * 34}%) rotate(${dir * 7}deg)`, opacity: 0 }, { transform: 'translateX(0) rotate(0deg)', opacity: 1 }], { duration: IN_MS, delay: OUT_MS, easing: softOut, fill: 'both' });
  inA.onfinish = () => { to.style.opacity = 1; inA.cancel(); busy = false; if (queued !== null) { const q = queued; queued = null; go(q); } };
  /* new model name: giant word swaps letter by letter, title, number and colourway slide */
  swapGiant(modelOf(i));
  slideText(name, SHOES[i].name.toUpperCase());
  slideText($('modelName'), modelOf(i));
  slideText($('modelNum'), String(i + 1).padStart(2, '0'));

  /* shadow breathes with the swap */
  $('shadow').animate([{ opacity: 1 }, { opacity: .35, offset: .45 }, { opacity: 1 }], { duration: 1100, easing: 'ease-in-out' });
}
function nudge(d) { const n = Math.min(SHOES.length - 1, Math.max(0, target + d)); if (n !== target) go(n); }
$('prev').addEventListener('click', () => { stopAuto(); nudge(-1); });
$('next').addEventListener('click', () => { stopAuto(); nudge(1); });
addEventListener('keydown', e => {
  if(panel.open||host.hidden||e.altKey||e.ctrlKey||e.metaKey||host.getBoundingClientRect().bottom<160||e.repeat)return;
  if(e.key.toLowerCase()==='x')actions.guide();
  if(e.key.toLowerCase()==='y')wish();
  if (e.key === 'ArrowRight') { stopAuto(); nudge(1); }
  else if (e.key === 'ArrowLeft') { stopAuto(); nudge(-1); }
  else if (e.key.toLowerCase() === 'b') addToBag();
});
/* swipe */
let sx = null, sy = null;
stage.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
stage.addEventListener('pointerup', e => { if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { stopAuto(); nudge(dx < 0 ? 1 : -1); } });

const smallMQ=matchMedia('(max-width:820px), (max-aspect-ratio:1/1)');
function stopAuto(){}
function startAuto(){}
function active(){return byId('drift-'+SHOES[cur].key)}
function addToBag(){
 const p=active();if(!p)return notice('This colour is unavailable');
 rememberProduct(p.id);showProduct(p.id);
}
function wish(){
 const p=active();if(!p)return;
 favorites=favorites.includes(p.id)?favorites.filter(x=>x!==p.id):[...favorites,p.id];
 persist();renderPicks();notice(favorites.includes(p.id)?'Saved to wishlist':'Removed from wishlist');
}
function sync(){
 const p=active(),saved=favorites.includes(p?.id);
 $('cost').textContent=p?'Add to bag · '+money(p.price):'Unavailable';
 $('badge').textContent=bagCount();
 $('badge').hidden=!bagCount();
 root.querySelector('.a-wish').setAttribute('aria-pressed',saved);
 $('wishText').textContent=saved?'Saved':'Wishlist';
 thumbs.forEach((b,k)=>b.setAttribute('aria-pressed',k===cur));
}
window.refreshDrift=sync;
$('bagBtn').onclick=addToBag;
$('shoeWrap').onclick=addToBag;
root.querySelector('.ship').onclick=()=>location.hash='shop/Running';
root.querySelector('.a-size').onclick=actions.guide;
root.querySelector('.a-wish').onclick=wish;
new ResizeObserver(()=>{if(host.clientWidth){measureRef();fitGiant();placePill(cur,false)}}).observe(host);
sync();
const toggle=document.getElementById('motion');
function setMotion(off){
 reduce=off;
 document.documentElement.classList.toggle('still',off);
 toggle.innerHTML='<svg width="15" height="15" aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="'+(off?'M5 2L18 10L5 18Z':'M4 3h4v14H4zM12 3h4v14h-4z')+'"/></svg>';
 toggle.setAttribute('aria-label',off?'Enable animation':'Pause animation');
 if(off){for(const a of root.getAnimations())try{a.finish()}catch{}float.style.transform='none'}
}
toggle.onclick=()=>{setMotion(!reduce);try{localStorage.setItem('stryde:still',String(reduce))}catch{}};
try{reduce=reduce||localStorage.getItem('stryde:still')==='true'}catch{}
setMotion(reduce);
const pxEls = [...root.querySelectorAll('.px')].map(el => ({ el, d: +el.dataset.d || 6 }));
let mx = 0, my = 0, tx = 0, ty = 0;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
if (finePointer && !reduce) addEventListener('pointermove', e => { tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1; });
host.addEventListener('mouseleave', () => { tx = 0; ty = 0; });
const unit = () => Math.min(innerWidth / 1440, innerHeight / 900);
let floatOn = false, ft0 = 0;
function loop(now) {
 if(reduce||host.hidden||host.getBoundingClientRect().bottom<0){requestAnimationFrame(loop);return}
  mx += (tx - mx) * .07; my += (ty - my) * .07;
  const u = unit(), small = matchMedia('(max-width:820px), (max-aspect-ratio:1/1)').matches;
  if (!small) pxEls.forEach(({ el, d }) => { el.style.translate = `${(-mx * d * u).toFixed(2)}px ${(-my * d * .6 * u).toFixed(2)}px`; });
  else pxEls.forEach(({ el }) => { el.style.translate = ''; });
  const t = floatOn ? (now - ft0) / 1000 : 0;
  const bob = floatOn && !reduce ? Math.sin(t * Math.PI * 2 / 4.2) : 0;
  float.style.transform = `translate3d(${(mx * 8 * u).toFixed(2)}px, ${(bob * -7 * u).toFixed(2)}px, 0) rotateY(${(mx * 9).toFixed(2)}deg) rotateX(${(-my * 5).toFixed(2)}deg)`;
  $('shadow').style.scale = `${(1 + bob * .05).toFixed(3)} 1`;
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* ---------- load intro: one WAAPI timeline, run once ---------- */
function intro() {
  applyTheme(START, true); setLabels(START);
  setOn(START); placePill(START, false);
  if (reduce) { stage.classList.remove('pre'); floatOn = true;ft0=performance.now(); return; }
  const A = [];
  const fade = (el, delay, dy = 14, dur = 800) => A.push(el.animate([{ opacity: 0, transform: `translateY(${dy * unit()}px)` }, { opacity: 1, transform: 'none' }], { duration: dur, delay, easing: softOut, fill: 'backwards' }));
  chars.forEach((c, k) => A.push(c.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], { duration: 1000, delay: 120 + k * 45, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' })));
  A.push($('shoeWrap').animate([{ opacity: 0, transform: 'translate(-50%,-50%) translateY(-14%) scale(.94) rotate(-4deg)' }, { opacity: 1, offset: .35 }, { opacity: 1, transform: 'translate(-50%,-50%) translateY(1.2%) scale(1.005) rotate(.4deg)', offset: .72 }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: 1500, delay: 380, easing: 'cubic-bezier(.33,1,.68,1)', fill: 'backwards' }));
  A.push($('shadow').animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.5,.6)' }, { opacity: 1, transform: 'translate(-50%,-50%)' }], { duration: 1300, delay: 520, easing: softOut, fill: 'backwards' }));
  fade(root.querySelector('.acct'), 650);
  fade(root.querySelector('.cat'), 720);
  [...root.querySelectorAll('.row')].forEach((r, k) => fade(r, 800 + k * 90, 12));
  fade(root.querySelector('.desc'), 1000);
  fade(root.querySelector('.ship'), 1080);
  [...root.querySelectorAll('.act')].forEach((r, k) => fade(r, 1120 + k * 70, 10));
  const onY = (matchMedia('(max-width:820px), (max-aspect-ratio:1/1)').matches ? -17 : -31) * (smallMQ.matches ? Math.min(innerWidth / 430, innerHeight / 860) / unit() : 1);
  [$('prev'), ...thumbs, $('next')].forEach((t, k) => A.push(t.animate([{ opacity: 0, transform: (t.classList.contains('on') ? `translateY(${onY * unit()}px) ` : '') + 'scale(.55)' }, { opacity: 1, transform: (t.classList.contains('on') ? `translateY(${onY * unit()}px) ` : '') + 'scale(1)' }], { duration: 700, delay: 760 + k * 55, easing: 'cubic-bezier(.34,1.56,.64,1)', fill: 'backwards' })));
  A.push(pill.animate([{ opacity: 0, clipPath: 'inset(60% 0 0 0 round 999px)' }, { opacity: 1, clipPath: 'inset(0 0 0 0 round 999px)' }], { duration: 700, delay: 980, easing: softOut, fill: 'backwards' }));
  stage.classList.remove('pre');
  Promise.allSettled(A.map(a => a.finished)).then(() => { floatOn = true; ft0 = performance.now(); startAuto(); });
}
let started = false;
function begin() { if (started) return; started = true; intro(); }
Promise.race([
  Promise.all([document.fonts.ready, ...[...root.querySelectorAll('img')].filter(i => i.src).slice(0, 4).map(i => i.decode().catch(() => {}))]),
  new Promise(r => setTimeout(r, 2500))
]).then(begin);
setTimeout(begin, 4000); /* failsafe */
addEventListener('resize', () => placePill(cur, false));
})();
