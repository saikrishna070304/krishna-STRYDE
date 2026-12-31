import * as merchandise from './merchandise.js?v=10';
import { initDrift } from './drift.js?v=10';
import * as discovery from './discover.js?v=10';
import * as guest from './guest.js?v=10';
import { studio as openStudio, shoe } from './studio.js?v=10';

// Connect the independent modules to the existing store and account controllers.
merch = merchandise;
({ money, photo } = merch);
catalogue = merch.groupStyles(products);
discover = discovery;
guestMode = guest;
studio = openStudio;
setTheme(document.documentElement.dataset.theme === 'dark');
window.addEventListener('hashchange', () => {
  const render = () => route();
  if (
    document.startViewTransition &&
    motion() &&
    !panel.open &&
    !location.hash.startsWith('#from-store')
  )
    document.startViewTransition(render);
  else render();
  if (!panel.open && !['#main', '#contact', '#trending', '#categories'].includes(location.hash))
    $('#main').focus({ preventScroll: true });
});
// Defer offscreen artwork and personalised collections until they approach the viewport.
const homeSections = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      homeSections.unobserve(target);
      switch (target.id) {
        case 'features':
          $('#features').innerHTML = `<a href="#fit"><img loading="lazy" alt="" src="assets/run.webp">
  <div><small>FIT FINDER</small><h2>Find your fit</h2><span>Take the quiz ${icon('arrow')}</span></div></a>
  <a href="#studio">${shoe(undefined, 'home')}<div><small>STRYDE STUDIO</small><h2>Set your colours</h2><span>Design a pair ${icon('arrow')}</span></div></a>`;
          break;
        case 'categories':
          target.innerHTML = categoryTiles();
          break;
        case 'picks':
          renderPicks();
          break;
        case 'trending':
          renderTrending();
          break;
      }
    }
  },
  { rootMargin: '0px 0px 84px' },
);
for (const node of $$('#trending,#features,#categories,#picks')) homeSections.observe(node);
initDrift();
launchStore();
if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}), {
    once: true,
  });
}
