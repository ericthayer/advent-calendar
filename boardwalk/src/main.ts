import './components/bw-app.js';
import { isPreview } from './lib/time.js';

if (isPreview) window.addEventListener('hashchange', () => location.reload());

const canRegister =
  'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1');

if (canRegister) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {
      /* sandboxed hosts may refuse workers; the calendar still runs online */
    });
  });
}
