/* Ace, the club assistant, modelled on the MIR (Malaysia Industrial Realtors) chat: a lead gate first (name, WhatsApp
   number, optional email, what you are here for, consent, "Prefer WhatsApp?"), then free text with intents and quick
   replies, and step-by-step flows that collect what the club needs: finding the right game, joining the community,
   applying for membership, finding a size, ordering a TANA set, partnership enquiries. Everything goes to the club desk. */
(() => {
  const TS = window.TS;
  const { h } = TS;
  const D = () => TS.data;
  const B = () => TS.data.brand;

  let panel, log, form, input, chipsBox, launch, gateBox;
  let pending = null;
  let flow = null;
  let opts = { name: 'Ace', sub: 'TANA Sports Club assistant' };
  const chatId = TS.store.get('chatId', null) || (() => { const id = Math.random().toString(36).slice(2, 10); TS.store.set('chatId', id); return id; })();
  let transcript = TS.store.get('chat', []);
  let lead = TS.store.get('chatLead', null);

  function fmt(text) {
    return text.split('\n\n').map((para) => h('p', para.split('\n').flatMap((line, i) => {
      const bits = line.split(/(\*\*[^*]+\*\*)/g).filter(Boolean).map((b) => (b.startsWith('**') ? h('strong', b.slice(2, -2)) : b));
      return i ? [h('br'), ...bits] : bits;
    })));
  }
  function bubble(who, content) {
    const el = h('div.ch-msg.is-' + who, [who === 'bot' ? h('span.ch-av', { 'aria-hidden': 'true' }) : null, h('div.ch-bub', content)]);
    log.appendChild(el);
    requestAnimationFrame(() => { log.scrollTop = log.scrollHeight; });
    return el;
  }
  function remember(who, text) {
    transcript.push({ who, text, t: Date.now() });
    transcript = transcript.slice(-120);
    TS.store.set('chat', transcript);
    if (TS.desk && lead) TS.desk.add('chat', { chatId, name: lead.name, phone: lead.phone, messages: transcript, updated: new Date().toISOString() });
  }
  function you(text) { bubble('you', [h('p', text)]); remember('you', text); }

  let queue = Promise.resolve();
  function say(text, o) {
    o = o || {};
    queue = queue.then(() => new Promise((res) => {
      const typing = bubble('bot', [h('span.ch-typing', [h('i'), h('i'), h('i')])]);
      const wait = TS.reducedMotion() ? 40 : Math.min(950, 320 + text.length * 4);
      setTimeout(() => {
        typing.remove();
        bubble('bot', [...fmt(text), o.extra || null].filter(Boolean));
        remember('bot', text);
        setChips(o.chips || []);
        res();
      }, wait);
    }));
    return queue;
  }
  const chipLabels = {};
  function setChips(list) {
    chipsBox.innerHTML = '';
    list.forEach((c) => {
      if (typeof c !== 'string' && c.send) chipLabels[c.send] = c.label;
      const label = typeof c === 'string' ? c : c.label;
      chipsBox.appendChild(h('button.ch-chip', { type: 'button', on: { click: () => {
        if (c.href) { window.open(c.href, c.href.startsWith('mailto:') || c.href.startsWith('tel:') ? '_self' : '_blank', 'noopener'); return; }
        if (c.act) { c.act(); return; }
        handle(c.send || label);
      } } }, label));
    });
  }

  /* ---------- the gate ---------- */
  function gate() {
    const err = h('p.ch-err', { role: 'alert' });
    const known = TS.store.get('lead', {}) || {};
    const name = h('input.ch-in', { type: 'text', name: 'name', autocomplete: 'name', placeholder: 'Your name', 'aria-label': 'Your name', value: known.name || '' });
    const phone = h('input.ch-in', { type: 'tel', name: 'phone', autocomplete: 'tel', inputmode: 'tel', placeholder: 'WhatsApp number, e.g. 012-345 6789', 'aria-label': 'WhatsApp number', value: known.phone || '' });
    const email = h('input.ch-in', { type: 'email', name: 'email', autocomplete: 'email', placeholder: 'Email (optional)', 'aria-label': 'Email, optional', value: known.email || '' });
    let role = '';
    const roleBox = h('div.ch-roles', { role: 'group', 'aria-label': 'I’m here to' }, ['Shop TANA', 'Play a game', 'Join the club'].map((r) => h('button.ch-role', { type: 'button', 'aria-pressed': 'false', on: { click: (e) => { role = r; TS.$$('.ch-role', roleBox).forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget))); } } }, r)));
    const ok = h('input', { type: 'checkbox', name: 'consent' });
    gateBox = h('form.ch-gate', { novalidate: true, on: { submit: (e) => {
      e.preventDefault();
      if (!name.value.trim()) { err.textContent = 'Tell us your name.'; name.focus(); return; }
      if (!TS.phoneOk(phone.value)) { err.textContent = 'A Malaysian mobile number, so the club can reply on WhatsApp.'; phone.focus(); return; }
      if (!TS.emailOk(email.value.trim())) { err.textContent = 'That email doesn’t look right.'; email.focus(); return; }
      if (!role) { err.textContent = 'What brings you here today?'; return; }
      if (!ok.checked) { err.textContent = 'Tick the box so the club can reply.'; return; }
      lead = { name: name.value.trim(), phone: phone.value.trim(), email: email.value.trim(), role };
      TS.store.set('chatLead', lead);
      const k = TS.store.get('lead', {}) || {};
      TS.store.set('lead', Object.assign({}, k, { name: lead.name, phone: lead.phone, email: lead.email || k.email || '' }));
      if (TS.desk) TS.desk.add('lead', Object.assign({ interests: ['Started a chat'], source: 'Chat' }, lead));
      gateBox.remove();
      panel.classList.remove('is-gated');
      input.disabled = false;
      greet(true);
      const waiting = TS.store.get('chatPending', null);
      if (waiting) { TS.store.del('chatPending'); setTimeout(() => handle(waiting), 900); }
      setTimeout(() => input.focus(), 50);
    } } }, [
      h('p.ch-gate-h', 'Before we start'),
      h('p.ch-gate-p', 'So the TANA team can pick up where this chat leaves off.'),
      name, phone, email,
      h('p.ch-gate-q', 'I’m here to'),
      roleBox,
      h('label.ch-consent', [ok, h('span', 'TANA Activewear may contact me about my enquiry.')]),
      err,
      h('button.btn.btn-main.ch-go', { type: 'submit' }, 'Start chatting'),
      h('a.ch-wa', { href: TS.wa('Hello TANA'), target: '_blank', rel: 'noopener' }, [TS.brandIcon('whatsapp'), 'Prefer WhatsApp? Chat with us directly']),
    ]);
    log.appendChild(gateBox);
    panel.classList.add('is-gated');
    input.disabled = true;
  }

  const PLAY = ['Find me a game', 'When is the next game?', 'Prices', 'Where do you play?', 'I’m a beginner'];
  const JOIN = ['Join the community', 'Membership', 'Find me a game', 'Social gatherings', 'Is it women only?'];
  const SHOP = ['Show me the sets', 'Find my size', 'Delivery and returns', 'Order a set', 'What’s new?'];
  const MAIN = () => (lead && lead.role === 'Join the club' ? JOIN : lead && lead.role === 'Play a game' ? PLAY : SHOP);
  function greet(first) {
    const n = TS.firstName(lead.name);
    const intro = lead.role === 'Shop TANA'
      ? 'I can show you the TANA sets, find your size and put your order in the bag.'
      : lead.role === 'Join the club'
        ? 'I can sign you up to the community, explain membership, or find you a first game.'
        : lead.role === 'Play a game' ? 'I can find a game at your level with TANA Sports Club, tell you when the next one is, and how booking works.' : 'I can show you the TANA sets, find your size and send your order to the team.';
    say((first ? 'Thanks, ' + n + '. ' : 'Welcome back, ' + n + '. ') + 'I’m ' + opts.name + ', the TANA Activewear assistant. ' + intro + '\n\nWhat would you like to do?', { chips: MAIN() });
  }

  const T = (re) => (txt) => re.test(txt);
  let lastText = '';
  const interest = (label) => { if (TS.desk && lead) TS.desk.add('lead', { phone: lead.phone, name: lead.name, interests: [label], last: lastText }); };
  const close = () => toggle(false);
  const next = () => D().sessions.find((s) => s.next);
  const sessionLine = (s) => '• **' + s.name + '**: ' + s.when + (s.venue ? ', ' + TS.venue(s.venue).name : '') + (s.fee ? ', ' + TS.money(s.fee) : '') + ' (' + s.level.toLowerCase() + ')';

  const INTENTS = [
    { id: 'collab', test: T(/\b(sponsor|sponsorship|collab|collaborat\w*|partner|partnership|brand deal|influencer|corporate|team building)\b/i), run: () => startCollab() },
    { id: 'member', test: T(/\b(member|members|membership|perks|priority|subscribe|subscription|team tana|jersey)\b/i), run: () => {
      interest('Membership');
      const t = D().tiers;
      say('Three ways to be part of it:\n\n' + t.map((x) => '• **' + x.name + '**, ' + x.price + (x.per ? ' ' + x.per : '') + ': ' + x.perks.slice(0, 3).join(', ').toLowerCase()).join('\n') + '\n\nClub Member and Team TANA are proposals the club is setting up. Shall I put your name down?',
        { chips: [{ label: 'Apply for Club Member', send: '__tier:member' }, { label: 'Apply for Team TANA', send: '__tier:team' }, { label: 'Just the free community', send: 'Join the community' }] });
    } },
    { id: 'size', test: T(/\b(size|sizes|sizing|measure|measurements|bust|waist|hips?)\b|\b(does it|will it|how does it) fit\b/i), run: () => startSize() },
    { id: 'ship', test: T(/\b(deliver|delivery|shipping|ship|courier|track|returns?|exchange|order status)\b|\brefund\b.*\b(order|item|set|jacket|purchase)\b/i), run: () => {
      interest('Delivery');
      say(D().shipping.map((x) => '**' + x.h + ':** ' + x.t).join('\n') + '\n\nReturns for faulty or wrong items within 7 days: email ' + B().support + ' with your order number and photos.', { chips: [{ label: 'Delivery and returns', act: () => TS.deliveryCard() }, 'Show me the sets'] });
    } },
    { id: 'order', test: T(/\b(place an order|order (one|a|an|the|it|this)|i want to (buy|order|get)|i('d| would) like to (buy|order)|how (do|can) i order|buy (one|it|the|a))\b/i), run: (txt) => startOrder(pidFrom(txt)) },
    { id: 'sets', test: T(/\b(activewear|kit|shop|buy|jacket|jackets|skirt|legging|leggings|flare|sports bra|prestige|velocity|motion contour|eclipse|studio luxe|outfit|clothes|wear|tana sets?)\b/i), run: (txt) => showSets(txt) },
    { id: 'price', test: T(/\b(price|prices|fee|fees|cost|how much|rm\s?\d+|payment|qr)\b|\bpay\b/i), run: () => {
      interest('Prices');
      say('Fees per player, per session:\n\n' + D().sessions.filter((s) => s.fee).map((s) => '• ' + s.name + ': **' + TS.money(s.fee) + '**').join('\n') + '\n\nPay to confirm once you’re on the list: the QR comes in the group chat. No refunds within 24 hours, but you can send a replacement.',
        { chips: ['Find me a game', 'Membership', { label: 'Open Reclub', href: B().reclub }] });
    } },
    { id: 'next', test: T(/\b(next|upcoming|this week|tonight|tomorrow|schedule|calendar)\b|\bwhen (is|are|do you|does)\b/i), run: () => {
      interest('Next game');
      const s = next();
      const d = TS.daysUntil(s.next.date);
      say('The next game on Reclub is **' + s.name + '**, ' + s.next.label + (d > 1 ? ' (in ' + d + ' days)' : d === 1 ? ' (tomorrow)' : '') + ' at ' + TS.venue(s.venue).name + '. ' + TS.money(s.fee) + ' per player, two courts, balls provided. Hosted by ' + s.next.host + '.\n\nIt’s for intermediate players and up. Want something gentler?',
        { chips: [{ label: 'Book it on Reclub', href: s.next.url }, { label: 'Find me a game at my level', send: 'Find me a game' }, { label: 'Directions', send: '__dir:cave' }] });
    } },
    { id: 'find', test: T(/\b(find (me )?a game|which (session|game)|what (session|game)|suit(s|able)? me|my level|recommend)\b/i), run: () => startFind() },
    { id: 'beginner', test: T(/\b(beginner|new to|never played|first time|first game|learn|lesson|coach(ing)?|newbie)\b/i), run: () => {
      interest('Beginner');
      say('Welcome. Two sessions are made for players finding their feet:\n\n' + sessionLine(TS.session('sunday-pickle')) + '\n' + sessionLine(TS.session('friday-padel')) + '\n\nBring a paddle or rent one at the counter. The Monday competitive and full-set games are for intermediate players and up.',
        { chips: [{ label: 'Pickleball nights', act: () => TS.sessionCard('sunday-pickle') }, { label: 'Friday padel', act: () => TS.sessionCard('friday-padel') }, 'Join the community'] });
    } },
    { id: 'where', test: T(/\b(where|venue|address|location|located|court|courts|directions?|parking|map|cave|hood)\b/i), run: () => {
      interest('Venues');
      say('Most games are at **Cave by PP Club**, Jalan Nipah off Jalan Ampang, five minutes from the TANA office. Full-set padel is at **The Hood** in Chow Kit (mezzanine floor). Special editions move around: Pickle World, De Palma Social Club and others.',
        { chips: [{ label: 'Directions to Cave by PP Club', send: '__dir:cave' }, { label: 'Directions to The Hood', send: '__dir:hood' }, 'When is the next game?'] });
    } },
    { id: 'join', test: T(/\b(join|sign ?up|register|community|whatsapp group|group chat|add me)\b/i), run: () => startJoin() },
    { id: 'women', test: T(/\b(women|woman|ladies|girls?|female|guys)\b|\bmen only\b|\bonly (for )?(men|women|ladies)\b/i), run: () => {
      say('Everyone is welcome. TANA Sports Club plays to bring more women onto the courts, with the support of the men, and some nights have their own line-up, like the all-men Mexicano at Joy Division Padel.', { chips: ['Find me a game', 'Join the community'] });
    } },
    { id: 'cancel', test: T(/\b(cancel|refund|can'?t make|cannot make|replacement|no.?show)\b/i), run: () => {
      say('No refunds within 24 hours of the game, but you’re welcome to send a replacement player. Payment is upfront to avoid no-shows.', { chips: MAIN().slice(0, 3) });
    } },
    { id: 'gear', test: T(/\b(paddle|racket|racquet|rent|equipment|balls?|shoes|bring)\b/i), run: () => {
      say('Bring your paddle or rent one at the counter. Balls are provided, and padel nights use new balls. Court shoes help on the turf.', { chips: ['Find me a game', 'Show me the sets'] });
    } },
    { id: 'social', test: T(/\b(instagram|insta|ig|tiktok|facebook|follow you|your socials|social media)\b/i), run: () => {
      say('Follow the club at **@tanasportsclub** for games and photos, and the label at **@tana_activewear** for new drops.', { chips: [{ label: '@tanasportsclub', href: B().igClub }, { label: '@tana_activewear', href: B().igWear }, { label: 'Reclub', href: B().reclub }] });
    } },
    { id: 'photos', test: T(/\b(photo|photos|video|camera|consent|privacy)\b/i), run: () => {
      say('Session photos and videos may be used on the club’s Instagram. If you’d rather not appear, tell the organisers before the session starts and they’ll respect it.', { chips: [{ label: 'See @tanasportsclub', href: B().igClub }, 'Join the community'] });
    } },
    { id: 'events', test: T(/\b(event|events|social|gathering|party|merdeka|americano|mexicano|tournament|tatler|prize)\b/i), run: () => {
      interest('Events');
      say('Besides the weekly games, the club runs special editions: the **Social Gathering** (May 2026: three hours of padel social games, food and drinks, no payment), **Social Americano** nights with prizes, a **Merdeka Padel Weekend**, and outings like the **Tatler Padel Series**. Join the community to hear about the next one first.',
        { chips: ['Join the community', { label: 'See them on Instagram', href: B().igClub }] });
    } },
    { id: 'review', test: T(/\b(review|reviews|feedback|rating|testimonial)\b/i), run: () => {
      say('We’d love to hear it. Reviews go to the club for approval, then onto the website.', { chips: [{ label: 'Write a review', act: () => { close(); TS.reviewSheet(); } }] });
    } },
    { id: 'contact', test: T(/\b(phone|call|whatsapp|email|e-mail|contact|number|reach|human|real person|agent|speak to|talk to)\b/i), run: () => {
      say('WhatsApp is quickest: **' + B().phone + '**, or email **' + B().email + '**. ' + B().reply, { chips: [{ label: 'Open WhatsApp', href: TS.wa('Hello TANA Sports Club, this is ' + (lead ? lead.name : '') + '. ' + (lastText || '')) }, { label: 'Call', href: 'tel:' + B().tel }, { label: 'Email', href: 'mailto:' + B().email }] });
    } },
    { id: 'thanks', test: T(/\b(thank|thanks|terima kasih|tq)\b/i), run: () => say('You’re welcome. Anything else?', { chips: MAIN().slice(0, 3) }) },
    { id: 'greet', test: T(/^(hi|hello|hey|hai|salam|assalamualaikum|good (morning|afternoon|evening))\b/i), run: () => say('Hello again. How can I help?', { chips: MAIN() }) },
    { id: 'bye', test: T(/\b(bye|goodbye|that'?s all|nothing else)\b/i), run: () => say('See you on court. The club has this conversation, so you won’t need to repeat yourself.') },
  ];

  function pass(q, kind) {
    if (TS.desk) TS.desk.add(kind || 'question', { name: lead && lead.name, phone: lead && lead.phone, text: q });
    say('I’ll pass that to the TANA team with your question written out, and they’ll reply on WhatsApp. If it can’t wait, send it yourself:', { chips: [{ label: 'Send on WhatsApp', href: TS.wa('Hello TANA, this is ' + (lead ? lead.name : '') + '. ' + q) }, 'Show me the sets'] });
  }

  /* ---------- flows ---------- */
  function startFind() {
    interest('Find a game');
    flow = {};
    say('Happy to. Padel, pickleball, or either?', { chips: ['Padel', 'Pickleball', 'Either'] });
    pending = (t) => {
      flow.sport = /pickle/i.test(t) ? 'Pickleball' : /padel/i.test(t) ? 'Padel' : 'Both';
      say('And your level?', { chips: ['New to it', 'Upper beginner', 'Intermediate', 'Advanced'] });
      pending = (l) => {
        flow.level = l;
        const s = TS.suggest(flow.sport, l);
        const v = s.venue ? TS.venue(s.venue) : null;
        const extra = h('button.ch-card', { type: 'button', on: { click: () => TS.sessionCard(s.id) } }, [h('span', 'Suggested for you'), h('strong', s.name), h('em', s.when + (v ? ', ' + v.name : '') + (s.fee ? ', ' + TS.money(s.fee) : ''))]);
        say('Try **' + s.name + '**. ' + s.text, { extra, chips: [{ label: s.next ? 'Book it on Reclub' : 'Book on Reclub', href: s.next ? s.next.url : B().reclub }, 'Join the community', 'Something else'] });
        interest('Suggested: ' + s.name);
        flow = null;
      };
    };
  }

  function startJoin() {
    interest('Join');
    flow = {};
    say('Let’s sign you up. It’s free. Padel, pickleball or both?', { chips: ['Padel', 'Pickleball', 'Both'] });
    pending = (t) => {
      flow.sport = /pickle/i.test(t) ? 'Pickleball' : /padel/i.test(t) ? 'Padel' : 'Both';
      say('Your level?', { chips: ['New to it', 'Upper beginner', 'Intermediate', 'Advanced'] });
      pending = (l) => {
        flow.level = l;
        say('When do you like to play?', { chips: ['Weeknights', 'Weekend mornings', 'Weekend nights', 'Any time'] });
        pending = (w) => {
          flow.when = [w];
          say('Here’s what I’ll send the club:\n\n**' + lead.name + '**, ' + lead.phone + '\n' + flow.sport + ', ' + flow.level.toLowerCase() + ', ' + w.toLowerCase() + '\n\nShall I sign you up?', { chips: [{ label: 'Yes, sign me up', send: '__yes' }, { label: 'Not now', send: '__no' }] });
          pending = (y) => {
            if (y === '__no' || /^no|not now|cancel/i.test(y)) { flow = null; say('No problem. Anything else?', { chips: MAIN() }); return; }
            const rec = { ref: TS.ref('TSC'), name: lead.name, phone: lead.phone, email: lead.email, sport: flow.sport, level: flow.level, when: flow.when, heard: 'Chat', source: 'Chat' };
            if (TS.desk) TS.desk.add('signup', rec);
            TS.store.set('lead', Object.assign({}, TS.store.get('lead', {}) || {}, { sport: rec.sport, level: rec.level }));
            const s = TS.suggest(rec.sport, rec.level);
            say('Done, **' + rec.ref + '**. Welcome to TANA Sports Club. Last step: join the club on Reclub, where every session opens. A good first game for you: **' + s.name + '**, ' + s.when + '.',
              { chips: [{ label: 'Join on Reclub', href: B().reclub }, { label: 'See ' + s.short, act: () => TS.sessionCard(s.id) }, 'Membership'] });
            flow = null;
          };
        };
      };
    };
  }

  function startTier(id) {
    const t = D().tiers.find((x) => x.id === id);
    interest('Membership: ' + t.name);
    say('**' + t.name + '**, ' + t.price + ' ' + t.per + ' (a proposal the club is setting up):\n\n' + t.perks.map((p) => '• ' + p).join('\n') + '\n\nWhen would you like to start?', { chips: [1, 2, 3].map((k) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + k); return TS.MONTHS[d.getMonth()] + ' ' + d.getFullYear(); }) });
    pending = (m) => {
      const rec = { ref: TS.ref('TSM'), tier: t.name, price: t.price + ' ' + t.per, name: lead.name, phone: lead.phone, email: lead.email, sport: (TS.store.get('lead', {}) || {}).sport || 'Not said', level: (TS.store.get('lead', {}) || {}).level || 'Not said', start: m, note: 'Applied in the chat', status: 'New' };
      if (TS.desk) TS.desk.add('member', rec);
      say('Application sent: **' + rec.ref + '**, ' + t.name + ' from ' + m + '. The club confirms on WhatsApp with how to pay, before anything is charged.', { chips: [{ label: 'Join the club on Reclub', href: B().reclub }, 'Find me a game'] });
    };
  }

  /* which set a message is about: by name, or by what people call it */
  function pidFrom(txt) {
    const t = String(txt || '').toLowerCase();
    const alias = [['velocity', /velocity|jacket/], ['prestige', /prestige|courtwear|skirt/], ['motion', /motion|contour|legging/], ['eclipse', /eclipse/], ['studio', /studio|luxe/]];
    const a = alias.find(([, re]) => re.test(t));
    return a ? a[0] : null;
  }
  function showSets(txt) {
    interest('TANA Activewear');
    const ps = D().products;
    const hitId = pidFrom(txt);
    const hit = hitId ? TS.product(hitId) : null;
    if (hit) {
      say('**' + hit.name + '**, ' + TS.money(hit.price) + '. ' + hit.lead + '\n\nColours: ' + hit.colours.map((c) => c.name).join(', ') + '. Sizes ' + hit.sizes.join(', ') + '.', { chips: [{ label: 'See it', act: () => TS.productCard(hit.id) }, { label: 'Order on WhatsApp', send: '__order:' + hit.id }, 'Find my size'] });
      return;
    }
    say('The TANA sets, made in Malaysia for the court and the studio:\n\n' + ps.map((p) => '• **' + p.short + '**, ' + TS.money(p.price)).join('\n') + '\n\nFree delivery in Malaysia over RM400.', { chips: ps.map((p) => ({ label: p.short, act: () => TS.productCard(p.id) })).concat(['Find my size']) });
  }

  function startSize() {
    interest('Size help');
    flow = {};
    say('Let’s find your size from TANA’s chart. Your **bust** in cm? (Type a number, or skip.)', { chips: ['Skip', { label: 'Show the size guide', act: () => TS.sizeGuide() }] });
    const num = (t) => { const m = String(t).match(/\d{2,3}/); return m ? +m[0] : 0; };
    pending = (b) => {
      flow.b = num(b);
      say('Your **waist** in cm?', { chips: ['Skip'] });
      pending = (w) => {
        flow.w = num(w);
        say('And your **hips** in cm?', { chips: ['Skip'] });
        pending = (hp) => {
          flow.h = num(hp);
          const m = [flow.b, flow.w, flow.h];
          if (!m.some(Boolean)) { say('No numbers to work with. The size guide has TANA’s full chart.', { chips: [{ label: 'Size guide', act: () => TS.sizeGuide() }] }); flow = null; return; }
          let pick = 0;
          D().sizes.fit.forEach((row, i) => { if (m.every((v, k) => !v || v >= row[k + 1] - 0.5)) pick = i; });
          const s = D().sizes.fit[pick][0];
          say('Go for **' + s + '**. If you’re between two sizes, TANA suggests sizing up, and exchanges are free within 7 days.', { chips: ['Show me the sets', { label: 'Size guide', act: () => TS.sizeGuide() }] });
          if (TS.desk && lead) TS.desk.add('lead', { phone: lead.phone, name: lead.name, interests: ['Size ' + s] });
          flow = null;
        };
      };
    };
  }

  function startOrder(pid) {
    interest('Order');
    flow = {};
    const ps = D().products;
    const askColour = (p) => {
      flow.p = p;
      say('Which colour?', { chips: p.colours.map((c) => c.name) });
      pending = (c) => {
        flow.c = (p.colours.find((x) => x.name.toLowerCase() === c.toLowerCase()) || p.colours[0]).name;
        say('And the size?', { chips: p.sizes.concat(['Not sure']) });
        pending = (s) => {
          flow.s = /not sure/i.test(s) ? '' : s.toUpperCase();
          const text = 'Hello TANA, this is ' + lead.name + '. I would like the ' + p.name + ' in ' + flow.c + (flow.s ? ', size ' + flow.s : ', please help me with the size') + '.';
          if (TS.desk) TS.desk.add('order', { name: lead.name, phone: lead.phone, text: p.name + ', ' + flow.c + (flow.s ? ', size ' + flow.s : ', size to confirm') + ', ' + TS.money(p.price) });
          const out = flow.s && TS.soldOut(p.id, flow.c, flow.s);
          const pick = { pid: p.id, colour: flow.c, size: flow.s };
          say(out ? '**' + p.name + '** in ' + flow.c + ' is sold out in ' + flow.s + ' right now. Another size or colour?' : '**' + p.name + '**, ' + flow.c + (flow.s ? ', size ' + flow.s : '') + ', ' + TS.money(p.price) + '. Add it to your bag and check out, or send it to the team on WhatsApp.',
            { chips: out ? [{ label: 'Pick again', send: '__order:' + p.id }] : (flow.s ? [{ label: 'Add to bag', act: () => { TS.bag.add(pick, { source: 'chat' }); } }] : [{ label: 'Find my size', send: 'Find my size' }]).concat([{ label: 'Send on WhatsApp', href: TS.wa(text) }]) });
          flow = null;
        };
      };
    };
    const p0 = pid ? TS.product(pid) : null;
    if (p0) { askColour(p0); return; }
    say('Which set?', { chips: ps.map((p) => ({ label: p.short, send: '__order:' + p.id })) });
    pending = (t) => { const p = TS.product(t.replace('__order:', '')) || ps.find((x) => new RegExp(x.short.split(' ')[0], 'i').test(t)) || ps[0]; askColour(p); };
  }

  function startCollab() {
    interest('Partnership');
    say('TANA works with brands, venues and creators who share its values. What’s your brand or company?', { chips: [] });
    pending = (co) => {
      say('What did you have in mind? A sponsored game, a pop-up, a collaboration, a corporate session?', { chips: ['Sponsored game', 'Pop-up', 'Collaboration', 'Corporate session'] });
      pending = (what) => {
        pass(co + ': ' + what, 'collab');
      };
    };
  }

  /* ---------- dispatch ---------- */
  function handle(raw) {
    const txt = String(raw || '').trim();
    if (!txt) return;
    you(txt.startsWith('__') ? labelFor(txt) : txt);
    setChips([]);
    lastText = txt.startsWith('__') ? '' : txt;
    if (lead && lastText && TS.desk) TS.desk.add('lead', { phone: lead.phone, name: lead.name, last: lastText });
    if (txt.startsWith('__dir:')) { TS.directions(txt.slice(6)); say('The route opens over the page, from wherever you are starting.'); return; }
    if (txt.startsWith('__tier:')) { pending = null; startTier(txt.slice(7)); return; }
    if (txt.startsWith('__order:') && !pending) { startOrder(txt.slice(8)); return; }
    if (pending) { const p = pending; pending = null; p(txt); return; }
    if (/^(find me a game|find me a game at my level|something else)$/i.test(txt)) { startFind(); return; }
    if (/^join the community$/i.test(txt)) { startJoin(); return; }
    if (/^show me the sets$/i.test(txt)) { showSets(''); return; }
    if (/^(order on whatsapp|order a set)$/i.test(txt)) { startOrder(); return; }
    if (/^what’s new\??$/i.test(txt)) { showSets('new'); return; }
    if (/^find my size$/i.test(txt)) { startSize(); return; }
    const hit = INTENTS.find((i) => i.test(txt));
    if (hit) hit.run(txt);
    else pass(txt);
  }
  function labelFor(code) { return chipLabels[code] || code.replace(/^__\w+:?/, ''); }

  /* ---------- shell ---------- */
  function build() {
    launch = h('button.ch-launch' + (scrollY < 200 ? '.is-away' : ''), { type: 'button', 'aria-label': 'Chat with TANA Activewear', 'aria-expanded': 'false', on: { click: () => toggle() } }, [h('span.ch-launch-av', { 'aria-hidden': 'true' }), h('span.ch-launch-txt', 'Ask ' + opts.name), h('span.ch-dot', { 'aria-hidden': 'true' })]);
    log = h('div.ch-log', { role: 'log', 'aria-live': 'polite' });
    chipsBox = h('div.ch-chips');
    input = h('input.ch-input', { type: 'text', placeholder: 'Type a message', 'aria-label': 'Message', autocomplete: 'off', maxlength: 400 });
    form = h('form.ch-form', { on: { submit: (e) => { e.preventDefault(); const v = input.value; input.value = ''; handle(v); } } }, [input, h('button.ch-send', { type: 'submit', 'aria-label': 'Send' }, TS.icon('arrow'))]);
    panel = h('div.ch', { role: 'dialog', 'aria-label': 'Chat with TANA Activewear', hidden: true, 'data-lenis-prevent': true }, [
      h('header.ch-head', [h('span.ch-av.is-big', { 'aria-hidden': 'true' }), h('div', [h('strong', opts.name), h('span', [h('i.ch-live'), opts.sub])]),
        h('a.ch-headwa', { href: TS.wa('Hello TANA'), target: '_blank', rel: 'noopener', title: 'WhatsApp TANA' }, [TS.brandIcon('whatsapp'), h('span.sr-only', 'WhatsApp')]),
        h('button.ch-x', { type: 'button', 'aria-label': 'Close the chat', on: { click: () => toggle(false) } }, TS.icon('close'))]),
      log, chipsBox, form,
      h('p.ch-foot', ['Demo assistant. ', h('button.ch-desk', { type: 'button', 'data-desk': 'lead' }, 'See what the team receives')]),
    ]);
    document.body.append(launch, panel);
    if (transcript.length && lead) transcript.slice(-30).forEach((m) => bubble(m.who, m.who === 'bot' ? fmt(m.text) : [h('p', m.text)]));
    /* the launcher stays out of the hero and appears once the visitor scrolls */
    const onScroll = () => launch.classList.toggle('is-away', scrollY < 200);
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  function toggle(open) {
    if (!panel) build();
    const want = open == null ? panel.hidden : open;
    panel.hidden = !want;
    launch.setAttribute('aria-expanded', String(want));
    document.documentElement.classList.toggle('chat-open', want);
    if (want) {
      if (!lead) { if (!gateBox || !gateBox.isConnected) gate(); setTimeout(() => { const f = panel.querySelector('.ch-gate input'); if (f) f.focus(); }, 60); }
      else { panel.classList.remove('is-gated'); input.disabled = false; if (!log.querySelector('.ch-msg')) greet(false); setTimeout(() => input.focus(), 60); }
    } else launch.focus({ preventScroll: true });
  }
  function open(text) {
    toggle(true);
    if (text && lead) setTimeout(() => handle(text), 250);
    else if (text) TS.store.set('chatPending', text);
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-chat]');
    if (!t) return;
    e.preventDefault();
    TS.closeSheet && TS.closeSheet();
    open(t.getAttribute('data-chat') || '');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && panel && !panel.hidden && !document.documentElement.classList.contains('sheet-open') && !document.documentElement.classList.contains('dk-open')) toggle(false); });
  TS.on('desk:cleared', () => { lead = null; transcript = []; if (log) { log.innerHTML = ''; setChips([]); } });

  TS.chat = { init: (o) => { opts = Object.assign(opts, o || {}); build(); }, open, toggle };
})();
