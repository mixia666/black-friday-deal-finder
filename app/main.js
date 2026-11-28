// TagDrop router: hash routes keep every view linkable, which is also how
// the screenshots were taken — #/ is the finder, #/deal/<id> one deal, and
// the filter state rides in the hash query (#/?q=oled&min=40).

import { DEALS } from './data.js';
import { applyFilters, categoriesOf, storesOf } from './filters.js';
import { listView, dealView } from './views.js';

const app = document.getElementById('app');
const categories = categoriesOf(DEALS);
const stores = storesOf(DEALS);

function stateFromHash(hash) {
  const query = hash.includes('?') ? hash.slice(hash.indexOf('?') + 1) : '';
  const p = new URLSearchParams(query);
  return {
    q: p.get('q') || '',
    category: p.get('cat') || 'all',
    store: p.get('store') || 'all',
    minPct: Number(p.get('min') || 0),
    verdict: p.get('verdict') || 'all',
    sort: p.get('sort') || 'pct-desc',
  };
}

function hashForState(state) {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.category !== 'all') p.set('cat', state.category);
  if (state.store !== 'all') p.set('store', state.store);
  if (state.minPct) p.set('min', String(state.minPct));
  if (state.verdict !== 'all') p.set('verdict', state.verdict);
  if (state.sort !== 'pct-desc') p.set('sort', state.sort);
  const s = p.toString();
  return '#/' + (s ? '?' + s : '');
}

function render() {
  const hash = location.hash || '#/';
  const dealMatch = hash.match(/^#\/deal\/([\w-]+)/);
  if (dealMatch) {
    const deal = DEALS.find((d) => d.id === dealMatch[1]);
    if (deal) {
      app.innerHTML = dealView(deal, DEALS.filter((d) => d.store === deal.store && d.id !== deal.id));
      window.scrollTo(0, 0);
      return;
    }
  }
  const state = stateFromHash(hash);
  app.innerHTML = listView(state, applyFilters(DEALS, state), categories, stores);
  wireFilters(state);
}

function wireFilters(state) {
  const form = document.getElementById('filters');
  if (!form) return;
  const update = () => {
    const next = {
      q: document.getElementById('f-q').value,
      category: document.getElementById('f-category').value,
      store: document.getElementById('f-store').value,
      minPct: Number(document.getElementById('f-min').value),
      verdict: document.getElementById('f-verdict').value,
      sort: document.getElementById('f-sort').value,
    };
    const target = hashForState(next);
    if (target === (location.hash || '#/')) render();
    else location.hash = target;
    const search = document.getElementById('f-q');
    if (document.activeElement !== search) return;
    // Keep the caret in the search box after a hash-driven re-render.
    requestAnimationFrame(() => {
      const el = document.getElementById('f-q');
      el.focus();
      el.setSelectionRange(el.value.length, el.value.length);
    });
  };
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('submit', (e) => e.preventDefault());
}

window.addEventListener('hashchange', render);
render();
