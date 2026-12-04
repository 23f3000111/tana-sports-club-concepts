/* The club desk: what the TANA team would see behind the website. Tabs for community sign-ups, membership
   applications, reviews waiting for approval, chat leads and transcripts, questions passed on, and game alerts.
   In this demo the records live in the browser (localStorage); export any tab as CSV. */
(() => {
  const TS = window.TS;
  const { h } = TS;

  const all = () => TS.store.get('desk', []);
  function add(kind, rec) {
    const list = all();
    const digits = (p) => String(p || '').replace(/\D/g, '').replace(/^60/, '0');
    const same = (r) => (kind === 'lead' && r.kind === 'lead' && r.phone && rec.phone && digits(r.phone) === digits(rec.phone))
      || (kind === 'chat' && r.kind === 'chat' && r.chatId === rec.chatId)
      || (kind === 'review' && r.kind === 'review' && r.rid === rec.id);
    const i = list.findIndex(same);
    if (kind === 'review') { const { id, ...rest } = rec; rec = Object.assign(rest, { rid: id }); }
    if (i > -1) {
      const old = list[i];
      list[i] = Object.assign({}, old, rec, kind === 'lead' ? { interests: Array.from(new Set((old.interests || []).concat(rec.interests || []))) } : {}, { updated: new Date().toISOString() });
    } else list.unshift(Object.assign({ id: Math.random().toString(36).slice(2, 9), kind, created: new Date().toISOString() }, rec));
    TS.store.set('desk', list.slice(0, 400));
    refresh();
  }

  const TABS = [
    { id: 'signup', label: 'Community sign-ups', kinds: ['signup'] },
    { id: 'member', label: 'Membership', kinds: ['member'] },
    { id: 'review', label: 'Reviews to approve', kinds: ['review'] },
    { id: 'lead', label: 'Chat leads', kinds: ['lead', 'chat'] },
    { id: 'question', label: 'Questions', kinds: ['question', 'collab'] },
    { id: 'alert', label: 'News and alerts', kinds: ['alert'] },
  ];
  TABS.unshift({ id: 'order', label: 'Orders', kinds: ['order'] });
  const SAMPLES = {
    order: [{ sample: true, kind: 'order', ref: 'TANA-00000', name: 'Sample customer', phone: '012-000 0002', email: 'customer@example.com', address: 'Jalan Ampang, 55000 Kuala Lumpur', items: [{ item: 'TANA Prestige Courtwear', colour: 'Black', size: 'M', qty: 1, price: 309 }], subtotal: 309, delivery: 10, total: 319, pay: 'fpx', status: 'Paid (demo)', created: '2026-12-03T10:12:00' }],
    signup: [{ sample: true, kind: 'signup', ref: 'TSC-0000', name: 'Sample player', phone: '012-000 0000', sport: 'Padel', level: 'Upper beginner', when: ['Weeknights'], heard: 'Instagram', created: '2026-11-30T20:15:00' }],
    member: [{ sample: true, kind: 'member', ref: 'TSM-0000', name: 'Sample member', phone: '012-000 0001', tier: 'Club Member', price: 'RM39 a month', sport: 'Both', level: 'Intermediate', start: 'January 2027', status: 'New', created: '2026-12-01T09:40:00' }],
  };

  let dlg = null, tab = 'order';
  const fmtWhen = (iso) => (iso ? TS.stamp(iso) : '');
  const waTo = (phone, text) => 'https://wa.me/' + String(phone || '').replace(/\D/g, '').replace(/^0/, '60') + '?text=' + encodeURIComponent(text);
  const table = (head, rows) => h('div.dk-scroll', h('table.dk-table', [h('thead', h('tr', head.map((x) => h('th', { scope: 'col' }, x)))), h('tbody', rows)]));
  const empty = (t) => h('p.dk-empty', t);

  function rowsFor(t) {
    const list = all().filter((r) => t.kinds.includes(r.kind));
    return list.length ? list : (SAMPLES[t.id] || []);
  }

  function view() {
    const t = TABS.find((x) => x.id === tab);
    const rows = rowsFor(t);
    const box = h('div.dk-view');
    if (tab === 'order') {
      const payName = { fpx: 'FPX', card: 'Card', ewallet: 'E-wallet' };
      box.appendChild(rows.length ? table(['When', 'Order', 'Customer', 'Items', 'Total', 'Status', ''], rows.map((r) => h('tr', { class: r.sample ? 'is-sample' : '' }, r.items ? [
        h('td', fmtWhen(r.created)), h('td', [h('strong', r.ref), r.sample ? h('span.dk-ref', ' (sample)') : null, h('br'), h('span.dk-ref', payName[r.pay] || '')]),
        h('td', [h('strong', r.name), h('br'), h('span.dk-ref', r.phone + ', ' + r.email), h('br'), h('span.dk-ref', r.address)]),
        h('td', r.items.map((x) => h('div', x.qty + ' x ' + x.item.replace('TANA ', '') + ', ' + x.colour + ', ' + x.size))),
        h('td', r.total == null ? TS.money(r.subtotal) + ' + delivery' : TS.money(r.total)),
        h('td', h('span.dk-status' + (r.status === 'Shipped' ? '.is-ok' : ''), r.status || 'New')),
        h('td', h('div.dk-acts', [
          r.status !== 'Shipped' && !r.sample ? h('button.dk-btn.is-ok', { type: 'button', on: { click: () => { setField(r.id, { status: 'Shipped' }); TS.toast(r.ref + ' marked as shipped'); } } }, 'Mark shipped') : null,
          h('a.dk-btn', { href: waTo(r.phone, 'Hello ' + TS.firstName(r.name) + ', this is TANA Activewear about your order ' + r.ref + '.'), target: '_blank', rel: 'noopener' }, 'WhatsApp'),
        ])),
      ] : [
        h('td', fmtWhen(r.created)), h('td', [h('strong', 'From the chat'), h('br'), h('span.dk-ref', 'Sent on WhatsApp')]), h('td', [h('strong', r.name || ''), h('br'), h('span.dk-ref', r.phone || '')]), h('td', r.text || ''), h('td', ''), h('td', h('span.dk-status', 'Request')), h('td', ''),
      ]))) : empty('No orders yet.'));
    } else if (tab === 'signup') {
      box.appendChild(rows.length ? table(['When', 'Name', 'WhatsApp', 'Sport', 'Level', 'Plays', 'Heard via', ''], rows.map((r) => h('tr', { class: r.sample ? 'is-sample' : '' }, [
        h('td', fmtWhen(r.created)), h('td', [h('strong', r.name), h('br'), h('span.dk-ref', r.ref + (r.sample ? ' (sample)' : ''))]), h('td', r.phone), h('td', r.sport), h('td', r.level), h('td', (r.when || []).join(', ')), h('td', r.heard || ''),
        h('td', h('a.dk-btn', { href: waTo(r.phone, 'Hello ' + TS.firstName(r.name) + ', welcome to TANA Sports Club! Here are this week’s games: ' + TS.data.brand.reclub), target: '_blank', rel: 'noopener' }, 'Send games')),
      ]))) : empty('No sign-ups yet.'));
    } else if (tab === 'member') {
      box.appendChild(rows.length ? table(['When', 'Name', 'Tier', 'Start', 'Sport and level', 'Status', ''], rows.map((r) => h('tr', { class: r.sample ? 'is-sample' : '' }, [
        h('td', fmtWhen(r.created)), h('td', [h('strong', r.name), h('br'), h('span.dk-ref', r.ref + ', ' + r.phone + (r.sample ? ' (sample)' : ''))]), h('td', [r.tier, h('br'), h('span.dk-ref', r.price)]), h('td', r.start), h('td', r.sport + ', ' + r.level), h('td', h('span.dk-status' + (r.status === 'Confirmed' ? '.is-ok' : ''), r.status || 'New')),
        h('td', h('div.dk-acts', [
          r.status !== 'Confirmed' && !r.sample ? h('button.dk-btn.is-ok', { type: 'button', on: { click: () => { setField(r.id, { status: 'Confirmed' }); TS.toast(r.name + ' confirmed as ' + r.tier); } } }, 'Confirm') : null,
          h('a.dk-btn', { href: waTo(r.phone, 'Hello ' + TS.firstName(r.name) + ', this is TANA Sports Club about your ' + r.tier + ' membership (' + r.ref + ').'), target: '_blank', rel: 'noopener' }, 'WhatsApp'),
        ])),
      ]))) : empty('No applications yet.'));
    } else if (tab === 'review') {
      const ok = TS.store.get('reviewsOk', []);
      const real = all().filter((r) => r.kind === 'review');
      box.appendChild(h('p.dk-hint', 'Reviews from the website wait here. Approve one and it shows on the review wall; hide one and it never appears.'));
      box.appendChild(real.length ? h('div.dk-cards', real.map((r) => {
        const isOk = ok.includes(r.rid);
        return h('div.dk-card', [
          h('div.dk-card-top', [TS.stars(r.stars), h('strong', r.name), h('span.dk-ref', r.session + ', ' + fmtWhen(r.created))]),
          h('p', r.text),
          h('div.dk-acts', r.hidden ? [h('span.dk-status', 'Hidden')] : [
            isOk ? h('span.dk-status.is-ok', 'On the website') : h('button.dk-btn.is-ok', { type: 'button', on: { click: () => { TS.approveReview(r.rid, true); setField(r.id, { status: 'Approved' }); TS.toast('Review approved and live on the wall'); } } }, 'Approve'),
            h('button.dk-btn.is-no', { type: 'button', on: { click: () => { TS.approveReview(r.rid, null); setField(r.id, { hidden: true }); TS.toast('Review hidden'); } } }, 'Hide'),
          ]),
        ]);
      })) : empty('No reviews waiting. Write one from the review section to see how approval works.'));
    } else if (tab === 'lead') {
      const leads = all().filter((r) => r.kind === 'lead');
      const chats = all().filter((r) => r.kind === 'chat');
      box.appendChild(leads.length ? table(['When', 'Name', 'Contact', 'Here to', 'Interested in', 'Last message'], leads.map((r) => h('tr', [
        h('td', fmtWhen(r.updated || r.created)), h('td', h('strong', r.name || '')), h('td', [r.phone || '', r.email ? h('br') : null, r.email || '']), h('td', r.role || ''), h('td', (r.interests || []).join(', ')), h('td', r.last || ''),
      ]))) : empty('No chat leads yet. Start a chat to see one arrive.'));
      if (chats.length) {
        box.appendChild(h('h3.dk-h', 'Transcripts'));
        chats.forEach((c) => box.appendChild(h('details.dk-chat', [h('summary', (c.name || 'Visitor') + ', ' + (c.messages || []).length + ' messages, ' + fmtWhen(c.updated)),
          h('div.dk-msgs', (c.messages || []).map((m) => h('p.is-' + m.who, [h('strong', m.who === 'bot' ? 'Ace: ' : (c.name || 'Visitor') + ': '), m.text])))])));
      }
    } else if (tab === 'question') {
      box.appendChild(rows.length ? table(['When', 'From', 'Type', 'Message'], rows.map((r) => h('tr', [
        h('td', fmtWhen(r.created)), h('td', [h('strong', r.name || ''), h('br'), r.phone || '']), h('td', r.kind === 'collab' ? 'Partnership' : r.kind === 'order' ? 'Order' : 'Question'), h('td', r.text || ''),
      ]))) : empty('No questions passed on yet.'));
    } else if (tab === 'alert') {
      box.appendChild(rows.length ? table(['When', 'Contact', 'Via'], rows.map((r) => h('tr', [h('td', fmtWhen(r.created)), h('td', r.contact), h('td', r.via)]))) : empty('Nobody has signed up for game alerts yet.'));
    }
    return box;
  }

  function setField(id, patch) {
    const list = all().map((r) => (r.id === id ? Object.assign({}, r, patch) : r));
    TS.store.set('desk', list);
    refresh();
  }

  function csv() {
    const t = TABS.find((x) => x.id === tab);
    const rows = all().filter((r) => t.kinds.includes(r.kind));
    if (!rows.length) { TS.toast('Nothing to export in this tab yet'); return; }
    const keys = Array.from(rows.reduce((s, r) => { Object.keys(r).forEach((k) => { if (k !== 'messages') s.add(k); }); return s; }, new Set()));
    const q = (v) => '"' + String(Array.isArray(v) ? v.join('; ') : v == null ? '' : v).replace(/"/g, '""') + '"';
    TS.download('tana-' + t.id + '.csv', [keys.join(',')].concat(rows.map((r) => keys.map((k) => q(r[k])).join(','))).join('\n'), 'text/csv');
  }

  function build() {
    const nav = h('nav.dk-tabs', { 'aria-label': 'Desk sections' });
    const main = h('div.dk-main');
    dlg = h('div.dk', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Club desk', hidden: true, 'data-lenis-prevent': true }, h('div.dk-card-wrap', [
      h('header.dk-head', [
        h('div', [h('strong', 'Club desk'), h('span', 'What the TANA team sees. Demo: records stay in this browser.')]),
        h('div.dk-head-acts', [
          h('button.dk-btn', { type: 'button', on: { click: csv } }, 'Export CSV'),
          h('button.dk-btn.is-no', { type: 'button', on: { click: () => { if (confirm('Clear every demo record on this desk?')) { ['desk', 'reviews', 'reviewsOk', 'lead', 'chat', 'chatLead', 'chatId', 'bag'].forEach((k) => TS.store.del(k)); TS.emit('desk:cleared'); TS.emit('reviews:changed'); refresh(); } } } }, 'Clear demo data'),
          h('button.dk-x', { type: 'button', 'aria-label': 'Close the desk', on: { click: () => toggle(false) } }, TS.icon('close')),
        ]),
      ]),
      h('div.dk-body', [nav, main]),
    ]));
    document.body.appendChild(dlg);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) toggle(false); });
  }

  function refresh() {
    if (!dlg || dlg.hidden) return;
    const nav = TS.$('.dk-tabs', dlg), main = TS.$('.dk-main', dlg);
    nav.innerHTML = '';
    TABS.forEach((t) => {
      const n = all().filter((r) => t.kinds.includes(r.kind) && !(r.kind === 'review' && r.hidden)).length;
      nav.appendChild(h('button.dk-tab', { type: 'button', 'aria-current': String(t.id === tab), on: { click: () => { tab = t.id; refresh(); } } }, [h('span', t.label), h('em', String(n))]));
    });
    main.innerHTML = '';
    main.appendChild(view());
  }

  function toggle(open, which) {
    if (!dlg) build();
    if (which) tab = which;
    const want = open == null ? dlg.hidden : open;
    dlg.hidden = !want;
    document.documentElement.classList.toggle('dk-open', want);
    if (TS.lenis) want ? TS.lenis.stop() : (!document.documentElement.classList.contains('sheet-open') && TS.lenis.start());
    if (want) { refresh(); setTimeout(() => { const x = TS.$('.dk-x', dlg); if (x) x.focus(); }, 40); }
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-desk]');
    if (!t) return;
    e.preventDefault();
    TS.closeSheet && TS.closeSheet();
    if (TS.chat && document.documentElement.classList.contains('chat-open')) TS.chat.toggle(false);
    toggle(true, t.getAttribute('data-desk') || null);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && dlg && !dlg.hidden) toggle(false); });
  TS.on('store:changed', () => refresh());

  TS.desk = { add, toggle, refresh };
})();
