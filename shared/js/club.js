/* The club's own forms: joining the community, applying for membership, writing a review, and game alerts.
   Every record goes to the club desk (desk.js). In this demo they live in the visitor's browser. */
(() => {
  const TS = window.TS;
  const { h } = TS;

  const lead = () => TS.store.get('lead', {}) || {};
  const remember = (rec) => TS.store.set('lead', Object.assign({}, lead(), { name: rec.name, phone: rec.phone, email: rec.email || lead().email || '', sport: rec.sport || lead().sport, level: rec.level || lead().level }));

  /* chips: single or multiple choice buttons that behave like radios or checkboxes */
  function chips(name, options, opts) {
    opts = opts || {};
    const box = h('div.fm-chips', { role: opts.multi ? 'group' : 'radiogroup', 'aria-label': opts.label || name, 'data-name': name });
    options.forEach((o) => box.appendChild(h('button.fm-chip', { type: 'button', role: opts.multi ? 'checkbox' : 'radio', 'aria-checked': String(o === opts.value), 'data-v': o,
      on: { click: (e) => {
        const b = e.currentTarget;
        if (opts.multi) b.setAttribute('aria-checked', String(b.getAttribute('aria-checked') !== 'true'));
        else TS.$$('.fm-chip', box).forEach((x) => x.setAttribute('aria-checked', String(x === b)));
        box.classList.remove('is-bad');
      } } }, o)));
    box.value = () => { const on = TS.$$('.fm-chip[aria-checked="true"]', box).map((b) => b.dataset.v); return opts.multi ? on : on[0] || ''; };
    return box;
  }
  const field = (label, input, hint) => h('label.fm-field', [h('span.fm-label', label), input, hint ? h('span.fm-hint', hint) : null]);
  const group = (label, el) => h('div.fm-field', [h('span.fm-label', label), el]);

  /* Which session suits a sport and a level */
  TS.suggest = (sport, level) => {
    const S = TS.session;
    const adv = /intermediate|advanced/i.test(level || '');
    if (/pickle/i.test(sport || '')) return S('sunday-pickle');
    if (/both/i.test(sport || '')) return adv ? S('monday-padel') : S('sunday-pickle');
    if (/advanced/i.test(level || '')) return S('monday-padel');
    if (/intermediate/i.test(level || '')) return S('full-set');
    return S('friday-padel');
  };

  /* ---------- joining the community ---------- */
  TS.joinForm = (opts) => {
    opts = opts || {};
    const known = lead();
    const err = h('p.fm-err', { role: 'alert' });
    const name = h('input', { type: 'text', name: 'name', autocomplete: 'name', required: true, value: known.name || '' });
    const phone = h('input', { type: 'tel', name: 'phone', autocomplete: 'tel', inputmode: 'tel', placeholder: '012-345 6789', required: true, value: known.phone || '' });
    const email = h('input', { type: 'email', name: 'email', autocomplete: 'email', placeholder: 'Optional', value: known.email || '' });
    const sport = chips('sport', ['Padel', 'Pickleball', 'Both'], { label: 'Sport', value: known.sport });
    const level = chips('level', ['New to it', 'Upper beginner', 'Intermediate', 'Advanced'], { label: 'Level', value: known.level });
    const when = chips('when', ['Weeknights', 'Weekend mornings', 'Weekend nights'], { label: 'When you like to play', multi: true });
    const heard = h('select', { name: 'heard' }, ['Instagram', 'Reclub', 'A friend', 'TANA Activewear', 'Somewhere else'].map((x) => h('option', x)));
    const ok = h('input', { type: 'checkbox', name: 'consent' });
    const wrap = h('div.fm-wrap');
    const form = h('form.fm.fm-join', { novalidate: true, on: { submit: (e) => {
      e.preventDefault();
      err.textContent = '';
      if (!name.value.trim()) { err.textContent = 'Tell us your name.'; name.focus(); return; }
      if (!TS.phoneOk(phone.value)) { err.textContent = 'A Malaysian mobile number, so we can send the games on WhatsApp.'; phone.focus(); return; }
      if (!TS.emailOk(email.value.trim())) { err.textContent = 'That email doesn’t look right.'; email.focus(); return; }
      if (!sport.value()) { err.textContent = 'Padel, pickleball or both?'; sport.classList.add('is-bad'); return; }
      if (!level.value()) { err.textContent = 'Pick the level closest to yours.'; level.classList.add('is-bad'); return; }
      if (!ok.checked) { err.textContent = 'Tick the box so the club can message you.'; return; }
      const rec = { ref: TS.ref('TSC'), name: name.value.trim(), phone: phone.value.trim(), email: email.value.trim(), sport: sport.value(), level: level.value(), when: when.value(), heard: heard.value, source: opts.source || 'Join form' };
      remember(rec);
      if (TS.desk) { TS.desk.add('signup', rec); TS.desk.add('lead', { name: rec.name, phone: rec.phone, email: rec.email, interests: ['Joined the community'], source: rec.source }); }
      TS.emit('club:joined', rec);
      done(rec);
    } } }, [
      h('div.fm-grid', [field('Your name', name), field('WhatsApp number', phone), field('Email', email)]),
      group('Sport', sport),
      group('Your level', level),
      group('When you like to play', when),
      field('How did you hear about us?', heard),
      h('label.fm-consent', [ok, h('span', 'TANA Sports Club may message me about games on WhatsApp. I know session photos may appear on Instagram, and I can opt out.')]),
      err,
      h('div.fm-actions', [h('button.btn.btn-main', { type: 'submit' }, opts.cta || 'Join TANA Sports Club'), h('a.fm-wa', { href: TS.wa('Hello TANA Sports Club, I would like to join'), target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'Or say hello on WhatsApp'])]),
    ]);
    function done(rec) {
      const s = TS.suggest(rec.sport, rec.level);
      wrap.innerHTML = '';
      wrap.appendChild(h('div.fm-done', { tabindex: '-1' }, [
        h('p.fm-ref', 'Reference ' + rec.ref),
        h('h3.fm-done-h', 'Welcome to the club, ' + TS.firstName(rec.name) + '.'),
        h('p', 'One step left: join TANA Sports Club on Reclub, where every session opens. We’ll send this week’s games to ' + rec.phone + '.'),
        s ? h('button.fm-suggest', { type: 'button', 'data-session': s.id }, [h('span', 'A good first game for you'), h('strong', s.name), h('em', s.when + (s.fee ? ', ' + TS.money(s.fee) : ''))]) : null,
        h('div.fm-actions', [
          h('a.btn.btn-main', { href: TS.data.brand.reclub, target: '_blank', rel: 'noopener' }, 'Join on Reclub'),
          h('a.btn.btn-line', { href: TS.wa('Hello TANA Sports Club, this is ' + rec.name + ' (' + rec.ref + '). I just joined on your website.'), target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'Say hello on WhatsApp']),
        ]),
        h('button.fm-link', { type: 'button', 'data-apply': 'member' }, 'Thinking of membership? See what members get'),
      ]));
      const d = TS.$('.fm-done', wrap);
      if (d) d.focus({ preventScroll: true });
      if (opts.onDone) opts.onDone(rec);
    }
    wrap.appendChild(form);
    return wrap;
  };
  TS.joinSheet = () => TS.sheet(h('div.fm-sheet', [h('h2.sheet-title', 'Join the community'), h('p.sheet-lead', 'Free. Tell us how you play and we’ll send the week’s games on WhatsApp.'), TS.joinForm({ source: 'Join pop-up' })]), { label: 'Join the community', className: 'is-form' });

  /* ---------- membership application ---------- */
  TS.applySheet = (tierId) => {
    const t = TS.data.tiers.find((x) => x.id === tierId) || TS.data.tiers[1];
    if (t.id === 'community') { TS.joinSheet(); return; }
    const known = lead();
    const err = h('p.fm-err', { role: 'alert' });
    const name = h('input', { type: 'text', name: 'name', autocomplete: 'name', value: known.name || '' });
    const phone = h('input', { type: 'tel', name: 'phone', autocomplete: 'tel', inputmode: 'tel', placeholder: '012-345 6789', value: known.phone || '' });
    const email = h('input', { type: 'email', name: 'email', autocomplete: 'email', placeholder: 'Optional', value: known.email || '' });
    const sport = chips('sport', ['Padel', 'Pickleball', 'Both'], { label: 'Sport', value: known.sport });
    const level = chips('level', ['New to it', 'Upper beginner', 'Intermediate', 'Advanced'], { label: 'Level', value: known.level });
    const months = [1, 2, 3].map((k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + k); return TS.MONTHS[d.getMonth()] + ' ' + d.getFullYear(); });
    const start = h('select', { name: 'start' }, months.map((m) => h('option', m)));
    const note = h('textarea', { name: 'note', rows: 2, placeholder: 'Anything we should know? Optional' });
    const ok = h('input', { type: 'checkbox', name: 'consent' });
    const wrap = h('div.fm-wrap');
    const form = h('form.fm', { novalidate: true, on: { submit: (e) => {
      e.preventDefault();
      if (!name.value.trim()) { err.textContent = 'Tell us your name.'; name.focus(); return; }
      if (!TS.phoneOk(phone.value)) { err.textContent = 'A Malaysian mobile number, so the club can confirm on WhatsApp.'; phone.focus(); return; }
      if (!TS.emailOk(email.value.trim())) { err.textContent = 'That email doesn’t look right.'; email.focus(); return; }
      if (!sport.value() || !level.value()) { err.textContent = 'Pick your sport and your level.'; return; }
      if (!ok.checked) { err.textContent = 'Tick the box so the club can contact you.'; return; }
      const rec = { ref: TS.ref('TSM'), tier: t.name, price: t.price + (t.per ? ' ' + t.per : ''), name: name.value.trim(), phone: phone.value.trim(), email: email.value.trim(), sport: sport.value(), level: level.value(), start: start.value, note: note.value.trim(), status: 'New' };
      remember(rec);
      if (TS.desk) { TS.desk.add('member', rec); TS.desk.add('lead', { name: rec.name, phone: rec.phone, email: rec.email, interests: ['Membership: ' + t.name] }); }
      wrap.innerHTML = '';
      wrap.appendChild(h('div.fm-done', [
        h('p.fm-ref', 'Reference ' + rec.ref),
        h('h3.fm-done-h', 'Application sent.'),
        h('p', 'Thanks, ' + TS.firstName(rec.name) + '. The club will confirm your ' + t.name + ' membership from ' + rec.start + ' on WhatsApp, with how to pay.'),
        h('div.fm-actions', [
          h('a.btn.btn-main', { href: TS.data.brand.reclub, target: '_blank', rel: 'noopener' }, 'Join the club on Reclub'),
          h('a.btn.btn-line', { href: TS.wa('Hello TANA Sports Club, this is ' + rec.name + '. I applied for ' + t.name + ' membership (' + rec.ref + ').'), target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'WhatsApp the club']),
        ]),
      ]));
    } } }, [
      h('div.fm-grid', [field('Your name', name), field('WhatsApp number', phone), field('Email', email)]),
      group('Sport', sport), group('Your level', level),
      h('div.fm-grid.is-2', [field('Start from', start), field('Note', note)]),
      h('label.fm-consent', [ok, h('span', 'TANA Sports Club may contact me about this application on WhatsApp.')]),
      err,
      h('div.fm-actions', [h('button.btn.btn-main', { type: 'submit' }, 'Send my application')]),
    ]);
    wrap.appendChild(form);
    const body = h('div.ap', [
      h('div.ap-tier.tone-' + t.tone, [
        h('p.ap-name', t.name),
        h('p.ap-price', [h('strong', t.price), t.per ? ' ' + t.per : '']),
        h('ul', t.perks.map((p) => h('li', [TS.icon('check'), p]))),
        t.proposal ? h('p.ap-note', 'Proposed tier and price, for TANA to confirm.') : null,
      ]),
      h('div.ap-form', [h('h2.sheet-title', 'Apply for ' + t.name), h('p.sheet-lead', 'Two minutes. The club confirms on WhatsApp before anything is paid.'), wrap]),
    ]);
    TS.sheet(body, { label: 'Apply for ' + t.name, className: 'is-apply' });
  };

  /* ---------- reviews ---------- */
  const mine = () => TS.store.get('reviews', []);
  const approved = () => TS.store.get('reviewsOk', []);
  const reviewList = () => {
    const ok = approved();
    const real = mine().filter((r) => !r.hidden).map((r) => Object.assign({}, r, { pending: !ok.includes(r.id) }));
    return real.concat(TS.data.reviews);
  };
  TS.reviewCard = (r, opts) => {
    opts = opts || {};
    const by = r.sample ? 'Sample review' : TS.firstName(r.name) + (r.name.split(/\s+/)[1] ? ' ' + r.name.split(/\s+/)[1][0] + '.' : '');
    return h('article.rv' + (r.sample ? '.is-sample' : '') + (r.pending ? '.is-pending' : ''), { 'data-id': r.id }, [
      opts.top ? opts.top(r) : null,
      h('div.rv-top', [TS.stars(r.stars), h('span.rv-session', r.session)]),
      h('blockquote.rv-text', h('p', r.text)),
      h('footer.rv-by', [h('span', by), r.pending ? h('em.rv-wait', 'Waiting for approval, only you can see it') : r.sample ? h('em.rv-wait', 'Replace with a member’s words') : null]),
    ]);
  };
  TS.renderReviews = (box, opts) => {
    if (!box) return;
    box.innerHTML = '';
    reviewList().slice(0, opts && opts.max ? opts.max : 8).forEach((r) => box.appendChild(TS.reviewCard(r, opts)));
    TS.emit('reviews:rendered', box);
  };
  TS.reviewSheet = () => {
    const known = lead();
    let stars = 0;
    const err = h('p.fm-err', { role: 'alert' });
    const starBox = h('div.fm-stars', { role: 'radiogroup', 'aria-label': 'Your rating' }, [1, 2, 3, 4, 5].map((n) => h('button.fm-star', { type: 'button', role: 'radio', 'aria-checked': 'false', 'aria-label': n + (n === 1 ? ' star' : ' stars'), on: { click: () => { stars = n; TS.$$('.fm-star', starBox).forEach((b, i) => { b.classList.toggle('is-on', i < n); b.setAttribute('aria-checked', String(i === n - 1)); }); } } }, TS.svg('0 0 24 24', [TS.icons.star[0]], { stroke: false }))));
    const name = h('input', { type: 'text', name: 'name', autocomplete: 'name', value: known.name || '' });
    const what = h('select', { name: 'what' }, TS.data.sessions.map((s) => h('option', s.name)).concat(TS.data.products.map((p) => h('option', p.name)), [h('option', 'Social gathering'), h('option', 'Something else')]));
    const text = h('textarea', { name: 'text', rows: 4, maxlength: 400, placeholder: 'What should the next player know?' });
    const ok = h('input', { type: 'checkbox', name: 'consent' });
    const form = h('form.fm', { novalidate: true, on: { submit: (e) => {
      e.preventDefault();
      if (!stars) { err.textContent = 'Pick a star rating.'; return; }
      if (!name.value.trim()) { err.textContent = 'Add your name. Only your first name and initial are shown.'; name.focus(); return; }
      if (text.value.trim().length < 20) { err.textContent = 'A sentence or two, please (at least 20 characters).'; text.focus(); return; }
      if (!ok.checked) { err.textContent = 'Tick the box so the club can publish it.'; return; }
      const rec = { id: 'r' + Date.now().toString(36), stars, name: name.value.trim(), session: what.value, text: text.value.trim(), created: new Date().toISOString() };
      TS.store.set('reviews', [rec].concat(mine()));
      if (TS.desk) TS.desk.add('review', rec);
      TS.emit('reviews:changed');
      TS.closeSheet();
      TS.toast('Thanks, ' + TS.firstName(rec.name) + '. Your review is with the club for approval.');
    } } }, [
      group('Your rating', starBox),
      h('div.fm-grid.is-2', [field('Your name', name, 'Shown as first name and initial'), field('What did you play or wear?', what)]),
      field('Your review', text),
      h('label.fm-consent', [ok, h('span', 'TANA Sports Club may publish this review on its website and social media.')]),
      err,
      h('div.fm-actions', [h('button.btn.btn-main', { type: 'submit' }, 'Send my review')]),
    ]);
    TS.sheet(h('div.fm-sheet', [h('h2.sheet-title', 'Write a review'), h('p.sheet-lead', 'Played with us or wear TANA? Tell the next player what to expect. The club approves reviews before they go up.'), form]), { label: 'Write a review', className: 'is-form' });
  };
  TS.approveReview = (id, yes) => {
    const ok = approved().filter((x) => x !== id);
    if (yes) ok.push(id);
    TS.store.set('reviewsOk', ok);
    if (yes === null) TS.store.set('reviews', mine().map((r) => (r.id === id ? Object.assign({}, r, { hidden: true }) : r)));
    TS.emit('reviews:changed');
  };

  /* ---------- game alerts (footer) ---------- */
  TS.alertForm = (form) => {
    if (!form) return;
    const input = form.querySelector('input');
    const note = form.querySelector('.fm-note') || h('p.fm-note', { 'aria-live': 'polite' });
    if (!note.isConnected) form.appendChild(note);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = input.value.trim();
      const isPhone = TS.phoneOk(v), isMail = /@/.test(v) && TS.emailOk(v);
      if (!isPhone && !isMail) { note.textContent = 'Enter a Malaysian mobile number or an email address.'; input.focus(); return; }
      if (TS.desk) TS.desk.add('alert', { contact: v, via: isPhone ? 'WhatsApp' : 'Email' });
      note.textContent = isPhone ? 'Done. The week’s games will come to you on WhatsApp.' : 'Done. The week’s games will come to your inbox.';
      input.value = '';
    });
  };

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-join],[data-apply],[data-review-write]');
    if (!t) return;
    e.preventDefault();
    if (t.hasAttribute('data-join')) TS.joinSheet();
    else if (t.hasAttribute('data-apply')) TS.applySheet(t.getAttribute('data-apply'));
    else TS.reviewSheet();
  });
})();
