import * as discovery from './discover.js';
import * as guest from './guest.js';
import { studio as openStudio, shoe } from './studio.js';

// Connect the independent modules to the existing store and account controllers.
discover = discovery;
guestMode = guest;
studio = openStudio;
setTheme(document.documentElement.dataset.theme === 'dark');
$('#features').innerHTML = `<a href="#fit"><img loading="lazy" alt="" src="assets/run.webp">
  <div><small>FIT FINDER</small><h2>Find your fit</h2><span>Take the quiz ${icon('arrow')}</span></div></a>
  <a href="#studio">${shoe(undefined, 'home')}<div><small>STRYDE STUDIO</small><h2>Set your colours</h2><span>Design a pair ${icon('arrow')}</span></div></a>`;
window.addEventListener('hashchange', () => {
  route();
  if (!panel.open && !['#main', '#contact', '#trending', '#categories'].includes(location.hash))
    $('#main').focus({ preventScroll: true });
});
launchStore();
if (
  'serviceWorker' in navigator &&
  (location.protocol === 'https:' || location.hostname === '127.0.0.1')
) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}
