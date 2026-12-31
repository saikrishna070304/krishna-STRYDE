export function initDrift() {
  const host = document.getElementById('showcase');
  const root = host.shadowRoot || host.attachShadow({ mode: 'open' });
  if (!root.firstChild) root.append(document.getElementById('drift-template').content.cloneNode(true));
  const HF = (url, width) => (width < 180 ? url.replace('.webp', '-mini.webp') : url);
  const SHOES = [
    {
      key: 'glacier',
      name: 'Glacier',
      url: 'assets/drift-glacier.webp',
      w: 998,
      h: 892,
      bbox: [0, 0, 1, 1],
      isNew: false,
      sheet: true,
    },
    {
      key: 'aqua',
      name: 'Aqua',
      url: 'assets/drift-aqua.webp',
      w: 1054,
      h: 946,
      bbox: [0, 0, 1, 1],
      isNew: true,
      sheet: true,
    },
    {
      key: 'olive',
      name: 'Olive',
      url: 'assets/drift-olive.webp',
      w: 1058,
      h: 942,
      bbox: [0, 0, 1, 1],
      isNew: false,
      sheet: true,
    },
    {
      key: 'volt',
      name: 'Volt',
      url: 'assets/drift-volt.webp',
      w: 1364,
      h: 1152,
      bbox: [0, 0, 1, 1],
      isNew: false,
    },
    {
      key: 'sandstone',
      name: 'Sandstone',
      url: 'assets/drift-sandstone.webp',
      w: 1054,
      h: 938,
      bbox: [0, 0, 1, 1],
      isNew: false,
      sheet: true,
    },
    {
      key: 'ember',
      name: 'Ember',
      url: 'assets/drift-ember.webp',
      w: 1004,
      h: 888,
      bbox: [0, 0, 1, 1],
      isNew: false,
      sheet: true,
    },
    {
      key: 'coral',
      name: 'Coral',
      url: 'assets/drift-coral.webp',
      w: 1006,
      h: 896,
      bbox: [0, 0, 1, 1],
      isNew: true,
      sheet: true,
    },
    {
      key: 'rose',
      name: 'Rose',
      url: 'assets/drift-rose.webp',
      w: 1058,
      h: 944,
      bbox: [0, 0, 1, 1],
      isNew: true,
      sheet: true,
    },
    {
      key: 'burgundy',
      name: 'Burgundy',
      url: 'assets/drift-burgundy.webp',
      w: 1056,
      h: 942,
      bbox: [0, 0, 1, 1],
      isNew: false,
      sheet: true,
    },
    {
      key: 'lavender',
      name: 'Lavender',
      url: 'assets/drift-lavender.webp',
      w: 1008,
      h: 890,
      bbox: [0, 0, 1, 1],
      isNew: false,
      sheet: true,
    },
    {
      key: 'navy',
      name: 'Navy',
      url: 'assets/drift-navy.webp',
      w: 994,
      h: 900,
      bbox: [0, 0, 1, 1],
      isNew: false,
      sheet: true,
    },
    {
      key: 'panda',
      name: 'Panda',
      url: 'assets/drift-panda.webp',
      w: 1054,
      h: 942,
      bbox: [0, 0, 1, 1],
      isNew: true,
      sheet: true,
    },
  ];
  const THEMES = {
    glacier: {
      bgA: '#9AA8BD',
      bgB: '#E2E8F1',
      bgDeep: '#6F7F99',
      glow: '#F2F6FB',
      ink: '#1E2A44',
      sub: '#3E4E6A',
      esp: '#1E2A44',
      gold: '#A9C3E6',
      burnt: '#5E7690',
      tip: '#7FA6D6',
      pale: '#EEF2F8',
      sh: '#1E2A44',
      disc: '#EAF0F7',
      keyInk: '#1E2A44',
      hexS: '#1E2A44',
    },
    aqua: {
      bgA: '#7DB4D6',
      bgB: '#DDEFF8',
      bgDeep: '#4C8DB8',
      glow: '#F0FAFF',
      ink: '#12304A',
      sub: '#2D5470',
      esp: '#12304A',
      gold: '#6FE0DE',
      burnt: '#1E6E74',
      tip: '#3CC1C0',
      pale: '#EAF6FC',
      sh: '#12304A',
      disc: '#E6F4FA',
      keyInk: '#12304A',
      hexS: '#12304A',
    },
    olive: {
      bgA: '#BFAF78',
      bgB: '#EFE6C6',
      bgDeep: '#9A8A50',
      glow: '#FBF6E2',
      ink: '#33300F',
      sub: '#57532A',
      esp: '#33300F',
      gold: '#D9D08A',
      burnt: '#5F6A2E',
      tip: '#A3B04E',
      pale: '#F8F3DE',
      sh: '#3D3510',
      disc: '#F3EEDB',
      keyInk: '#33300F',
      hexS: '#33300F',
    },
    volt: {
      bgA: '#2B2D2A',
      bgB: '#4A4D47',
      bgDeep: '#1A1B19',
      glow: '#5E625A',
      ink: '#F1F0E6',
      sub: '#B9BBAE',
      esp: '#1E1E1E',
      gold: '#C8F04A',
      burnt: '#C8F04A',
      tip: '#C8F04A',
      pale: '#E4F5A8',
      sh: '#000000',
      disc: '#ECEDE6',
      keyInk: '#1E1E1E',
      hexS: '#C8F04A',
    },
    sandstone: {
      bgA: '#D2A47A',
      bgB: '#F4DEC4',
      bgDeep: '#B07E52',
      glow: '#FFF0DE',
      ink: '#3B2416',
      sub: '#6A4630',
      esp: '#3B2416',
      gold: '#E8BE8C',
      burnt: '#7A4A2A',
      tip: '#C98A55',
      pale: '#FBEBDA',
      sh: '#5A3418',
      disc: '#F6ECE2',
      keyInk: '#3B2416',
      hexS: '#3B2416',
    },
    ember: {
      bgA: '#EC8961',
      bgB: '#FBCDAA',
      bgDeep: '#CD5C34',
      glow: '#FFE2C8',
      ink: '#2A1A14',
      sub: '#5A3426',
      esp: '#3A1D0E',
      gold: '#F6A35C',
      burnt: '#C2461A',
      tip: '#FF8A3C',
      pale: '#FCE4D4',
      sh: '#78280E',
      disc: '#F4E9E2',
      keyInk: '#2A1A14',
      hexS: '#3A1D0E',
    },
    coral: {
      bgA: '#E9705F',
      bgB: '#FCCBC0',
      bgDeep: '#C94A3C',
      glow: '#FFE4DC',
      ink: '#4A1410',
      sub: '#7A2C24',
      esp: '#4A1410',
      gold: '#FF9C88',
      burnt: '#B8322A',
      tip: '#FF6F5B',
      pale: '#FDE3DC',
      sh: '#7A1E14',
      disc: '#FAEAE6',
      keyInk: '#4A1410',
      hexS: '#4A1410',
    },
    rose: {
      bgA: '#E99CB1',
      bgB: '#FBDDE6',
      bgDeep: '#CC6F8A',
      glow: '#FFF0F4',
      ink: '#4A1626',
      sub: '#7A3A4E',
      esp: '#4A1626',
      gold: '#F7A9BE',
      burnt: '#D0607A',
      tip: '#E57D98',
      pale: '#FDEAF0',
      sh: '#6E2238',
      disc: '#FBEFF3',
      keyInk: '#4A1626',
      hexS: '#4A1626',
    },
    burgundy: {
      bgA: '#B5586B',
      bgB: '#EDB5C0',
      bgDeep: '#8E3446',
      glow: '#F8DDE3',
      ink: '#3A0E18',
      sub: '#5E2232',
      esp: '#3A0E18',
      gold: '#F3C3C8',
      burnt: '#6E1F2E',
      tip: '#D9707F',
      pale: '#F6DCE1',
      sh: '#4A0E1C',
      disc: '#F6E8EB',
      keyInk: '#3A0E18',
      hexS: '#3A0E18',
    },
    lavender: {
      bgA: '#AA97DD',
      bgB: '#E8DFF8',
      bgDeep: '#8670C4',
      glow: '#F6F1FF',
      ink: '#2A1E52',
      sub: '#4C3E7A',
      esp: '#2A1E52',
      gold: '#C9B8F2',
      burnt: '#6A4FB8',
      tip: '#9A80E0',
      pale: '#F1ECFC',
      sh: '#2A1E52',
      disc: '#F1ECFA',
      keyInk: '#2A1E52',
      hexS: '#2A1E52',
    },
    navy: {
      bgA: '#22305E',
      bgB: '#3E5191',
      bgDeep: '#141D3E',
      glow: '#5468A8',
      ink: '#F4EFE2',
      sub: '#B9C0D8',
      esp: '#1D2C5A',
      gold: '#F4C430',
      burnt: '#F4C430',
      tip: '#F4C430',
      pale: '#F4D35E',
      sh: '#05091A',
      disc: '#E9ECF4',
      keyInk: '#1D2C5A',
      hexS: '#F4C430',
    },
    panda: {
      bgA: '#A9A9A9',
      bgB: '#EFEFEF',
      bgDeep: '#858585',
      glow: '#FFFFFF',
      ink: '#151515',
      sub: '#444444',
      esp: '#151515',
      gold: '#E6E6E6',
      burnt: '#151515',
      tip: '#5A5A5A',
      pale: '#F4F4F4',
      sh: '#111111',
      disc: '#F2F2F2',
      keyInk: '#151515',
      hexS: '#151515',
    },
  };
  function applyTheme(i, instant) {
    const t = THEMES[SHOES[i].key];
    if (!t) return;
    const r = host;
    if (instant || reduce) r.classList.add('notr');
    for (const k in t) r.style.setProperty(k === 'ink' ? '--driftInk' : '--' + k, t[k]);
    document.documentElement.style.setProperty('--wash', t.bgB);
    document.documentElement.style.setProperty('--pop', t.bgA);
    document.documentElement.style.setProperty('--strong', t.esp);
    const m = document.querySelector('meta[name=theme-color]');
    if (m) m.content = t.bgA;
    if (instant || reduce) {
      r.offsetWidth;
      r.classList.remove('notr');
    }
  }
  const START = 5;
  let target = START;
  const stage = root.getElementById('stage');
  let reduce = !motion();
  const $ = (id) => root.getElementById(id);
  const softOut = 'cubic-bezier(.22,1,.36,1)';

  /* giant name: per-letter masked spans */
  const giant = $('giant');
  /* every colourway is its own model */
  const MODELS = {
    glacier: 'Polar Glide',
    aqua: 'Wave Shift',
    olive: 'Moss Trail',
    volt: 'Volt Surge',
    sandstone: 'Dune Pacer',
    ember: 'Aero Drift',
    coral: 'Reef Dash',
    rose: 'Bloom Rise',
    burgundy: 'Ruby Pulse',
    lavender: 'Lilac Float',
    navy: 'Dusk Racer',
    panda: 'Mono Flux',
  };
  const modelOf = (i) => MODELS[SHOES[i].key] || 'Aero Drift';
  let chars = [...giant.querySelectorAll('.w')];
  function buildGiant(name) {
    giant.style.removeProperty('--gk');
    giant.textContent = '';
    giant.setAttribute('aria-label', name);
    name.split(' ').forEach((word, wi) => {
      if (wi) {
        const s = document.createElement('span');
        s.className = 'sp';
        giant.appendChild(s);
      }
      const w = document.createElement('span');
      w.className = 'w';
      [...word].forEach((ch) => {
        const c = document.createElement('span');
        c.className = 'ch';
        c.textContent = ch;
        w.appendChild(c);
      });
      giant.appendChild(w);
    });
    chars = [...giant.querySelectorAll('.ch')];
    fitGiant();
  }
  // Fit long model names once per selection, without measuring the whole stage.
  function fitGiant() {
    const scale = Math.min(
      1,
      ((smallMQ.matches ? 5.35 : 5.3) * parseFloat(getComputedStyle(giant).fontSize)) /
        Math.max(1, giant.scrollWidth),
    );
    giant.style.setProperty('--gk', scale);
  }
  /* old word sinks under its mask letter by letter, then the new word rises in */
  let giantTok = 0;
  function swapGiant(name) {
    const tok = ++giantTok,
      old = chars,
      outStep = 16,
      outDur = 320;
    old.forEach((c, k) => {
      const y = getComputedStyle(c).transform;
      c.getAnimations().forEach((a) => a.cancel());
      c.animate([{ transform: y === 'none' ? 'translateY(0)' : y }, { transform: 'translateY(105%)' }], {
        duration: outDur,
        delay: k * outStep,
        easing: 'cubic-bezier(.5,0,.75,0)',
        fill: 'forwards',
      });
    });
    setTimeout(
      () => {
        if (tok !== giantTok) return;
        buildGiant(name);
        chars.forEach((c, k) =>
          c.animate([{ transform: 'translateY(105%)' }, { transform: 'translateY(0)' }], {
            duration: 820,
            delay: k * 34,
            easing: 'cubic-bezier(.16,1,.3,1)',
            fill: 'backwards',
          }),
        );
      },
      outDur + old.length * outStep,
    );
  }
  function slideText(el, text) {
    el.getAnimations().forEach((a) => a.cancel());
    el.animate(
      [
        { transform: 'translateY(0)', opacity: 1 },
        { transform: 'translateY(-100%)', opacity: 0 },
      ],
      { duration: 260, easing: 'ease-in', fill: 'forwards' },
    ).onfinish = (e) => {
      el.textContent = text;
      e.target.cancel();
      el.animate(
        [
          { transform: 'translateY(100%)', opacity: 0 },
          { transform: 'translateY(0)', opacity: 1 },
        ],
        { duration: 420, easing: softOut },
      );
    };
  }
  function setLabels(i) {
    $('modelName').textContent = modelOf(i);
    $('modelNum').textContent = String(i + 1).padStart(2, '0');
    $('cwName').textContent = SHOES[i].name.toUpperCase();
  }

  /* image placed so the shoe's alpha bbox fills its box */
  function fitImg(s, w, boxAr) {
    const fit = document.createElement('div');
    fit.className = 'fit';
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.src = HF(s.url, w);
    const [x0, y0, x1, y1] = s.bbox,
      bw = x1 - x0,
      bh = y1 - y0;
    img.style.width = 100 / bw + '%';
    img.style.left = (-x0 / bw) * 100 + '%';
    img.style.top = (-y0 / bh) * 100 + '%';
    img.style.height = 100 / bh + '%';
    fit.appendChild(img);
    fit._ar = (bw * s.w) / (bh * s.h);
    /* contain inside a box of another aspect: sole on the box bottom, centred */
    if (boxAr) {
      const ar = fit._ar;
      if (ar >= boxAr) {
        const h = (boxAr / ar) * 100;
        Object.assign(fit.style, { left: 0, width: '100%', height: h + '%', top: 100 - h + '%' });
      } else {
        const wd = (ar / boxAr) * 100;
        Object.assign(fit.style, {
          top: 0,
          height: '100%',
          width: wd + '%',
          left: (100 - wd) / 2 + '%',
        });
      }
    }
    return fit;
  }
  /* sheet shoes share one big image; single cut-outs are smaller */
  const mainW = (s) => (s.sheet ? 3504 : 1600),
    thumbW = (s) => 120;
  function setAvatar(i) {
    const a = $('avatar');
    a.textContent = '';
    const f = fitImg(SHOES[i], thumbW(SHOES[i]));
    f.style.paddingTop = 100 / f._ar + '%';
    a.appendChild(f);
  }

  /* shoes in the stage: one layer per colourway */
  const float = $('shoeFloat');
  const boxAr = SHOES.reduce(
    (m, s) => Math.max(m, ((s.bbox[2] - s.bbox[0]) * s.w) / ((s.bbox[3] - s.bbox[1]) * s.h)),
    0,
  );
  const layers = SHOES.map((s, i) => {
    if (i === START) return $('first-pair');
    const layer = document.createElement('div');
    layer.className = 'shoe';
    layer.style.opacity = 0;
    float.append(layer);
    return layer;
  });

  /* thumbnails */
  const track = $('track');
  const thumbs = SHOES.map((s, i) => {
    const b = document.createElement('button');
    b.className = 'th';
    b.setAttribute('aria-label', s.name + ' colourway');
    const disc = document.createElement('span');
    disc.className = 'disc';
    const mini = document.createElement('span');
    mini.className = 'mini';
    const f = fitImg(s, thumbW(s));
    f.style.paddingTop = 100 / f._ar + '%';
    f.style.position = 'relative';
    mini.appendChild(f);
    disc.appendChild(mini);
    b.appendChild(disc);
    if (s.isNew) {
      const dot = document.createElement('span');
      dot.className = 'dot';
      b.appendChild(dot);
    }
    b.addEventListener('click', () => {
      go(i);
    });
    track.appendChild(b);
    return b;
  });
  setAvatar(START);

  /* pill follows the selected thumb */
  const pill = $('pill');
  const rail = $('rail');
  function placeRail(i, animate) {
    const t = thumbs[i];
    if (!t) return;
    const cs = getComputedStyle(rail),
      view = rail.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const max = Math.max(0, track.scrollWidth - view);
    const off = Math.min(max, Math.max(0, t.offsetLeft + t.offsetWidth / 2 - view / 2));
    if (!animate) {
      track.style.transition = 'none';
      track.style.transform = `translateX(${-off}px)`;
      requestAnimationFrame(() => (track.style.transition = ''));
    } else track.style.transform = `translateX(${-off}px)`;
  }
  function placePill(i, animate) {
    const t = thumbs[i];
    if (!t) return;
    placeRail(i, animate);
    const x = t.offsetLeft + t.offsetWidth / 2 - pill.offsetWidth / 2;
    const from = pill.style.transform;
    pill.getAnimations().forEach((a) => a.cancel());
    if (from && animate && !reduce)
      pill.animate([{ transform: from }, { transform: `translateX(${x}px)` }], {
        duration: 650,
        easing: softOut,
      });
    pill.style.transform = `translateX(${x}px)`;
  }

  /* ---------- colourway switch ---------- */
  /* old shoe leaves completely before the new one enters (no cross-fade overlap) */
  const OUT_MS = 380,
    IN_MS = 820;
  let cur = START,
    busy = false,
    queued = null;
  function setOn(i) {
    thumbs.forEach((t, k) => t.classList.toggle('on', k === i));
  }
  function go(i) {
    i = (i + SHOES.length) % SHOES.length;
    target = i;
    if (i === cur && !busy) return;
    if (i === cur) {
      queued = null;
      return;
    }
    if (busy) {
      queued = i;
      return;
    }
    busy = true;
    const dir = i > cur ? 1 : -1;
    const from = layers[cur],
      to = layers[i];
    cur = i;
    if (!to.firstChild) to.appendChild(fitImg(SHOES[i], mainW(SHOES[i]), boxAr));
    setOn(i);
    placePill(i, !reduce);
    applyTheme(i);
    setAvatar(i);
    sync();
    const name = $('cwName');
    if (reduce) {
      from.style.opacity = 0;
      to.style.opacity = 1;
      setLabels(i);
      buildGiant(modelOf(i));
      busy = false;
      return;
    }
    from.animate(
      [
        { transform: 'translateX(0) rotate(0deg)', opacity: 1 },
        { transform: `translateX(${-dir * 34}%) rotate(${-dir * 7}deg)`, opacity: 0 },
      ],
      { duration: OUT_MS, easing: 'cubic-bezier(.45,0,.55,1)', fill: 'forwards' },
    ).onfinish = () => {
      from.style.opacity = 0;
      from.getAnimations().forEach((a) => a.cancel());
    };
    to.style.opacity = 0;
    const inA = to.animate(
      [
        { transform: `translateX(${dir * 34}%) rotate(${dir * 7}deg)`, opacity: 0 },
        { transform: 'translateX(0) rotate(0deg)', opacity: 1 },
      ],
      { duration: IN_MS, delay: OUT_MS, easing: softOut, fill: 'both' },
    );
    inA.onfinish = () => {
      to.style.opacity = 1;
      inA.cancel();
      busy = false;
      if (queued !== null) {
        const q = queued;
        queued = null;
        go(q);
      }
    };
    /* new model name: giant word swaps letter by letter, title, number and colourway slide */
    swapGiant(modelOf(i));
    slideText(name, SHOES[i].name.toUpperCase());
    slideText($('modelName'), modelOf(i));
    slideText($('modelNum'), String(i + 1).padStart(2, '0'));

    /* shadow breathes with the swap */
    $('shadow').animate([{ opacity: 1 }, { opacity: 0.35, offset: 0.45 }, { opacity: 1 }], {
      duration: 1100,
      easing: 'ease-in-out',
    });
  }
  function nudge(d) {
    const n = Math.min(SHOES.length - 1, Math.max(0, target + d));
    if (n !== target) go(n);
  }
  $('prev').addEventListener('click', () => {
    nudge(-1);
  });
  $('next').addEventListener('click', () => {
    nudge(1);
  });
  addEventListener('keydown', (e) => {
    if (
      panel.open ||
      host.hidden ||
      e.altKey ||
      e.ctrlKey ||
      e.metaKey ||
      host.getBoundingClientRect().bottom < 160 ||
      e.repeat
    )
      return;
    if (e.key.toLowerCase() === 'x') actions.guide();
    if (e.key.toLowerCase() === 'y') wish();
    if (e.key === 'ArrowRight') {
      nudge(1);
    } else if (e.key === 'ArrowLeft') {
      nudge(-1);
    } else if (e.key.toLowerCase() === 'b') addToBag();
  });
  /* swipe */
  let sx = null,
    sy = null;
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') {
      sx = e.clientX;
      sy = e.clientY;
    }
  });
  stage.addEventListener('pointerup', (e) => {
    if (sx === null) return;
    const dx = e.clientX - sx,
      dy = e.clientY - sy;
    sx = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      nudge(dx < 0 ? 1 : -1);
    }
  });

  const smallMQ = matchMedia('(max-width:820px), (max-aspect-ratio:1/1)');

  function active() {
    return byId('drift-' + SHOES[cur].key);
  }
  function addToBag() {
    const p = active();
    if (!p) return notice('This colour is unavailable');
    rememberProduct(p.id);
    showProduct(p.id);
  }
  function wish() {
    const p = active();
    if (!p) return;
    favorites = favorites.includes(p.id) ? favorites.filter((x) => x !== p.id) : [...favorites, p.id];
    persist();
    renderPicks();
    notice(favorites.includes(p.id) ? 'Saved to wishlist' : 'Removed from wishlist');
  }
  function sync() {
    const p = active(),
      saved = favorites.includes(p?.id);
    $('cost').textContent = p ? 'Add to bag · ' + money(p.price) : 'Unavailable';
    $('badge').textContent = bagCount();
    $('badge').hidden = !bagCount();
    root.querySelector('.a-wish').setAttribute('aria-pressed', saved);
    $('wishText').textContent = saved ? 'Saved' : 'Wishlist';
    thumbs.forEach((b, k) => b.setAttribute('aria-pressed', k === cur));
  }
  window.refreshDrift = sync;
  $('bagBtn').onclick = addToBag;
  $('shoeWrap').onclick = addToBag;
  root.querySelector('.ship').onclick = () => (location.hash = 'shop/Running');
  root.querySelector('.a-size').onclick = actions.guide;
  root.querySelector('.a-wish').onclick = wish;
  if ('ResizeObserver' in window)
    new ResizeObserver(() => {
      if (host.clientWidth) {
        placePill(cur, false);
      }
    }).observe(host);
  sync();
  const toggle = document.getElementById('motion');
  function setMotion(off) {
    reduce = off;
    document.documentElement.classList.toggle('still', off);
    host.classList.toggle('paused', off);
    toggle.innerHTML =
      '<svg width="15" height="15" aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="' +
      (off ? 'M5 2L18 10L5 18Z' : 'M4 3h4v14H4zM12 3h4v14h-4z') +
      '"/></svg>';
    toggle.setAttribute('aria-label', off ? 'Enable animation' : 'Pause animation');
    if (off) {
      for (const a of root.getAnimations())
        try {
          a.finish();
        } catch {}
      float.style.rotate = 'none';
    }
  }
  toggle.onclick = () => {
    setMotion(!reduce);
    try {
      localStorage.setItem('stryde:still', String(reduce));
    } catch {}
  };
  try {
    reduce = reduce || localStorage.getItem('stryde:still') === 'true';
  } catch {}
  setMotion(reduce);
  // CSS handles the idle float. Pointer motion updates the 3D tilt only on demand.
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    host.onpointermove = (e) => {
      if (reduce) return;
      const x = e.clientX / window.innerWidth - 0.5,
        y = e.clientY / window.innerHeight - 0.5;
      float.style.rotate = `${-y} ${x} 0 ${Math.hypot(x, y) * 16}deg`;
    };
    host.onpointerleave = () => {
      float.style.rotate = 'none';
    };
  }
  setOn(START);
  if (!('ResizeObserver' in window)) placePill(START, false);

  addEventListener('resize', () => placePill(cur, false));
}
