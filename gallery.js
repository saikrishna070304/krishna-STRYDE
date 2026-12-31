import { galleryImages, productModel } from './merchandise.js?v=10';
import { mountViewer } from './lazy.js?v=10';

const cube =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M12 2 2.5 7v10L12 22l9.5-5V7Z M2.5 7 12 12l9.5-5M12 12v10"/></svg>';

export function mountGallery(well, p) {
  const views = galleryImages(p);
  const multiple = views.length > 1;
  const model = productModel(p);
  well.innerHTML = `
 <div class="media-top">
   <span class="view-title" aria-live="polite"></span>
   ${model ? `<button class="spin-mode" aria-pressed="false">${cube} <span>View in 3D</span></button>` : ''}
 </div>
 <div class="media-frame">
 <button data-zoom aria-label="Zoom product image" aria-pressed="false"><img alt=""></button>
 ${multiple ? `<button data-skip="-1" aria-label="Previous photo">‹</button><button data-skip="1" aria-label="Next photo">›</button>` : ''}
 ${model ? '<div class="spin-stage" hidden></div>' : ''}
 </div>
 ${multiple ? `<div class="film" role="group" aria-label="Product photos">${views.map(({ src, label }, i) => `<button data-angle="${i}" aria-label="${label}"><img src="${src}" alt=""></button>`).join('')}</div>` : '<span class="view-hint">Select image to zoom</span>'}
 ${
   model
     ? `<div class="spin-tools" hidden>
 <div class="spin-adjust">
 <label>Turn<input type="range" aria-label="Rotate model" min="-180" max="180" value="-26"></label>
 <label>Tilt<input type="range" min="-85" max="85" value="17"></label>
 <label>Zoom<input type="range" min="75" max="170" value="100"></label>
 <button class="link">Reset view</button></div>
 <span>Drag to turn · Approximate shape and colours</span></div>`
     : ''
 }`;
  const find = (selector) => well.querySelector(selector);
  const title = find('.view-title'),
    zoom = find('[data-zoom]'),
    image = find('[data-zoom] img');
  const thumbnails = [...well.querySelectorAll('[data-angle]')];
  let active = 0,
    start;
  function show(index) {
    active = (index + views.length) % views.length;
    const item = views[active];
    zoom.setAttribute('aria-pressed', 'false');
    image.style.transformOrigin = 'center';
    image.src = item.src;
    image.alt = `${p.name} in ${p.color}, ${item.label}`;
    title.textContent = multiple
      ? `${active + 1} / ${views.length}   ·   ${item.label}`
      : model
        ? 'Product render'
        : item.label;
    thumbnails.forEach((b, i) => b.setAttribute('aria-pressed', i === active));
    if (motion())
      image.animate(
        [
          { opacity: 0.55, translate: '0 5px' },
          { opacity: 1, translate: '0 0' },
        ],
        { duration: 240, easing: 'ease-out' },
      );
  }
  show(0);
  function origin(e) {
    const r = image.getBoundingClientRect();
    image.style.transformOrigin = `${((e.clientX - r.left) * 100) / r.width}% ${((e.clientY - r.top) * 100) / r.height}%`;
  }
  zoom.onclick = (e) => {
    if (start && Math.abs(e.clientX - start[0]) > 34) {
      start = null;
      return;
    }
    if (e.detail && zoom.getAttribute('aria-pressed') === 'false') origin(e);
    zoom.setAttribute('aria-pressed', zoom.getAttribute('aria-pressed') !== 'true');
    start = null;
  };
  zoom.onpointermove = (e) => {
    if (e.pointerType === 'mouse' && zoom.getAttribute('aria-pressed') === 'true') {
      const r = zoom.getBoundingClientRect();
      image.style.transformOrigin = `${((e.clientX - r.left) * 100) / r.width}% ${((e.clientY - r.top) * 100) / r.height}%`;
    }
  };
  if (multiple) {
    thumbnails.forEach((b, i) => (b.onclick = () => show(i)));
    well
      .querySelectorAll('[data-skip]')
      .forEach((b) => (b.onclick = () => show(active + Number(b.dataset.skip))));
    well.onkeydown = (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      show(active + (e.key === 'ArrowRight' ? 1 : -1));
      if (e.target.closest('[data-angle]')) thumbnails[active].focus();
    };
    zoom.onpointerdown = (e) => {
      start = [e.clientX, e.clientY];
      zoom.setPointerCapture(e.pointerId);
    };
    zoom.onpointercancel = () => (start = null);
    zoom.onpointerup = (e) => {
      if (!start) return;
      const dx = e.clientX - start[0],
        dy = e.clientY - start[1];
      if (Math.abs(dx) > Math.max(34, Math.abs(dy))) show(active - Math.sign(dx));
    };
  }
  if (!model) return;
  const mode = find('.spin-mode'),
    stage = find('.spin-stage'),
    tools = find('.spin-tools');
  function toggle(enabled) {
    mode.setAttribute('aria-pressed', enabled);
    mode.querySelector('span').textContent = enabled ? 'Show image' : 'View in 3D';
    zoom.hidden = find('.view-hint').hidden = enabled;
    tools.hidden = stage.hidden = !enabled;
    if (enabled && !stage.firstChild) {
      mountViewer(stage, find('.spin-adjust'), model)(model.paint);
    }
    title.textContent = enabled
      ? stage.dataset.renderer !== 'canvas'
        ? '3D preview'
        : 'Turntable'
      : 'Product render';
    document.querySelector('.detail-info [data-share]').dataset.share =
      'product/' + p.id + (enabled ? '/3d' : '');
    for (const a of document.querySelectorAll('.detail-info .variants a')) {
      a.setAttribute('href', a.hash.replace(/\/3d$/, '') + (enabled ? '/3d' : ''));
    }
  }
  mode.onclick = () => {
    const enabled = stage.hidden;
    toggle(enabled);
    history.replaceState(null, '', location.hash.replace(/\/3d$/, '') + (enabled ? '/3d' : ''));
  };
  if (location.hash.endsWith('/3d')) toggle(true);
}
