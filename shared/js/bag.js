/* The TANA bag: add a set in a colour and size, change quantities, see how far free delivery is, then check out
   (contact and delivery, payment method, review) or send the whole bag on WhatsApp. Delivery follows TANA's own rules:
   RM10 in Peninsular Malaysia, RM12 in East Malaysia, free over RM400 in Malaysia; international is quoted.
   Demo: the bag lives in the browser and no payment is taken; placed orders go to the desk. */
(() => {
  const TS = window.TS;
  const { h } = TS;
  const FREE = 400;
  const EAST = ['Sabah', 'Sarawak', 'Labuan'];
  const STATES = ['Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Penang', 'Perak', 'Perlis', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu', 'Outside Malaysia'];

  const read = () => TS.store.get('bag', []);
  const write = (items) => { TS.store.set('bag', items); paint(); TS.emit('bag:changed', items); };
  const key = (i) => i.pid + '|' + i.colour + '|' + i.size;
  const product = (i) => TS.product(i.pid);
  const colourOf = (i) => (product(i).colours.find((c) => c.name === i.colour) || product(i).colours[0]);
  const count = () => read().reduce((n, i) => n + i.qty, 0);
  const subtotal = () => read().reduce((n, i) => n + i.qty * product(i).price, 0);
  const deliveryFor = (state, sub) => {
    if (state === 'Outside Malaysia') return { fee: null, text: 'Quoted on WhatsApp, 7 to 14 business days' };
    if (sub >= FREE) return { fee: 0, text: 'Free delivery in Malaysia' };
    return EAST.includes(state) ? { fee: 12, text: 'East Malaysia, 4 to 7 business days' } : { fee: 10, text: 'Peninsular Malaysia, 2 to 4 business days' };
  };
  TS.soldOut = (pid, colour, size) => { const p = TS.product(pid); return !!(p && p.soldOut && p.soldOut.includes(colour + '|' + size)); };

  function add(item, opts) {
    opts = opts || {};
    const items = read();
    const k = key(item);
    const found = items.find((i) => key(i) === k);
    if (found) found.qty = Math.min(9, found.qty + (item.qty || 1));
    else items.push({ pid: item.pid, colour: item.colour, size: item.size, qty: item.qty || 1 });
    write(items);
    if (TS.desk && opts.source) TS.desk.add('lead', Object.assign({ interests: ['Added to bag: ' + product(item).short] }, TS.store.get('lead', {}) || {}));
    if (opts.open !== false) open();
    else TS.toast(product(item).short + ', ' + item.colour + ', size ' + item.size + ' added to your bag');
  }
  const setQty = (k, q) => { const items = read().map((i) => (key(i) === k ? Object.assign({}, i, { qty: Math.max(1, Math.min(9, q)) }) : i)); write(items); };
  const remove = (k) => write(read().filter((i) => key(i) !== k));

  /* ---------- header counters ---------- */
  function paint() {
    const n = count();
    TS.$$('[data-bag-count]').forEach((el) => { el.textContent = n; el.hidden = !n; });
    TS.$$('[data-bag-open]').forEach((b) => b.setAttribute('aria-label', 'Your bag, ' + n + (n === 1 ? ' item' : ' items')));
    if (drawer && !drawer.hidden) render();
  }

  /* ---------- the drawer ---------- */
  let drawer = null, body = null;
  function build() {
    body = h('div.bg-body');
    drawer = h('div.bg', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Your bag', hidden: true, 'data-lenis-prevent': true, on: { click: (e) => { if (e.target === drawer) close(); } } },
      h('aside.bg-panel', [
        h('header.bg-head', [h('h2.bg-title', 'Your bag'), h('button.bg-x', { type: 'button', 'aria-label': 'Close the bag', on: { click: () => close() } }, TS.icon('close'))]),
        body,
      ]));
    document.body.appendChild(drawer);
  }
  function line(i) {
    const p = product(i), c = colourOf(i), k = key(i);
    return h('li.bg-item', [
      h('img', { src: TS.kit(c.imgs[0]), alt: '', width: 72, height: 96, loading: 'lazy' }),
      h('div.bg-info', [
        h('strong', p.short),
        h('span', c.name + ', size ' + i.size),
        h('div.bg-qty', { role: 'group', 'aria-label': 'Quantity' }, [
          h('button', { type: 'button', 'aria-label': 'One fewer', disabled: i.qty <= 1, on: { click: () => setQty(k, i.qty - 1) } }, '−'),
          h('output', String(i.qty)),
          h('button', { type: 'button', 'aria-label': 'One more', disabled: i.qty >= 9, on: { click: () => setQty(k, i.qty + 1) } }, '+'),
        ]),
      ]),
      h('div.bg-side', [h('b', TS.money(p.price * i.qty)), h('button.bg-rm', { type: 'button', on: { click: () => remove(k) } }, 'Remove')]),
    ]);
  }
  function render() {
    const items = read();
    body.innerHTML = '';
    TS.$('.bg-title', drawer).textContent = 'Your bag' + (items.length ? ' (' + count() + ')' : '');
    if (!items.length) {
      const best = TS.product('prestige');
      body.append(h('div.bg-empty', [
        h('p', 'Your bag is empty.'),
        h('a.btn.btn-main', { href: shopUrl(), on: { click: (e) => { if (location.pathname.endsWith('shop.html')) { e.preventDefault(); close(); } } } }, 'Shop the collection'),
        h('button.bg-best', { type: 'button', 'data-product': best.id }, [h('img', { src: TS.kit(best.colours[0].imgs[0]), alt: '' }), h('span', [h('strong', best.short), h('em', TS.money(best.price) + ', the set made for the court')])]),
      ]));
      return;
    }
    const sub = subtotal();
    const left = FREE - sub;
    body.append(
      h('div.bg-free', [
        h('p', left > 0 ? ['You’re ', h('strong', TS.money(left)), ' away from free delivery in Malaysia.'] : [h('strong', 'Free delivery'), ' in Malaysia on this order.']),
        h('span.bg-bar', h('i', { style: { width: Math.min(100, Math.round((sub / FREE) * 100)) + '%' } })),
      ]),
      h('ul.bg-list', items.map(line)),
      h('div.bg-foot', [
        h('p.bg-sub', [h('span', 'Subtotal'), h('strong', TS.money(sub))]),
        h('p.bg-note', 'Delivery from RM10, free over RM400 in Malaysia. Exchange sizes within 7 days.'),
        h('button.btn.btn-main.bg-go', { type: 'button', on: { click: () => checkout() } }, 'Check out'),
        h('a.btn.btn-line.bg-wa', { href: TS.wa(waText()), target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'Order on WhatsApp instead']),
      ]),
    );
  }
  const waText = () => 'Hello TANA, I would like to order:\n' + read().map((i) => '• ' + i.qty + ' x ' + product(i).name + ', ' + i.colour + ', size ' + i.size + ' (' + TS.money(product(i).price * i.qty) + ')').join('\n') + '\nSubtotal ' + TS.money(subtotal());
  const shopUrl = () => (location.pathname.endsWith('shop.html') ? 'shop.html' : 'shop.html');
  function open() {
    if (!drawer) build();
    render();
    TS.closeSheet && TS.closeSheet();
    drawer.hidden = false;
    document.documentElement.classList.add('bag-open');
    if (TS.lenis) TS.lenis.stop();
    requestAnimationFrame(() => drawer.classList.add('is-in'));
    setTimeout(() => { const x = TS.$('.bg-x', drawer); if (x) x.focus(); }, 60);
  }
  function close() {
    if (!drawer || drawer.hidden) return;
    drawer.classList.remove('is-in');
    document.documentElement.classList.remove('bag-open');
    if (TS.lenis && !document.documentElement.classList.contains('sheet-open')) TS.lenis.start();
    setTimeout(() => { drawer.hidden = true; }, TS.reducedMotion() ? 0 : 320);
  }

  /* ---------- checkout ---------- */
  function checkout() {
    const items = read();
    if (!items.length) return;
    close();
    const known = TS.store.get('lead', {}) || {};
    let step = 1;
    const data = { name: known.name || '', phone: known.phone || '', email: known.email || '', address: '', city: '', postcode: '', state: 'Kuala Lumpur', pay: 'fpx' };
    const box = h('div.co');
    const sub = subtotal();
    const summary = () => {
      const d = deliveryFor(data.state, sub);
      return h('aside.co-sum', [
        h('h3', 'Your order'),
        h('ul', read().map((i) => h('li', [h('img', { src: TS.kit(colourOf(i).imgs[0]), alt: '' }), h('span', [h('strong', i.qty + ' x ' + product(i).short), h('em', i.colour + ', size ' + i.size)]), h('b', TS.money(product(i).price * i.qty))]))),
        h('p', [h('span', 'Subtotal'), h('b', TS.money(sub))]),
        h('p', [h('span', 'Delivery'), h('b', d.fee == null ? 'Quoted' : d.fee ? TS.money(d.fee) : 'Free')]),
        h('p.co-total', [h('span', 'Total'), h('b', d.fee == null ? TS.money(sub) + ' + delivery' : TS.money(sub + d.fee))]),
        h('small', d.text),
      ]);
    };
    const steps = () => h('ol.co-steps', ['Details', 'Payment', 'Review'].map((t, i) => h('li', { class: i + 1 === step ? 'is-on' : i + 1 < step ? 'is-done' : '' }, [h('b', String(i + 1)), t])));
    const err = h('p.fm-err', { role: 'alert' });
    const field = (label, name, attrs) => h('label.fm-field', [h('span.fm-label', label), h('input', Object.assign({ name, value: data[name] || '', on: { input: (e) => { data[name] = e.target.value; } } }, attrs || {}))]);
    function draw() {
      box.innerHTML = '';
      err.textContent = '';
      let main;
      if (step === 1) {
        const state = h('select', { name: 'state', on: { change: (e) => { data.state = e.target.value; draw(); } } }, STATES.map((s) => h('option', { selected: s === data.state }, s)));
        main = h('form.fm', { novalidate: true, on: { submit: (e) => {
          e.preventDefault();
          if (!data.name.trim()) { err.textContent = 'Your name, please.'; return; }
          if (!TS.phoneOk(data.phone)) { err.textContent = 'A Malaysian mobile number for the courier and WhatsApp updates.'; return; }
          if (!data.email.trim() || !TS.emailOk(data.email.trim())) { err.textContent = 'An email for your confirmation and tracking number.'; return; }
          if (!data.address.trim() || !data.city.trim() || !/^\d{5}$/.test(data.postcode.trim()) && data.state !== 'Outside Malaysia') { err.textContent = 'Your full delivery address with a five digit postcode.'; return; }
          step = 2; draw();
        } } }, [
          h('div.fm-grid', [field('Full name', 'name', { autocomplete: 'name' }), field('Mobile (WhatsApp)', 'phone', { type: 'tel', autocomplete: 'tel', placeholder: '012-345 6789' }), field('Email', 'email', { type: 'email', autocomplete: 'email' })]),
          field('Address', 'address', { autocomplete: 'street-address', placeholder: 'Unit, street, area' }),
          h('div.fm-grid', [field('City', 'city', { autocomplete: 'address-level2' }), field('Postcode', 'postcode', { inputmode: 'numeric', autocomplete: 'postal-code', maxlength: 5 }), h('label.fm-field', [h('span.fm-label', 'State'), state])]),
          err,
          h('div.fm-actions', [h('button.btn.btn-main', { type: 'submit' }, 'Continue to payment')]),
        ]);
      } else if (step === 2) {
        const opt = (id, title, text) => h('label.co-pay', [h('input', { type: 'radio', name: 'pay', value: id, checked: data.pay === id, on: { change: () => { data.pay = id; } } }), h('span', [h('strong', title), h('em', text)])]);
        main = h('div.fm', [
          h('div.co-pays', [
            opt('fpx', 'FPX online banking', 'Pay from your bank account'),
            opt('card', 'Visa or Mastercard', 'Credit or debit card'),
            opt('ewallet', 'E-wallet', 'Selected e-wallets'),
          ]),
          h('p.co-demo', 'Demo: no payment is taken here. On the live shop this step opens the secure payment page.'),
          h('div.fm-actions', [h('button.btn.btn-line', { type: 'button', on: { click: () => { step = 1; draw(); } } }, 'Back'), h('button.btn.btn-main', { type: 'button', on: { click: () => { step = 3; draw(); } } }, 'Review order')]),
        ]);
      } else {
        const d = deliveryFor(data.state, sub);
        const payName = { fpx: 'FPX online banking', card: 'Visa or Mastercard', ewallet: 'E-wallet' }[data.pay];
        main = h('div.fm', [
          h('dl.co-review', [
            h('div', [h('dt', 'Deliver to'), h('dd', [data.name, h('br'), data.address + ', ' + data.postcode + ' ' + data.city + ', ' + data.state])]),
            h('div', [h('dt', 'Contact'), h('dd', data.phone + ', ' + data.email)]),
            h('div', [h('dt', 'Delivery'), h('dd', d.text)]),
            h('div', [h('dt', 'Payment'), h('dd', payName)]),
          ]),
          h('div.fm-actions', [h('button.btn.btn-line', { type: 'button', on: { click: () => { step = 2; draw(); } } }, 'Back'), h('button.btn.btn-main', { type: 'button', on: { click: place } }, 'Place order')]),
        ]);
      }
      box.append(h('div.co-main', [h('h2.sheet-title', 'Checkout'), steps(), main]), summary());
    }
    function place() {
      const d = deliveryFor(data.state, sub);
      const ref = 'TANA-' + String(Math.floor(10000 + Math.random() * 90000));
      const items = read().map((i) => ({ item: product(i).name, colour: i.colour, size: i.size, qty: i.qty, price: product(i).price }));
      const rec = { ref, name: data.name, phone: data.phone, email: data.email, address: data.address + ', ' + data.postcode + ' ' + data.city + ', ' + data.state, items, subtotal: sub, delivery: d.fee, total: d.fee == null ? null : sub + d.fee, pay: data.pay, status: 'Paid (demo)' };
      if (TS.desk) TS.desk.add('order', Object.assign({ text: items.map((x) => x.qty + ' x ' + x.item + ', ' + x.colour + ', ' + x.size).join('; ') }, rec));
      TS.store.set('lead', Object.assign({}, TS.store.get('lead', {}) || {}, { name: data.name, phone: data.phone, email: data.email }));
      write([]);
      box.innerHTML = '';
      box.append(h('div.co-done', { tabindex: '-1' }, [
        h('p.fm-ref', 'Order ' + ref),
        h('h2.sheet-title', 'Thank you, ' + TS.firstName(data.name) + '.'),
        h('p', 'Your order is in. A confirmation is on its way to ' + data.email + ', and the tracking number follows when it ships. ' + d.text + '.'),
        h('p', 'Wrong size when it arrives? Exchange it within 7 days, unworn with the tags on.'),
        h('div.fm-actions', [
          h('a.btn.btn-line', { href: TS.wa('Hello TANA, a question about my order ' + ref), target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'WhatsApp us about it']),
          h('a.btn.btn-main', { href: TS.data.brand.reclub, target: '_blank', rel: 'noopener' }, 'Wear it to a TANA game'),
        ]),
      ]));
      const done = TS.$('.co-done', box);
      if (done) done.focus({ preventScroll: true });
    }
    draw();
    TS.sheet(box, { label: 'Checkout', className: 'is-checkout' });
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-bag-open]');
    if (!t) return;
    e.preventDefault();
    open();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drawer && !drawer.hidden) close(); });
  TS.on('store:changed', (k) => { if (k === 'bag') paint(); });

  TS.bag = { add, open, close, count, subtotal, items: read, checkout, paint, setQty, remove };
  document.addEventListener('DOMContentLoaded', paint);
})();
