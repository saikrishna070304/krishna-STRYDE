import { heading } from './discover.js?v=10';
import { mountViewer } from './lazy.js?v=10';

const palette = {
  Vermilion: '#ff4525',
  Ink: '#191c22',
  Chalk: '#f8f5ea',
  Cobalt: '#2254de',
  Lime: '#c2f636',
  Lilac: '#b598f2',
  Sky: '#62cde6',
  Clay: '#c48662',
};
const parts = { upper: 'Upper', sole: 'Midsole', laces: 'Laces', accent: 'Accent' };
const base = { upper: 'Vermilion', sole: 'Chalk', laces: 'Ink', accent: 'Ink', initials: '' };
const key = 'stryde:designs';
let design = { ...base },
  part = 'upper',
  saved = [],
  model = false,
  angle = 24,
  repaint;
try {
  saved =
    JSON.parse(localStorage.getItem(key))
      ?.filter(
        (d) =>
          Object.keys(parts).every((k) => Object.hasOwn(palette, d[k])) &&
          /^[A-Z0-9]{0,3}$/.test(d.initials),
      )
      .slice(0, 8) || [];
} catch {}
function values(d) {
  return Object.fromEntries(Object.keys(parts).map((k) => [k, palette[d[k]]]));
}
// Draw the silhouette and all panels as vectors. Use distinct paint IDs for each thumbnail.
export function shoe(d = base, id = 'shoe') {
  const { upper, sole, laces, accent } = values(d);
  const body =
    'M61 232Q64 206 77 174L74 128Q75 111 88 107Q101 103 119 126Q157 158 231 113L264 68Q272 61 288 75L315 119L432 182Q463 198 532 212Q585 224 585 253Q563 280 443 278L170 276L60 257Z';
  const mid =
    'M46 233Q94 252 197 238Q261 228 345 250Q474 279 586 238L598 251Q597 286 486 307Q422 317 318 303Q263 298 203 310L66 306Q42 291 46 233Z';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 380" role="img" aria-label="STRYDE Arc custom trainer">
    <defs>
      <linearGradient id="${id}shade" x2="0" y2="1"><stop stop-opacity=".15"/><stop offset=".33" stop-color="#fff" stop-opacity=".21"/><stop offset=".7" stop-opacity="0"/><stop offset="1" stop-opacity=".46"/></linearGradient>
      <pattern id="${id}knit" width="7" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(24)"><path d="M1 0v4m3-2v4" stroke="#10151b" stroke-width="1.8" opacity=".26"/></pattern>
      <pattern id="${id}rib" width="6" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><path d="M1 0v5" stroke="#000" opacity=".18"/></pattern>
      <radialGradient id="${id}shadow"><stop stop-opacity=".3"/><stop offset="1" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="317" cy="318" rx="286" ry="18" fill="url(#${id}shadow)"/>
    <path d="M95 150Q46 89 67 82L105 135" fill="none" stroke="${accent}" stroke-width="9"/>
    <path d="M104 122Q144 146 232 100L281 127L134 178Z" fill="#181920"/>
    <path d="${body}" fill="${upper}"/><path d="${body}" fill="url(#${id}knit)"/>
    <path d="M81 125Q95 116 122 142Q170 178 244 117L254 131Q177 194 110 156Z" fill="${upper}"/>
    <path d="M77 166Q155 169 209 246L61 256Z" fill="${upper}"/>
    <path d="M77 166Q155 169 209 246L61 256Z" fill="url(#${id}rib)"/>
    <path d="M78 178Q156 182 188 244M504 207Q478 228 481 261" fill="none" stroke="#111" stroke-opacity=".4" stroke-width="2" stroke-dasharray="5 3"/>
    <path d="M63 211Q166 246 271 208L221 260L61 244Z" fill="${accent}"/>
    <path d="M232 110L275 86L448 190L420 203L314 170L221 143Z" fill="${upper}"/>
    <path d="M232 110L275 86L448 190L420 203L314 170L221 143Z" opacity=".13"/>
    <path d="M161 220L277 151L306 160L216 218ZM235 222L321 167L346 178L284 220ZM301 226L359 183L392 195L344 232Z" fill="${accent}"/>
    <path d="M498 237Q560 219 583 242L580 259L465 269Z" fill="${upper}"/>
    <path d="${body}" fill="url(#${id}shade)"/>
    ${Array.from({ length: 7 }, (_, i) => `<g transform="translate(${248 + 25 * i} ${121 + 11.5 * i})"><circle r="6" fill="#18181b"/><path d="M0 0Q-6 -13 18 -29" fill="none" stroke="${laces}" stroke-width="8" stroke-linecap="round"/><path d="M-2 0Q-8 -13 16 -29" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2"/></g>`).join('')}
    <path d="M57 287L209 291L196 315L71 314ZM313 289L495 285Q553 277 597 248Q607 279 499 311Q411 324 341 310Z" fill="#1a1b1e"/>
    <path d="${mid}" fill="${sole}"/><path d="${mid}" fill="url(#${id}shade)"/>
    <path d="M48 246Q111 261 202 247Q303 238 357 270Q242 247 178 274L74 280Z" fill="${accent}"/>
    <path d="M65 295Q194 295 232 267L370 296Q518 311 591 254Q521 318 372 303Q243 273 182 302Z" opacity=".17"/>
    <path d="M325 255Q476 291 586 246L573 266Q481 302 331 264Z" fill="url(#${id}rib)"/>
    <text x="96" y="268" font-family="Arial,sans-serif" font-size="14" letter-spacing="2" font-style="italic" font-weight="900" fill="${['Ink', 'Cobalt'].includes(d.accent) ? '#fff' : '#111'}">${d.initials || 'STRYDE'}</text>
    </svg>`;
}
function paint() {
  const stage = $('#drawing');
  if (model) {
    if (!stage.querySelector('canvas,.loading-model')) repaint = mountViewer(stage, $('#rotation'));
    repaint(values(design));
  } else {
    repaint = null;
    stage.innerHTML = shoe(design);
    $('#rotation').oninput = null;
  }
  $('#rotation').hidden = !model;
  $('#signature').disabled = model;
  $('#model-toggle').textContent = model ? 'Back to design' : 'Rotate in 3D';
}
function paletteView() {
  $('#parts').innerHTML = Object.entries(parts)
    .map(([k, label]) => `<button data-part="${k}" aria-pressed="${k === part}">${label}</button>`)
    .join('');
  $('#shades').innerHTML = Object.entries(palette)
    .map(
      ([name, v]) =>
        `<button data-paint="${name}" style="--paint:${v}" aria-label="${name}" title="${name}" aria-pressed="${name === design[part]}"></button>`,
    )
    .join('');
  $('#finish').textContent = parts[part] + ' / ' + design[part];
}
function collection() {
  $('#saved').innerHTML =
    saved
      .map(
        (d, i) =>
          `<div><button aria-label="Load design ${i + 1}" data-load="${i}">${shoe(d, 'saved' + i)}</button><button data-delete="${i}" aria-label="Delete design ${i + 1}">${icon('close')}</button></div>`,
      )
      .join('') || '<small>Your saved colourways will appear here on this device.</small>';
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(saved));
  } catch {
    notice('Available in this tab only.');
  }
  collection();
}
export function studio() {
  const encoded = location.hash.split('/')[1];
  if (encoded) {
    const fields = encoded.split('-');
    if (
      fields.length === 5 &&
      fields.slice(0, 4).every((k) => Object.hasOwn(palette, k)) &&
      /^[A-Z0-9]{0,3}$/.test(fields[4])
    ) {
      design = Object.fromEntries(Object.keys(base).map((k, i) => [k, fields[i]]));
      model = false;
    }
  }
  document.title = 'Studio | STRYDE';
  $('#experience').innerHTML =
    heading('Custom series / 01', 'STRYDE Studio') +
    `<div class="designer">
  <div class="workbench"><span>ARC 01 &nbsp; / &nbsp; CONCEPT</span><div id="drawing"></div>
    <div id="rotation" hidden><label>Turn <input type="range" min="-180" max="180" value="${angle}" aria-label="Rotate model"></label>
    <label>Tilt <input type="range" min="-85" max="85" value="17"></label>
    <label>Zoom <input type="range" min="75" max="175" value="100"></label>
    <button class="link" type="button">Reset view</button></div>
    <button class="link" id="model-toggle">Rotate in 3D</button></div>
  <div class="custom"><h2>Make it yours</h2><div id="parts"></div><b id="finish" aria-live="polite"></b>
    <div id="shades"></div><label>Heel initials <input id="signature" maxlength="3" placeholder="ABC" value="${design.initials}" autocomplete="off"></label>
    <small>Up to three letters or numbers. Drag the 3D view to inspect the colours. Heel lettering appears in the flat design and SVG.</small>
    <button id="save-design" class="pill dark">Save design ${icon('plus')}</button>
    <div class="card-foot"><button class="link" id="share-design">Share design</button><button id="download" class="link">Download SVG</button><button id="factory" class="link">Reset colours</button></div>
  </div></div><h2 class="saved-title">My designs</h2><div id="saved"></div>`;
  paint();
  paletteView();
  collection();
  $('#parts').onclick = (e) => {
    if (!e.target.dataset.part) return;
    part = e.target.dataset.part;
    paletteView();
    $('[data-part][aria-pressed=true]').focus({ preventScroll: true });
  };
  $('#shades').onclick = (e) => {
    if (!e.target.dataset.paint) return;
    design[part] = e.target.dataset.paint;
    paint();
    paletteView();
    $('[data-paint][aria-pressed=true]').focus({ preventScroll: true });
  };
  $('#model-toggle').onclick = () => {
    model = !model;
    paint();
  };
  $('#signature').oninput = (e) => {
    design.initials = e.target.value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    paint();
  };
  $('#factory').onclick = () => {
    design = { ...base };
    $('#signature').value = '';
    paint();
    paletteView();
  };
  $('#share-design').onclick = async () => {
    const url = new URL(location.pathname, location.origin);
    url.hash =
      'studio/' +
      Object.keys(base)
        .map((k) => design[k])
        .join('-');
    try {
      await navigator.clipboard.writeText(url.href);
      notice('Design link copied');
    } catch {
      prompt('Copy design link', url.href);
    }
  };
  $('#save-design').onclick = () => {
    if (saved.some((d) => JSON.stringify(d) === JSON.stringify(design))) return notice('Already saved.');
    if (saved.length >= 8) return notice('Delete one of your eight designs first.');
    saved.unshift({ ...design });
    notice('Design saved');
    save();
  };
  $('#saved').onclick = (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.load) {
      design = { ...saved[b.dataset.load] };
      model = false;
      paint();
      paletteView();
      $('#signature').value = design.initials;
      $('.workbench').scrollIntoView({ block: 'center' });
    } else {
      saved.splice(Number(b.dataset.delete), 1);
      save();
    }
  };
  $('#download').onclick = () => {
    const url = URL.createObjectURL(new Blob([shoe(design)], { type: 'image/svg+xml' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'STRYDE-Arc.svg';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
}
