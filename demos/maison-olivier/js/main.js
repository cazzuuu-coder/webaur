(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CAPTURE = !!window.__capture; // deterministic recording mode

  const P = [
    { id:'vierge',   name:'Vierge',    fr:'Huile d’Olive Vierge Extra', notes:'Green almond, artichoke, peppery finish', desc:'Our house oil. Green almond, artichoke and a gentle peppery finish — for every day.', use:'Pour it on warm bread, bitter leaves and anything you cook most days.', price:'€28', size:'500 ml', h:1,   bg:'#34401f', ink:'#efe6d2', arch:'#47562e', tag:'Olive oil', w:218, hpx:900, sw:116 },
    { id:'citron',   name:'Citron',    fr:'Huile d’Olive au Citron',    notes:'Whole lemons, cold-pressed with the olives', desc:'Pressed together with whole lemons. Bright and floral — made for fish and summer salads.', use:'For grilled fish, courgettes and a bowl of tomatoes.', price:'€22', size:'250 ml', h:.86, bg:'#d6a11e', ink:'#2b2108', arch:'#e1b33e', tag:'Infused oil', w:308, hpx:900, sw:164 },
    { id:'tapenade', name:'Tapenade',  fr:'Tapenade Noire',             notes:'Black olives, capers, pounded by hand', desc:'Black olives and capers, pounded by hand in small batches. Spread thickly on warm bread.', use:'On toast, beside a roast, or stirred through warm beans.', price:'€12', size:'100 g',  h:.66, bg:'#ad5238', ink:'#f7ebdd', arch:'#ba6046', tag:'Preserve', w:516, hpx:695, sw:356 },
    { id:'confits',  name:'Confits',   fr:'Citrons Confits',            notes:'Lemons cured slowly in salt and bay', desc:'Whole lemons cured slowly in salt and bay leaf. Soft, sharp and deeply aromatic.', use:'Chop the rind into tagines, roast chicken and grain salads.', price:'€16', size:'250 g', h:.86, bg:'#78855a', ink:'#f5f0e1', arch:'#849166', tag:'Preserve', w:528, hpx:900, sw:282 },
    { id:'grandcru', name:'Grand Cru', fr:'Huile d’Olive Grand Cru',     notes:'Single terrace, oldest trees', desc:'A single-terrace oil from our oldest trees, pressed once a year and tinned to keep out the light.', use:'A finishing oil. Keep it out of the pan and pour it at the table.', price:'€36', size:'500 ml', h:.92, bg:'#e7dbc4', ink:'#2b2a1c', arch:'#ddcfb3', tag:'Olive oil', w:468, hpx:900, sw:250 },
    { id:'lavande',  name:'Lavande',   fr:'Miel de Lavande',            notes:'Pale, creamy, from the plateau', desc:'Pale, creamy honey from hives set among the lavender of the Haute-Provence plateau.', use:'On fresh cheese, yogurt, or a warm slice of bread.', price:'€18', size:'250 g', h:.74, bg:'#877c9f', ink:'#f7f1ea', arch:'#9389aa', tag:'Honey', w:642, hpx:802, sw:384 },
  ];
  const N = P.length, SLOTS = 18;

  /* ---------- build wheel ---------- */
  const wheel = $('.wheel');
  for (let i = 0; i < SLOTS; i++) {
    const p = P[i % N];
    const s = document.createElement('div');
    s.className = 'slot'; s.style.setProperty('--i', i);
    s.innerHTML = `<div class="prod" data-slot="${i}" style="--h:${p.h};--k:${i % 6}"><div class="prod__float"><img src="img/${p.id}.webp" srcset="img/${p.id}-sm.webp ${p.sw}w, img/${p.id}.webp ${p.w}w" sizes="(max-width: 760px) 180px, 280px" width="${p.w}" height="${p.hpx}" alt="" draggable="false" decoding="async"></div><span class="prod__label">${p.name} · ${p.price}</span></div>`;
    wheel.appendChild(s);
  }
  /* arch words */
  const archG = $('.arch__words'), NS = 'http://www.w3.org/2000/svg';
  P.forEach((p, i) => {
    const t = document.createElementNS(NS, 'text'); t.setAttribute('class', 'w' + (i === 0 ? ' is-on' : ''));
    const tp = document.createElementNS(NS, 'textPath'); tp.setAttribute('href', '#archPath'); tp.setAttribute('startOffset', '50%'); tp.textContent = p.name;
    t.appendChild(tp); archG.appendChild(t);
  });
  const words = $$('.arch .w');
  /* ring text */
  const ring = $('.ring');
  function buildRing() {
    const d = ring.getBoundingClientRect().width || 1; const u = d / 200; // px per unit
    const fs = (innerWidth < 760 ? 10 : 11.5) / u; const r = 96; const C = 2 * Math.PI * r;
    const phrase = 'MAISON OLIVIER  ✦  HUILES & CONSERVES DE PROVENCE  ✦  PRESSED IN GRASSE  ✦  SMALL BATCH  ✦  ';
    const estChar = fs * 0.62 + fs * 0.28; const reps = Math.max(1, Math.round(C / (phrase.length * estChar)));
    ring.innerHTML = `<svg viewBox="0 0 200 200"><defs><path id="ringPath" d="M100,100 m-${r},0 a${r},${r} 0 1,1 ${2*r},0 a${r},${r} 0 1,1 -${2*r},0"/></defs><text style="font-size:${fs}px;letter-spacing:${fs*.28}px"><textPath href="#ringPath" textLength="${C.toFixed(1)}" lengthAdjust="spacing">${phrase.repeat(reps).replace(/&/g,'&amp;')}</textPath></text></svg>`;
  }
  buildRing();

  /* dots */
  const dots = $('.dots');
  P.forEach((p, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-label', p.fr); b.addEventListener('click', () => goTo(i)); dots.appendChild(b); });

  /* ---------- state ---------- */
  const hero = $('#hero'), stick = $('.hero__stick'); const slots = $$('.prod', wheel);
  let idx = -1, lap = 0, step = 0;
  const elIdx = $('.js-idx'), elFr = $('.js-fr'), elDesc = $('.js-desc'), elPrice = $('.js-price');
  const swapEls = [elFr, elDesc, elPrice.parentElement];
  swapEls.forEach(e => e.classList.add('swap'));
  function setTheme(p) {
    root.style.setProperty('--bg', p.bg);
    root.style.setProperty('--ink', p.ink);
    root.style.setProperty('--ink-fixed', p.ink);
    root.style.setProperty('--arch', p.arch);
    $('meta[name="theme-color"]').setAttribute('content', p.bg);
  }
  function markTurning() {
    if (reduce) return;
    root.classList.add('is-turning');
    clearTimeout(markTurning._t);
    markTurning._t = setTimeout(() => root.classList.remove('is-turning'), 900);
  }
  function apply(newIdx, newStep, instant) {
    const prevStep = step; step = newStep;
    stick.style.setProperty('--step', step);
    slots.forEach((el, i) => { let rel = ((i - step) % SLOTS + SLOTS) % SLOTS; if (rel > SLOTS / 2) rel -= SLOTS; const a = Math.abs(rel);
      el.classList.toggle('is-side', a === 1); el.classList.toggle('is-far', a > 1); });
    const dir = Math.sign(step - prevStep) || 1;
    if (newIdx === idx && !instant) return;
    const old = idx; idx = newIdx; const p = P[idx];
    if (!instant) markTurning();
    setTheme(p);
    words.forEach((w, i) => { w.classList.toggle('is-on', i === idx); w.classList.toggle('is-prev', i !== idx && (dir > 0 ? true : false)); });
    // words that are not on: entering side depends on direction; set non-active ones to the side they should exit/enter from
    words.forEach((w, i) => { if (i !== idx) { w.classList.toggle('is-prev', dir > 0); } });
    $$('button', dots).forEach((b, i) => b.setAttribute('aria-selected', i === idx));
    const view = $('.hero__view');
    if (view) { view.href = '#product-' + p.id; view.setAttribute('aria-label', 'View ' + p.fr); }
    const txt = () => { elIdx.textContent = String(idx + 1).padStart(2, '0'); elFr.textContent = p.fr; elDesc.textContent = p.desc; elPrice.textContent = p.price + ' · ' + p.size; };
    if (old < 0 || instant || reduce) { txt(); return; }
    swapEls.forEach(e => e.classList.add('out'));
    clearTimeout(apply._t); apply._t = setTimeout(() => { txt(); swapEls.forEach(e => e.classList.remove('out')); }, 380);
  }

  /* scroll → wheel */
  const segs = () => { const r = hero.offsetTop, h = hero.offsetHeight - innerHeight; return { top: r, len: h }; };
  function idxFromScroll() { const { top, len } = segs(); const p = (scrollY - top) / len; return Math.max(0, Math.min(N - 1, Math.floor(p * N))); }
  function scrollForIdx(i) { const { top, len } = segs(); return top + (i + 0.5) * len / N; }
  let viewLock = false;
  function onScrollHero() {
    if (reduce || viewLock) return;
    const { top, len } = segs();
    if (scrollY < top - 2 || scrollY > top + len + 2) return;
    const i = idxFromScroll();
    if (i !== idx) apply(i, i + lap * N);
  }
  function showProduct(i) { openSheet(i); }
  function goTo(i, dir) {
    if (reduce || hero.offsetHeight <= innerHeight + 5) { // no scroll range → free stepping
      const ns = dir ? step + dir : step + (i - idx); apply(((ns % N) + N) % N, ns); return; }
    let target = i;
    if (dir) { target = idx + dir; if (target >= N) { lap++; target = 0; } else if (target < 0) { lap--; target = N - 1; } }
    const inHero = scrollY >= hero.offsetTop - 2 && scrollY <= hero.offsetTop + hero.offsetHeight - innerHeight + 2;
    if (!inHero) { lap = 0; }
    window.scrollTo({ top: scrollForIdx(target), behavior: 'instant' });
    apply(target, target + lap * N);
  }
  window.__go = (d) => goTo(null, d);
  $$('.arrow').forEach(b => b.addEventListener('click', () => goTo(null, +b.dataset.dir)));
  const viewLink = $('.hero__view');
  if (viewLink) viewLink.addEventListener('click', e => { e.preventDefault(); showProduct(idx); });
  addEventListener('keydown', e => {
    const r = hero.getBoundingClientRect(); if (r.bottom < innerHeight * .5) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(null, 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(null, -1); }
  });
  // swipe
  let tx = 0, ty = 0, tt = 0;
  stick.addEventListener('touchstart', e => { const t = e.touches[0]; tx = t.clientX; ty = t.clientY; tt = Date.now(); }, { passive: true });
  stick.addEventListener('touchend', e => { const t = e.changedTouches[0]; const dx = t.clientX - tx, dy = t.clientY - ty;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3 && Date.now() - tt < 700) goTo(null, dx < 0 ? 1 : -1); }, { passive: true });
  // click side product
  wheel.addEventListener('click', e => { const pr = e.target.closest('.prod'); if (!pr) return;
    const s = +pr.dataset.slot; let rel = ((s - step) % SLOTS + SLOTS) % SLOTS; if (rel > SLOTS / 2) rel -= SLOTS;
    if (rel === 0) showProduct(idx); else goTo(null, Math.sign(rel)); });

  apply(0, 0, true);

  /* ---------- intro ---------- */
  function warmProduct(id, file) {
    const im = new Image();
    im.decoding = 'async';
    im.src = file;
    return im.decode ? im.decode().catch(() => {}) : Promise.resolve();
  }
  // Decode every product (and its small variant) in the background so a later
  // slide does not pay the decode cost mid-transition. The intro itself only
  // waits for the bottles that are actually on screen.
  Promise.all(P.flatMap(p => [
    warmProduct(p.id, `img/${p.id}.webp`),
    warmProduct(p.id, `img/${p.id}-sm.webp`)
  ])).catch(() => {});
  const visibleImgs = $$('.wheel .prod:not(.is-far) img');
  Promise.all([document.fonts ? document.fonts.ready : 0, ...visibleImgs.map(i => i.decode ? i.decode().catch(() => {}) : 0)]).then(() => {
    requestAnimationFrame(() => { root.classList.add('is-intro'); requestAnimationFrame(() => { root.classList.remove('is-loading'); setTimeout(() => root.classList.remove('is-intro'), 2000); window.__ready = true; }); });
  });
  setTimeout(() => { root.classList.remove('is-loading'); window.__ready = true; }, 3500);

  /* ---------- cursor ---------- */
  const cur = $('.cursor'); let mx = -100, my = -100, cx = -100, cy = -100;
  if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    document.addEventListener('pointerover', e => { const big = !!e.target.closest('.prod, .card'); cur.classList.toggle('big', big); });
    (function loop() { cx += (mx - cx) * .16; cy += (my - cy) * .16; cur.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
  }
  function cursorColor() { const r = hero.getBoundingClientRect(); const inHero = r.bottom > my;
    cur.style.setProperty('--cc', inHero ? 'var(--ink)' : (my > 0 && document.elementFromPoint(mx, my)?.closest('.pour,.atelier,.letters,.foot') ? '#f3ecdf' : '#1b1f14'));
    cur.style.setProperty('--cl', inHero ? 'var(--bg)' : '#f3ecdf'); }

  /* ---------- range cards ---------- */
  const GROUP = { vierge:'oil', citron:'oil', tapenade:'preserve', confits:'preserve', grandcru:'oil', lavande:'honey' };
  const SIZES = {
    vierge: [{ label:'250 ml', price:18 }, { label:'500 ml', price:28 }, { label:'1 L', price:46 }],
    citron: [{ label:'250 ml', price:22 }, { label:'500 ml', price:36 }],
    tapenade: [{ label:'100 g', price:12 }, { label:'180 g', price:16 }],
    confits: [{ label:'250 g', price:16 }, { label:'450 g', price:24 }],
    grandcru: [{ label:'250 ml', price:24 }, { label:'500 ml', price:36 }],
    lavande: [{ label:'125 g', price:11 }, { label:'250 g', price:18 }]
  };
  const SCENES = {
    vierge: [['img/vierge.webp','Bottle of Huile d’Olive Vierge Extra','bottle'],['img/vierge.webp','Label of the house oil','label'],['img/mill.webp','Olives crushed on a granite millstone','place']],
    citron: [['img/citron.webp','Bottle of lemon olive oil','bottle'],['img/citron.webp','Label of the lemon oil','label'],['img/boutique.webp','The tasting counter in the boutique','place']],
    tapenade: [['img/tapenade.webp','Jar of black olive tapenade','bottle'],['img/tapenade.webp','Label of the tapenade','label'],['img/harvest.webp','Freshly picked olives in a basket','place']],
    confits: [['img/confits.webp','Jar of preserved lemons','bottle'],['img/confits.webp','Label of the preserved lemons','label'],['img/grove.webp','Olive trees on the terraces above Grasse','place']],
    grandcru: [['img/grandcru.webp','Tin of Grand Cru olive oil','bottle'],['img/grandcru.webp','Label of the Grand Cru tin','label'],['img/grove.webp','The oldest trees on a single terrace','place']],
    lavande: [['img/lavande.webp','Jar of lavender honey','bottle'],['img/lavande.webp','Label of the lavender honey','label'],['img/boutique.webp','Jars on the oak shelves of the boutique','place']]
  };

  $('.cards').innerHTML = P.map((p, i) => `<li class="card reveal" data-group="${GROUP[p.id]}" style="--d:${i % 3};--c:${p.bg};--ci:${p.ink};--h:${p.h}">
    <a class="card__hit" href="#product-${p.id}"><div class="card__media"><span class="card__tag">${p.tag}</span><img src="img/${p.id}.webp" alt="${p.fr} by Maison Olivier" loading="lazy" decoding="async"></div>
    <div class="card__body"><h3>${p.fr.replace('Huile d’Olive ', 'Huile ')}</h3><span class="card__price">${p.price}</span><p class="card__notes">${p.notes} · ${p.size}</p><span class="card__ex">Example price</span></div></a></li>`).join('');

  /* ---------- product sheet + bag ---------- */
  const sheet = $('#sheet'), cart = $('#cart');
  const sheetImg = $('#sheet-img');
  let sheetIdx = 0, shotIdx = 0, sizeIdx = 0, qty = 1;
  const bagItems = [];

  function money(n) { return '€' + n; }
  function sizesOf(i) { return SIZES[P[i].id]; }
  function scenesOf(i) { return SCENES[P[i].id]; }

  function paintShot() {
    const sc = scenesOf(sheetIdx)[shotIdx];
    sheetImg.src = sc[0];
    sheetImg.alt = sc[1];
    sheetImg.classList.toggle('is-label', sc[2] === 'label');
    sheetImg.classList.toggle('is-place', sc[2] === 'place');
    $$('#sheet-thumbs button').forEach((b, i) => b.setAttribute('aria-selected', i === shotIdx ? 'true' : 'false'));
  }
  function paintSheet() {
    const p = P[sheetIdx];
    const sizes = sizesOf(sheetIdx);
    if (sizeIdx >= sizes.length) sizeIdx = 0;
    sheet.style.setProperty('--c', p.bg);
    sheet.style.setProperty('--ci', p.ink);
    $('#sheet-tag').textContent = p.tag;
    $('#sheet-count').textContent = String(sheetIdx + 1).padStart(2, '0') + ' / 06';
    $('#sheet-title').textContent = p.fr;
    $('#sheet-notes').textContent = p.notes;
    $('#sheet-lead').textContent = p.desc;
    $('#sheet-use').textContent = p.use;
    $('#sheet-sizes').innerHTML = sizes.map((s, i) => `<label class="size${i === sizeIdx ? ' is-on' : ''}"><input type="radio" name="olivier-size" value="${i}"${i === sizeIdx ? ' checked' : ''}><span>${s.label}</span><b>${money(s.price)}</b></label>`).join('');
    $('#qty-val').textContent = String(qty);
    $('#sheet-add span').textContent = 'Add to bag · ' + money(sizes[sizeIdx].price * qty);
    $('#sheet-added').hidden = true;
    $('#sheet-thumbs').innerHTML = scenesOf(sheetIdx).map((sc, i) => `<button type="button" role="tab" aria-label="${sc[1]}" aria-selected="${i === shotIdx ? 'true' : 'false'}"><img src="${sc[0]}" alt=""></button>`).join('');
    paintShot();
    $$('#sheet-sizes input').forEach(input => input.addEventListener('change', () => {
      sizeIdx = +input.value; qty = 1; paintSheet();
    }));
    $$('#sheet-thumbs button').forEach((b, i) => b.addEventListener('click', () => { shotIdx = i; paintShot(); }));
  }
  function openSheet(i) {
    if (i < 0 || i >= N) return;
    sheetIdx = i; shotIdx = 0; sizeIdx = Math.min(1, sizesOf(i).length - 1); qty = 1;
    paintSheet();
    if (!sheet.open) sheet.showModal();
    const hash = '#product-' + P[i].id;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  }
  function closeSheet() {
    if (sheet.open) sheet.close();
    if (location.hash.startsWith('#product-')) history.replaceState(null, '', location.pathname + location.search);
  }
  $('#sheet-close').addEventListener('click', closeSheet);
  sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
  sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
  $('#sheet-prevp').addEventListener('click', () => openSheet((sheetIdx + N - 1) % N));
  $('#sheet-nextp').addEventListener('click', () => openSheet((sheetIdx + 1) % N));
  $('#sheet-prev').addEventListener('click', () => { shotIdx = (shotIdx + scenesOf(sheetIdx).length - 1) % scenesOf(sheetIdx).length; paintShot(); });
  $('#sheet-next').addEventListener('click', () => { shotIdx = (shotIdx + 1) % scenesOf(sheetIdx).length; paintShot(); });
  $('#qty-minus').addEventListener('click', () => { qty = Math.max(1, qty - 1); $('#qty-val').textContent = String(qty); $('#sheet-add span').textContent = 'Add to bag · ' + money(sizesOf(sheetIdx)[sizeIdx].price * qty); });
  $('#qty-plus').addEventListener('click', () => { qty = Math.min(6, qty + 1); $('#qty-val').textContent = String(qty); $('#sheet-add span').textContent = 'Add to bag · ' + money(sizesOf(sheetIdx)[sizeIdx].price * qty); });

  function bagCount() { return bagItems.reduce((n, it) => n + it.qty, 0); }
  function renderBag() {
    const n = bagCount();
    $('.bag__n').textContent = String(n);
    $('#open-bag').setAttribute('aria-label', 'Open bag, ' + n + (n === 1 ? ' item' : ' items'));
    const body = $('#cart-body');
    const foot = $('#cart-foot');
    if (!bagItems.length) {
      body.innerHTML = '<p class="cart__empty">Your bag is empty. Choose a jar from the range — the prices are examples, and nothing is charged.</p>';
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    $('#cart-done').hidden = true;
    $('#cart-check').hidden = false;
    body.innerHTML = bagItems.map((it, i) => `<article class="line"><img src="img/${it.id}.webp" alt=""><div><h3>${it.fr}</h3><p>${it.size} · ${money(it.price)}</p><div class="line__qty"><button type="button" data-bag="${i}" data-d="-1" aria-label="Fewer">−</button><span>${it.qty}</span><button type="button" data-bag="${i}" data-d="1" aria-label="More">+</button><button type="button" data-remove="${i}">Remove</button></div></div><b>${money(it.price * it.qty)}</b></article>`).join('');
    $('#cart-total').textContent = money(bagItems.reduce((n, it) => n + it.price * it.qty, 0));
    $$('[data-bag]', body).forEach(b => b.addEventListener('click', () => {
      const it = bagItems[+b.dataset.bag];
      it.qty = Math.min(6, Math.max(1, it.qty + (+b.dataset.d)));
      renderBag();
    }));
    $$('[data-remove]', body).forEach(b => b.addEventListener('click', () => { bagItems.splice(+b.dataset.remove, 1); renderBag(); }));
  }
  function openCart() {
    renderBag();
    if (!cart.open) cart.showModal();
    $('#cart-close').focus();
  }
  function closeCart() { if (cart.open) cart.close(); }
  $('#sheet-add').addEventListener('click', () => {
    const p = P[sheetIdx];
    const s = sizesOf(sheetIdx)[sizeIdx];
    const found = bagItems.find(it => it.id === p.id && it.size === s.label);
    if (found) found.qty = Math.min(6, found.qty + qty);
    else bagItems.push({ id: p.id, fr: p.fr, size: s.label, price: s.price, qty });
    renderBag();
    $('#sheet-added').hidden = false;
    $('#sheet-add span').textContent = 'Added · ' + money(s.price * qty);
  });
  $('#added-bag').addEventListener('click', openCart);
  $('#open-bag').addEventListener('click', openCart);
  $('#cart-close').addEventListener('click', closeCart);
  cart.addEventListener('click', e => { if (e.target === cart) closeCart(); });
  $('#cart-check').addEventListener('click', () => { $('#cart-check').hidden = true; $('#cart-done').hidden = false; });

  $$('.card__hit').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href').slice('#product-'.length);
    openSheet(P.findIndex(p => p.id === id));
  }));
  function applyFilter(group) {
    $$('.card').forEach(card => { card.hidden = group !== 'all' && card.dataset.group !== group; });
    const note = $('#gift-note');
    if (note) note.hidden = true;
    const range = $('#range');
    if (range) range.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }
  $$('[data-filter]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); applyFilter(a.dataset.filter); }));
  $$('[data-gift]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    applyFilter('all');
    const note = $('#gift-note');
    if (note) note.hidden = false;
  }));

  const menuBtn = $('.nav__menu'), drawer = $('#nav-drawer');
  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    drawer.hidden = !open;
    document.body.classList.toggle('menu-open', open);
  }
  menuBtn.addEventListener('click', () => setMenu(drawer.hidden));
  $('.nav-drawer__x').addEventListener('click', () => setMenu(false));
  $$('#nav-drawer a').forEach(a => a.addEventListener('click', () => setMenu(false)));

  const place = $('#place');
  $('#open-place').addEventListener('click', () => place.showModal());
  $('#place-close').addEventListener('click', () => place.close());
  place.addEventListener('click', e => { if (e.target === place) place.close(); });

  const hashId = (location.hash.match(/^#product-([a-z]+)/) || [])[1];
  if (hashId) { const hi = P.findIndex(p => p.id === hashId); if (hi >= 0) openSheet(hi); }

  /* ---------- reveals ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: .12 });
  $$('.reveal, .reveal-img, .fade').forEach(el => io.observe(el));
  $$('.pour__step').forEach(s => $$('.fade', s).forEach((f, i) => f.style.setProperty('--d', i * 2)));

  /* statement words */
  const st = $('.statement__text');
  st.innerHTML = st.textContent.trim().split(/\s+/).map(w => `<span class="wd">${w}</span>`).join(' ');
  const wds = $$('.wd', st);
  function onStatement() { const r = st.getBoundingClientRect(); const p = (innerHeight * .85 - r.top) / (r.height + innerHeight * .35);
    const n = Math.round(Math.max(0, Math.min(1, p)) * wds.length); wds.forEach((w, i) => w.classList.toggle('on', i < n)); }

  /* ---------- scrub video ---------- */
  const pour = $('#pour'), vid = $('.pour__video'), bar = $('.pour__bar');
  let pourLoaded = false;
  function loadPour() {
    if (pourLoaded) return;
    pourLoaded = true;
    vid.src = matchMedia('(max-width: 700px)').matches ? 'media/pour-720sq.mp4' : 'media/pour-1600.mp4';
    vid.load();
  }
  if ('IntersectionObserver' in window) {
    const pourIO = new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { loadPour(); pourIO.disconnect(); }
    }, { rootMargin: '240px 0px' });
    pourIO.observe(pour);
  } else loadPour();
  let vT = 0, vTarget = 0, dur = 8;
  vid.addEventListener('loadedmetadata', () => { dur = vid.duration || 8; });
  const unlock = () => { vid.play().then(() => vid.pause()).catch(() => {}); removeEventListener('touchstart', unlock); };
  addEventListener('touchstart', unlock, { passive: true });
  function pourProgress() { const r = pour.getBoundingClientRect(); const len = pour.offsetHeight - innerHeight; return Math.max(0, Math.min(1, -r.top / len)); }
  function seek(t) { return new Promise(res => { if (Math.abs(vid.currentTime - t) < 0.001 || vid.readyState < 1) return res();
    const done = () => { vid.removeEventListener('seeked', done); res(); }; vid.addEventListener('seeked', done); vid.currentTime = t; setTimeout(res, 1500); }); }
  window.__seekTo = async () => { const t = Math.min(dur - 0.05, pourProgress() * dur); vT = t; await seek(t); };
  function videoLoop() {
    if (!CAPTURE && !reduce) {
      vT += (vTarget - vT) * 0.18;
      if (!vid.seeking && vid.readyState >= 1 && Math.abs(vid.currentTime - vT) > 1 / 60) vid.currentTime = vT;
    }
    requestAnimationFrame(videoLoop);
  }
  requestAnimationFrame(videoLoop);

  /* ---------- nav ---------- */
  const nav = $('.nav');
  function onNav() {
    const hb = hero.offsetTop + hero.offsetHeight - 80;
    nav.classList.toggle('is-paper', scrollY > hb);
    const r = pour.getBoundingClientRect(); nav.classList.toggle('is-hidden', r.top < 60 && r.bottom > 200);
  }

  /* ---------- main scroll ---------- */
  function onScroll() {
    onScrollHero(); onStatement(); onNav();
    const p = pourProgress(); vTarget = Math.min(dur - 0.05, p * dur); bar.style.setProperty('--p', p);
    if (reduce) { /* keep poster */ }
    cursorColor();
  }
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { buildRing(); onScroll(); });
  onScroll();

  $('.letters__form').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#em');
    const note = $('#letters-note');
    if (!/^\S+@\S+\.\S+$/.test(input.value.trim())) {
      input.setAttribute('aria-invalid', 'true');
      note.textContent = 'Add an email address. Nothing is sent from this concept either way.';
      input.focus();
      return;
    }
    input.removeAttribute('aria-invalid');
    e.target.hidden = true;
    note.textContent = 'Noted for this concept. Nothing was emailed, and there is no list.';
  });
})();
