/* The shop page: every TANA set in every colour, with filters for activity, colour, size and price order.
   The address bar keeps the filters (shop.html?act=court&fam=pink), so a link can open a ready-made selection. */
(() => {
  const TS = window.TS;
  const { h } = TS;

  TS.shop = {};
  TS.shop.init = () => {
    const grid = TS.$('[data-shop-grid]');
    const bar = TS.$('[data-shop-filters]');
    const countEl = TS.$('[data-shop-count]');
    if (!grid || !bar) return;
    const D = TS.data;
    const q = new URLSearchParams(location.search);
    const st = { act: q.get('act') || '', fam: q.get('fam') || '', size: q.get('size') || '', sort: q.get('sort') || 'featured' };
    const sizes = ['XS', 'S', 'M', 'L', 'XL'];
    const famHex = { pink: '#f2b3c6', blue: '#9fb9df', black: '#1f1f25', brown: '#8a5a3e', white: '#f3f1ec', grey: '#9a9aa2' };

    const chip = (group, val, label, extra) => h('button.sp-chip', Object.assign({ type: 'button', 'aria-pressed': String(st[group] === val), data: { g: group, v: val }, on: { click: () => { st[group] = st[group] === val && val ? '' : val; sync(); } } }, extra || {}), label);
    const sortSel = h('select.sp-sort', { 'aria-label': 'Sort', on: { change: (e) => { st.sort = e.target.value; sync(); } } }, [['featured', 'Featured'], ['low', 'Price, low to high'], ['high', 'Price, high to low']].map(([v, l]) => h('option', { value: v, selected: st.sort === v }, l)));
    bar.append(
      h('div.sp-group', [h('span.sp-k', 'Activity'), chip('act', '', 'All'), ...Object.keys(D.activities).map((k) => chip('act', k, D.activities[k]))]),
      h('div.sp-group', [h('span.sp-k', 'Colour'), chip('fam', '', 'All'), ...Object.keys(D.families).map((k) => chip('fam', k, [h('i.sp-dot', { style: { '--c': famHex[k] } }), D.families[k]]))]),
      h('div.sp-group', [h('span.sp-k', 'Size'), chip('size', '', 'All'), ...sizes.map((s) => chip('size', s, s))]),
      h('label.sp-group.sp-sortwrap', [h('span.sp-k', 'Sort'), sortSel]),
    );

    function items() {
      const out = [];
      D.products.forEach((p, pi) => {
        if (st.act && !p.acts.includes(st.act)) return;
        if (st.size && !p.sizes.includes(st.size)) return;
        p.colours.forEach((c, ci) => {
          if (st.fam && c.fam !== st.fam) return;
          if (st.size && TS.soldOut(p.id, c.name, st.size)) return;
          out.push({ p, c, ci, rank: ci * 10 + pi });
        });
      });
      if (st.sort === 'low') out.sort((a, b) => a.p.price - b.p.price || a.rank - b.rank);
      else if (st.sort === 'high') out.sort((a, b) => b.p.price - a.p.price || a.rank - b.rank);
      else out.sort((a, b) => a.rank - b.rank);
      return out;
    }

    function card({ p, c }) {
      let cur = c;
      const img = h('img', { src: TS.kit(c.imgs[0]), alt: p.name + ' in ' + c.name, width: 720, height: 1080, loading: 'lazy' });
      const alt = c.imgs[1] ? h('img.sp-alt', { src: TS.kit(c.imgs[1]), alt: '', width: 720, height: 1080, loading: 'lazy' }) : null;
      const colourTxt = h('span.sp-c', c.name);
      const open = h('button.sp-open', { type: 'button', 'data-product': p.id, 'data-colour': c.name, 'data-size': st.size || '', 'aria-label': 'See ' + p.name + ' in ' + c.name }, [h('span.sp-img', [img, alt]), h('span.sp-n', p.short)]);
      const add = h('button.btn.btn-main.btn-sm.sp-add', { type: 'button', 'data-product': p.id, 'data-colour': c.name, 'data-size': st.size || '' }, [TS.icon('bag'), 'Add to bag']);
      const sw = h('div.sp-sw', { role: 'group', 'aria-label': 'Other colours' }, p.colours.map((o) => h('button', { type: 'button', title: o.name, 'aria-label': o.name, 'aria-pressed': String(o === c), style: { '--sw': o.hex }, on: { click: () => {
        cur = o;
        img.src = TS.kit(o.imgs[0]); img.alt = p.name + ' in ' + o.name;
        if (alt) alt.src = TS.kit(o.imgs[1] || o.imgs[0]);
        colourTxt.textContent = o.name;
        [open, add].forEach((b) => b.setAttribute('data-colour', o.name));
        TS.$$('button', sw).forEach((b) => b.setAttribute('aria-pressed', String(b.title === o.name)));
      } } })));
      return h('article.sp', { data: { pid: p.id, fam: c.fam } }, [
        open,
        h('div.sp-meta', [colourTxt, h('b', TS.money(p.price))]),
        sw,
        h('div.sp-foot', [h('span.sp-stock', p.stock), add]),
      ]);
    }

    function sync() {
      const list = items();
      grid.innerHTML = '';
      if (!list.length) grid.appendChild(h('div.sp-empty', [h('p', 'Nothing in that combination right now.'), h('button.btn.btn-line', { type: 'button', on: { click: () => { st.act = st.fam = st.size = ''; sync(); } } }, 'Clear the filters')]));
      else list.forEach((x) => grid.appendChild(card(x)));
      TS.$$('.sp-chip', bar).forEach((b) => b.setAttribute('aria-pressed', String(st[b.dataset.g] === b.dataset.v)));
      if (countEl) countEl.textContent = list.length + (list.length === 1 ? ' piece' : ' pieces');
      const params = new URLSearchParams();
      ['act', 'fam', 'size'].forEach((k) => { if (st[k]) params.set(k, st[k]); });
      if (st.sort !== 'featured') params.set('sort', st.sort);
      try { history.replaceState(null, '', location.pathname + (params.toString() ? '?' + params : '')); } catch (e) { /* ignore */ }
      TS.emit('shop:changed', list.length);
    }
    sync();
  };
})();
