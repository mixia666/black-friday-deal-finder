// TagDrop views: HTML strings for the deal grid, the filter bar and the
// single-deal page. Everything is rendered from data.js on the client;
// store links are plain <a href> links out to the retailer.

import { CHECKED_ON, VERDICTS } from './data.js';
import { discountPct, savedAmount, summarise } from './filters.js';

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
}

function verdictPill(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="pill pill-${deal.verdict}">${v.label}</span>`;
}

export function dealCard(deal, isTopSaving = false) {
  const pct = discountPct(deal);
  return `<article class="card">
    ${isTopSaving ? '<span class="ribbon">Top saving</span>' : ''}
    <div class="card-top">
      <span class="cat">${deal.category}</span>
      <span class="pct">-${pct}%</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${deal.product}</a></h3>
    <p class="store">at <strong>${deal.store}</strong></p>
    <p class="prices"><span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">Save ${money(savedAmount(deal))}</span></p>
    <p class="verdict">${verdictPill(deal)}</p>
    <p class="checked">Checked ${deal.checked} · Source: ${deal.source}</p>
    <p class="actions"><a class="btn" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store}</a>
      <a class="details" href="#/deal/${deal.id}">Details</a></p>
  </article>`;
}

export function filterBar(state, categories, stores) {
  const catOptions = ['all', ...categories]
    .map((c) => `<option value="${c}" ${state.category === c ? 'selected' : ''}>${c === 'all' ? 'All categories' : c}</option>`)
    .join('');
  const storeOptions = ['all', ...stores]
    .map((s) => `<option value="${s}" ${state.store === s ? 'selected' : ''}>${s === 'all' ? 'All stores' : s}</option>`)
    .join('');
  const verdictOptions = [['all', 'Any verdict'], ['new-low', 'New low'], ['strong', 'Strong deal'], ['fair', 'Fair price'], ['routine', 'Routine sale']]
    .map(([v, label]) => `<option value="${v}" ${state.verdict === v ? 'selected' : ''}>${label}</option>`)
    .join('');
  return `<form id="filters" class="filters">
    <label class="search">Search
      <input id="f-q" type="search" placeholder="Try &quot;OLED&quot; or &quot;AirPods&quot;" value="${state.q.replace(/"/g, '&quot;')}"></label>
    <label>Category <select id="f-category">${catOptions}</select></label>
    <label>Store <select id="f-store">${storeOptions}</select></label>
    <label>Min. discount
      <select id="f-min">
        ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}" ${state.minPct === n ? 'selected' : ''}>${n === 0 ? 'Any' : n + '%+'}</option>`).join('')}
      </select></label>
    <label>Verdict <select id="f-verdict">${verdictOptions}</select></label>
    <label>Sort by
      <select id="f-sort">
        <option value="pct-desc" ${state.sort === 'pct-desc' ? 'selected' : ''}>Biggest % off</option>
        <option value="saved-desc" ${state.sort === 'saved-desc' ? 'selected' : ''}>Biggest $ saved</option>
        <option value="price-asc" ${state.sort === 'price-asc' ? 'selected' : ''}>Price: low to high</option>
        <option value="price-desc" ${state.sort === 'price-desc' ? 'selected' : ''}>Price: high to low</option>
      </select></label>
  </form>`;
}

export function statsBar(deals) {
  const s = summarise(deals);
  return `<section class="stats">
    <div><strong>${s.count}</strong><span>deals shown</span></div>
    <div><strong>${s.avgPct}%</strong><span>average discount</span></div>
    <div><strong>${money(s.totalSaved)}</strong><span>combined savings</span></div>
    <div><strong>${s.bestPct}%</strong><span>biggest cut</span></div>
  </section>`;
}

export function listView(state, visible, categories, stores) {
  const topSaving = visible.length
    ? visible.reduce((best, d) => (savedAmount(d) > savedAmount(best) ? d : best), visible[0])
    : null;
  const cards = visible.length
    ? visible.map((deal) => dealCard(deal, deal === topSaving)).join('')
    : '<p class="empty">No deals match those filters. Loosen the discount or clear the search.</p>';
  return `<section class="hero">
      <h1>Black Friday deals, checked before they are listed.</h1>
      <p>Every deal below names its store, its sale price, its usual price and the source its
      price was read from. Prices re-verified on ${CHECKED_ON}. Each one carries an honest
      verdict — including the ones that are barely deals at all.</p>
    </section>
    ${filterBar(state, categories, stores)}
    ${statsBar(visible)}
    <section class="grid">${cards}</section>`;
}

export function dealView(deal, others) {
  const pct = discountPct(deal);
  const v = VERDICTS[deal.verdict];
  const related = others.slice(0, 3).map(dealCard).join('');
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <div class="card-top"><span class="cat">${deal.category}</span><span class="pct">-${pct}%</span></div>
    <h1>${deal.product}</h1>
    <p class="store">Sold by <strong>${deal.store}</strong></p>
    <p class="prices big"><span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">You save ${money(savedAmount(deal))} (${pct}% off)</span></p>
    <p class="verdict">${verdictPill(deal)} <span>${v.note}</span></p>
    <h2>Is it really a deal?</h2>
    <p>${deal.evidence}</p>
    <h2>Where the price came from</h2>
    <p>Read from ${deal.source}. Price checked on ${deal.checked}; the full list was
    re-verified on ${CHECKED_ON}. Prices move fast on Black Friday — confirm on the
    store page before you pay.</p>
    <p class="actions"><a class="btn" href="${deal.url}" target="_blank" rel="noopener">View this deal at ${deal.store}</a></p>
  </article>
  ${related ? `<h2 class="more">More from ${deal.store}</h2><section class="grid">${related}</section>` : ''}`;
}
