'use strict';
const $ = (selector,scope=document) => scope.querySelector(selector);
const $$ = (selector,scope=document) => [...scope.querySelectorAll(selector)];
const panel = $('#panel');
const shop = $('#shop');
const storageKey = 'shoooz:store-v2';
let bag = [], favorites = [], express = false;
let slide = 0, department = '', mode = '', returnTo = '', query = '', current = null, size = '';
let noticeTimer;
function readStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey)) || {};
    favorites = (saved.favorites || []).filter(id=>byId(id));
    bag = (saved.bag || []).filter(line=>byId(line.id)?.sizes.includes(line.size) && Number.isSafeInteger(line.qty) && line.qty > 0);
  } catch {
    // Browsers with local storage disabled can still use the in-memory cart.
  }
}
function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify({bag, favorites}));
  } catch {
    notice('Storage unavailable. Changes will last until you reload.');
  }
  updateIndicators();
}
function bagCount() {
  return bag.reduce((sum,line)=>sum+line.qty,0);
}
function subtotal() {
  return bag.reduce((sum,line)=>sum+line.qty*byId(line.id).price,0);
}
function updateIndicators() {
  const count = bagCount();
  $('.bag b').textContent = count;
  $('.bag').setAttribute('aria-label', `Shopping bag, ${count} ${count===1?'item':'items'}`);
  $('.wishlist i').hidden = !favorites.length;
  $$('[data-favorite]').forEach(button=>{
    const p = byId(button.dataset.favorite);
    const saved = favorites.includes(p.id);
    button.setAttribute('aria-pressed',saved);
    button.setAttribute('aria-label',`${saved?'Remove':'Save'} ${p.name} in ${p.color} ${saved?'from':'to'} wishlist`);
  });
}
function notice(message) {
  clearTimeout(noticeTimer);
  $('#status').textContent = message;
  noticeTimer = setTimeout(()=>$('#status').textContent='',2200);
}
function showSlide(index) {
  slide = (index + campaigns.length) % campaigns.length;
  $$('.campaign').forEach((image,i)=>{
    image.classList.toggle('active',i===slide);
    image.setAttribute('aria-hidden',i!==slide);
  });
  $('.hero-copy').innerHTML = heroText(campaigns[slide]);
  $('.progress span').textContent = '0'+(slide+1);
  $('.track div').style.transform = `translateX(${slide*100}%)`;
}
function route() {
  if (location.hash === '#main') return;
  panel.close();
  const [,section,category] = location.hash.match(/^#(shop)(?:\/(\w+))?$/) || [];
  department = departments.includes(category) ? category : '';
  const service=['#login','#returns','#payments','#refunds'].includes(location.hash);
  $('#service').hidden=!service;
  const shopping = section === 'shop';
  $$('.hero,#trending,#categories,#picks').forEach(el=>el.hidden=shopping||service);
  shop.hidden = !shopping;
  $$('nav a').forEach(a=>{
    if (shopping && a.hash === location.hash) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  });
  if(service){renderService(location.hash.slice(1));window.scrollTo(0,0);return}
  if (shopping) {
    document.title = (department || 'Shop All') + ' | SHOOOZ';
    shop.innerHTML = catalogView(department);
    filterCatalog();
  } else {
    document.title = 'SHOOOZ — Running, Sportstyle & Performance';
    if (location.hash === '#cart') showBag();
  }
  window.scrollTo(0,0);
  if (['#contact','#categories','#trending'].includes(location.hash)) $(location.hash).scrollIntoView();
}
function filterCatalog() {
  const selected = $('#size-filter').value;
  const price = $('#price').value;
  const sort = $('#sort').value;
  const colour=$('#colour').value.toLowerCase();
  const filtered = products.filter(p=>(!department || p.department===department)
    && (!selected || p.sizes.includes(selected))
    && (!colour || p.color.toLowerCase().replace('gray','grey').includes(colour))
    && (!price || (p.price<400000 ? 'low' : p.price<800000 ? 'mid' : 'high')===price));
  if (sort === 'low') filtered.sort((a,b)=>a.price-b.price);
  if (sort === 'high') filtered.sort((a,b)=>b.price-a.price);
  if (sort === 'new') filtered.sort((a,b)=>Number(b.badge==='New')-Number(a.badge==='New'));
  const unique=[...new Map(filtered.slice().reverse().map(p=>[p.name,p])).values()].reverse();
  $('.result-count').textContent = `${unique.length} styles · ${filtered.length} variants`;
  $('.grid',shop).innerHTML = unique.map(card).join('') ||
    '<div class="empty"><p>No products match these filters.</p><button class="link" data-action="reset">Clear filters</button></div>';
  updateIndicators();
}

function openPanel(name, html, focus = '.close') {
  mode = name;
  panel.className = name === 'product' ? 'product' : 'drawer';
  panel.innerHTML = html;
  if (!panel.open) panel.showModal();
  panel.scrollTop = 0;
  $(focus,panel)?.focus({preventScroll:true});
}
function showProduct(id, preserveSize=false) {
  if (mode !== 'product' && mode !== 'guide') returnTo = ['wishlist','search'].includes(mode) ? mode : '';
  const next = byId(id);
  if (!preserveSize && next.name !== current?.name) size='';
  current = next;
  openPanel('product',productView(current,returnTo));
  if (size) $('[data-size="'+size+'"]',panel).setAttribute('aria-pressed',true);
  updateIndicators();
}
function showFavorites() {
  openPanel('wishlist',panelTitle(`Wishlist (${favorites.length})`) +
    (favorites.length ? `<div class="rows">${favorites.map(id=>listItem(byId(id),heart(byId(id)))).join('')}</div>` : empty('Save your favorites with the heart icon.','heart')));
  updateIndicators();
}
function showSearch(restore = false) {
  if (!restore) query = '';
  openPanel('search',panelTitle('Search') +
    `<label class="search-box">${icon('search')}<input type="search" aria-label="Search products" placeholder="Search shoes, apparel, colours…" autocomplete="off"></label>
    <div class="rows"><h3 role="status"></h3><div class="results"></div></div>`,'input');
  $('input',panel).value = query;
  searchResults();
}
function searchResults() {
  const normalized = value => value.toLowerCase().replace(/[^a-z0-9]/g,'');
  const terms = query.trim().split(/\s+/).map(normalized);
  const matches = query.trim() ? products.filter(p=>{
    const text = normalized([p.brand,p.name,p.department,p.color,p.badge,p.apparel?'clothing':'shoes sneakers'].join(' '));
    return terms.every(term=>text.includes(term));
  }) : highlights();
  $('h3',panel).textContent = !query.trim() ? 'Trending now' : `${matches.length} ${matches.length===1?'result':'results'}`;
  $('.results',panel).innerHTML = matches.map(p=>listItem(p)).join('') || '<p>Try another name, category or color.</p>';
  $('.rows',panel).scrollTop = 0;
}
function showBag(checkout = false, focus) {
  openPanel(checkout && bag.length ? 'checkout' : 'bag', bagView(checkout && bag.length>0), focus);
}
function updateLine({line,change}) {
  if (change === 'remove') bag.splice(Number(line),1);
  else if (change==='1' && limitReached(bag[line].id)){
    panelMessage('No more units available.'); return;
  }
  else bag[line].qty = Math.max(1, bag[line].qty+Number(change));
  persist();
  const top = $('.rows',panel).scrollTop;
  showBag(false,`[data-line="${line}"][data-change="${change}"]:enabled`);
  if ($('.rows',panel)) $('.rows',panel).scrollTop = top;
  if (document.activeElement === document.body || document.activeElement === panel) $('.close',panel).focus();
}
function addItem() {
  if (!size) {
    $('.error',panel).textContent='Choose a size to add this item.';
    $('[data-size]',panel).focus();
    return;
  }
  if (limitReached(current.id)){
    $('.error').textContent='No more units available.';return;
  }
  const line = bag.find(item=>item.id===current.id && item.size===size);
  if (line) line.qty++;
  else bag.push({id:current.id,size,qty:1});
  persist();
  showBag();
}
const actions = {
  prev:()=>showSlide(slide-1), next:()=>showSlide(slide+1),
  menu:()=>openPanel('menu',panelTitle('Menu')+`<nav class="mobile-links">${navigation}</nav>`),
  close:()=>panel.close(), search:()=>showSearch(), wishlist:showFavorites,
  bag:()=>showBag(), add:addItem, checkout:startCheckout,
  confirm:placeOrder, account:openAccount, reset:route,
  guide:()=>openPanel('guide',panelTitle('Size guide',!!current) + sizeGuide(current?.apparel)),
  return:()=>{
    if (mode === 'checkout') showBag();
    else if (mode === 'guide') showProduct(current.id,true);
    else if (returnTo === 'wishlist') showFavorites();
    else showSearch(true);
  }
};
document.addEventListener('click',event=>{
  const button = event.target.closest('button,a');
  if (!button) return;
  if(button.matches('a[href^="#"]') && panel.open)panel.close();
  if (button.tagName==='A') {
    if (panel.open) panel.close();
    if (button.hash && button.hash === location.hash) route();
    return;
  }
  const data = button.dataset;
  if (data.action) actions[data.action]?.();
  if(data.swatch){
    const box=button.closest('.card');
    const replacement=document.createElement('template');
    replacement.innerHTML=card(byId(data.swatch));
    const next=replacement.content.firstElementChild;
    box.replaceWith(next);
    $('[data-swatch][aria-pressed=true]',next)?.focus({preventScroll:true});
    updateIndicators();return;
  }
  if (data.product) { rememberProduct(data.product); showProduct(data.product); }
  if (data.guide) {
    $('.guide').outerHTML = sizeGuide(data.guide==='apparel');
    $('[data-guide="'+data.guide+'"]').focus();
  }
  if (data.favorite) {
    const saved = favorites.includes(data.favorite);
    favorites = saved ? favorites.filter(id=>id!==data.favorite) : [...favorites,data.favorite];
    persist();
    renderPicks();
    if (mode==='wishlist') showFavorites();
    if (!panel.open) notice(saved ? 'Removed from wishlist' : 'Saved to wishlist');
  }
  if (data.size) {
    size=data.size;
    $$('[data-size]').forEach(b=>b.setAttribute('aria-pressed',b===button));
    $('.error').textContent='';
  }
  if (data.side) {
    $('#product-photo').src = photo(current,data.side==='1');
    $$('[data-side]').forEach(b=>b.setAttribute('aria-pressed',b===button));
  }
  if (data.change) updateLine(data);
});
panel.addEventListener('input',event=>{
  if (event.target.type==='search') { query=event.target.value; searchResults(); }
  if (event.target.name==='delivery') {
    saveDraft();
    express = event.target.value==='express';
    const top = $('.rows',panel).scrollTop;
    showBag(true,'input:checked');
    $('.rows',panel).scrollTop=top;
  }
});
panel.addEventListener('click',event=>{
  if (event.target!==panel) return;
  const r=panel.getBoundingClientRect();
  if (event.clientX<r.left || event.clientX>r.right || event.clientY<r.top || event.clientY>r.bottom) panel.close();
});
panel.addEventListener('close',()=>{
  if (panel.open) return;
  mode=''; size=''; current=null; returnTo='';
  panel.replaceChildren();
});
shop.addEventListener('change',filterCatalog);
window.addEventListener('hashchange',route);
window.addEventListener('storage',e=>{
  if(e.key!==storageKey) return;
  readStore(); updateIndicators();
  if (mode==='wishlist') showFavorites();
  if (mode==='bag'||mode==='checkout') showBag(mode==='checkout');
});
let swipe;
$('.hero').addEventListener('touchstart',e=>{swipe=e.touches[0];},{passive:true});
$('.hero').addEventListener('touchend',e=>{
  if (!swipe) return;
  const dx=e.changedTouches[0].clientX-swipe.clientX;
  if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-swipe.clientY)) showSlide(slide-Math.sign(dx));
  swipe=null;
});

function renderStore(){
readStore();
$('#header').innerHTML=header();
$('#contact').innerHTML=footer();
$('.hero-bar').innerHTML=heroControls();
$('#trending').innerHTML=`<div class="section-heading"><h2>Trending Now</h2><a href="#shop">View All ${icon('arrow')}</a></div>
  <div class="grid">${highlights().map(card).join('')}</div>`;
$('#categories').innerHTML=categoryTiles();
showSlide(0);
updateIndicators();
route();
renderPicks();
}
launchStore();

// A populated search field can swallow Escape before the dialog handles it.
panel.addEventListener('keydown',event=>{
  if (event.key === 'Escape' && !event.isComposing) {
    event.preventDefault();
    panel.close();
  }
});
