/* ELEK SOLAR — site interactions */
(() => {
  document.documentElement.classList.add('js');
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Header state */
  const header = $('.site-header');
  const onScroll = () => header && header.classList.toggle('scrolled', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile drawer */
  const drawer = $('.drawer');
  $$('[data-drawer-open]').forEach(b => b.addEventListener('click', () => { drawer.classList.add('open'); document.body.style.overflow = 'hidden'; }));
  $$('[data-drawer-close]').forEach(b => b.addEventListener('click', () => { drawer.classList.remove('open'); document.body.style.overflow = ''; }));
  addEventListener('keydown', e => { if (e.key === 'Escape' && drawer) { drawer.classList.remove('open'); document.body.style.overflow = ''; } });

  /* Reveal on scroll */
  const io = new IntersectionObserver((ents) => ents.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  $$('.reveal,.reveal-3d,.stat,.fx,.fx-stagger').forEach(el => io.observe(el));

  /* Floating particles (particles.js-style) */
  $$('canvas.particles').forEach(cv => {
    if (reduced) return;
    const host = cv.parentElement, g = cv.getContext('2d');
    let W, H, d, dots = [];
    const base = +(cv.dataset.dots || 0);
    const size = () => {
      d = Math.min(devicePixelRatio || 1, 2); W = cv.width = host.clientWidth * d; H = cv.height = host.clientHeight * d;
      const n = base || Math.round(Math.min(110, host.clientWidth * host.clientHeight / 11000));
      dots = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 2.6 + .8) * d,
        vx: (Math.random() - .5) * .35 * d, vy: (Math.random() - .5) * .35 * d, o: Math.random() * .5 + .25, t: Math.random() * 6 }));
    };
    size(); addEventListener('resize', size);
    let vis = true; new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(host);
    const tick = () => {
      requestAnimationFrame(tick); if (!vis || document.hidden) return;
      g.clearRect(0, 0, W, H);
      for (const p of dots) {
        p.x += p.vx; p.y += p.vy; p.t += .015;
        if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10; if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10;
        g.beginPath(); g.fillStyle = `rgba(255,255,255,${(p.o + Math.sin(p.t) * .15).toFixed(3)})`; g.arc(p.x, p.y, p.r, 0, 7); g.fill();
      }
    };
    tick();
  });

  /* Counters */
  const cio = new IntersectionObserver((ents) => ents.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const el = e.target, to = parseFloat(el.dataset.count), dec = (el.dataset.count.split('.')[1] || '').length;
    const t0 = performance.now(), dur = reduced ? 1 : 2000;
    const step = (now) => { const p = Math.min(1, (now - t0) / dur), v = to * (1 - Math.pow(1 - p, 3)); el.textContent = v.toFixed(dec); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: .5 });
  $$('[data-count]').forEach(el => cio.observe(el));

  /* 3D tilt cards */
  if (!reduced && matchMedia('(hover: hover)').matches) {
    $$('.tilt').forEach(card => {
      if (!card.querySelector('.glare')) card.insertAdjacentHTML('beforeend', '<span class="glare"></span>');
      const max = parseFloat(card.dataset.tilt || 10);
      card.addEventListener('pointermove', (e) => {
        const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(1000px) rotateX(${(.5 - y) * max}deg) rotateY(${(x - .5) * max}deg) translateZ(0)`;
        card.style.setProperty('--mx', x * 100 + '%'); card.style.setProperty('--my', y * 100 + '%');
        card.style.setProperty('--px', (.5 - x) * 22 + 'px'); card.style.setProperty('--py', (.5 - y) * 22 + 'px');
      });
      card.addEventListener('pointerleave', () => { card.style.transform = ''; card.style.setProperty('--px', '0px'); card.style.setProperty('--py', '0px'); });
    });
  }

  /* Missing images fade out gracefully */
  $$('img').forEach(img => img.addEventListener('error', () => img.classList.add('img-missing')));

  /* Scroll-driven 3D photo ring */
  $$('.ring3d-wrap').forEach(wrap => {
    const ring = $('.ring3d', wrap), bars = $$('.ring3d-progress i', wrap);
    let mx = 0;
    wrap.addEventListener('pointermove', e => { mx = (e.clientX / innerWidth - .5) * 20; upd(); });
    const upd = () => {
      const r = wrap.getBoundingClientRect(), tot = r.height - innerHeight;
      const p = tot > 0 ? Math.min(1, Math.max(0, -r.top / tot)) : ((innerHeight - r.top) / (innerHeight + r.height));
      ring.style.setProperty('--rot', (-p * 300 + mx) + 'deg');
      bars.forEach((b, i) => b.style.setProperty('--f', Math.min(1, Math.max(0, p * bars.length - i))));
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  });

  /* Process line + lit steps */
  $$('.process').forEach(pr => {
    const line = pr.querySelector('.process__line'), steps = $$('.step', pr);
    const upd = () => {
      const r = pr.getBoundingClientRect(), p = Math.min(1, Math.max(0, (innerHeight * .75 - r.top) / (r.height + innerHeight * .2)));
      if (line) line.style.setProperty('--p', p);
      steps.forEach((s, i) => s.classList.toggle('lit', p > (i + .3) / steps.length));
    };
    addEventListener('scroll', upd, { passive: true }); upd();
  });

  /* Testimonials coverflow */
  $$('.coverflow').forEach(cf => {
    const cards = $$('.tcard', cf), dots = cf.parentElement.querySelector('.cf-dots');
    let i = 0, timer;
    if (dots) dots.innerHTML = cards.map(() => '<i></i>').join('');
    const render = () => {
      const narrow = innerWidth < 700;
      cards.forEach((c, k) => {
        let o = k - i; const n = cards.length;
        if (o > n / 2) o -= n; if (o < -n / 2) o += n;
        const a = Math.abs(o);
        c.style.transform = narrow
          ? `translateX(${o * 105}%) scale(${1 - a * .1})`
          : `translateX(${o * 62}%) translateZ(${-a * 260}px) rotateY(${-o * 32}deg)`;
        c.style.opacity = a > (narrow ? 0 : 1.5) ? 0 : 1 - a * .35;
        c.style.zIndex = 10 - a; c.style.filter = a ? 'saturate(.6)' : 'none';
        c.style.pointerEvents = a > 1.5 ? 'none' : 'auto';
      });
      if (dots) $$('i', dots).forEach((d, k) => d.classList.toggle('on', k === i));
    };
    const go = (d) => { i = (i + d + cards.length) % cards.length; render(); };
    cards.forEach((c, k) => c.addEventListener('click', () => { i = k; render(); }));
    const wrap = cf.parentElement;
    wrap.querySelector('[data-prev]')?.addEventListener('click', () => go(-1));
    wrap.querySelector('[data-next]')?.addEventListener('click', () => go(1));
    let sx = null; cf.addEventListener('pointerdown', e => sx = e.clientX);
    cf.addEventListener('pointerup', e => { if (sx !== null && Math.abs(e.clientX - sx) > 40) go(e.clientX < sx ? 1 : -1); sx = null; });
    const auto = () => { clearInterval(timer); if (!reduced) timer = setInterval(() => go(1), 6000); };
    cf.addEventListener('pointerenter', () => clearInterval(timer)); cf.addEventListener('pointerleave', auto);
    addEventListener('resize', render); render(); auto();
  });

  /* FAQ search */
  const fq = $('#faq-q');
  if (fq) fq.addEventListener('input', () => {
    const q = fq.value.trim().toLowerCase(); let shown = 0;
    $$('.faq details').forEach(d => { const m = !q || d.textContent.toLowerCase().includes(q); d.style.display = m ? '' : 'none'; if (m) shown++; });
    $('.faq-empty').style.display = shown ? 'none' : 'block';
  });

  /* Blog filter */
  const filters = $('.filters');
  if (filters) {
    const apply = (cat) => {
      $$('button', filters).forEach(b => b.classList.toggle('on', b.dataset.cat === cat));
      $$('.posts .post').forEach(p => p.classList.toggle('hide', cat !== 'all' && !p.dataset.cats.split('|').includes(cat)));
    };
    filters.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; apply(b.dataset.cat); try { history.replaceState(null, '', b.dataset.cat === 'all' ? '#' : '#' + b.dataset.cat); } catch (_) { } });
    const fromHash = () => { const h = location.hash.slice(1); apply($$('button', filters).some(b => b.dataset.cat === h) ? h : 'all'); };
    addEventListener('hashchange', fromHash); fromHash();
  }

  /* Forms (front-end validation + success state).
     To connect a CRM / email service, set data-endpoint="https://..." on the <form>. */
  const validate = (form, scope = form) => {
    let ok = true;
    $$('input,select,textarea', scope).forEach(f => {
      const wrap = f.closest('.field'); if (!wrap) return;
      let bad = f.required && !f.value.trim();
      if (!bad && f.type === 'email' && f.value) bad = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.value);
      if (!bad && f.type === 'tel' && f.value) bad = f.value.replace(/\D/g, '').length < 10;
      wrap.classList.toggle('invalid', bad); if (bad) ok = false;
    });
    const radios = $$('input[type=radio][required]', scope);
    if (radios.length && !radios.some(r => r.checked)) {
      ok = false; const q = scope.querySelector('.q'); if (q) { q.style.color = '#d93025'; setTimeout(() => q.style.color = '', 2000); }
    }
    return ok;
  };

  /* Solar Care & Watch: billing toggle + on-page checkout */
  const plansEl = $('.plans[data-period]');
  if (plansEl) {
    const frame = $('#co-frame'), empty = $('#co-empty'), alt = $('#co-alt'), link = $('#co-link');
    const visit = $('#co-visit'), visitCb = $('#co-visit-cb'), sw = $('.checkout__switch');
    let period = 'm', chosen = null;
    const setPeriod = p => {
      period = p; plansEl.dataset.period = p;
      $$('[data-billing]').forEach(b => { const on = b.dataset.billing === p; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
      $$('[data-cobill]').forEach(b => b.classList.toggle('on', b.dataset.cobill === p));
      if (chosen) load(chosen, false);
    };
    const load = (k, scroll) => {
      const b = $(`[data-choose="${k}"]`); if (!b) return;
      chosen = k;
      $$('.plan').forEach(pl => pl.classList.toggle('sel', pl.dataset.plan === k));
      const withVisit = visitCb && visitCb.checked;
      const url = period === 'y' ? (withVisit ? b.dataset.yrVisit : b.dataset.yr) : (withVisit ? b.dataset.moVisit : b.dataset.mo);
      $('#co-title').textContent = 'Sign Up For ' + b.dataset.name;
      $('#co-sub').textContent = (period === 'y' ? b.dataset.pyr : b.dataset.pmo) + ' plus a one-time $199 activation' + (withVisit ? ', plus a $395 repair visit' : '') + '. Enter your details below to pay securely.';
      if (visit) visit.hidden = false; if (sw) sw.hidden = false;
      if (frame.getAttribute('src') !== url) frame.src = url;
      frame.hidden = false; empty.hidden = true; alt.hidden = false; link.href = url;
      if (scroll) $('#checkout').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    };
    $$('[data-billing]').forEach(b => b.addEventListener('click', () => setPeriod(b.dataset.billing)));
    $$('[data-cobill]').forEach(b => b.addEventListener('click', () => setPeriod(b.dataset.cobill)));
    $$('[data-choose]').forEach(b => b.addEventListener('click', () => load(b.dataset.choose, true)));
    $$('[data-quick]').forEach(b => b.addEventListener('click', () => load(b.dataset.quick, false)));
    if (visitCb) visitCb.addEventListener('change', () => { if (chosen) load(chosen, false); });
    $$('[data-repair]').forEach(b => b.addEventListener('click', () => {
      const url = b.dataset.repair; chosen = null;
      $$('.plan').forEach(pl => pl.classList.remove('sel'));
      $('#co-title').textContent = 'Book A Repair Visit';
      $('#co-sub').textContent = '$595 diagnostic / repair visit (travel plus up to 1 hour onsite). After you pay, our team will reach out to schedule.';
      if (visit) visit.hidden = true; if (sw) sw.hidden = true;
      if (frame.getAttribute('src') !== url) frame.src = url;
      frame.hidden = false; empty.hidden = true; alt.hidden = false; link.href = url;
      $('#checkout').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }));
    const pre = new URLSearchParams(location.search);
    if (pre.get('billing') === 'yearly') setPeriod('y');
    if (pre.get('plan')) load(pre.get('plan'), false);
    if (pre.has('repair') || location.hash === '#book-repair') { const rb = $('[data-repair]'); if (rb) rb.click(); }
  }

  /* Remember UTM tags from the landing page so they reach the CRM with the lead */
  try {
    const q = new URLSearchParams(location.search), u = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(k => { if (q.get(k)) u[k] = q.get(k); });
    if (Object.keys(u).length) sessionStorage.setItem('utm', JSON.stringify(u));
  } catch (_) { }
  $$('form[data-form]').forEach(form => {
    form.setAttribute('novalidate', '');
    form.addEventListener('input', e => e.target.closest('.field')?.classList.remove('invalid'));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!validate(form)) { form.querySelector('.invalid input,.invalid select,.invalid textarea')?.focus(); return; }
      const ep = form.dataset.endpoint;
      if (!ep) { form.classList.add('sent'); return; }
      if (form.dataset.busy) return;
      const btn = form.querySelector('button[type=submit]'), label = btn ? btn.innerHTML : '';
      let err = form.querySelector('.form-error');
      if (!err) { err = document.createElement('p'); err.className = 'form-error'; err.setAttribute('role', 'alert'); (btn ? btn.closest('.f-actions') || btn.parentNode : form).after(err); }
      err.textContent = '';
      form.dataset.busy = '1'; if (btn) { btn.disabled = true; btn.textContent = 'Sending…'; }
      const data = {};
      new FormData(form).forEach((v, k) => { data[k] = v; });
      data.sms_consent = !!form.querySelector('input[name=sms_consent]:checked');
      data.form_name = form.dataset.formName || form.getAttribute('aria-label') || 'Website Form';
      data.page_url = location.href;
      try { Object.assign(data, JSON.parse(sessionStorage.getItem('utm') || '{}')); } catch (_) { }
      try {
        const r = await fetch(ep, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        form.classList.add('sent');
      } catch (_) {
        err.innerHTML = 'Sorry, we couldn’t send your request. Please try again or call <a href="tel:8559543535">(855) 954-3535</a>.';
      } finally {
        delete form.dataset.busy; if (btn) { btn.disabled = false; btn.innerHTML = label; }
      }
    });
  });

  /* Multi-step savings form */
  $$('form[data-steps]').forEach(form => {
    const steps = $$('.fstep', form), bars = $$('.stepper i', form); let s = 0;
    const show = () => { steps.forEach((st, k) => st.classList.toggle('on', k === s)); bars.forEach((b, k) => b.classList.toggle('on', k <= s)); };
    form.addEventListener('click', e => {
      if (e.target.closest('[data-next-step]')) { e.preventDefault(); if (validate(form, steps[s])) { s = Math.min(steps.length - 1, s + 1); show(); } }
      if (e.target.closest('[data-prev-step]')) { e.preventDefault(); s = Math.max(0, s - 1); show(); }
    });
    const bill = $('#bill', form), billOut = $('#bill-out', form);
    if (bill) { const u = () => { billOut.textContent = '$' + bill.value; bill.style.setProperty('--fill', ((bill.value - bill.min) / (bill.max - bill.min) * 100) + '%'); }; bill.addEventListener('input', u); u(); }
    show();
  });

  /* Solar cost calculator */
  const calc = $('#calc');
  if (calc) {
    const STATES = { FL: { sun: 5.2, rate: .15 }, GA: { sun: 4.8, rate: .14 }, SC: { sun: 4.9, rate: .14 }, OT: { sun: 4.6, rate: .16 } };
    const SHADE = { full: 1, partial: .86, heavy: .72 };
    const st = { state: 'FL', shade: 'full' };
    const el = (id) => $('#' + id);
    const money = (v) => '$' + Math.round(v).toLocaleString('en-US');
    const seg = (name) => $$(`[data-seg="${name}"] button`).forEach(b => b.addEventListener('click', () => {
      st[name] = b.dataset.v; $$(`[data-seg="${name}"] button`).forEach(x => x.classList.toggle('on', x === b));
      if (name === 'state') el('c-rate').value = STATES[b.dataset.v].rate.toFixed(2);
      run();
    }));
    seg('state'); seg('shade');
    const viz = el('c-viz'); viz.innerHTML = '<i></i>'.repeat(48);
    const barsEl = el('c-bars'); barsEl.innerHTML = '<i></i>'.repeat(25);
    const run = () => {
      const bill = +el('c-bill').value, rate = Math.max(.05, +el('c-rate').value || .15), ppw = Math.max(1, +el('c-ppw').value || 2.85);
      const credit = Math.min(60, Math.max(0, +el('c-credit').value || 0)) / 100, esc = Math.max(0, +el('c-esc').value || 0) / 100;
      const offset = +el('c-offset').value / 100;
      el('c-bill-out').textContent = '$' + bill; el('c-offset-out').textContent = Math.round(offset * 100) + '%';
      ['c-bill', 'c-offset'].forEach(id => { const r = el(id); r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min) * 100) + '%'); });
      const kwhYr = bill / rate * 12 * offset;
      const prodPerKw = STATES[st.state].sun * 365 * .8 * SHADE[st.shade];
      const kw = kwhYr / prodPerKw;
      const panels = Math.ceil(kw * 1000 / 410);
      const gross = kw * 1000 * ppw, net = gross * (1 - credit);
      const yr1 = kwhYr * rate;
      let total = 0, pay = null, cum = 0; const yearly = [];
      for (let y = 0; y < 25; y++) { const v = yr1 * Math.pow(1 + esc, y) * Math.pow(.995, y); total += v; cum += v; yearly.push(v); if (pay === null && cum >= net) pay = y + 1 - (cum - net) / v; }
      el('c-size').textContent = kw.toFixed(1) + ' kW';
      el('c-panels').textContent = panels;
      el('c-gross').textContent = money(gross);
      el('c-net').textContent = money(net);
      el('c-yr1').textContent = money(yr1);
      el('c-total').textContent = money(total - net);
      el('c-pay').textContent = pay ? pay.toFixed(1) + ' yrs' : '25+ yrs';
      el('c-co2').textContent = (kwhYr * .000417).toFixed(1) + ' t';
      const on = Math.min(48, Math.round(panels / Math.max(48, panels) * 48 * (panels > 48 ? 1 : 1)));
      $$('i', viz).forEach((c, k) => c.classList.toggle('on', k < Math.min(48, panels)));
      el('c-viz-note').textContent = panels > 48 ? `${panels} panels (showing 48)` : `${panels} panels`;
      let c2 = -net; const mx = Math.max(...yearly.map((_, k) => Math.abs(yearly.slice(0, k + 1).reduce((a, b) => a + b, 0) - net)), 1);
      $$('i', barsEl).forEach((b, k) => { c2 += yearly[k]; b.style.height = Math.max(3, Math.abs(c2) / mx * 100) + '%'; b.style.opacity = c2 < 0 ? .35 : 1; });
    };
    $$('input', calc).forEach(i => i.addEventListener('input', run));
    run();
  }


  /* ---------- Premium layer ---------- */
  // scroll progress + back-to-top + mobile action bar
  const prog = $('.progress'), top = $('.totop'), mbar = $('.mbar');
  const onS = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    if (prog) prog.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`;
    top && top.classList.toggle('show', scrollY > innerHeight * 1.2);
    mbar && mbar.classList.toggle('show', scrollY > innerHeight * .6);
  };
  addEventListener('scroll', onS, { passive: true }); onS();
  top && top.addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

  // word-by-word heading reveal
  $$('.sec-head h2, .wr-auto').forEach(h => {
    if (h.querySelector('.w')) return;
    h.classList.add('wr');
    h.innerHTML = h.innerHTML.split(/(\s+)/).map(t => /^\s+$/.test(t) || !t ? t : `<span class="w"><span>${t}</span></span>`).join('');
    $$('.w>span', h).forEach((s, i) => s.style.transitionDelay = (i * 0.06) + 's');
  });
  const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); } }), { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  $$('.wr, .wipe').forEach(el => io2.observe(el));

  // testimonial slider
  $$('.tslider').forEach(sl => {
    const slides = $$('.tslide', sl), bar = $('.tbar i', sl), cnt = $('.tcount', sl); let i = 0, t;
    const show = (n) => {
      i = (n + slides.length) % slides.length;
      slides.forEach((s, k) => s.classList.toggle('on', k === i));
      if (cnt) cnt.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      if (bar) { bar.classList.remove('run'); void bar.offsetWidth; if (!reduced) bar.classList.add('run'); }
      clearTimeout(t); if (!reduced) t = setTimeout(() => show(i + 1), 7000);
    };
    $('[data-tprev]', sl)?.addEventListener('click', () => show(i - 1));
    $('[data-tnext]', sl)?.addEventListener('click', () => show(i + 1));
    show(0);
  });

  // home savings estimator
  const est = $('#est');
  if (est) {
    const r = $('#est-r', est), money = v => '$' + Math.round(v).toLocaleString('en-US');
    const anim = (el, to) => { const from = +(el.dataset.v || 0); el.dataset.v = to; const t0 = performance.now();
      const st = now => { const p = Math.min(1, (now - t0) / 500), v = from + (to - from) * (1 - Math.pow(1 - p, 3)); el.textContent = el.dataset.fmt === 'kw' ? v.toFixed(1) + ' kW' : money(v); if (p < 1) requestAnimationFrame(st); };
      requestAnimationFrame(st); };
    const run = () => {
      const bill = +r.value; r.style.setProperty('--fill', ((bill - r.min) / (r.max - r.min) * 100) + '%');
      $('#est-bill', est).textContent = '$' + bill + '/mo';
      const rate = .15, kwhYr = bill / rate * 12, kw = kwhYr / (5 * 365 * .8), cost = kw * 1000 * 2.85;
      let tot = 0; for (let y = 0; y < 25; y++) tot += kwhYr * rate * Math.pow(1.03, y) * Math.pow(.995, y);
      anim($('#est-sys', est), kw); anim($('#est-yr', est), bill * 12); anim($('#est-25', est), tot - cost); anim($('#est-util', est), tot);
    };
    r.addEventListener('input', run); run();
  }

  /* Footer year */
  $$('[data-year]').forEach(e => e.textContent = new Date().getFullYear());
})();
