// TagDrop filtering: pure functions over the deal list, shared by the list
// view and the stats bar so both always agree on what "matches" means.

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function savedAmount(deal) {
  return Math.round((deal.usual - deal.sale) * 100) / 100;
}

export function categoriesOf(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function storesOf(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

// state: { q, category, store, minPct, verdict, sort }
export function applyFilters(deals, state) {
  const q = state.q.trim().toLowerCase();
  const out = deals.filter((deal) => {
    if (q && !`${deal.product} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
    if (state.category !== 'all' && deal.category !== state.category) return false;
    if (state.store !== 'all' && deal.store !== state.store) return false;
    if (state.minPct > 0 && discountPct(deal) < state.minPct) return false;
    if (state.verdict !== 'all' && deal.verdict !== state.verdict) return false;
    return true;
  });
  const by = {
    'pct-desc': (a, b) => discountPct(b) - discountPct(a),
    'saved-desc': (a, b) => savedAmount(b) - savedAmount(a),
    'price-asc': (a, b) => a.sale - b.sale,
    'price-desc': (a, b) => b.sale - a.sale,
  }[state.sort] || (() => 0);
  return out.sort(by);
}

export function summarise(deals) {
  if (!deals.length) return { count: 0, avgPct: 0, totalSaved: 0, bestPct: 0 };
  const pcts = deals.map(discountPct);
  return {
    count: deals.length,
    avgPct: Math.round(pcts.reduce((a, b) => a + b, 0) / deals.length),
    totalSaved: Math.round(deals.reduce((sum, d) => sum + savedAmount(d), 0)),
    bestPct: Math.max(...pcts),
  };
}
