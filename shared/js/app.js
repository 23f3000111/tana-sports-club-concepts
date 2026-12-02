/* Boot: one call per page, after every module has loaded.
   TS.boot({ concept: 'a' | 'b', fx: 'calm' | 'bouncy', chat: { name, sub } }) */
(() => {
  const TS = window.TS;
  TS.boot = (o) => {
    o = o || {};
    TS.concept = o.concept || 'a';
    TS.ui.init();

    TS.$$('[data-join-form]').forEach((box) => box.appendChild(TS.joinForm({ source: 'Join section', cta: box.getAttribute('data-cta') || undefined })));

    const walls = TS.$$('[data-reviews]');
    const draw = () => walls.forEach((w) => TS.renderReviews(w, { max: +w.getAttribute('data-max') || 6 }));
    draw();
    TS.on('reviews:changed', draw);
    TS.on('store:changed', (k) => { if (/^reviews/.test(k)) draw(); });

    TS.$$('[data-alert-form]').forEach(TS.alertForm);
    if (o.before) o.before();
    TS.fx.init(o.fx || 'calm');
    TS.chat.init(o.chat);
    if (o.after) o.after();

    /* safety: if the motion layer has not started after 3.5 s (a blocked script, a slow font), show everything */
    setTimeout(() => {
      if (!TS.fx.on) { document.documentElement.classList.remove('js-fx'); document.documentElement.classList.add('fx-off'); }
    }, 3500);
  };
})();
