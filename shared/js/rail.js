/* Concept B's own behaviour.
   - The rail (after RAIL's header): swing tags slide in along a brass rail one after another, lag behind as they travel,
     and settle with a swing. Pointing at a tag swings it again; clicking opens that set in that colour.
   - Pick your game (after Scoop's "Pick a flavour"): five colour columns, one open at a time.
   - Shop the look: colour dots swap the photo. The cards stack as you scroll (CSS sticky).
   - The giant TANA wordmark in the footer: letters bounce and squash when pointed at.
   Reduced motion leaves everything still; every action still works. */
(() => {
  const TS = window.TS;
  const g = () => (TS.reducedMotion() || document.documentElement.classList.contains('fx-off') ? null : window.gsap);

  function rail() {
    const root = TS.$('[data-rail]');
    if (!root) return;
    const tags = TS.$$('.tag', root);
    const G = g();
    tags.forEach((t) => {
      const swing = (dir) => {
        const gs = g();
        if (!gs) return;
        gs.fromTo(t, { rotation: dir * 9 }, { rotation: 0, duration: 1.9, ease: 'elastic.out(1.15, 0.2)', overwrite: 'auto' });
      };
      t.addEventListener('pointerenter', (e) => { const r = t.getBoundingClientRect(); swing(e.clientX < r.left + r.width / 2 ? -1 : 1); });
      t.querySelector('.tag-card').addEventListener('focus', () => swing(1));
    });
    if (!G) { root.classList.add('is-still'); return; }
    G.set(tags, { transformOrigin: '50% 0%', visibility: 'visible' });
    const bar = root.querySelector('.rail-bar');
    const tl = G.timeline({ delay: 0.15 });
    tl.from(bar, { scaleX: 0, transformOrigin: 'left center', duration: 0.8, ease: 'power3.out' });
    const vw = document.documentElement.clientWidth;
    /* the rightmost tag travels furthest, so it leaves first; each one trails as it slides and swings when it stops */
    tags.slice().reverse().forEach((t, k) => {
      const start = 0.3 + k * 0.085;
      const dx = -(t.getBoundingClientRect().right + 30);
      tl.fromTo(t, { x: dx }, { x: 0, duration: 1.05 + (t.getBoundingClientRect().left / vw) * 0.35, ease: 'power3.out' }, start);
      tl.fromTo(t, { rotation: 0 }, { rotation: 15, duration: 0.4, ease: 'power2.out' }, start);
      tl.to(t, { rotation: 0, duration: 2, ease: 'elastic.out(1.2, 0.18)' }, start + 0.72);
    });
    tl.from(TS.$$('.rail-foot span', root), { autoAlpha: 0, y: 10, duration: 0.6, stagger: 0.1 }, '-=1.6');
  }

  /* Pick a colour: one column per colour family, each listing every TANA piece in it */
  function colourPicker() {
    const box = TS.$('[data-colour-picker]');
    if (!box) return;
    const { h } = TS;
    const groups = [
      { id: 'pink', name: 'Pinks', tone: 'velvet', fams: ['pink'] },
      { id: 'blue', name: 'Blues', tone: 'sky', fams: ['blue'] },
      { id: 'black', name: 'Blacks', tone: 'ball', fams: ['black'] },
      { id: 'brown', name: 'Browns', tone: 'mocha', fams: ['brown'] },
      { id: 'white', name: 'Whites and greys', tone: 'lilac', fams: ['white', 'grey'] },
    ];
    groups.forEach((g, gi) => {
      const items = [];
      TS.data.products.forEach((p) => p.colours.forEach((c) => { if (g.fams.includes(c.fam)) items.push({ p, c }); }));
      const low = Math.min(...items.map((x) => x.p.price));
      box.appendChild(h('article.flav.tone-' + g.tone + (gi === 0 ? '.is-open' : ''), { tabindex: '0', data: { fam: g.id } }, [
        h('h3.flav-t', g.name),
        h('div.flav-body', [
          h('p.flav-sport', items.length + ' pieces, from ' + TS.money(low)),
          h('div.cp-items', items.map(({ p, c }) => h('button.cp-item', { type: 'button', 'data-product': p.id, 'data-colour': c.name, 'aria-label': p.short + ' in ' + c.name + ', ' + TS.money(p.price) }, [
            h('span.cp-img', h('img', { src: TS.kit(c.imgs[0]), alt: '', width: 720, height: 1080, loading: 'lazy' })),
            h('b', p.short.replace(' Set', '').replace(' Pro Jacket', ' Jacket')), h('span', c.name), h('i', TS.money(p.price)),
          ]))),
          h('div.flav-cta', [h('a.btn.btn-ink', { href: 'shop.html?fam=' + g.fams[0] }, 'Shop all ' + g.name.toLowerCase())]),
        ]),
      ]));
    });
    box.setAttribute('data-flavours', '');
  }

  function flavours() {
    const box = TS.$('[data-flavours]');
    if (!box) return;
    const items = TS.$$('.flav', box);
    const open = (el) => items.forEach((x) => { x.classList.toggle('is-open', x === el); x.setAttribute('aria-expanded', String(x === el)); });
    items.forEach((el) => {
      el.setAttribute('aria-expanded', String(el.classList.contains('is-open')));
      el.addEventListener('pointerenter', () => { if (matchMedia('(hover: hover)').matches) open(el); });
      el.addEventListener('focusin', () => open(el));
      el.addEventListener('click', (e) => { if (!e.target.closest('a, button')) open(el); });
      el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target === el) { e.preventDefault(); open(el); } });
    });
  }

  function looks() {
    TS.$$('[data-look]').forEach((card, i) => {
      card.style.setProperty('--i', i);
      const img = card.querySelector('[data-look-img]');
      TS.$$('[data-look-sw] button', card).forEach((b) => b.addEventListener('click', () => {
        TS.$$('[data-look-sw] button', card).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
        img.src = TS.kit(b.getAttribute('data-img'));
        img.alt = card.querySelector('.look-t').textContent + ' in ' + b.getAttribute('aria-label');
        const pb = card.querySelector('[data-product]');
        if (pb) pb.setAttribute('data-colour', b.getAttribute('aria-label'));
        const G = g();
        if (G) G.fromTo(img, { scale: 0.92, rotation: -2 }, { scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.5)' });
      }));
    });
  }

  function wordmark() {
    const w = TS.$('[data-wordmark]');
    if (!w) return;
    TS.$$('span', w).forEach((s, i) => {
      s.style.setProperty('--i', i);
      s.addEventListener('pointerenter', () => {
        const G = g();
        s.classList.add('is-pop');
        setTimeout(() => s.classList.remove('is-pop'), 900);
        if (G) G.fromTo(s, { y: -26, scaleY: 0.82, scaleX: 1.08 }, { y: 0, scaleY: 1, scaleX: 1, duration: 1.1, ease: 'elastic.out(1.1, 0.3)', overwrite: 'auto' });
      });
    });
    const G = g();
    if (G && window.ScrollTrigger) G.from(TS.$$('span', w), { yPercent: -120, rotation: () => G.utils.random(-12, 12), autoAlpha: 0, duration: 1.2, ease: 'bounce.out', stagger: 0.08, scrollTrigger: { trigger: w, start: 'top 92%', once: true } });
  }

  function icons() {
    TS.$$('[data-ic]').forEach((el) => {
      const n = el.getAttribute('data-ic');
      el.appendChild(n === 'whatsapp' || n === 'instagram' ? TS.brandIcon(n) : TS.icon(n));
    });
  }

  /* built before the motion layer starts, so their reveals see them */
  TS.rallyPre = () => { icons(); colourPicker(); };
  TS.rally = () => { rail(); flavours(); looks(); wordmark(); };
})();
