/* Page behaviour shared by both concepts: smooth scrolling, anchors, the header, the phone menu, lazy maps, and the
   pop-up sheets (a session, a TANA set, a journal post, the size guide, delivery and returns, directions). */
(() => {
  const TS = window.TS;
  const { h } = TS;
  TS.lenis = null;

  TS.scrollTo = (target, opts) => {
    opts = opts || {};
    if (typeof target === 'string') target = document.querySelector(target);
    if (target == null) return;
    const pad = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const y = typeof target === 'number' ? target : target.getBoundingClientRect().top + scrollY - pad;
    if (TS.lenis) TS.lenis.scrollTo(y, { duration: opts.duration || Math.min(1.8, 0.8 + Math.abs(y - scrollY) / 5000), force: true });
    else scrollTo({ top: y, behavior: TS.reducedMotion() ? 'auto' : 'smooth' });
  };

  function smooth() {
    if (TS.reducedMotion() || typeof window.Lenis === 'undefined' || matchMedia('(hover: none)').matches) return;
    const gsapOn = typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
    TS.lenis = new window.Lenis({ lerp: TS.concept === 'a' ? 0.075 : 0.1, wheelMultiplier: 0.95, smoothWheel: true, autoRaf: !gsapOn, allowNestedScroll: true });
    if (gsapOn) {
      TS.lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add((t) => TS.lenis.raf(t * 1000));
      window.gsap.ticker.lagSmoothing(0);
    }
  }

  function header() {
    const nav = TS.$('[data-nav]');
    if (!nav) return;
    const on = () => nav.classList.toggle('is-scrolled', scrollY > 8);
    addEventListener('scroll', on, { passive: true });
    on();
    const links = TS.$$('[data-nav] a[href^="#"]').filter((a) => a.getAttribute('href').length > 1 && !a.hasAttribute('data-reclub'));
    const map = links.map((a) => [a, document.querySelector(a.getAttribute('href'))]).filter((x) => x[1] && x[1].id !== 'top');
    if ('IntersectionObserver' in window && map.length) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        if (!e.isIntersecting) return;
        map.forEach(([a, sec]) => a.classList.toggle('is-active', sec === e.target));
      }), { rootMargin: '-45% 0px -50% 0px' });
      map.forEach(([, sec]) => io.observe(sec));
    }
  }

  function menu() {
    const btn = TS.$('[data-menu-toggle]');
    const panel = TS.$('[data-menu]');
    if (!btn || !panel) return;
    const small = () => matchMedia('(max-width: 1080px)').matches;
    const set = (open) => {
      document.documentElement.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      if (small()) panel.toggleAttribute('inert', !open); else panel.removeAttribute('inert');
      if (TS.lenis) open ? TS.lenis.stop() : TS.lenis.start();
    };
    set(false);
    addEventListener('resize', () => { if (!document.documentElement.classList.contains('menu-open')) set(false); });
    btn.addEventListener('click', () => set(!document.documentElement.classList.contains('menu-open')));
    panel.addEventListener('click', (e) => { if (e.target.closest('a, button')) set(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.documentElement.classList.contains('menu-open')) { set(false); btn.focus(); } });
  }

  function anchors() {
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.hasAttribute('data-chat') || a.hasAttribute('data-desk') || a.hasAttribute('data-join') || a.hasAttribute('data-apply')) return;
      const id = a.getAttribute('href');
      if (id.length < 2) { e.preventDefault(); TS.scrollTo(0); return; }
      const t = document.querySelector(id);
      if (!t) return;
      e.preventDefault();
      TS.scrollTo(id === '#top' ? 0 : t);
      try { history.replaceState(null, '', id); } catch (err) { /* ignore */ }
    });
  }

  function maps() {
    const frames = TS.$$('iframe[data-src]');
    if (!frames.length) return;
    const load = (f) => { if (!f.src) f.src = f.getAttribute('data-src'); };
    if (!('IntersectionObserver' in window)) return frames.forEach(load);
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { load(e.target); io.unobserve(e.target); } }), { rootMargin: '600px 0px' });
    frames.forEach((f) => io.observe(f));
  }

  /* Social links, counts, the next game, the year */
  function fill() {
    const b = TS.data.brand, s = TS.data.stats;
    const socials = [
      { id: 'instagram', name: 'Instagram, TANA Sports Club', short: '@tanasportsclub', url: b.igClub },
      { id: 'instagram', name: 'Instagram, TANA Activewear', short: '@tana_activewear', url: b.igWear },
      { id: 'whatsapp', name: 'WhatsApp', short: 'WhatsApp', url: TS.wa('Hello TANA Sports Club') },
    ];
    TS.$$('[data-socials]').forEach((box) => {
      box.innerHTML = '';
      socials.forEach((x) => box.appendChild(h('a.social', { href: x.url, target: '_blank', rel: 'noopener', 'aria-label': x.name + ' (opens in a new tab)' }, [TS.brandIcon(x.id), h('span', x.short)])));
      box.appendChild(h('a.social', { href: b.reclub, target: '_blank', rel: 'noopener', 'aria-label': 'TANA Sports Club on Reclub (opens in a new tab)' }, [TS.icon('court'), h('span', 'Reclub')]));
    });
    TS.$$('[data-reclub]').forEach((a) => { if (!a.getAttribute('href') || a.getAttribute('href') === '#') a.setAttribute('href', b.reclub); a.target = '_blank'; a.rel = 'noopener'; });
    TS.$$('[data-wa]').forEach((a) => { a.href = TS.wa(a.getAttribute('data-wa') || 'Hello TANA Sports Club'); a.target = '_blank'; a.rel = 'noopener'; });
    TS.$$('[data-tel]').forEach((a) => { a.href = 'tel:' + b.tel; });
    TS.$$('[data-mailto]').forEach((a) => { a.href = 'mailto:' + b.email + '?subject=' + encodeURIComponent(a.getAttribute('data-mailto') || 'Hello TANA'); });
    TS.$$('[data-year]').forEach((n) => { n.textContent = new Date().getFullYear(); });
    const next = TS.data.sessions.find((x) => x.next);
    if (next) {
      const d = TS.daysUntil(next.next.date);
      TS.$$('[data-next-when]').forEach((n) => { n.textContent = next.next.label; });
      TS.$$('[data-next-in]').forEach((n) => { n.textContent = d > 1 ? 'in ' + d + ' days' : d === 1 ? 'tomorrow' : d === 0 ? 'tonight' : 'see Reclub for the next date'; });
      TS.$$('[data-next-link]').forEach((a) => { a.href = d >= 0 ? next.next.url : b.reclub; a.target = '_blank'; a.rel = 'noopener'; });
    }
    TS.$$('[data-stat]').forEach((n) => { const v = s[n.getAttribute('data-stat')]; if (v != null && !n.hasAttribute('data-count')) n.textContent = Number(v).toLocaleString('en-GB'); });
  }

  /* ---------- pop-up sheets ---------- */
  let openSheet = null;
  TS.sheet = (content, opts) => {
    opts = opts || {};
    if (openSheet) openSheet.close(true);
    const last = document.activeElement;
    const close = (instant) => {
      if (!wrap.isConnected) return;
      document.removeEventListener('keydown', onKey);
      document.documentElement.classList.remove('sheet-open');
      if (TS.lenis && !document.documentElement.classList.contains('dk-open')) TS.lenis.start();
      openSheet = null;
      const done = () => wrap.remove();
      if (instant === true || TS.reducedMotion()) done(); else { wrap.classList.remove('is-in'); setTimeout(done, 320); }
      if (instant !== true && last && last.focus) last.focus({ preventScroll: true });
      if (opts.onClose) opts.onClose();
    };
    const onKey = (e) => { if (e.key === 'Escape' && !document.documentElement.classList.contains('dk-open')) close(); };
    const card = h('div.sheet-card' + (opts.className ? '.' + opts.className.split(' ').join('.') : ''), [
      h('button.sheet-x', { type: 'button', 'aria-label': 'Close', on: { click: () => close() } }, TS.icon('close')),
      content,
    ]);
    const wrap = h('div.sheet', { role: 'dialog', 'aria-modal': 'true', 'aria-label': opts.label || 'Details', 'data-lenis-prevent': true, on: { click: (e) => { if (e.target === wrap) close(); } } }, card);
    document.body.appendChild(wrap);
    document.documentElement.classList.add('sheet-open');
    if (TS.lenis) TS.lenis.stop();
    document.addEventListener('keydown', onKey);
    requestAnimationFrame(() => wrap.classList.add('is-in'));
    const first = card.querySelector('[autofocus]') || card.querySelector('.sheet-x');
    if (first) first.focus({ preventScroll: true });
    openSheet = { close, el: wrap, card };
    return openSheet;
  };
  TS.closeSheet = () => { if (openSheet) openSheet.close(true); };

  const reclubBtn = (label, url, cls) => h('a.btn' + (cls || '.btn-main'), { href: url || TS.data.brand.reclub, target: '_blank', rel: 'noopener' }, [label, h('span.sr-only', ' (opens Reclub in a new tab)')]);

  /* A session format */
  TS.sessionCard = (id) => {
    const s = TS.session(id);
    if (!s) return;
    const v = s.venue ? TS.venue(s.venue) : null;
    const facts = [
      ['When', s.when],
      ['Where', v ? v.name + ', ' + v.area : 'Announced on Reclub and Instagram'],
      ['Level', s.level],
      ['Fee', s.fee ? TS.money(s.fee) + ' per player' : 'Announced with each edition'],
    ];
    const order = TS.data.sessions.map((x) => x.id);
    const i = order.indexOf(id);
    const nx = (k) => TS.session(order[(i + k + order.length) % order.length]);
    const body = h('div.scard.tone-' + s.tone, [
      h('div.scard-head', [
        h('p.scard-sport', [TS.icon(s.sport === 'padel' ? 'paddle' : 'ball'), s.sport === 'padel' ? 'Padel' : 'Pickleball']),
        h('h2.sheet-title', s.name),
        h('p.scard-lead', s.text),
      ]),
      s.next ? h('a.scard-next', { href: s.next.url, target: '_blank', rel: 'noopener' }, [h('span', 'Next game'), h('strong', s.next.label), h('em', 'Hosted by ' + s.next.host + ' on Reclub')]) : null,
      h('dl.scard-facts', facts.map(([k, val]) => h('div', [h('dt', k), h('dd', val)]))),
      h('ul.scard-list', s.format.map((x) => h('li', [TS.icon('check'), x]))),
      s.seen ? h('p.scard-seen', 'Last listed: ' + s.seen + '.') : null,
      h('div.sheet-actions', [
        reclubBtn(s.next ? 'Book this game on Reclub' : 'Book on Reclub', s.next ? s.next.url : null),
        v ? h('button.btn.btn-line', { type: 'button', 'data-directions': v.id }, [TS.icon('pin'), 'Directions']) : h('button.btn.btn-line', { type: 'button', 'data-chat': 'When is the next ' + s.short + '?' }, [TS.icon('chat'), 'Ask when it’s next']),
      ]),
      h('p.scard-src', 'From the club’s ' + s.source + ' listing. Dates open on Reclub.'),
      h('div.sheet-nav', [
        h('button.sheet-step', { type: 'button', on: { click: () => TS.sessionCard(nx(-1).id) } }, [TS.icon('back'), nx(-1).short]),
        h('button.sheet-step', { type: 'button', on: { click: () => TS.sessionCard(nx(1).id) } }, [nx(1).short, TS.icon('arrow')]),
      ]),
    ]);
    TS.sheet(body, { label: s.name, className: 'is-session' });
  };

  /* A TANA set, with its colours and sizes: add it to the bag, or order it on WhatsApp */
  TS.productCard = (id, colourName, sizeName) => {
    const p = TS.product(id);
    if (!p) return;
    let ci = Math.max(0, p.colours.findIndex((c) => c.name === colourName));
    let size = p.sizes.includes(sizeName) ? sizeName : '';
    const main = h('img.pc-main', { alt: '', width: 720, height: 1080 });
    const thumbs = h('div.pc-thumbs');
    const colourName_ = h('span.pc-colour-name');
    const swatches = h('div.pc-swatches', { role: 'radiogroup', 'aria-label': 'Colour' });
    const sizeBox = h('div.pc-sizes', { role: 'radiogroup', 'aria-label': 'Size' });
    const note = h('p.pc-note', { 'aria-live': 'polite' });
    const addBtn = h('button.btn.btn-main.pc-add', { type: 'button', on: { click: () => {
      const c = p.colours[ci];
      if (!size) { note.textContent = 'Pick your size first.'; sizeBox.classList.add('is-bad'); return; }
      if (TS.soldOut(p.id, c.name, size)) { note.textContent = c.name + ' is sold out in ' + size + '. Try another size or colour.'; return; }
      TS.bag.add({ pid: p.id, colour: c.name, size }, { source: 'product' });
    } } }, [TS.icon('bag'), 'Add to bag']);
    const wa = h('a.btn.btn-line', { target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'Order on WhatsApp']);
    const show = (k) => {
      const c = p.colours[ci];
      main.src = TS.kit(c.imgs[k]);
      main.alt = p.name + ' in ' + c.name;
      TS.$$('button', thumbs).forEach((b, j) => b.setAttribute('aria-current', String(j === k)));
    };
    const paint = () => {
      const c = p.colours[ci];
      colourName_.textContent = c.name;
      thumbs.innerHTML = '';
      c.imgs.forEach((code, k) => thumbs.appendChild(h('button', { type: 'button', 'aria-label': 'Photo ' + (k + 1), on: { click: () => show(k) } }, h('img', { src: TS.kit(code), alt: '', loading: 'lazy', width: 72, height: 108 }))));
      TS.$$('button', swatches).forEach((b, j) => b.setAttribute('aria-checked', String(j === ci)));
      TS.$$('button', sizeBox).forEach((b) => {
        const out = TS.soldOut(p.id, c.name, b.dataset.size);
        b.classList.toggle('is-out', out);
        b.title = out ? 'Sold out in ' + c.name : '';
        b.setAttribute('aria-label', b.dataset.size + (out ? ', sold out' : ''));
      });
      if (size && TS.soldOut(p.id, c.name, size)) note.textContent = c.name + ' is sold out in ' + size + '.';
      else note.textContent = '';
      show(0);
      wa.href = TS.wa('Hello TANA, I would like the ' + p.name + ' in ' + c.name + (size ? ', size ' + size : '') + '. Is it available?');
    };
    p.colours.forEach((c, j) => swatches.appendChild(h('button.pc-sw', { type: 'button', role: 'radio', 'aria-label': c.name, title: c.name, style: { '--sw': c.hex }, on: { click: () => { ci = j; paint(); } } })));
    p.sizes.forEach((sz) => sizeBox.appendChild(h('button.pc-size', { type: 'button', role: 'radio', 'aria-checked': String(sz === size), data: { size: sz }, on: { click: (e) => { size = sz; sizeBox.classList.remove('is-bad'); TS.$$('button', sizeBox).forEach((b) => b.setAttribute('aria-checked', String(b === e.currentTarget))); paint(); } } }, sz)));
    const body = h('div.pc', [
      h('div.pc-media', [main, thumbs]),
      h('div.pc-body', [
        h('p.pc-tag', p.tag),
        h('h2.sheet-title', p.name),
        h('p.pc-price', [h('strong', TS.money(p.price)), h('span', p.stock)]),
        h('p.pc-lead', p.lead),
        h('div.pc-row', [h('span.pc-label', ['Colour: ', colourName_]), swatches]),
        h('div.pc-row', [h('span.pc-label', ['Size ', h('button.pc-guide', { type: 'button', 'data-sizes': '' }, 'Size guide')]), sizeBox]),
        note,
        h('div.sheet-actions', [addBtn, wa]),
        h('p.pc-small', ['Free delivery in Malaysia over RM400. ', h('a', { href: p.url, target: '_blank', rel: 'noopener' }, ['See it on tanaactivewear.com', h('span.sr-only', ' (opens in a new tab)')])]),
        h('details.pc-more', { open: true }, [h('summary', 'Why it works'), h('ul', p.benefits.map((x) => h('li', x)))]),
        h('details.pc-more', [h('summary', 'Best for'), h('ul', p.best.map((x) => h('li', x)))]),
        h('details.pc-more', [h('summary', 'Fabric and care'), h('ul', TS.data.fabric.map((x) => h('li', x)))]),
        h('details.pc-more', [h('summary', 'Delivery and exchanges'), h('ul', TS.data.shipping.map((x) => h('li', [h('strong', x.h + ': '), x.t])))]),
      ]),
    ]);
    paint();
    TS.sheet(body, { label: p.name, className: 'is-product' });
  };

  /* The owner, Ms Fazlin: her photos, her story and where to find her */
  TS.founderCard = (k) => {
    const f = TS.data.founder;
    let i = Math.max(0, Math.min(f.photos.length - 1, +k || 0));
    const main = h('img.fc-main', { alt: '' });
    const cap = h('p.fc-cap');
    const strip = h('div.fc-strip', f.photos.map((ph, j) => h('button', { type: 'button', 'aria-label': ph.cap, on: { click: () => set(j) } }, h('img', { src: TS.img(ph.src), alt: '', loading: 'lazy' }))));
    const set = (j) => {
      i = j;
      main.src = TS.img(f.photos[j].src);
      main.alt = f.photos[j].alt;
      cap.textContent = f.photos[j].cap;
      TS.$$('button', strip).forEach((b, n) => b.setAttribute('aria-current', String(n === j)));
    };
    const body = h('div.fc', [
      h('figure.fc-media', [main, cap, strip]),
      h('div.fc-body', [
        h('p.pc-tag', f.role),
        h('h2.sheet-title', f.name),
        ...f.bio.map((t) => h('p.fc-bio', t)),
        h('div.sheet-actions', [
          h('a.btn.btn-main', { href: 'shop.html' }, 'Shop the collection'),
          h('a.btn.btn-line', { href: TS.data.brand.reclub, target: '_blank', rel: 'noopener' }, 'Play at one of her games'),
        ]),
        h('p.pc-small', [h('a', { href: f.reclub, target: '_blank', rel: 'noopener' }, 'Her Reclub profile'), ' and ', h('a', { href: TS.data.brand.igWear, target: '_blank', rel: 'noopener' }, '@tana_activewear'), '.']),
      ]),
    ]);
    set(i);
    TS.sheet(body, { label: f.name, className: 'is-founder' });
  };

  /* A post from the club's Instagram */
  TS.journalCard = (id) => {
    const j = TS.data.journal.find((x) => x.id === id);
    if (!j) return;
    const main = h('img.jc-main', { src: TS.club(j.imgs[0]), alt: j.title });
    const strip = j.imgs.length > 1 ? h('div.jc-strip', j.imgs.map((n, k) => h('button', { type: 'button', 'aria-label': 'Photo ' + (k + 1), 'aria-current': String(k === 0), on: { click: (e) => { main.src = TS.club(n); TS.$$('button', strip).forEach((b) => b.setAttribute('aria-current', String(b === e.currentTarget))); } } }, h('img', { src: TS.club(n), alt: '', loading: 'lazy' })))) : null;
    const body = h('div.jc', [
      h('div.jc-media', [main, strip]),
      h('div.jc-body', [
        h('p.jc-date', j.date),
        h('h2.sheet-title', j.title),
        h('p.jc-text', j.text),
        h('div.sheet-actions', [
          h('a.btn.btn-main', { href: j.url, target: '_blank', rel: 'noopener' }, [TS.brandIcon('instagram'), 'See the post on Instagram']),
          h('a.btn.btn-line', { href: TS.data.brand.reclub, target: '_blank', rel: 'noopener' }, 'Book the next game'),
        ]),
      ]),
    ]);
    TS.sheet(body, { label: j.title, className: 'is-journal' });
  };

  /* TANA's size guides, and a size finder from three measurements */
  TS.sizeGuide = () => {
    const sz = TS.data.sizes;
    const out = h('p.sz-out', { 'aria-live': 'polite' }, 'Enter your measurements in centimetres.');
    const inp = (n, l) => h('label.sz-in', [h('span', l), h('input', { type: 'number', name: n, min: 60, max: 130, inputmode: 'numeric', placeholder: 'cm' })]);
    const form = h('form.sz-form', { on: { submit: (e) => {
      e.preventDefault();
      const f = new FormData(form);
      const m = ['bust', 'waist', 'hips'].map((k) => +f.get(k) || 0);
      if (!m.some(Boolean)) { out.textContent = 'Enter at least one measurement.'; return; }
      let pick = 0;
      sz.fit.forEach((row, i) => { if (m.every((v, k) => !v || v >= row[k + 1] - 0.5)) pick = i; });
      const s = sz.fit[pick][0];
      out.innerHTML = '';
      out.append('Try ', h('strong', s), '. Between two sizes? TANA suggests sizing up.');
    } } }, [inp('bust', 'Bust'), inp('waist', 'Waist'), inp('hips', 'Hips'), h('button.btn.btn-main', { type: 'submit' }, 'Find my size')]);
    const table = (head, rows) => h('table.sz-table', [h('thead', h('tr', head.map((x) => h('th', { scope: 'col' }, x)))), h('tbody', rows.map((r) => h('tr', r.map((c, i) => (i ? h('td', c) : h('th', { scope: 'row' }, c))))))]);
    const body = h('div.sz', [
      h('h2.sheet-title', 'Size guide'),
      h('p.sz-lead', 'TANA’s own size charts, in centimetres. Exchanges are free within 7 days if the fit is off.'),
      form, out,
      h('h3.sz-h', 'Sets'),
      table(['Size', 'Bust', 'Waist', 'Hips'], sz.general),
      h('h3.sz-h', 'Numeric sizes'),
      table(['Size', 'Same as', 'Bust', 'Waist', 'Hips'], sz.numeric),
    ]);
    TS.sheet(body, { label: 'Size guide', className: 'is-sizes' });
  };

  TS.deliveryCard = () => {
    const body = h('div.dl', [
      h('h2.sheet-title', 'Delivery, exchanges and payment'),
      h('dl.dl-list', TS.data.shipping.map((x) => h('div', [h('dt', x.h), h('dd', x.t)]))),
      h('p.dl-note', ['Questions about an order? Email ', h('a', { href: 'mailto:' + TS.data.brand.support }, TS.data.brand.support), ' or message us on WhatsApp. ', TS.data.brand.reply]),
      h('div.sheet-actions', [h('a.btn.btn-main', { href: TS.wa('Hello TANA, a question about my order'), target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'WhatsApp us']), h('button.btn.btn-line', { type: 'button', 'data-sizes': '' }, 'Size guide')]),
    ]);
    TS.sheet(body, { label: 'Delivery and returns', className: 'is-delivery' });
  };

  /* Directions: the route inside the page, to a venue, from the visitor's location or a typed place */
  TS.directions = (venueId) => {
    const list = ['cave', 'hood', 'office'].map(TS.venue);
    let v = TS.venue(venueId) || list[0];
    const frame = h('iframe', { title: 'Map', loading: 'lazy', referrerpolicy: 'no-referrer-when-downgrade' });
    const status = h('p.dir-status', { 'aria-live': 'polite' });
    const input = h('input', { type: 'text', name: 'from', placeholder: 'Starting point, for example KLCC', autocomplete: 'off', 'aria-label': 'Starting point' });
    const gmaps = h('a.btn.btn-main.dir-btn', { target: '_blank', rel: 'noopener' }, 'Open in Google Maps');
    const waze = h('a.btn.btn-line.dir-btn', { target: '_blank', rel: 'noopener' }, 'Open in Waze');
    const title = h('h2.sheet-title');
    const addr = h('p.dir-addr');
    const dest = () => v.lat + ',' + v.lng;
    const setVenue = (nv) => {
      v = nv;
      title.textContent = 'Directions to ' + v.name;
      addr.innerHTML = '';
      addr.append(h('strong', v.name + ', ' + v.area), h('br'), v.address);
      frame.src = 'https://maps.google.com/maps?q=' + dest() + '&z=15&output=embed';
      status.textContent = v.note + ' Pick a starting point to see the route.';
      gmaps.href = 'https://www.google.com/maps/dir/?api=1&destination=' + dest() + (v.placeId ? '&destination_place_id=' + v.placeId : '');
      waze.href = 'https://waze.com/ul?ll=' + dest() + '&navigate=yes';
      TS.$$('.dir-venue', pick).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v.id)));
    };
    const route = (from, label) => {
      frame.src = 'https://maps.google.com/maps?saddr=' + encodeURIComponent(from) + '&daddr=' + dest() + '&output=embed';
      status.textContent = 'Route from ' + (label || from) + ' to ' + v.name + '.';
      gmaps.href = 'https://www.google.com/maps/dir/?api=1&origin=' + encodeURIComponent(from) + '&destination=' + dest() + (v.placeId ? '&destination_place_id=' + v.placeId : '');
    };
    const mine = () => {
      if (!navigator.geolocation) { status.textContent = 'Your browser cannot share its location. Type a starting point instead.'; return; }
      status.textContent = 'Finding you…';
      navigator.geolocation.getCurrentPosition(
        (p) => route(p.coords.latitude.toFixed(5) + ',' + p.coords.longitude.toFixed(5), 'your location'),
        () => { status.textContent = 'Location is off or blocked. Type a starting point instead.'; input.focus(); },
        { timeout: 8000, maximumAge: 300000 });
    };
    const pick = h('div.dir-venues', { role: 'group', 'aria-label': 'Venue' }, list.map((x) => h('button.dir-venue', { type: 'button', 'data-v': x.id, 'aria-pressed': 'false', on: { click: () => setVenue(x) } }, [h('strong', x.name), h('span', x.area)])));
    const body = h('div.dir', [
      h('div.dir-side', [
        title, pick, addr,
        h('form.dir-from', { on: { submit: (e) => { e.preventDefault(); const val = input.value.trim(); if (val) route(val + ', Kuala Lumpur', val); else input.focus(); } } }, [input, h('button.btn.btn-line.dir-go', { type: 'submit' }, 'Show route')]),
        h('div.dir-chips', [h('button.dir-chip.is-me', { type: 'button', on: { click: mine } }, 'My location')].concat(['KLCC', 'Bangsar', 'Mont Kiara', 'Petaling Jaya'].map((f) => h('button.dir-chip', { type: 'button', on: { click: () => { input.value = f; route(f + ', Kuala Lumpur', f); } } }, f)))),
        status,
        h('div.dir-actions', [gmaps, waze]),
      ]),
      h('div.dir-map', frame),
    ]);
    setVenue(v);
    TS.sheet(body, { label: 'Directions', className: 'is-dir' });
  };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-session],[data-product],[data-journal],[data-sizes],[data-delivery],[data-directions],[data-founder]');
    if (!t || t.closest('.pc-sw, .pc-size')) return;
    e.preventDefault();
    if (t.hasAttribute('data-session')) TS.sessionCard(t.getAttribute('data-session'));
    else if (t.hasAttribute('data-founder')) TS.founderCard(t.getAttribute('data-founder'));
    else if (t.hasAttribute('data-product')) { if (TS.bag) TS.bag.close(); TS.productCard(t.getAttribute('data-product'), t.getAttribute('data-colour'), t.getAttribute('data-size')); }
    else if (t.hasAttribute('data-journal')) TS.journalCard(t.getAttribute('data-journal'));
    else if (t.hasAttribute('data-sizes')) TS.sizeGuide();
    else if (t.hasAttribute('data-delivery')) TS.deliveryCard();
    else if (t.hasAttribute('data-directions')) TS.directions(t.getAttribute('data-directions'));
  });

  /* Whole cards are clickable: a click on a card's empty space does what its main button does */
  document.addEventListener('click', (e) => {
    const card = e.target.closest('[data-click]');
    if (!card || e.target.closest('a, button, input, select, textarea, label, summary, [role="radio"]')) return;
    const main = card.querySelector('[data-click-main]') || card.querySelector('a[href], button');
    if (main) main.click();
  });

  /* FAQ accordions: one open at a time per list */
  function faqs() {
    TS.$$('[data-faq]').forEach((list) => {
      list.addEventListener('toggle', (e) => {
        if (e.target.tagName !== 'DETAILS' || !e.target.open) return;
        TS.$$('details[open]', list).forEach((d) => { if (d !== e.target) d.open = false; });
      }, true);
    });
  }

  TS.ui = {
    init() {
      document.documentElement.classList.add('js');
      smooth();
      header();
      menu();
      anchors();
      maps();
      fill();
      faqs();
    },
  };
})();
