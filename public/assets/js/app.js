(() => {
  'use strict';

  const LANGS = ['ru', 'en', 'tr'];
  const DEFAULT_LANG = 'tr';
  let lang = LANGS.includes(localStorage.getItem('brexor_lang')) ? localStorage.getItem('brexor_lang') : DEFAULT_LANG;
  let boot = null;
  let currentUser = null;
  let adminState = { tab: 'leads_new', data: null, selectedProductId: null, selectedDocumentId: null };

  const {I18N,FAMILY_TEXT,INFO_PAGES}=BrexorPages;
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => Array.from(r.querySelectorAll(s));
  const tt = key => (I18N[lang] && I18N[lang][key]) || I18N.ru[key] || key;
  const pick = v => {
    if (v == null) return '';
    if (Array.isArray(v)) return v;
    if (typeof v === 'object') {
      if (v[lang]) return v[lang];
      if (lang !== 'ru') return v.en || v.tr || v.ru || Object.values(v)[0] || '';
      return v.ru || v.en || v.tr || Object.values(v)[0] || '';
    }
    return String(v);
  };
  const esc = v => String(v == null ? '' : v).replace(/[&<>'"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[c]));
  const norm = v => String(v || '').toLowerCase().replace(/ё/g,'е').normalize('NFKD').replace(/[\u0300-\u036f]/g,'');
  const params = obj => new URLSearchParams(Object.entries(obj).filter(([,v]) => v !== undefined && v !== null && v !== '')).toString();

  async function api(url, options={}) {
    const res = await fetch(url, { credentials:'same-origin', headers:{ 'Content-Type':'application/json', ...(options.headers||{}) }, ...options });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      const err = new Error(data.error || res.statusText || 'request_failed');
      err.response = data;
      throw err;
    }
    return data;
  }
  const apiPost = (url, body) => api(url, { method:'POST', body:JSON.stringify(body || {}) });
  const apiDelete = url => api(url, { method:'DELETE' });

  async function loadBoot(force=false) {
    if (!boot || force) {
      const b = await api('/api/public/bootstrap');
      boot = b.data;
    }
    // v12: no public prices; requests are handled commercially by admin.
    const me = await api('/api/me').catch(() => ({ user:null }));
    currentUser = me.user || null;
    return boot;
  }

  function setTitle(title) { document.title = `${title} — Brexor`; }
  function categoryLabel(id) { return pick((boot.categories || {})[id]) || id; }
  function products() { return (boot.products || []).filter(p => p.status !== 'draft'); }
  function catIdsBySegment(segment) {
    const groups = boot.settings?.menuGroups || {};
    if (segment === 'oil') return groups.oils || [];
    if (segment === 'grease') return groups.greases || [];
    if (segment === 'coolant') return groups.coolants || [];
    return Object.keys(boot.categories || {});
  }
  function groupProducts(group) {
    if (!group || group === 'all') return products();
    if (['oil','grease','coolant'].includes(group)) return products().filter(p => p.segment === group);
    return products().filter(p => p.category === group || p.subcategory === group);
  }
  function docsForProduct(p) {
    return (boot.documents||[]).filter(d=>{
      if(d.productId || d.productIds?.length || d.productSlug)
        return d.productId===p.id || d.productIds?.includes(p.id) || (!!p.slug && d.productSlug===p.slug);
      return (!!p.dataSheet && (d.fileUrl||d.url)===p.dataSheet) || d.id==='doc-'+p.id;
    });
  }
  function productIndex(p) {
    return norm(JSON.stringify([p.id,p.slug,p.name,p.short,p.description,p.segment,p.category,p.subcategory,p.viscosity,p.approvals,p.application,p.features,p.packageOptions]));
  }
  function docIndex(d) { return norm(JSON.stringify([d.id,d.title,d.category,d.language,d.fileUrl,d.productIds])); }
  function matchQuery(index, query) { const parts = norm(query).split(/\s+/).filter(Boolean); return parts.every(part => index.includes(part)); }
  const photo=BrexorPages.photo;
  const bxText = (ru,en,tr) => pick({ru,en,tr});
  function referenceHints(brand='') {
    const names=references().flatMap(r=>r.names).filter(n=>!brand||brandOf(n)===brand);
    return `<datalist id="bx-references">${[...new Set(names)].sort().map(n=>`<option value="${esc(n)}"></option>`).join('')}</datalist>`;
  }
  function finder(q='') {
    const label = bxText('Продукт или аналог','Product or equivalent','Ürün veya muadil');
    return `<form class="bx-find" action="/catalog" data-catalog-search>${referenceHints()}<input list="bx-references" type="search" name="q" aria-label="${label}" placeholder="${label}" value="${esc(q)}"><button>${tt('search')}</button></form>`;
  }








  function money(value, currency) {
    const n = Number(value || 0);
    if (!Number.isFinite(n) || n <= 0) return '';
    const code = currency === 'try' ? 'TRY' : 'USDT';
    return `${n.toLocaleString(lang === 'tr' ? 'tr-TR' : 'ru-RU', { maximumFractionDigits: 2 })} ${code}`;
  }
  function priceObj(p={}) {
    return {
      usdt: Number(p.prices?.usdt ?? p.priceUsdt ?? 0) || 0,
      try: Number(p.prices?.try ?? p.priceTry ?? 0) || 0
    };
  }
  function priceLine(p, qty=1, discount=0) {
    // v13: prices are not displayed on the public site.
    // The function is kept only for backward compatibility with old cached data.
    return tt('priceOnRequest');
  }
  function cartKey() { return 'brexor_cart_v1'; }
  function getCart() {
    try { return JSON.parse(localStorage.getItem(cartKey()) || '[]').filter(x => x && x.productId); }
    catch (_) { return []; }
  }
  function setCart(items) {
    localStorage.setItem(cartKey(), JSON.stringify(items.slice(0, 200)));
    updateCartBadges();
  }
  function cartCount() { return getCart().reduce((sum, x) => sum + Math.max(1, Number(x.qty || 1)), 0); }
  function updateCartBadges() { $$('[data-cart-count]').forEach(x => x.textContent = cartCount()); }
  function addCart(productId, qty=1, grade='', pack='') {
    const items = getCart();
    const item = items.find(x => lineKey(x)===lineKey({productId,grade,pack}));
    if (item) item.qty = Math.max(1, Number(item.qty || 1) + Number(qty || 1));
    else items.push({ productId, grade, pack, qty: Math.max(1, Number(qty || 1)), addedAt: new Date().toISOString() });
    setCart(items);
  }
  function removeCart(key) { setCart(getCart().filter(x => lineKey(x)!==key)); }
  function updateCartQty(key, qty) {
    const n = Math.max(1, Number(qty || 1));
    const items = getCart();
    const item = items.find(x => lineKey(x)===key);
    if (item) item.qty = n;
    setCart(items);
  }
  function cartProducts() {
    return getCart().map(item => ({ item, product: products().find(p => p.id === item.productId) })).filter(x => x.product);
  }
  function cartTotals(discount=0) {
    // v13: no price calculation on site. Each request is a separate quotation document.
    return { usdt:0, try:0 };
  }
  function bindCartButtons(root=document) {
    $$('[data-cart-add]', root).forEach(btn => {
      if (btn.dataset.bound) return; btn.dataset.bound = '1';
      btn.addEventListener('click', e => {
        e.preventDefault();
        const form=btn.closest('[data-variant]');
        if(form&&!form.reportValidity())return;
        const v=form?selection():{qty:btn.dataset.qty||1};
        addCart(btn.dataset.cartAdd,v.qty,v.grade,v.pack);
        btn.textContent = '✓ ' + tt('cart');
        setTimeout(() => { btn.textContent = tt('addToCart'); }, 1200);
      });
    });
    updateCartBadges();
  }

  function languageUrl(href) {
    const u=new URL(href,location.href);
    if(lang==='tr')u.searchParams.delete('lang');else u.searchParams.set('lang',lang);
    return u.pathname+u.search+u.hash;
  }
  function refreshMeta() {
    const origin=document.querySelector('meta[name="site-origin"]')?.content||'https://milatransit.com';
    const {meta}=BrexorPages.page(boot,location.pathname,lang,origin);
    document.head.querySelectorAll('title,meta[name="description"],meta[name="robots"],meta[name="twitter:card"],meta[property^="og:"],link[rel="canonical"],link[hreflang],script[type="application/ld+json"]').forEach(n=>n.remove());
    document.head.insertAdjacentHTML('beforeend',meta);
  }
  function navTo(href) { history.pushState({lang}, '', languageUrl(href)); render(); window.scrollTo(0,0); }
  function linkHandler(e) {
    const a = e.currentTarget;
    const href = a.getAttribute('href') || '';
    if (!href || href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href.includes('/downloads/') || href.includes('/uploads/')) return;
    if (a.origin && a.origin !== location.origin) return;
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    e.preventDefault(); navTo(href);
  }
  function bindLinks(root=document) {
    $$('a[href="#dealer-request"],a[href="#product-docs"]',root).forEach(a=>a.onclick=e=>{
      e.preventDefault();
      const target=$(a.hash);target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView();
    });
     $$('[data-link]', root).forEach(a => { if(a.getAttribute('href')?.startsWith('/')&&a.origin===location.origin)a.setAttribute('href',languageUrl(a.href)); a.addEventListener('click', linkHandler); }); bindLeadForms(root); bindCartButtons(root); }

  function authMenu() {
    if (!currentUser) return `<a class="login" href="/login" data-link>${tt('login')}</a>`;
    const display = currentUser.name || currentUser.email;
    const target = currentUser.role === 'admin' ? '/admin' : '/account';
    return `<div class="user-menu">
      <button class="user-trigger" type="button" aria-haspopup="true" aria-expanded="false"><span>${esc(display)}</span><b>▾</b></button>
      <div class="user-dropdown" role="menu">
        <div class="user-meta"><strong>${esc(display)}</strong><span>${esc(currentUser.email || '')}</span><em>${esc(currentUser.role || 'user')}</em></div>
        <a href="${target}" data-link>${currentUser.role === 'admin' ? tt('admin') : tt('myAccount')}</a>
        ${currentUser.role === 'admin' ? `<a href="/account" data-link>${tt('myAccount')}</a>` : ''}
        <a href="/auth/google/switch">${tt('switchAccount')}</a>
        <button type="button" data-logout>${tt('logout')}</button>
      </div>
    </div>`;
  }

  function bindAuthControls(root=document) {
    $$('[data-logout]', root).forEach(btn => {
      if (btn.dataset.bound) return; btn.dataset.bound = '1';
      btn.addEventListener('click', async () => {
        try { await apiPost('/api/logout', {}); } catch (_) {}
        currentUser = null; adminState.data = null;
        navTo('/');
      });
    });
  }

  function header() {
    const s = boot.settings || {};
    const c = s.contact || {};
    const oilLinks = catIdsBySegment('oil').map(id => `<a href="/category/${encodeURIComponent(id)}" data-link>${esc(categoryLabel(id))}</a>`).join('');
    const greaseLinks = catIdsBySegment('grease').map(id => `<a href="/category/${encodeURIComponent(id)}" data-link>${esc(categoryLabel(id))}</a>`).join('');
    const coolantLinks = catIdsBySegment('coolant').map(id => `<a href="/category/${encodeURIComponent(id)}" data-link>${esc(categoryLabel(id))}</a>`).join('');
    return `<header class="site-header">
      <div class="topbar"><div class="wrap topbar-in"><span>${/^industrial lubricants$/i.test((s.slogan || '').trim()) ? '' : esc(s.slogan || '')}</span><span>${esc(c.phone || '')}${c.email ? ' · '+esc(c.email) : ''}</span></div></div>
      <div class="wrap navrow">
        <a class="brand" href="/" data-link><img src="${esc(s.logo || '/assets/images/logo-dark.webp')}" alt="Brexor"></a>
        <nav class="main-nav" id="main-nav">
          <a class="bx-nav-catalog" href="/catalog" data-link>${tt('catalog')}</a>
          <a href="/analogs" data-link>${refTitle()}</a>
          ${currentUser ? '' : `<a class="bx-mobile" href="/login" data-link>${tt('login')}</a>`}
          <a class="bx-mobile" href="/account" data-link>${tt('cart')}</a>
          <a class="bx-mobile" href="/search" data-link>${tt('search')}</a>
          <div class="nav-item"><a href="/about" data-link>${tt('company')}</a><div class="dropdown">
            <a href="/about" data-link>${tt('company')}</a><a href="/mission" data-link>${tt('mission')}</a><a href="/history" data-link>${tt('history')}</a><a href="/production" data-link>${tt('production')}</a><a href="/laboratory" data-link>${tt('laboratory')}</a><a href="/trusted" data-link>${tt('trusted')}</a><a href="/vacancies" data-link>${tt('vacancies')}</a><a href="/reviews" data-link>${tt('reviews')}</a><a href="/downloads" data-link>${tt('documents')}</a>
          </div></div>
          <a href="/marking" data-link>${tt('marking')}</a>
          <div class="nav-item"><a href="/catalog" data-link>${tt('products')}</a><div class="dropdown mega">
            <div><strong>${tt('oils')}</strong><a href="/masla-brexor-oil" data-link>${tt('oils')}</a>${oilLinks}</div>
            <div><strong>${tt('greases')}</strong><a href="/smazki-brexor-grease" data-link>${tt('greases')}</a>${greaseLinks}</div>
            <div><strong>${tt('coolants')}</strong><a href="/coolants" data-link>${tt('coolants')}</a>${coolantLinks}<a href="/analogs" data-link>${refTitle()}</a><a href="/catalog" data-link>${tt('catalog')}</a></div>
          </div></div>
          <a href="/contract" data-link>${tt('contract')}</a>
          <div class="nav-item"><a href="/partners" data-link>${tt('partners')}</a><div class="dropdown"><a href="/partners" data-link>${tt('partners')}</a><a href="/advantages" data-link>${tt('advantages')}</a><a href="/dealer" data-link>${tt('dealer')}</a><a href="/marketing-materials" data-link>${tt('marketing')}</a></div></div>
          <div class="nav-item"><a href="/news" data-link>${tt('press')}</a><div class="dropdown"><a href="/news" data-link>${tt('news')}</a><a href="/factory-photos" data-link>${tt('factoryPhotos')}</a><a href="/client-photos" data-link>${tt('clientPhotos')}</a></div></div>
          <div class="nav-item"><a href="/contacts" data-link>${tt('contacts')}</a><div class="dropdown"><a href="/contacts" data-link>${tt('contacts')}</a><a href="/production-contact" data-link>${tt('production')}</a><a href="/warehouses" data-link>${tt('warehouse')}</a></div></div>
        </nav>
        <div class="nav-tools">
          <form class="mini-search" data-search-form><input name="q" placeholder="${esc(tt('search'))}"><button aria-label="${esc(tt('search'))}">⌕</button></form>
          <div class="langs">${LANGS.map(l => `<button type="button" data-lang="${l}" class="${l===lang?'active':''}">${l.toUpperCase()}</button>`).join('')}</div>
          <a class="login cart-nav" href="/account" data-link>${tt('cart')} <span data-cart-count>${cartCount()}</span></a>
          ${authMenu()}
          <button class="burger" type="button" data-burger aria-label="${bxText('Меню','Menu','Menü')}" aria-controls="main-nav" aria-expanded="false">☰</button>
        </div>
      </div>
    </header>`;
  }
  function footer() {
    const c = boot.settings?.contact || {};
    return `<footer class="footer"><div class="wrap footer-grid">
      <div><img class="foot-logo" src="${esc(boot.settings?.logo || '/assets/images/logo-dark.webp')}" alt="Brexor"><p>${tt('heroText')}</p><div class="badges"><span>ISO</span><span>DIN</span><span>API</span><span>SAE</span><span>ACEA</span></div></div>
      <div><h3>${tt('products')}</h3><a href="/masla-brexor-oil" data-link>${tt('oils')}</a><a href="/smazki-brexor-grease" data-link>${tt('greases')}</a><a href="/coolants" data-link>${tt('coolants')}</a><a href="/catalog" data-link>${tt('catalog')}</a></div>
      <div><h3>${tt('company')}</h3><a href="/about" data-link>${tt('company')}</a><a href="/production" data-link>${tt('production')}</a><a href="/laboratory" data-link>${tt('laboratory')}</a><a href="/quality" data-link>${tt('quality')}</a><a href="/dealer" data-link>${dealerLabel()}</a></div>
      <div><h3>${tt('contacts')}</h3><a href="tel:${esc(String(c.phone||'').replace(/\s/g,''))}">${esc(c.phone || '')}</a>${c.email ? `<a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : ''}<a href="/privacy" data-link>${tt('privacy')}</a><a href="/cookies" data-link>${tt('cookiePolicy')}</a></div>
    </div></footer>`;
  }
  function renderShell() {
    document.documentElement.lang = lang;
    $('#shell').innerHTML = header();
    $('#page-footer').innerHTML = footer();
    bindLinks($('#shell')); bindLinks($('#page-footer')); bindAuthControls($('#shell'));
    $$('[data-lang]').forEach(b => b.addEventListener('click', () => { lang = b.dataset.lang; localStorage.setItem('brexor_lang', lang); history.replaceState({lang},'',languageUrl(location.href)); render(); }));
    $$('[data-search-form]').forEach(f => f.addEventListener('submit', e => { e.preventDefault(); const q = new FormData(f).get('q') || ''; navTo('/search?' + params({ q })); }));
    $('[data-burger]')?.addEventListener('click', e => e.currentTarget.setAttribute('aria-expanded', $('#main-nav').classList.toggle('open')));
    // v8: top header sections open as dropdown panels on click; inner links still navigate normally.
    $$('.nav-item > a', $('#shell')).forEach(a => a.addEventListener('click', e => {
      const item = a.closest('.nav-item');
      if (!item || !item.querySelector('.dropdown')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      $$('.nav-item.open', $('#shell')).forEach(x => { if (x !== item) x.classList.remove('open'); });
      item.classList.toggle('open');
    }, true));
  }

  function closeNavigation() {
    $$('.nav-item.open, #main-nav.open').forEach(x => x.classList.remove('open'));
    $('[data-burger]')?.setAttribute('aria-expanded','false');
  }
  document.addEventListener('click', e => {
    if (!e.target.closest?.('.site-header')) closeNavigation();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeNavigation();
  });

  function pageHero(title, lead='', opts={}) {
    return `<section class="page-hero ${opts.light?'light':''}"><div class="wrap"><span class="eyebrow">BREXOR</span><h1>${esc(title)}</h1>${lead ? `<p>${esc(lead)}</p>` : ''}</div></section>`;
  }
  function sectionHead(kicker, title, text='') { return `<div class="section-head"><div><span class="eyebrow">${esc(kicker)}</span><h2>${esc(title)}</h2></div>${text ? `<p>${esc(text)}</p>` : ''}</div>`; }
  function chips(list=[]) { return list.filter(Boolean).slice(0,8).map(x => `<span class="chip">${esc(x)}</span>`).join(''); }
  function productCard(p) {
    const d = docsForProduct(p)[0];
    return `<article class="product-card">
      ${photo(p) ? `<a href="/product/${encodeURIComponent(p.slug || p.id)}" data-link class="prod-img"><img loading="lazy" src="${esc(photo(p))}" alt="${esc(pick(p.name))}"></a>` : ''}
      <div class="prod-body"><span class="kicker-small">${esc(categoryLabel(p.category))}</span><h3><a href="/product/${encodeURIComponent(p.slug || p.id)}" data-link>${esc(pick(p.name))}</a></h3><p>${esc(pick(p.short) || pick(p.description))}</p><div class="chips">${chips(p.viscosity || [])}</div></div>
      <div class="prod-actions"><a class="btn small" href="/product/${encodeURIComponent(p.slug || p.id)}" data-link>${tt('learnMore')}</a><button class="btn small" type="button" data-cart-add="${esc(p.id)}">${tt('addToCart')}</button>${d ? `<a class="btn small outline" href="${esc(d.fileUrl || d.url)}" download>${tt('datasheet')}</a>` : ''}</div>
    </article>`;
  }
  function categoryCard(id) {
    const list = groupProducts(id);
    return `<a href="/catalog?cat=${encodeURIComponent(id)}" data-link class="bx-category"><span>${esc(categoryLabel(id))}</span><small>${list.length}</small><b aria-hidden="true">→</b></a>`;
  }
  function categoryIntro(id) {
    const texts = {
      gear:{ru:'CLP, PAO, PG, пищевые и червячные редукторы.', en:'CLP, PAO, PG, food-grade and worm gear solutions.', tr:'CLP, PAO, PG, gıda sınıfı ve sonsuz dişli çözümleri.'},
      hydraulic:{ru:'HLP, HVLP, бесцинковые и низкотемпературные решения.', en:'HLP, HVLP, zinc-free and low-temperature hydraulic solutions.', tr:'HLP, HVLP, çinkosuz ve düşük sıcaklık hidrolik çözümleri.'},
      engine:{ru:'Дизельные, газовые, судовые и классические моторные масла.', en:'Diesel, gas, marine and conventional engine oils.', tr:'Dizel, gaz, deniz ve klasik motor yağları.'},
      transmission:{ru:'GL-4/GL-5, UTTO, TO-4, ATF, CVT и специальные трансмиссии.', en:'GL-4/GL-5, UTTO, TO-4, ATF, CVT and special transmission fluids.', tr:'GL-4/GL-5, UTTO, TO-4, ATF, CVT ve özel transmisyon yağları.'},
      compressor:{ru:'Поршневые, винтовые, вакуумные и пищевые компрессорные масла.', en:'Piston, screw, vacuum and food-grade compressor oils.', tr:'Pistonlu, vidalı, vakum ve gıda sınıfı kompresör yağları.'},
      high_temp:{ru:'Теплоносители и термостойкие жидкости.', en:'Heat-transfer oils and high-temperature resistant fluids.', tr:'Isı transfer yağları ve yüksek sıcaklığa dayanıklı sıvılar.'},
      chain:{ru:'Цепи, конвейеры, печи и пищевые цепные масла.', en:'Chain oils for chains, conveyors, ovens and food-industry applications.', tr:'Zincirler, konveyörler, fırınlar ve gıda endüstrisi için zincir yağları.'},
      marine_oil:{ru:'Судовые цилиндровые, системные и редукторные масла.', en:'Marine cylinder, system and gear oils.', tr:'Deniz silindir, sistem ve dişli yağları.'},
      grease_universal:{ru:'EP 2/3, литиевые и универсальные пластичные смазки.', en:'EP 2/3, lithium and multipurpose greases.', tr:'EP 2/3, lityum ve çok amaçlı gresler.'},
      grease_automotive:{ru:'ШРУС, ступичные подшипники, крестовины и автосервис.', en:'CV joints, wheel bearings, universal joints and automotive service.', tr:'Aks mafsalları, teker rulmanları, kardan mafsalları ve otomotiv servisi.'},
      grease_industrial:{ru:'Подшипники, открытые передачи, тяжелые нагрузки.', en:'Bearings, open gears and heavy-load applications.', tr:'Rulmanlar, açık dişliler ve ağır yük uygulamaları.'},
      grease_railway:{ru:'Кривые, гребни колес и буксовые узлы.', en:'Curves, wheel flanges and axle-box assemblies.', tr:'Ray kurpları, teker flanşları ve aks kutusu grupları.'},
      grease_marine:{ru:'Водостойкие судовые смазки.', en:'Water-resistant marine greases.', tr:'Suya dayanıklı deniz gresleri.'},
      grease_aviation:{ru:'Низкотемпературные и синтетические авиационные смазки.', en:'Low-temperature and synthetic aviation greases.', tr:'Düşük sıcaklık ve sentetik havacılık gresleri.'},
      grease_glass:{ru:'Высокотемпературные смазки стекольной отрасли.', en:'High-temperature greases for the glass industry.', tr:'Cam endüstrisi için yüksek sıcaklık gresleri.'},
      antifreeze:{ru:'G11, G12, G13 и концентраты.', en:'G11, G12, G13 and concentrates.', tr:'G11, G12, G13 ve konsantre ürünler.'},
      tosol:{ru:'Классическая охлаждающая жидкость.', en:'Conventional coolant fluid.', tr:'Klasik soğutma sıvısı.'},
      kavikor:{ru:'Ингибиторы коррозии и защитные жидкости.', en:'Corrosion inhibitors and protective fluids.', tr:'Korozyon inhibitörleri ve koruyucu sıvılar.'}
    };
    return pick(texts[id] || {ru:'Продукты для B2B-поставок и технического подбора.', en:'Products for B2B supply and technical selection.', tr:'B2B tedarik ve teknik seçim için ürünler.'});
  }
  function leadForm(opts={}) {
    const product = opts.product ? pick(opts.product.name) : (opts.productName || '');
    return `<form class="lead-form" data-lead-form>
      <input type="hidden" name="product" value="${esc(product)}"><input type="hidden" name="source" value="${esc(location.pathname)}">
      <div class="form-grid"><label>${tt('name')} *<input name="name" required></label><label>${tt('phone')} *<input name="phone" required></label></div>
      <div class="form-grid"><label>${tt('email')}<input type="email" name="email"></label><label>${tt('companyField')}${opts.dealer?' *':''}<input name="company" ${opts.dealer?'required':''}></label></div>
      ${opts.dealer?'<input type="hidden" name="type" value="dealer">':''}${opts.extra||''}
      <label>${tt('city')}<input name="city"></label>
      <label>${tt('message')}<textarea name="message">${product && !opts.product && !opts.dealer ? `${tt('formProduct')}: ${esc(product)}` : ''}</textarea></label>
      <label class="agree"><input type="checkbox" name="consent" required><span>${tt('consent')}</span></label>
      <button class="btn" type="submit">${tt('submit')}</button><div data-lead-result></div>
    </form>`;
  }
  function bindLeadForms(root=document) {
    $$('[data-lead-form]', root).forEach(form => {
      if (form.dataset.bound) return; form.dataset.bound = '1';
      form.addEventListener('submit', async e => {
        e.preventDefault();
        const fd = new FormData(form);
        const body = Object.fromEntries(fd.entries());
        if(form.closest('#quote')) {
          if(!$('[data-variant]').reportValidity())return;
          const v=selection();
          body.type='quote';
          body.grade=v.grade;body.pack=v.pack;body.qty=v.qty;
          body.message=[variantName(body.product,v)+' × '+v.qty,body.message].filter(Boolean).join('\n');
          body.product=variantName(body.product,v);
        }
        if(body.type==='dealer'){
          const details=$$('[data-detail]',form).filter(el=>el.value.trim()).map(el=>el.dataset.detail+' — '+el.value.trim());
          body.message=[...details,body.message].filter(Boolean).join('\n');
        }
        body.consent = fd.get('consent') === 'on'; body.language = lang;
        const result = $('[data-lead-result]', form);
        result.innerHTML = `<div class="note">${tt('sending')}</div>`;
        const submit=$('[type=submit]',form);submit.disabled=true;
        try { const r = await apiPost('/api/leads', body); result.innerHTML = `<div class="ok">${tt('submitOk')} № ${esc(r.id)}</div>`; form.reset(); }
        catch (err) { result.innerHTML = `<div class="err">${esc(err.response?.error || err.message)}</div>`; }
        finally { submit.disabled=false; }
      });
    });
  }

  function renderHome() {
    setTitle(tt('home'));
    const s = boot.settings || {};
    const featured = products().filter(p => p.featured).slice(0,8);
    const families = [['oil',tt('oils')],['grease',tt('greases')],['coolant',tt('coolants')]];
    $('#app').innerHTML = `<section class="bx-hero"><div class="wrap bx-stage">
      <img src="${esc(s.heroImage || '/assets/images/panther-hero.webp')}" alt="" fetchpriority="high">
      <div class="bx-copy">
      <h1>${bxText('Промышленные масла и смазки','Industrial oils and greases','Endüstriyel yağlar ve gresler')}</h1>
      ${finder()}<div class="bx-links"><a href="/catalog" data-link>${tt('openCatalog')} →</a><a href="/analogs" data-link>${refTitle()} →</a><a href="/dealer" data-link>${dealerLabel()} →</a></div></div>
    </div></section>
    <section class="wrap bx-range"><div class="bx-heading"><h2>${tt('catalog')}</h2><a href="/catalog" data-link>${tt('all')} (${products().length}) →</a></div>
      <div class="bx-families">${families.map(([id,title],i)=>`<div><a class="bx-family" href="/catalog?cat=${id}" data-link><small>0${i+1}</small>${title}<span>↗</span></a>${catIdsBySegment(id).map(categoryCard).join('')}</div>`).join('')}</div></section>
    <section class="section light"><div class="wrap"><div class="bx-heading"><h2>${bxText('Популярные продукты','Popular products','Popüler ürünler')}</h2><a href="/downloads" data-link>${tt('documents')} →</a></div><div class="grid four">${(featured.length?featured:products().slice(0,4)).map(productCard).join('')}</div></div></section>
    <section class="section cta"><div class="wrap cta-grid"><div><span class="eyebrow">B2B</span><h2>${tt('technicalSelection')}</h2><p>${tt('searchPlaceholder')}</p><div class="standards"><span>ISO 3448</span><span>DIN 51524</span><span>ISO 6743</span><span>SAE J300/J306</span><span>API</span><span>ACEA</span></div></div><div class="form-card"><h3>${tt('quickRequest')}</h3>${leadForm()}</div></div></section>`;
    bindLinks();
  }

  function renderFamily(segment) {
    const title = segment === 'oil' ? tt('oils') : segment === 'grease' ? tt('greases') : tt('coolants');
    const text = pick(FAMILY_TEXT[segment]);
    const ids = catIdsBySegment(segment);
    const list = groupProducts(segment);
    setTitle(title);
    $('#app').innerHTML = `${pageHero(title, text)}<section class="section"><div class="wrap">${sectionHead(tt('category'), title)}<div class="grid three">${ids.map(categoryCard).join('')}</div></div></section><section class="section light"><div class="wrap">${sectionHead(tt('catalog'), `${list.length} ${tt('productCount')}`)}<div class="toolbar"><form class="searchbar" data-family-search><input name="q" placeholder="${esc(tt('searchPlaceholder'))}"><button>${tt('search')}</button></form><a class="btn outline" href="/downloads" data-link>${tt('allDocs')}</a></div><div class="grid four">${list.slice(0,24).map(productCard).join('')}</div></div></section><section class="section"><div class="wrap split"><div><h2>${tt('technicalSelection')}</h2><p>${esc(text)}</p></div><div class="form-card"><h3>${tt('request')}</h3>${leadForm({ productName:title })}</div></div></section>`;
    bindLinks();
    $('[data-family-search]')?.addEventListener('submit', e => { e.preventDefault(); const q = new FormData(e.currentTarget).get('q') || ''; navTo('/catalog?' + params({ segment, q })); });
  }

  // Keep numeric grades distinct (68 must never match 680).
  const brandAliases = {шелл:'shell',шел:'shell',мобил:'mobil',мобилгир:'mobilgear',тотал:'total',тоталь:'total',фукс:'fuchs',клюбер:'kluber',брексор:'brexor',омала:'omala',теллус:'tellus',гадус:'gadus'};
  function terms(value) {
    return (norm(value).replace(/ı/g,'i').match(/[a-zа-я]+|\d+/g)||[]).map(t=>brandAliases[t]||t);
  }
  function matchesText(value,q) {
    const words=terms(value);
    if(words.includes('mobilgear'))words.push('gear');
    const query=terms(q);
    return !q || (query.length>0 && query.every(t=>words.some(w=>/^\d/.test(t) ? w===t : (t.length===1?w===t:w.startsWith(t)))));
  }
  function brandOf(name) {
    if (/^mobil/i.test(name)) return 'Mobil';
    if (/^john deere/i.test(name)) return 'John Deere';
    return name.trim().split(/\s+/)[0];
  }
  function references() {
    const items=products();
    return (boot.settings?.analogs||[]).filter(r=>r.brexor).map(r=>{
      const key=terms(r.brexor).join(' ');
      const exact=items.filter(p=>Object.values(typeof p.name==='string'?[p.name]:p.name||{}).some(n=>terms(n).join(' ')===key));
      // A named grade can also belong to a multi-grade product family.
      const grade=key.match(/ (\d+)$/)?.[1];
      const family=exact.length || !grade ? [] : items.filter(p=>
        (p.viscosity||[]).includes('ISO VG '+grade) &&
        Object.values(typeof p.name==='string'?[p.name]:p.name||{}).some(n=>terms(n).join(' ')+' '+grade===key));
      const choices=exact.length?exact:family;
      return {...r,product:choices.length===1?choices[0]:null,grade:family.length?'ISO VG '+grade:'',names:(r.equivalents||[]).filter(Boolean)};
    });
  }
  const refTitle=()=>bxText('Подбор аналогов','Find equivalents','Muadil ürün bul');
  const resetText=()=>bxText('Сбросить','Reset','Sıfırla');
  const caution=()=>bxText('Перед заменой сверьте вязкость, спецификации и требования производителя оборудования.','Before switching, check the grade, specifications and equipment manufacturer’s requirements.','Değişimden önce viskoziteyi, teknik özellikleri ve ekipman üreticisinin şartlarını kontrol edin.');
  const productUrl=p=>'/product/'+encodeURIComponent(p.slug||p.id);
  const refUrl=q=>'/analogs?'+params({q});
  function referenceMatches(rows,q,brand='') {
    return rows.map(r=>{
      const names=r.names.filter(n=>!brand||brandOf(n)===brand);
      const own=matchesText(r.brexor,q);
      const hits=own?names:names.filter(n=>matchesText(n,q)||matchesText(brandOf(n)+' '+n,q));
      return {...r,hits};
    }).filter(r=>r.hits.length);
  }
  function catalogMatches(q,rows,items=products()) {
    const ids=new Set(referenceMatches(rows,q).map(r=>r.product?.id).filter(Boolean));
    return items.filter(p=>!q||ids.has(p.id)||matchesText(productIndex(p),q));
  }
  function refDetails(p) {
    const rows=references().filter(r=>r.product?.id===p.id);
    if(!rows.length)return '';
    return `<aside class="bx-note"><h3>${refTitle()}</h3>${rows.map(r=>`<strong>${esc(r.brexor)}</strong><p>${r.names.map(n=>`<a href="${esc(refUrl(n))}" data-link>${esc(n)}</a>`).join(' · ')}</p>`).join('')}<small>${caution()}</small></aside>`;
  }
  function refNotice(q,rows) {
    if(!q)return '';
    const hits=referenceMatches(rows,q).filter(r=>!matchesText(r.brexor,q));
    if(!hits.length)return '';
    return `<aside class="bx-note"><a href="${esc(refUrl(q))}" data-link>${refTitle()} · ${hits.length} →</a>
      <p>${hits.length===1 ? esc(hits[0].hits.join(' · '))+' → '+esc(hits[0].brexor) : hits.flatMap(r=>r.hits).slice(0,4).map(esc).join(' · ')}</p>
      ${hits.some(r=>!r.product)?`<p>${needsReview()}</p>`:''}<small>${caution()}</small></aside>`;
  }
  const needsReview=()=>bxText('Для части соответствий нужно уточнить продукт у специалиста.','Some references need a specialist to confirm the product.','Bazı eşleşmeler için uzman onayı gerekir.');
  function fieldSelect(name,label,values,current,all) {
    return `<label>${esc(label)}<select name="${name}"><option value="">${esc(all)}</option>${values.map(([v,t])=>`<option value="${esc(v)}" ${v===current?'selected':''}>${esc(t)}</option>`).join('')}</select></label>`;
  }
  function bindPicker(path) {
    const form=$('[data-picker]');
    function apply(e) {
      e.preventDefault();
      const values=Object.fromEntries(new FormData(form));
      values.q=values.q.trim();
      const query=params(values);
      const focus=e.type==='change'?e.target.name:'q';
      history.pushState({lang},'',languageUrl(path+(query?'?'+query:'')));
      if(path==='/catalog')renderCatalog();else renderAnalogs();
      $('[data-picker]').elements.namedItem(focus)?.focus({preventScroll:true});
    }
    form.addEventListener('submit',apply);
    form.querySelectorAll('select').forEach(el=>el.addEventListener('change',apply));
  }
  function pickerInput(q,hint,brand='') {
    return `<div class="bx-find">${referenceHints(brand)}<input list="bx-references" type="search" name="q" aria-label="${esc(hint)}" placeholder="${esc(hint)}" value="${esc(q)}"><button type="submit">${tt('search')}</button></div>`;
  }
  function renderCatalog() {
    setTitle(tt('catalog'));
    const sp=new URLSearchParams(location.search);
    const q=(sp.get('q')||'').trim();
    sp.delete('lang');
    const cat=sp.get('cat')||sp.get('segment')||'';
    const rows=references();
    const fields=[['viscosity',bxText('Вязкость / класс','Viscosity / grade','Viskozite / sınıf')],['approvals',bxText('Характеристики и стандарты','Properties and standards','Özellikler ve standartlar')],['packageOptions',tt('packaging')]];
    const categories=[['oil',tt('oils')],['grease',tt('greases')],['coolant',tt('coolants')],...Object.keys(boot.categories||{}).map(k=>[k,categoryLabel(k)])];
    const grade=sp.get('viscosity');
    const eligible=rows.filter(r=>!grade||!r.grade||r.grade===grade);
    const base=catalogMatches(q,eligible,groupProducts(cat));
    const allGrades=grade?catalogMatches(q,rows,groupProducts(cat)):base;
    const fit=(p,skip)=>fields.every(([k])=>k===skip||!sp.get(k)||(p[k]||[]).includes(sp.get(k)));
    const list=base.filter(p=>fit(p));
    const matchedRows=q?referenceMatches(rows,q):[];
    const facets=fields.map(([k,label])=>{
      const counts=new Map();
      (k==='viscosity'?allGrades:base).filter(p=>fit(p,k)).forEach(p=>{
        const matched=k==='viscosity'&&q?matchedRows.filter(r=>r.product?.id===p.id):[];
        const values=matched.length&&matched.every(r=>r.grade)&&!matchesText(productIndex(p),q)
          ?matched.map(r=>r.grade):p[k]||[];
        new Set(values).forEach(v=>counts.set(v,(counts.get(v)||0)+1));
      });
      if(sp.get(k)&&!counts.has(sp.get(k)))counts.set(sp.get(k),0);
      const values=Array.from(counts).sort(([a],[b])=>a.localeCompare(b,lang,{numeric:true})).map(([v,n])=>[v,v+' ('+n+')']);
      return fieldSelect(k,label,values,sp.get(k),tt('all'));
    }).join('');
    $('#app').innerHTML=`<section class="bx-catalog"><div class="wrap">
      <div class="bx-title"><h1>${tt('catalog')}</h1><a href="/analogs" data-link>${refTitle()} →</a></div>
      <form class="bx-picker" data-picker>${pickerInput(q,bxText('Название, аналог или стандарт','Product, equivalent or standard','Ürün, muadil veya standart'))}
      <div class="bx-facets">${fieldSelect('cat',tt('category'),categories,cat,tt('all'))}${facets}</div></form>
      ${refNotice(q,rows)}
      <div class="bx-heading"><strong aria-live="polite">${tt('products')} · ${list.length}</strong>${sp.size?`<a href="/catalog" data-link>${resetText()} ×</a>`:''}</div>
      ${list.length?`<div class="grid four">${list.map(productCard).join('')}</div>`:noMatch(q)}</div></section>`;
    bindLinks();bindPicker('/catalog');
  }
  function noMatch(q) {
    return `<div class="bx-note"><strong>${tt('noResults')}</strong><p>${bxText('Измените запрос или отправьте название продукта специалисту.','Change your search or ask a specialist about the product.','Aramanızı değiştirin veya ürünü bir uzmana sorun.')}</p><details><summary>${tt('technicalSelection')}</summary>${leadForm({productName:q})}</details></div>`;
  }

  function renderCategory(id) {
    const list = groupProducts(id);
    setTitle(categoryLabel(id));
    $('#app').innerHTML = `${pageHero(categoryLabel(id), categoryIntro(id))}<section class="section light"><div class="wrap"><div class="toolbar top"><a class="btn outline" href="/catalog?cat=${encodeURIComponent(id)}" data-link>${tt('catalog')}</a><a class="btn" href="/contacts" data-link>${tt('request')}</a></div><div class="grid four">${list.length ? list.map(productCard).join('') : `<div class="empty">${tt('noResults')}</div>`}</div></div></section>`;
    bindLinks();
  }

  const quoteLabel=()=>bxText('Запросить цену','Request a quote','Fiyat teklifi al');
  const dealerLabel=()=>bxText('Стать дилером','Become a dealer','Bayi olun');
  const lineKey=item=>JSON.stringify([item.productId,item.grade||'',item.pack||'']);
  const variantName=(name,item)=>[name,item.grade,item.pack].filter(Boolean).join(' · ');
  function selection() {
    const form=$('[data-variant]');
    return {grade:form?.elements.grade?.value||'',pack:form?.elements.pack?.value||'',qty:Number(form?.elements.qty?.value||1)};
  }
  function variantOptions(name,title,values) {
    if(!values?.length)return '';
    return `<label>${title}<select name="${name}">${values.length>1?`<option value="">${bxText('Уточнить при заказе','Confirm when ordering','Siparişte belirle')}</option>`:''}${values.map(v=>`<option>${esc(v)}</option>`).join('')}</select></label>`;
  }
  function renderProduct(slug) {
    const p=products().find(x=>x.slug===slug||x.id===slug);
    if(!p)return render404();
    const name=pick(p.name),docs=docsForProduct(p),features=pick(p.features);
    const related=products().filter(x=>x.category===p.category&&x.id!==p.id).slice(0,4);
    const specs=[[tt('viscosity'),p.viscosity?.join(', ')],[tt('approvals'),p.approvals?.join(' · ')],[tt('packaging'),p.packageOptions?.join(' · ')]];
    const intro=pick(p.short)||pick(p.description);
    const application=pick(p.application);
    const detail=[pick(p.description),application].filter((v,i,a)=>v&&v!==intro&&a.indexOf(v)===i);
    $('#app').innerHTML=`<section class="bx-detail"><div class="wrap">
      <nav class="bx-crumb"><a href="/" data-link>${tt('home')}</a> / <a href="/catalog" data-link>${tt('catalog')}</a> / <a href="/category/${encodeURIComponent(p.category)}" data-link>${esc(categoryLabel(p.category))}</a></nav>
      <div class="bx-detail-grid"><div class="bx-summary">
        <span class="bx-label">${esc(categoryLabel(p.category))}</span><h1>${esc(name)}</h1>
        ${photo(p)?`<img class="bx-packshot" src="${esc(photo(p))}" alt="${esc(name)}">`:''}
        <p class="bx-intro">${esc(intro)}</p>
        <dl>${specs.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
        ${docs.length?`<a class="bx-doc-link" href="#product-docs">${tt('documents')} (${docs.length}) ↓</a>`:''}
      </div>
      <form class="bx-order" data-variant><h2>${tt('priceOnRequest')}</h2>
        ${variantOptions('grade',tt('viscosity'),p.viscosity)}
        ${variantOptions('pack',tt('packaging'),p.packageOptions)}
        <label>${tt('quantity')}<input name="qty" type="number" value="1" min="1" step="1" required></label>
        <button class="btn" type="submit">${quoteLabel()} ↓</button>
        <button class="btn outline" type="button" data-cart-add="${esc(p.id)}">${tt('addToCart')}</button>
        <a href="/account" data-link>${tt('cart')} · <span data-cart-count>${cartCount()}</span></a>
      </form></div>
      <div class="bx-detail-grid bx-lower"><div>
        ${detail.length?`<section class="bx-panel"><h2>${tt('application')}</h2>${detail.map(v=>`<p>${esc(v)}</p>`).join('')}</section>`:''}
        ${Array.isArray(features)&&features.length?`<section class="bx-panel"><h2>${tt('features')}</h2><ul class="check-list">${features.map(f=>`<li>${esc(f)}</li>`).join('')}</ul></section>`:''}
        <section class="bx-panel" id="product-docs"><h2>${tt('documents')}</h2>${docs.length?docs.map(docRow).join(''):`<p>${tt('noDocs')}</p>`}</section>
        ${refDetails(p)}
      </div><section class="bx-panel" id="quote"><h2>${quoteLabel()}</h2><p class="bx-selection" aria-live="polite"></p>${leadForm({product:p})}</section></div>
      ${related.length?`<h2>${tt('related')}</h2><div class="grid four">${related.map(productCard).join('')}</div>`:''}
    </div></section>`;
    const form=$('[data-variant]');
    const update=()=>{
      const v=selection();
      $('.bx-selection').textContent=variantName(name,v)+' × '+v.qty;
    };
    form.addEventListener('input',update);
    form.addEventListener('submit',e=>{e.preventDefault();$('#quote').scrollIntoView();$('#quote input[name=name]').focus({preventScroll:true});});
    update();bindLinks();
  }
  function docRow(d) { return `<div class="doc-row"><div><strong>${esc(pick(d.title))}</strong><span>${esc([d.category, d.language].filter(Boolean).join(' · '))}</span></div><a class="btn small outline" href="${esc(d.fileUrl || d.url)}" download>${tt('download')}</a></div>`; }

  function renderDownloads() {
    setTitle(tt('downloads'));
    const sp = new URLSearchParams(location.search);
    const q = sp.get('q') || '';
    let docs = (boot.documents || []).filter(d => d.public !== false);
    if (q) docs = docs.filter(d => matchQuery(docIndex(d), q));
    const groups = ['tds','sds','certificate','catalog','training','legal'];
    $('#app').innerHTML = `${companyHero(INFO_PAGES.downloads)}<section class="section light"><div class="wrap"><form class="searchbar wide" data-doc-search><input name="q" value="${esc(q)}" placeholder="${esc(tt('searchPlaceholder'))}"><button>${tt('search')}</button></form><p class="note">${tt('tdsNote')}</p><div class="download-tabs">${groups.map(g => `<a href="/downloads?q=${encodeURIComponent(g)}" data-link>${esc(g.toUpperCase())}</a>`).join('')}</div><div class="doc-list">${docs.length ? docs.map(docRow).join('') : `<div class="empty">${tt('noDocs')}</div>`}</div></div></section>`;
    bindLinks();
    $('[data-doc-search]')?.addEventListener('submit', e => { e.preventDefault(); navTo('/downloads?' + params({ q:new FormData(e.currentTarget).get('q') || '' })); });
  }

  function renderSearch() {
    const sp = new URLSearchParams(location.search);
    const q = sp.get('q') || '';
    setTitle(tt('search'));
    let results = [];
    if (q) {
      const prod = catalogMatches(q,references()).map(p => ({ kind:tt('products'), title:pick(p.name), text:pick(p.short), href:'/product/'+encodeURIComponent(p.slug || p.id), image:photo(p) }));
      const docs = (boot.documents || []).filter(d => matchQuery(docIndex(d), q)).map(d => ({ kind:tt('documents'), title:pick(d.title), text:[d.category,d.language].filter(Boolean).join(' · '), href:d.fileUrl || d.url, download:true }));
      const pages = Object.entries(INFO_PAGES).filter(([,p]) => matchQuery(norm(JSON.stringify([p.title,p.lead,p.sections])), q)).map(([slug,p]) => ({ kind:'Page', title:pick(p.title), text:pick(p.lead), href:'/'+slug }));
      results = [...prod, ...docs, ...pages];
    }
    $('#app').innerHTML = `${pageHero(tt('search'), tt('searchPlaceholder'))}<section class="section light"><div class="wrap"><form class="searchbar wide" data-page-search><input name="q" value="${esc(q)}" placeholder="${esc(tt('searchPlaceholder'))}" autofocus><button>${tt('search')}</button></form>${refNotice(q,references())}${q ? `<p class="count">${results.length} ${tt('results')}</p>` : ''}<div class="search-results">${q ? (results.length ? results.map(r => `<a class="search-item" href="${esc(r.href)}" ${r.download?'download':'data-link'}>${r.image ? `<img src="${esc(r.image)}" alt="">` : `<div class="doc-icon">${r.download?'PDF':'→'}</div>`}<div><span class="chip">${esc(r.kind)}</span><h3>${esc(r.title)}</h3><p>${esc(r.text)}</p></div></a>`).join('') : `<div class="empty">${tt('noResults')}</div>`) : ''}</div></div></section>`;
    bindLinks();
    $('[data-page-search]')?.addEventListener('submit', e => { e.preventDefault(); navTo('/search?' + params({ q:new FormData(e.currentTarget).get('q') || '' })); });
  }

  function renderAnalogs() {
    setTitle(refTitle());
    const sp=new URLSearchParams(location.search);
    const q=(sp.get('q')||'').trim(), brand=sp.get('brand')||'';
    const rows=references();
    const brands=[...new Set(rows.flatMap(r=>r.names.map(brandOf)))].sort();
    const found=referenceMatches(rows,q,brand);
    const count=found.reduce((n,r)=>n+r.hits.length,0);
    const card=r=>{
      const p=r.product;
      return `<article class="bx-reference">
        <div><small>${bxText('Исходный продукт','Original product','Mevcut ürün')}</small>
        <ul>${r.hits.map(n=>`<li><a data-link href="${esc(refUrl(n))}">${esc(n)}</a></li>`).join('')}</ul></div>
        <span class="bx-arrow" aria-hidden="true">→</span>
        <div><small>BREXOR</small><h2>${esc(r.brexor)}</h2>
        ${p?`<div class="chips">${chips(r.grade?[r.grade]:p.viscosity||[])}</div>
        <p>${esc((p.approvals||[]).slice(0,3).join(' · '))}</p>
        <a class="btn small" data-link href="${productUrl(p)}">${tt('learnMore')} →</a>`:
        `<p>${bxText('Точная карточка не найдена. Уточните подбор у специалиста.','No exact product card. Ask a specialist to confirm the match.','Tam ürün kartı bulunamadı. Seçimi bir uzmana doğrulatın.')}</p>
        <details><summary>${tt('technicalSelection')}</summary>${leadForm({productName:r.hits.join(', ')+' / '+r.brexor})}</details>`}
        </div></article>`;
    };
    $('#app').innerHTML=`<section class="bx-catalog"><div class="wrap">
      
      <div class="bx-title"><h1>${refTitle()}</h1><a data-link href="/catalog">${tt('catalog')} →</a></div>
      <form class="bx-picker bx-ref-picker" data-picker>
      ${fieldSelect('brand',bxText('Производитель','Manufacturer','Üretici'),brands.map(b=>[b,b]),brand,tt('all'))}
      <label>${bxText('Марка и название продукта','Brand and product name','Marka ve ürün adı')}${pickerInput(q,'Shell Omala S2 GX 68',brand)}</label></form>
      <p class="bx-caution">${caution()}</p>
      <div class="bx-heading"><strong aria-live="polite">${bxText('Найдено названий','Matching references','Eşleşen ürünler')} · ${count}</strong>${q||brand?`<a data-link href="/analogs">${resetText()} ×</a>`:''}</div>
      ${found.length?found.map(card).join(''):noMatch([brand,q].filter(Boolean).join(' '))}
      </div></section>`;
    bindLinks();bindPicker('/analogs');
  }

  function renderQuality() {
    setTitle(tt('quality'));
    const items = [
      ['ISO 3448',{ru:'Классы вязкости ISO VG для индустриальных масел.', en:'ISO VG viscosity grades for industrial oils.', tr:'Endüstriyel yağlar için ISO VG viskozite sınıfları.'}],
      ['DIN 51524 / ISO 11158',{ru:'Гидравлические масла HLP, HVLP, HM, HV.', en:'HLP, HVLP, HM and HV hydraulic oils.', tr:'HLP, HVLP, HM ve HV hidrolik yağları.'}],
      ['ISO 6743',{ru:'Семейства смазочных материалов по области применения.', en:'Lubricant families by application area.', tr:'Uygulama alanına göre yağlayıcı aileleri.'}],
      ['SAE J300 / J306',{ru:'Вязкость моторных и трансмиссионных масел.', en:'Viscosity of engine and transmission oils.', tr:'Motor ve transmisyon yağlarının viskozitesi.'}],
      ['API / ACEA',{ru:'Уровни эксплуатационных свойств моторных и трансмиссионных масел.', en:'Performance levels for engine and transmission oils.', tr:'Motor ve transmisyon yağları için performans seviyeleri.'}],
      ['ISO 4406',{ru:'Класс чистоты гидравлических жидкостей.', en:'Cleanliness class for hydraulic fluids.', tr:'Hidrolik sıvılar için temizlik sınıfı.'}],
      ['TBN / SAPS',{ru:'Щелочное число, зольность, фосфор и сера.', en:'Base number, ash content, phosphorus and sulfur.', tr:'Baz numarası, kül oranı, fosfor ve kükürt.'}],
      ['FZG / ASTM D4172',{ru:'Трибологические испытания и противоизносные свойства.', en:'Tribological testing and anti-wear properties.', tr:'Tribolojik testler ve aşınma önleyici özellikler.'}]
    ];
    $('#app').innerHTML = `${pageHero(tt('quality'), 'ISO · DIN · API · SAE · ACEA · ASTM')}<section class="section light"><div class="wrap"><div class="grid four">${items.map(([h,t]) => `<div class="info-card"><h3>${esc(h)}</h3><p>${esc(pick(t))}</p></div>`).join('')}</div></div></section>`;
    bindLinks();
  }

  function renderContacts() {
    setTitle(tt('contacts'));
    const c = boot.settings?.contact || {};
    const rows = [[tt('owner'),c.company],['Address',c.address],[tt('phone'),c.phone],['Email',c.email],['Director',c.director],['Mersis',c.mersis],['Tax office',c.taxOffice],['Tax number',c.taxNumber],['Bank',c.bank],['SWIFT',c.swift],['IBAN TL',c.ibanTL],['IBAN USD',c.ibanUSD],['IBAN EUR',c.ibanEUR]].filter(([,v]) => v);
    $('#app').innerHTML = `${pageHero(tt('contacts'), c.company || '')}<section class="section light"><div class="wrap contact-layout"><div class="white-card"><h2>${tt('owner')}</h2><div class="requisites">${rows.map(([k,v]) => `<div><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join('')}</div></div><div class="form-card"><h3>${tt('quickRequest')}</h3>${leadForm()}</div></div></section>`;
    bindLinks();
  }

  const SECTION_GROUPS = {
  "about": {
    "titleKey": "company",
    "lead": {
      "ru": "Откройте раздел целиком: компания, миссия, история, производство, лаборатория, документы и отзывы.",
      "en": "Open the full section: company, mission, history, production, laboratory, documents and reviews.",
      "tr": "Şirket, misyon, tarihçe, üretim, laboratuvar, belgeler ve yorumlar bölümünü açın."
    },
    "items": [
      "mission",
      "history",
      "production",
      "laboratory",
      "trusted",
      "vacancies",
      "reviews",
      "downloads"
    ]
  },
  "partners": {
    "titleKey": "partners",
    "lead": {
      "ru": "Условия сотрудничества, преимущества, дилерская программа и маркетинговые материалы.",
      "en": "Cooperation terms, advantages, dealer program and marketing materials.",
      "tr": "İş birliği koşulları, avantajlar, bayi programı ve pazarlama materyalleri."
    },
    "items": [
      "advantages",
      "dealer",
      "marketing-materials"
    ]
  },
  "press": {
    "titleKey": "press",
    "lead": {
      "ru": "Новости, фотографии завода и клиентские материалы в одном разделе.",
      "en": "News, factory photos and client materials in one section.",
      "tr": "Haberler, fabrika fotoğrafları ve müşteri materyalleri tek bölümde."
    },
    "items": [
      "factory-photos",
      "client-photos"
    ]
  },
  "contacts": {
    "titleKey": "contacts",
    "lead": {
      "ru": "Контакты, производство и склады в одном разделе.",
      "en": "Contacts, production and warehouses in one section.",
      "tr": "İletişim, üretim ve depolar tek bölümde."
    },
    "items": [
      "production-contact",
      "warehouses"
    ]
  }
};
  function renderDealer(partners=false) {
    const title=partners?bxText('Партнёрство с BREXOR','Partner with BREXOR','BREXOR ile iş ortaklığı'):bxText('Стать дилером BREXOR','Become a BREXOR dealer','BREXOR bayisi olun');
    const heading=title;
    const intro=bxText('Расскажите, где вы работаете и какая продукция интересует ваших клиентов. Это поможет обсудить ассортимент, объёмы и условия поставки в ваш регион.','Tell us where you operate and which products your customers need. This helps us discuss the range, volumes and delivery terms for your region.','Faaliyet bölgenizi ve müşterilerinizin ihtiyaç duyduğu ürünleri belirtin. Ürün gamını, miktarları ve bölgenize teslimat koşullarını birlikte değerlendirelim.');
    const steps=[
      [bxText('Заявка','Application','Başvuru'),bxText('Укажите компанию, регион продаж и контактное лицо.','Share your company, sales region and contact details.','Şirketinizi, satış bölgenizi ve iletişim bilgilerinizi belirtin.')],
      [bxText('Подбор ассортимента','Product range','Ürün seçimi'),bxText('Обсудим оборудование ваших клиентов, нужные классы вязкости и фасовку.','We review customer equipment, viscosity grades and packaging with you.','Müşterilerinizin ekipmanlarını, viskozite sınıflarını ve ambalaj seçeneklerini görüşelim.')],
      [bxText('Условия поставки','Supply terms','Tedarik koşulları'),bxText('Согласуем объём первой партии, документы и логистику.','We agree on the first shipment, documentation and logistics.','İlk sevkiyat miktarını, belgeleri ve lojistiği birlikte belirleyelim.')]
    ];
    const country=bxText('Страна / регион','Country / region','Ülke / bölge');
    const range=bxText('Интересующая продукция','Products of interest','İlgilendiğiniz ürünler');
    const volume=bxText('Планируемый объём и период','Expected volume and period','Tahmini miktar ve dönem');
    const extra=(key,label,required=false)=>`<label>${label}${required?' *':''}<input name="${key}" data-detail="${label}" maxlength="160" ${required?'required':''}></label>`;
    $('#app').innerHTML=`<section class="bx-dealer"><div class="wrap">
      <div class="bx-dealer-head"><span class="bx-label">BREXOR / B2B</span><h1>${heading}</h1><p>${intro}</p>
      <a class="btn" href="#dealer-request">${tt('request')} ↓</a> <a href="/catalog" data-link>${tt('catalog')} →</a></div>
      <div class="bx-detail-grid"><div><h2>${bxText('Как начать сотрудничество','Getting started','İş ortaklığı adımları')}</h2>
      ${steps.map(([h,text],i)=>`<div class="bx-step"><b>0${i+1}</b><div><h3>${h}</h3><p>${text}</p></div></div>`).join('')}
      <nav class="bx-resources">${[['advantages',tt('advantages')],['marketing-materials',tt('marketing')],['downloads',tt('documents')],['contacts',tt('contacts')]].map(([path,label])=>`<a href="/${path}" data-link>${label} →</a>`).join('')}</nav></div>
      <section class="bx-panel" id="dealer-request"><h2>${bxText('Заявка дилера','Dealer application','Bayilik başvurusu')}</h2>
      ${leadForm({productName:dealerLabel(),dealer:true,extra:extra('region',country,true)+extra('range',range)+extra('volume',volume)})}
      <a href="/privacy" data-link>${tt('privacy')}</a></section></div></div></section>`;
    bindLinks();
  }

  function companyHero(page) {
    return `<section class="page-hero"><div class="wrap company-hero"><div><h1>${esc(pick(page.title))}</h1><p>${esc(pick(page.lead))}</p></div><img src="${esc(page.image)}" width="414" height="414" alt=""></div></section>`;
  }

  function renderSectionLanding(key) {
    const g = SECTION_GROUPS[key];
    if (!g) return render404();
    const title = tt(g.titleKey);
    setTitle(title);
    const cards = g.items.map(slug => {
      const page = INFO_PAGES[slug] || (slug === 'downloads' ? { title:{ru:tt('documents'),en:tt('documents'),tr:tt('documents')}, lead:{ru:tt('allDocs'),en:tt('allDocs'),tr:tt('allDocs')} } : null);
      const href = slug === 'contacts' ? '/contacts' : slug === 'downloads' ? '/downloads' : '/' + slug;
      const t = page ? pick(page.title) : tt(slug);
      const lead = page ? pick(page.lead) : '';
      return `<a class="section-card" href="${href}" data-link>${key === 'about' ? `<img class="company-tile" src="${esc(page.image)}" alt="" width="414" height="414" loading="lazy">` : '<span>BREXOR</span>'}<h3>${esc(t)}</h3><p>${esc(lead)}</p></a>`;
    }).join('');
    const body = key === 'contacts' ? `<div class="contact-layout mt"><div class="white-card"><h2>${tt('contacts')}</h2><p>${esc(boot.settings?.contact?.company || '')}</p><p>${esc(boot.settings?.contact?.phone || '')}</p><p>${esc(boot.settings?.contact?.address || '')}</p></div><div class="form-card"><h3>${tt('quickRequest')}</h3>${leadForm()}</div></div>` : `<div class="form-card mt"><h3>${tt('quickRequest')}</h3>${leadForm({ productName:title })}</div>`;
    $('#app').innerHTML = `${key === 'about' ? companyHero(INFO_PAGES.about) : pageHero(title, pick(g.lead))}<section class="section light"><div class="wrap"><div class="grid three">${cards}</div>${body}</div></section>`;
    bindLinks();
  }

  function renderInfoPage(slug) {
    const p = INFO_PAGES[slug];
    if (!p) return render404();
    setTitle(pick(p.title));
    const cards = (p.sections || []).map(([h,t]) => `<div class="info-card"><h3>${esc(pick(h))}</h3><p>${esc(pick(t))}</p></div>`).join('');
    const gallery = ['/assets/images/scene-industrial.webp','/assets/images/products-line.webp','/assets/images/gears-transmission.webp'].map(src => `<img src="${src}" alt="Brexor">`).join('');
    $('#app').innerHTML = `${p.image ? companyHero(p) : pageHero(pick(p.title), pick(p.lead))}<section class="section light"><div class="wrap split"><div><div class="grid ${p.image ? 'company-copy' : 'three'}">${cards || `<div class="info-card"><h3>${esc(pick(p.title))}</h3><p>${esc(pick(p.lead))}</p></div>`}</div>${p.image ? '' : `<div class="gallery mt">${gallery}</div>`}</div><div class="form-card"><h3>${tt('quickRequest')}</h3>${leadForm({ productName:pick(p.title) })}</div></div></section>`;
    bindLinks();
  }

  function renderLegal(kind) {
    const isCookie = kind === 'cookies';
    const title = isCookie ? tt('cookiePolicy') : tt('privacy');
    setTitle(title);
    const text = isCookie ? pick({ru:[tt('cookieText'), 'Сайт использует brexor_lang, brexor_session, brexor_cookie_consent и brexor_oauth_state.'].join(' '), en:[tt('cookieText'), 'The site uses brexor_lang, brexor_session, brexor_cookie_consent and brexor_oauth_state.'].join(' '), tr:[tt('cookieText'), 'Site brexor_lang, brexor_session, brexor_cookie_consent ve brexor_oauth_state kullanır.'].join(' ')}) : pick({ru:'Данные из форм используются для ответа на запрос, подготовки коммерческого предложения и связи с клиентом. Заявки доступны администратору сайта и могут быть выгружены в CSV.', en:'Form data is used to respond to requests, prepare commercial offers and contact the client. Requests are available to the site administrator and can be exported to CSV.', tr:'Form verileri taleplere yanıt vermek, ticari teklif hazırlamak ve müşteriyle iletişim kurmak için kullanılır. Talepler site yöneticisine açıktır ve CSV olarak dışa aktarılabilir.'});
    $('#app').innerHTML = `${pageHero(title)}<section class="section light"><div class="wrap"><div class="white-card text"><p>${esc(text)}</p></div></div></section>`;
    bindLinks();
  }

  function renderLogin(registerMode=false) {
    setTitle(registerMode ? tt('register') : tt('login'));
    const err = new URLSearchParams(location.search).get('error');
    $('#app').innerHTML = `${pageHero(registerMode ? tt('register') : tt('login'))}<section class="section light"><div class="wrap narrow"><div class="form-card"><h2>${registerMode ? tt('register') : tt('login')}</h2>${err ? `<div class="err">${err === 'google_not_configured' ? tt('googleNotConfigured') : esc(err)}</div>` : ''}<form class="lead-form" data-auth-form="${registerMode?'register':'login'}"><label>${tt('name')}<input name="name"></label><label>${tt('email')} *<input type="email" name="email" required></label><label>${tt('password')} *<input type="password" name="password" required minlength="8"></label><button class="btn" type="submit">${registerMode ? tt('register') : tt('login')}</button><a class="btn outline" href="/auth/google">${tt('google')}</a><a href="${registerMode?'/login':'/register'}" data-link>${registerMode?tt('login'):tt('register')}</a></form><div data-auth-result></div></div></div></section>`;
    bindLinks();
    $('[data-auth-form]')?.addEventListener('submit', async e => { e.preventDefault(); const form=e.currentTarget; const body=Object.fromEntries(new FormData(form).entries()); const result=$('[data-auth-result]'); try { const r = await apiPost(form.dataset.authForm==='register'?'/api/register':'/api/login', body); currentUser = r.user; navTo(currentUser.role === 'admin' ? '/admin' : '/account'); } catch(err) { result.innerHTML = `<div class="err">${esc(err.response?.error || err.message)}</div>`; } });
  }
  function orderStatusLabel(status) {
    const map = {
      ru: { new:'Новая заявка', in_work:'В процессе', done:'Выполнено' },
      en: { new:'New request', in_work:'In progress', done:'Completed' },
      tr: { new:'Yeni talep', in_work:'İşlemde', done:'Tamamlandı' }
    };
    return (map[lang] || map.ru)[status || 'new'] || status || 'new';
  }
  function orderStatusClass(status) { return status === 'done' ? 'done' : status === 'in_work' ? 'work' : 'new'; }
  function orderTotalsHtml(order) {
    return '';
  }
  function accountOrdersHtml(orders=[]) {
    if (!orders.length) return `<div class="empty small">У вас пока нет отправленных заказов. После отправки корзины заказ появится здесь.</div>`;
    return `<div class="orders-list">${orders.map(o => {
      const items = (o.cartItems || []).slice(0, 6).map(x => `<li>${esc(x.name || x.productId || 'Товар')} × ${esc(x.qty || 1)}</li>`).join('');
      return `<article class="order-card ${esc(orderStatusClass(o.status))}"><div class="order-card-head"><div><strong>Заказ № ${esc(o.id)}</strong><span>${esc((o.createdAt || '').slice(0,19).replace('T',' '))}</span></div><b>${esc(orderStatusLabel(o.status))}</b></div>${items ? `<ul>${items}</ul>` : `<p>${esc(o.product || o.message || '')}</p>`}${orderTotalsHtml(o)}</article>`;
    }).join('')}</div>`;
  }
  async function renderAccount() {
    if (!currentUser) return renderLogin(false);
    setTitle(tt('account'));
    let orders = [];
    try { orders = (await api('/api/my-orders')).orders || []; } catch (_) { orders = []; }
    const rows = cartProducts();
    const cartHtml = rows.length ? `<div class="cart-list">${rows.map(({item, product}) => `<div class="cart-row" data-cart-row="${esc(lineKey(item))}">${photo(product) ? `<img src="${esc(photo(product))}" alt="">` : '<span aria-hidden="true">—</span>'}<div><strong>${esc(variantName(pick(product.name),item))}</strong><span>${esc(categoryLabel(product.category))}</span></div><label>${tt('quantity')}<input type="number" min="1" step="1" value="${esc(item.qty || 1)}" data-cart-qty="${esc(lineKey(item))}"></label><button class="btn small danger" type="button" data-cart-remove="${esc(lineKey(item))}">${tt('remove')}</button></div>`).join('')}</div><form class="lead-form cart-request" data-cart-request><input type="hidden" name="name" value="${esc(currentUser.name || '')}"><input type="hidden" name="email" value="${esc(currentUser.email || '')}"><label>${tt('phone')} *<input name="phone" required></label><label>${tt('companyField')}<input name="company"></label><label>${tt('city')}<input name="city"></label><label>${tt('message')}<textarea name="message" rows="4"></textarea></label><label class="agree"><input type="checkbox" name="consent" required><span>${tt('consent')}</span></label><button class="btn" type="submit">${tt('sendCart')}</button><button class="btn outline" type="button" data-cart-clear>${tt('clearCart')}</button><div data-cart-result></div></form>` : `<div class="empty">${tt('cartEmpty')}<div class="toolbar"><a class="btn" href="/catalog" data-link>${tt('continueShopping')}</a></div></div>`;
    $('#app').innerHTML = `${pageHero(tt('account'), tt('accountText'))}<section class="section light"><div class="wrap account-grid"><div class="white-card"><h2>${esc(currentUser.name || currentUser.email)}</h2><p>${esc(currentUser.email)}</p><span class="chip">${esc(currentUser.role)}</span><div class="toolbar"><button class="btn" data-logout>${tt('logout')}</button><a class="btn outline" href="/auth/google/switch">${tt('switchAccount')}</a>${currentUser.role==='admin'?`<a class="btn outline" href="/admin" data-link>${tt('admin')}</a>`:''}</div></div><div class="white-card cart-card"><h3>${tt('selectedProducts')}</h3>${cartHtml}</div><div class="white-card orders-card"><h3>Мои заявки / заказы</h3><p class="note">Клиент видит только свои заказы по своему email. Каждая заявка является отдельным документом; старые скидки и условия не переносятся на новые заявки.</p>${accountOrdersHtml(orders)}</div><div class="white-card"><h3>${tt('downloads')}</h3><div class="doc-list">${(boot.documents||[]).slice(0,5).map(docRow).join('')}</div></div></div></section>`;
    bindLinks();
    bindAuthControls($('#app'));
    $$('[data-cart-qty]').forEach(input => input.addEventListener('change', () => { updateCartQty(input.dataset.cartQty, input.value); renderAccount(); }));
    $$('[data-cart-remove]').forEach(btn => btn.addEventListener('click', () => { removeCart(btn.dataset.cartRemove); renderAccount(); }));
    $('[data-cart-clear]')?.addEventListener('click', () => { setCart([]); renderAccount(); });
    $('[data-cart-request]')?.addEventListener('submit', async e => {
      e.preventDefault();
      const form = e.currentTarget;
      const out = $('[data-cart-result]', form);
      const fd = new FormData(form);
      const cartRows = cartProducts().map(({item, product}) => {
        const qty = Math.max(1, Number(item.qty || 1));
        return { productId: product.id, slug: product.slug || '', name: variantName(pick(product.name),item), grade:item.grade||'',pack:item.pack||'', category: categoryLabel(product.category), qty };
      });
      const summary = cartRows.map(row => `${row.name} × ${row.qty}`).join('\n');
      const body = Object.fromEntries(fd.entries());
      body.name = body.name || currentUser.name || currentUser.email;
      body.email = body.email || currentUser.email;
      body.type = 'cart';
      body.product = 'Cart / Selected products';
      body.cartItems = cartRows;
      body.language = lang;
      body.consent = fd.get('consent') === 'on';
      body.message = [`${tt('selectedProducts')}:`, summary, '', body.message || ''].filter(Boolean).join('\n');
      out.innerHTML = '<div class="note">Отправка...</div>';
      try { const r = await apiPost('/api/leads', body); out.innerHTML = `<div class="ok">${tt('submitOk')} № ${esc(r.id)}</div>`; setCart([]); updateCartBadges(); setTimeout(() => renderAccount(), 500); }
      catch(err) { out.innerHTML = `<div class="err">${esc(err.response?.error || err.message)}</div>`; }
    });
  }

  async function renderAdmin() {
    setTitle(tt('admin'));
    if (!currentUser) return renderLogin(false);
    if (currentUser.role !== 'admin') {
      $('#app').innerHTML = `${pageHero(tt('admin'))}<section class="section"><div class="wrap"><div class="err">${tt('adminOnly')}</div></div></section>`;
      return;
    }
    if (!adminState.data) adminState.data = (await api('/api/admin/data')).data;
    if (adminState.tab === 'leads') adminState.tab = 'leads_new';
    const counts = adminCounts(adminState.data);
    const tabs = ['leads_new','leads_work','leads_done','dealers','products','documents','media','settings','google','users'];
    $('#app').innerHTML = `${pageHero(tt('admin'), 'Управление заявками, товарами, фотографиями, TDS, SDS, сертификатами, контактами и Google-входом.')}<section class="section light"><div class="wrap admin-layout"><aside class="admin-menu">${tabs.map(t => `<button class="${adminState.tab===t?'active':''}" data-admin-tab="${t}">${adminTabLabel(t)}${counts[t] ? `<span>${counts[t]}</span>` : ''}</button>`).join('')}<a class="btn small outline" href="/api/admin/leads.csv" download>${tt('exportCsv')}</a></aside><div id="admin-panel">${adminPanel()}</div></div></section>`;
    bindLinks(); bindAdmin();
  }

  function adminCounts(d={}) {
    const leads = d.leads || [];
    return { dealers:leads.filter(x=>x.type==="dealer").length, leads_new:leads.filter(x => (x.status || 'new') === 'new').length, leads_work:leads.filter(x => x.status === 'in_work').length, leads_done:leads.filter(x => x.status === 'done').length, products:(d.products||[]).length, documents:(d.documents||[]).length, media:(d.media||[]).length, users:(d.users||[]).length };
  }
  function adminTabLabel(tab) {
    if(tab==='dealers')return bxText('Заявки дилеров','Dealer applications','Bayilik başvuruları');
    const ru = { leads_new:'1. Новые заказы', leads_work:'2. Заявки в процессе', leads_done:'3. Выполненные заказы', products:'Товары', documents:'Документы / сертификаты', media:'Фото и файлы', settings:'Настройки сайта', google:'Google вход', users:'Пользователи' };
    const en = { leads_new:'1. New orders', leads_work:'2. Orders in progress', leads_done:'3. Completed orders', products:'Products', documents:'Documents / certificates', media:'Media', settings:'Site settings', google:'Google sign-in', users:'Users' };
    const tr = { leads_new:'1. Yeni siparişler', leads_work:'2. İşlemdeki siparişler', leads_done:'3. Tamamlanan siparişler', products:'Ürünler', documents:'Belgeler / sertifikalar', media:'Medya', settings:'Site ayarları', google:'Google girişi', users:'Kullanıcılar' };
    return ({ru,en,tr}[lang] || ru)[tab] || tab;
  }
  function statusForAdminTab(tab) {
    return tab === 'leads_work' ? 'in_work' : tab === 'leads_done' ? 'done' : 'new';
  }
  function adminPanel() {
    const d = adminState.data || {};
    if(adminState.tab==='dealers')return adminLeadsPanel(d,'dealer');
    if (['leads','leads_new','leads_work','leads_done'].includes(adminState.tab)) return adminLeadsPanel(d, statusForAdminTab(adminState.tab));
    if (adminState.tab === 'products') return adminProductsPanel(d);
    if (adminState.tab === 'documents') return adminDocumentsPanel(d);
    if (adminState.tab === 'media') return adminMediaPanel(d);
    if (adminState.tab === 'settings') return adminSettingsPanel(d);
    if (adminState.tab === 'google') return adminGooglePanel(d);
    if (adminState.tab === 'users') return adminUsersPanel(d);
    return `<div class="admin-card"><h2>${esc(adminTabLabel(adminState.tab))}</h2></div>`;
  }

  function adminUserByLead(lead, d) {
    if (!lead) return null;
    const email = norm(String(lead.email || ''));
    if (!email) return null;
    return (d.users || []).find(u => norm(u.email || '') === email) || null;
  }
  function adminDiscountBoxForLead(lead, d) { return ''; }

  function adminLeadCartBox(lead, d) {
    const rows = Array.isArray(lead?.cartItems) ? lead.cartItems : [];
    if (!rows.length) return '';
    const line = r => `<tr><td>${esc(r.name || r.productId || '')}</td><td>${esc(Math.max(1, Number(r.qty || 1)))}</td><td>${esc(r.category || '')}</td></tr>`;
    return `<div class="message-box cart-admin-summary"><strong>Состав заявки</strong><div class="table-wrap"><table class="data-table"><thead><tr><th>Товар</th><th>Кол-во</th><th>Категория</th></tr></thead><tbody>${rows.map(line).join('')}</tbody></table></div></div>`;
  }

  function adminLeadNotificationBox(lead) {
    const n = lead && lead.emailNotification;
    if (!n) return '';
    const status = n.ok ? 'отправлено' : 'ошибка / не отправлено';
    const details = n.ok ? `Получатель: ${n.to || ''}` : `Причина: ${n.error || 'неизвестно'}`;
    return `<div class="message-box"><strong>Email-уведомление: ${esc(status)}</strong><p>${esc(details)}</p><p>${esc(n.at || '')}</p></div>`;
  }


  function adminLeadsPanel(d, wantedStatus='new') {
    const allLeads = d.leads || [];
    const leads = allLeads.filter(l => wantedStatus==='dealer' ? l.type==='dealer' : (l.status || 'new')===wantedStatus);
    const selected = leads.find(l => l.id === adminState.selectedLeadId) || leads[0];
    const emptyText = wantedStatus==='dealer'?bxText('Заявок дилеров пока нет.','No dealer applications yet.','Henüz bayilik başvurusu yok.'):wantedStatus === 'new' ? 'Новых заявок пока нет.' : wantedStatus === 'in_work' ? 'Заказов в процессе пока нет.' : 'Выполненных заказов пока нет.';
    const list = leads.map(l => `<button data-admin-lead-row="${esc(norm(JSON.stringify(l)))}" data-select-lead="${esc(l.id)}" class="${selected && selected.id===l.id?'active':''}"><strong>${l.type==='dealer'?'B2B · ':''}${esc(l.name || 'Без имени')}</strong><span>${esc((l.createdAt||'').slice(0,16).replace('T',' '))} · ${esc(l.phone || '')} · ${esc(orderStatusLabel(l.status || 'new'))}</span></button>`).join('') || `<div class="empty small">${emptyText}</div>`;
    const statusHelp = wantedStatus==='dealer'?bxText('Заявки на дилерство со всеми статусами.','Dealer applications across all statuses.','Tüm durumlardaki bayilik başvuruları.'):wantedStatus === 'new' ? 'Сюда автоматически поступают все новые заказы и обращения.' : wantedStatus === 'in_work' ? 'Сюда попадают заявки, которым администратор поставил статус in_work — заказ уже отрабатывается.' : 'Сюда попадают заказы со статусом done — выполненные заказы.';
    const detail = selected ? `<div class="admin-detail"><div class="admin-detail-head"><div><span class="chip order-status ${esc(orderStatusClass(selected.status || 'new'))}">${esc(orderStatusLabel(selected.status || 'new'))}</span><h3>${esc(selected.name || 'Заявка')}</h3></div><button class="btn small danger" data-delete-lead="${esc(selected.id)}">Удалить</button></div><div class="requisites compact">${[
      ['ID', selected.id], ['Дата', (selected.createdAt||'').slice(0,19).replace('T',' ')], ['Телефон', selected.phone], ['Email', selected.email], ['Компания', selected.company], ['Город / адрес', selected.city], ['Продукт', selected.product], ['Язык', selected.language], ['Источник', selected.source], ['User Agent', selected.userAgent]
    ].filter(([,v]) => v).map(([k,v]) => `<div><strong>${esc(k)}</strong><span>${esc(v)}</span></div>`).join('')}</div>${adminLeadNotificationBox(selected)}<label class="admin-field">Статус<select data-lead-status="${esc(selected.id)}"><option value="new" ${selected.status==='new'?'selected':''}>new — новая заявка</option><option value="in_work" ${selected.status==='in_work'?'selected':''}>in_work — в процессе</option><option value="done" ${selected.status==='done'?'selected':''}>done — выполнен</option></select></label>${adminLeadCartBox(selected, d)}<div class="message-box"><strong>Сообщение</strong><p>${esc(selected.message || '—')}</p></div></div>` : `<div class="empty">Выберите заявку слева.</div>`;
    const counts = adminCounts(d);
    const statusNav = `<div class="lead-status-switcher"><button class="${wantedStatus==='new'?'active':''}" data-admin-tab="leads_new"><b>Новые заказы</b><span>${counts.leads_new || 0}</span><small>статус new</small></button><button class="${wantedStatus==='in_work'?'active':''}" data-admin-tab="leads_work"><b>Заявки в процессе</b><span>${counts.leads_work || 0}</span><small>статус in_work</small></button><button class="${wantedStatus==='done'?'active':''}" data-admin-tab="leads_done"><b>Выполненные заказы</b><span>${counts.leads_done || 0}</span><small>статус done</small></button></div>`;
    return `<div class="admin-card"><div class="admin-title-row"><div><h2>${esc(adminTabLabel(adminState.tab))}</h2><p>${esc(statusHelp)}</p></div><a class="btn small outline" href="/api/admin/leads.csv" download>${tt('exportCsv')}</a></div>${statusNav}<input class="admin-search" data-admin-lead-search placeholder="Поиск по заявкам: телефон, имя, компания, продукт"><div class="admin-grid lead-grid"><div class="admin-list">${list}</div>${detail}</div></div>`;
  }

  function adminProductsPanel(d) {
    const list = d.products || [];
    const selected = list.find(p => p.id === adminState.selectedProductId) || list[0] || newProductTemplate();
    const rows = list.map(p => `<button data-admin-product-row="${esc(productIndex(p))}" data-select-product="${esc(p.id)}" class="${selected && selected.id===p.id?'active':''}"><strong>${esc(pick(p.name))}</strong><span>${esc(categoryLabel(p.category))} · ${esc((p.viscosity||[]).join(', '))}</span></button>`).join('');
    return `<div class="admin-card"><div class="admin-title-row"><div><h2>Товары</h2><p>Добавляйте товар, фото, TDS, SDS и сертификаты без ручного JSON.</p></div><button class="btn small" data-new-product>+ Новый товар</button></div><input class="admin-search" data-admin-product-search placeholder="Поиск товара"><div class="admin-grid product-admin-grid"><div class="admin-list">${rows}</div>${productForm(selected)}</div></div>`;
  }

  function productForm(p) {
    p = p || newProductTemplate();
    const cats = (adminState.data && adminState.data.categories) || boot.categories || {};
    const catOptions = Object.keys(cats).map(id => `<option value="${esc(id)}" ${p.category===id?'selected':''}>${esc(pick(cats[id]) || id)}</option>`).join('');
    const statusOptions = ['published','draft'].map(x => `<option value="${x}" ${p.status===x?'selected':''}>${x}</option>`).join('');
    const segmentOptions = [['oil','Масла'],['grease','Смазки'],['coolant','Охлаждающие жидкости']].map(([id,label]) => `<option value="${id}" ${p.segment===id?'selected':''}>${label}</option>`).join('');
    const img = photo(p);
    return `<form class="admin-edit-form" data-product-form>
      <input type="hidden" name="existingId" value="${esc(p.id || '')}">
      <div class="admin-form-head"><div><h3>${esc(pick(p.name) || 'Новый товар')}</h3><p>ID: ${esc(p.id || 'будет создан')}</p></div>${img ? `<img class="admin-thumb" src="${esc(img)}" alt="">` : ''}</div>
      <fieldset><legend>Основное</legend><div class="form-grid three-cols"><label>ID<input name="id" value="${esc(p.id || '')}" placeholder="auto"></label><label>Slug / URL<input name="slug" value="${esc(p.slug || '')}" placeholder="auto"></label><label>Статус<select name="status">${statusOptions}</select></label></div><div class="form-grid three-cols"><label>Сегмент<select name="segment">${segmentOptions}</select></label><label>Категория<select name="category">${catOptions}</select></label><label>Подкатегория<input name="subcategory" value="${esc(p.subcategory || '')}"></label></div><label class="agree"><input type="checkbox" name="featured" ${p.featured?'checked':''}><span>Показывать на главной</span></label></fieldset>
      ${localizedInputs('name', p.name, 'Название', true)}
      ${localizedTextareas('short', p.short, 'Короткое описание', 2)}
      ${localizedTextareas('description', p.description, 'Описание', 4)}
      ${localizedTextareas('application', p.application, 'Применение', 3)}
      ${localizedTextareas('features', p.features, 'Ключевые свойства, каждое с новой строки', 5, true)}
      <fieldset><legend>Технические данные</legend><div class="form-grid"><label>Вязкости / классы через запятую<input name="viscosity" value="${esc((p.viscosity||[]).join(', '))}"></label><label>Фасовка через запятую<input name="packageOptions" value="${esc((p.packageOptions||[]).join(', '))}"></label></div><label>Допуски / стандарты, каждый с новой строки<textarea name="approvals" rows="5">${esc((p.approvals||[]).join('\n'))}</textarea></label><label>Теги через запятую<input name="tags" value="${esc((p.tags||[]).join(', '))}"></label></fieldset>
      <fieldset><legend>Фото товара</legend><div class="form-grid"><label>Фото URL<input name="image" value="${esc(p.image || '')}" placeholder="/uploads/images/..."></label><label>Загрузить новое фото<input type="file" name="imageFile" accept="image/*"></label></div></fieldset>
      <fieldset><legend>Документы товара</legend><div class="form-grid three-cols"><label>TDS PDF<input type="file" name="tdsFile" accept=".pdf,.doc,.docx"></label><label>SDS PDF<input type="file" name="sdsFile" accept=".pdf,.doc,.docx"></label><label>Сертификат<input type="file" name="certificateFile" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx"></label></div><p class="note">После сохранения документы автоматически появятся в карточке товара и в разделе загрузок.</p></fieldset>
      <details class="advanced-json"><summary>Расширенно: JSON товара</summary><textarea class="json-box small-json" data-product-json>${esc(JSON.stringify(p,null,2))}</textarea></details>
      <div class="toolbar sticky-toolbar"><button class="btn" type="submit">Сохранить товар</button><a class="btn outline" href="/product/${encodeURIComponent(p.slug || p.id || '')}" data-link>Открыть на сайте</a><button class="btn danger" type="button" data-delete-product>Удалить</button></div><div data-admin-result></div>
    </form>`;
  }

  function localizedInputs(prefix, obj={}, title='', required=false) {
    return `<fieldset><legend>${esc(title)}</legend><div class="form-grid three-cols">${LANGS.map(l => `<label>${l.toUpperCase()}${required && l==='ru'?' *':''}<input name="${prefix}_${l}" value="${esc((obj && obj[l]) || '')}" ${required && l==='ru'?'required':''}></label>`).join('')}</div></fieldset>`;
  }
  function localizedTextareas(prefix, obj={}, title='', rows=3, listMode=false) {
    return `<fieldset><legend>${esc(title)}</legend><div class="form-grid three-cols">${LANGS.map(l => { const v = obj && obj[l]; const text = listMode ? (Array.isArray(v) ? v.join('\n') : String(v || '')) : String(v || ''); return `<label>${l.toUpperCase()}<textarea name="${prefix}_${l}" rows="${rows}">${esc(text)}</textarea></label>`; }).join('')}</div></fieldset>`;
  }

  function adminDocumentsPanel(d) {
    const docs = d.documents || [];
    const selected = docs.find(x => x.id === adminState.selectedDocumentId) || docs[0] || newDocumentTemplate();
    const rows = docs.map(doc => `<button data-admin-document-row="${esc(docIndex(doc))}" data-select-document="${esc(doc.id)}" class="${selected && selected.id===doc.id?'active':''}"><strong>${esc(pick(doc.title))}</strong><span>${esc(doc.category || '')} · ${esc(doc.fileUrl || '')}</span></button>`).join('');
    return `<div class="admin-card"><div class="admin-title-row"><div><h2>Документы / сертификаты</h2><p>TDS, SDS, сертификаты, каталоги и реквизиты. Документ можно привязать к одному или нескольким товарам.</p></div><button class="btn small" data-new-document>+ Новый документ</button></div><input class="admin-search" data-admin-document-search placeholder="Поиск документа"><div class="admin-grid product-admin-grid"><div class="admin-list">${rows}</div>${documentForm(selected)}</div></div>`;
  }
  function documentForm(doc) {
    doc = doc || newDocumentTemplate();
    const categories = ['tds','sds','certificate','catalog','training','contract','requisites','photo','other'];
    const catOpts = categories.map(c => `<option value="${c}" ${doc.category===c?'selected':''}>${c}</option>`).join('');
    const langOpts = ['ru','en','tr','multi'].map(l => `<option value="${l}" ${doc.language===l?'selected':''}>${l}</option>`).join('');
    return `<form class="admin-edit-form" data-document-form><input type="hidden" name="id" value="${esc(doc.id || '')}">${localizedInputs('title', doc.title, 'Название документа', true)}<fieldset><legend>Файл и привязка</legend><div class="form-grid three-cols"><label>Категория<select name="category">${catOpts}</select></label><label>Язык<select name="language">${langOpts}</select></label><label>Показывать<input type="checkbox" name="public" ${doc.public!==false?'checked':''}></label></div><label>URL файла<input name="fileUrl" value="${esc(doc.fileUrl || '')}" placeholder="/uploads/documents/..."></label><div class="form-grid"><label>Загрузить файл<input type="file" name="documentFile" accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png,.webp"></label><label>ID товаров, через запятую<input name="productIds" value="${esc((doc.productIds || (doc.productId ? [doc.productId] : [])).join(', '))}" placeholder="brexor-hydro-hlp"></label></div></fieldset><div class="toolbar sticky-toolbar"><button class="btn" type="submit">Сохранить документ</button>${doc.fileUrl ? `<a class="btn outline" href="${esc(doc.fileUrl)}" target="_blank">Открыть файл</a>` : ''}<button class="btn danger" type="button" data-delete-document>Удалить</button></div><div data-admin-result></div></form>`;
  }

  function adminMediaPanel(d) {
    const media = d.media || [];
    return `<div class="admin-card"><div class="admin-title-row"><div><h2>Фото и файлы</h2><p>Загрузите файл, затем используйте его URL в товаре, документе, логотипе или hero-блоке.</p></div></div><form class="lead-form" data-upload-form><div class="form-grid three-cols"><label>Тип<select name="kind"><option value="images">Фото / изображение</option><option value="documents">Документ</option></select></label><label>Название<input name="title"></label><label>Файлы<input type="file" name="file" multiple required></label></div><button class="btn" type="submit">Загрузить</button><div data-upload-result></div></form><div class="grid three mt">${media.map(m => `<div class="media-card"><strong>${esc(m.title || m.fileName)}</strong><code>${esc(m.url)}</code>${m.kind==='images'?`<img src="${esc(m.url)}" alt="">`:''}<div class="toolbar"><button class="btn small outline" data-copy="${esc(m.url)}">Копировать URL</button><button class="btn small danger" data-delete-media="${esc(m.id)}">Удалить</button></div></div>`).join('') || `<div class="empty small">Загруженных файлов пока нет.</div>`}</div></div>`;
  }

  function adminSettingsPanel(d) {
    const s = d.settings || {};
    const c = s.contact || {};
    return `<div class="admin-card"><h2>Настройки сайта</h2><form class="admin-edit-form" data-settings-form><fieldset><legend>Бренд и главная</legend><div class="form-grid"><label>Название бренда<input name="brandName" value="${esc(s.brandName || 'Brexor')}"></label><label>Слоган<input name="slogan" value="${esc(s.slogan || '')}"></label></div><div class="form-grid"><label>Логотип URL<input name="logo" value="${esc(s.logo || '')}"></label><label>Загрузить логотип<input type="file" name="logoFile" accept="image/*"></label></div><div class="form-grid"><label>Hero изображение URL<input name="heroImage" value="${esc(s.heroImage || '')}"></label><label>Загрузить hero изображение<input type="file" name="heroFile" accept="image/*"></label></div></fieldset><fieldset><legend>Контакты владельца бренда</legend><div class="form-grid"><label>Компания<input name="contact_company" value="${esc(c.company || '')}"></label><label>Телефон<input name="contact_phone" value="${esc(c.phone || '')}"></label></div><div class="form-grid"><label>Email<input name="contact_email" value="${esc(c.email || '')}"></label><label>Директор<input name="contact_director" value="${esc(c.director || '')}"></label></div><label>Адрес<input name="contact_address" value="${esc(c.address || '')}"></label></fieldset><fieldset><legend>Email-уведомления о заказах</legend><p class="note">Получатель и SMTP задаются в файле <code>.env</code>. Сейчас письма должны уходить на <code>ADMIN_NOTIFY_EMAIL</code>. После изменения <code>.env</code> перезапустите сервер.</p><button class="btn outline" type="button" data-test-email>Отправить тестовое письмо</button><div data-email-test-result></div></fieldset><fieldset><legend>Cookie</legend><label>Текст cookie-баннера<textarea name="cookie_text" rows="3">${esc(s.cookies?.text || tt('cookieText'))}</textarea></label></fieldset><div class="toolbar sticky-toolbar"><button class="btn" type="submit">Сохранить настройки</button></div><div data-admin-result></div></form></div>`;
  }

  function adminGooglePanel(d) {
    const o = d.oauth || {};
    return `<div class="admin-card"><div class="admin-title-row"><div><h2>Google вход</h2><p>Код Google OAuth уже подключен. Для работы нужно создать OAuth Client и прописать ключи в <code>.env</code>.</p></div><span class="oauth-status ${o.configured?'ok-status':'bad-status'}">${o.configured?'Настроен':'Не настроен'}</span></div><div class="oauth-box"><h3>Redirect URI для Google Console</h3><code>${esc(o.redirectUri || '')}</code><button class="btn small outline" data-copy="${esc(o.redirectUri || '')}">Копировать</button></div><div class="table-wrap"><table class="data-table"><tbody><tr><th>PUBLIC_BASE_URL</th><td>${esc(o.publicBaseUrl || '')}</td></tr><tr><th>GOOGLE_CLIENT_ID</th><td>${esc(o.clientId || 'не задан')}</td></tr><tr><th>GOOGLE_CLIENT_SECRET</th><td>${esc(o.clientSecret || 'не задан')}</td></tr><tr><th>ADMIN_GOOGLE_EMAILS</th><td>${esc((o.adminGoogleEmails||[]).join(', ') || 'не задан')}</td></tr></tbody></table></div><div class="note mt"><strong>Что сделать:</strong><br>1) В Google Cloud создать OAuth Client типа Web application.<br>2) Добавить redirect URI выше.<br>3) В файл <code>.env</code> добавить <code>GOOGLE_CLIENT_ID</code> и <code>GOOGLE_CLIENT_SECRET</code>.<br>4) Перезапустить сайт: <code>Ctrl+C</code>, затем <code>node server.js</code>.</div><div class="toolbar"><a class="btn" href="/auth/google">Проверить вход через Google</a></div></div>`;
  }

  function adminUsersPanel(d) {
    const users = d.users || [];
    return `<div class="admin-card"><div class="admin-title-row"><div><h2>Пользователи</h2><p>Просмотр зарегистрированных пользователей сайта.</p></div></div><input class="admin-search" data-admin-user-search placeholder="Поиск клиента по email, имени, роли"><div class="table-wrap"><table class="data-table"><thead><tr><th>Email</th><th>Имя</th><th>Роль</th><th>Провайдер</th><th>Google</th><th>Создан</th></tr></thead><tbody>${users.map(u => `<tr data-admin-user-row="${esc(norm([u.email,u.name,u.role,u.provider].join(' ')))}"><td>${esc(u.email)}</td><td>${esc(u.name || '')}</td><td>${esc(u.role)}</td><td>${esc(u.provider || '')}</td><td>${u.googleConnected?'да':'нет'}</td><td>${esc((u.createdAt || '').slice(0,19).replace('T',' '))}</td></tr>`).join('')}</tbody></table></div></div>`;
  }


  function newProductTemplate() {
    const stamp = Date.now();
    return { id:'new-product-' + stamp, slug:'new-product-' + stamp, status:'published', segment:'oil', category:'gear', featured:false, name:{ru:'Новый продукт',en:'New product',tr:'Yeni ürün'}, short:{ru:'',en:'',tr:''}, description:{ru:'',en:'',tr:''}, viscosity:[], approvals:[], features:{ru:[],en:[],tr:[]}, application:{ru:'',en:'',tr:''}, packageOptions:[], tags:[], image:'/assets/images/products-line.webp' };
  }
  function newDocumentTemplate() { return { id:'doc-' + Date.now(), title:{ru:'Новый документ',en:'New document',tr:'Yeni belge'}, category:'tds', language:'ru', fileUrl:'', public:true, productIds:[] }; }
  function listFromText(v) { return String(v || '').split(/\r?\n|,/).map(x => x.trim()).filter(Boolean); }
  function linesFromText(v) { return String(v || '').split(/\r?\n/).map(x => x.trim()).filter(Boolean); }
  function slugUi(v) { return norm(v).replace(/[^a-z0-9а-яё]+/gi,'-').replace(/^-+|-+$/g,'').slice(0,90) || ('item-' + Date.now()); }
  function productFromForm(form, existing={}) {
    const fd = new FormData(form);
    const val = k => String(fd.get(k) || '').trim();
    const nameRu = val('name_ru') || val('name_en') || 'Новый продукт';
    const id = val('id') || existing.id || slugUi(nameRu);
    return {
      ...existing,
      id,
      slug: val('slug') || existing.slug || slugUi(nameRu),
      status: val('status') || 'published',
      segment: val('segment') || 'oil',
      category: val('category') || 'gear',
      subcategory: val('subcategory'),
      featured: fd.get('featured') === 'on',
      name: { ru: nameRu, en: val('name_en'), tr: val('name_tr') },
      short: { ru: val('short_ru'), en: val('short_en'), tr: val('short_tr') },
      description: { ru: val('description_ru'), en: val('description_en'), tr: val('description_tr') },
      application: { ru: val('application_ru'), en: val('application_en'), tr: val('application_tr') },
      features: { ru: linesFromText(val('features_ru')), en: linesFromText(val('features_en')), tr: linesFromText(val('features_tr')) },
      viscosity: listFromText(val('viscosity')),
      approvals: linesFromText(val('approvals')),
      packageOptions: listFromText(val('packageOptions')),
      tags: listFromText(val('tags')),
      image: val('image') || ''
    };
  }
  function documentFromForm(form, existing={}) {
    const fd = new FormData(form);
    const val = k => String(fd.get(k) || '').trim();
    return { ...existing, id: val('id') || existing.id || ('doc-' + Date.now()), title:{ ru: val('title_ru'), en: val('title_en'), tr: val('title_tr') }, category: val('category') || 'tds', language: val('language') || 'ru', fileUrl: val('fileUrl'), public: fd.get('public') === 'on', productIds: listFromText(val('productIds')) };
  }
  async function uploadAdminFile(file, kind, title) {
    if (!file || !file.name) return null;
    const size=2*1024*1024,count=Math.ceil(file.size/size),batch=crypto.randomUUID();
    if(!count||count>32)throw new Error('File size must be between 1 byte and 64 MB');
    for(let index=0;index<count;index++){
      const data=await fileToDataUrl(file.slice(index*size,(index+1)*size));
      await apiPost('/api/admin/upload-part',{batch,index,chunk:data.split(',')[1]});
    }
    return apiPost('/api/admin/upload',{batch,count,mime:file.type,kind,title:title||file.name,fileName:file.name});
  }
  async function saveProductDocuments(product, form) {
    const fd = new FormData(form);
    const created = [];
    const productName = product.name?.ru || product.name?.en || product.id;
    const docFiles = [
      { file:fd.get('tdsFile'), category:'tds', suffix:'TDS / Data Sheet' },
      { file:fd.get('sdsFile'), category:'sds', suffix:'SDS / Safety Data Sheet' }
    ];
    for (const file of fd.getAll('certFiles')) docFiles.push({ file, category:'certificate', suffix:'Certificate' });
    for (const item of docFiles) {
      if (!item.file || !item.file.name) continue;
      const uploaded = await uploadAdminFile(item.file, 'documents', `${productName} ${item.suffix}`);
      const doc = { id:`doc-${product.id}-${item.category}-${Date.now()}-${Math.random().toString(16).slice(2,6)}`, title:{ru:`${productName} — ${item.suffix}`, en:`${productName} — ${item.suffix}`, tr:`${productName} — ${item.suffix}`}, category:item.category, language:'multi', fileUrl:uploaded.media.url, public:true, productId:product.id, productIds:[product.id] };
      await apiPost('/api/admin/documents', { document:doc });
      created.push(doc);
    }
    return created;
  }
  function fileToDataUrl(file) { return new Promise((resolve,reject) => { const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=reject; r.readAsDataURL(file); }); }

  async function refreshAdminPanel() {
    adminState.data = (await api('/api/admin/data')).data;
    await loadBoot(true);
    $('#admin-panel').innerHTML = adminPanel();
    bindAdmin();
  }
  function bindAdmin() {
    $$('[data-admin-tab]').forEach(b => b.addEventListener('click', () => { adminState.tab = b.dataset.adminTab; refreshAdminPanel(); }));
    $('[data-admin-lead-search]')?.addEventListener('input', e => { const q = norm(e.target.value); $$('[data-admin-lead-row]').forEach(r => r.style.display = !q || r.dataset.adminLeadRow.includes(q) ? '' : 'none'); });
    $$('[data-select-lead]').forEach(b => b.addEventListener('click', () => { adminState.selectedLeadId = b.dataset.selectLead; refreshAdminPanel(); }));
    $$('[data-lead-status]').forEach(s => s.addEventListener('change', async () => { await apiPost('/api/admin/lead-status', { id:s.dataset.leadStatus, status:s.value }); if(adminState.tab!=='dealers')adminState.tab = s.value === 'done' ? 'leads_done' : s.value === 'in_work' ? 'leads_work' : 'leads_new'; await refreshAdminPanel(); }));
    $$('[data-delete-lead]').forEach(b => b.addEventListener('click', async () => { if (!confirm('Удалить заявку?')) return; await apiDelete('/api/admin/leads/'+encodeURIComponent(b.dataset.deleteLead)); adminState.selectedLeadId=null; await refreshAdminPanel(); }));

    $('[data-admin-product-search]')?.addEventListener('input', e => { const q = norm(e.target.value); $$('[data-admin-product-row]').forEach(r => r.style.display = !q || r.dataset.adminProductRow.includes(q) ? '' : 'none'); });
    $$('[data-select-product]').forEach(b => b.addEventListener('click', () => { adminState.selectedProductId = b.dataset.selectProduct; refreshAdminPanel(); }));
    $('[data-new-product]')?.addEventListener('click', () => { adminState.selectedProductId = null; const data = adminState.data || {}; data.products = data.products || []; const temp = newProductTemplate(); data.products.unshift(temp); adminState.selectedProductId = temp.id; $('#admin-panel').innerHTML = adminPanel(); bindAdmin(); });
    $('[data-product-form]')?.addEventListener('submit', async e => { e.preventDefault(); const form=e.currentTarget; const out=$('[data-admin-result]', form); out.innerHTML='<div class="note">Сохранение...</div>'; try { const fd0 = new FormData(form); const existingId = String(fd0.get('existingId') || '').trim(); const existing = (adminState.data.products||[]).find(p => p.id === existingId) || {}; let product = productFromForm(form, existing); const imageFile = new FormData(form).get('imageFile'); if (imageFile && imageFile.name) { const uploaded = await uploadAdminFile(imageFile, 'images', product.name.ru || product.id); product.image = uploaded.media.url; } await apiPost('/api/admin/products', { product }); const docs = await saveProductDocuments(product, form); adminState.selectedProductId = product.id; await refreshAdminPanel(); const panelOut = $('[data-admin-result]'); if (panelOut) panelOut.innerHTML = `<div class="ok">Товар сохранён${docs.length ? `, документов добавлено: ${docs.length}` : ''}.</div>`; } catch(err) { out.innerHTML=`<div class="err">${esc(err.response?.error || err.message)}</div>`; } });
    $('[data-delete-product]')?.addEventListener('click', async () => { const form = $('[data-product-form]'); const fd = form ? new FormData(form) : null; const id = fd ? String(fd.get('id') || fd.get('existingId') || '').trim() : ''; if (!id || !confirm('Удалить товар '+id+'?')) return; await apiDelete('/api/admin/products/'+encodeURIComponent(id)); adminState.selectedProductId=null; await refreshAdminPanel(); });

    $('[data-admin-document-search]')?.addEventListener('input', e => { const q = norm(e.target.value); $$('[data-admin-document-row]').forEach(r => r.style.display = !q || r.dataset.adminDocumentRow.includes(q) ? '' : 'none'); });
    $$('[data-select-document]').forEach(b => b.addEventListener('click', () => { adminState.selectedDocumentId=b.dataset.selectDocument; refreshAdminPanel(); }));
    $('[data-new-document]')?.addEventListener('click', () => { adminState.selectedDocumentId = null; const data = adminState.data || {}; data.documents = data.documents || []; const temp = newDocumentTemplate(); data.documents.unshift(temp); adminState.selectedDocumentId=temp.id; $('#admin-panel').innerHTML=adminPanel(); bindAdmin(); });
    $('[data-document-form]')?.addEventListener('submit', async e => { e.preventDefault(); const form=e.currentTarget; const out=$('[data-admin-result]', form); out.innerHTML='<div class="note">Сохранение...</div>'; try { let document = documentFromForm(form, (adminState.data.documents||[]).find(d => d.id === form.id?.value) || {}); const file = new FormData(form).get('documentFile'); if (file && file.name) { const uploaded = await uploadAdminFile(file, 'documents', document.title?.ru || file.name); document.fileUrl = uploaded.media.url; } await apiPost('/api/admin/documents', { document }); adminState.selectedDocumentId=document.id; await refreshAdminPanel(); const panelOut=$('[data-admin-result]'); if (panelOut) panelOut.innerHTML='<div class="ok">Документ сохранён.</div>'; } catch(err) { out.innerHTML=`<div class="err">${esc(err.response?.error || err.message)}</div>`; } });
    $('[data-delete-document]')?.addEventListener('click', async () => { const form = $('[data-document-form]'); const id = form ? String(new FormData(form).get('id') || '').trim() : ''; if (!id || !confirm('Удалить документ '+id+'?')) return; await apiDelete('/api/admin/documents/'+encodeURIComponent(id)); adminState.selectedDocumentId=null; await refreshAdminPanel(); });

    $('[data-upload-form]')?.addEventListener('submit', async e => { e.preventDefault(); const form=e.currentTarget; const fd=new FormData(form); const files=fd.getAll('file').filter(f => f && f.name); const out=$('[data-upload-result]', form); if (!files.length) return; out.innerHTML='<div class="note">Загрузка...</div>'; try { for (const file of files) await uploadAdminFile(file, fd.get('kind'), fd.get('title') || file.name); await refreshAdminPanel(); const panelOut=$('[data-upload-result]'); if (panelOut) panelOut.innerHTML=`<div class="ok">Загружено файлов: ${files.length}</div>`; } catch(err) { out.innerHTML=`<div class="err">${esc(err.response?.error || err.message)}</div>`; } });
    $$('[data-delete-media]').forEach(b => b.addEventListener('click', async () => { if (!confirm('Удалить файл?')) return; await apiDelete('/api/admin/media/'+encodeURIComponent(b.dataset.deleteMedia)); await refreshAdminPanel(); }));
    $$('[data-copy]').forEach(b => b.addEventListener('click', async () => { await navigator.clipboard?.writeText(b.dataset.copy || ''); b.textContent='Скопировано'; setTimeout(()=>b.textContent='Копировать URL', 1200); }));


    $('[data-admin-user-search]')?.addEventListener('input', e => { const q = norm(e.target.value); $$('[data-admin-user-row]').forEach(r => r.style.display = !q || r.dataset.adminUserRow.includes(q) ? '' : 'none'); });
    $$('a[data-admin-tab]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); adminState.tab = a.dataset.adminTab; refreshAdminPanel(); }));

    $('[data-settings-form]')?.addEventListener('submit', async e => { e.preventDefault(); const form=e.currentTarget; const fd=new FormData(form); const out=$('[data-admin-result]', form); out.innerHTML='<div class="note">Сохранение...</div>'; try { const settings = { brandName:String(fd.get('brandName')||''), slogan:String(fd.get('slogan')||''), logo:String(fd.get('logo')||''), heroImage:String(fd.get('heroImage')||''), contact:{ company:String(fd.get('contact_company')||''), phone:String(fd.get('contact_phone')||''), email:String(fd.get('contact_email')||''), director:String(fd.get('contact_director')||''), address:String(fd.get('contact_address')||'') }, cookies:{ text:String(fd.get('cookie_text')||'') } }; const logoFile = fd.get('logoFile'); if (logoFile && logoFile.name) { const up = await uploadAdminFile(logoFile, 'images', 'Logo'); settings.logo = up.media.url; } const heroFile = fd.get('heroFile'); if (heroFile && heroFile.name) { const up = await uploadAdminFile(heroFile, 'images', 'Hero image'); settings.heroImage = up.media.url; } await apiPost('/api/admin/settings', { settings }); await refreshAdminPanel(); const panelOut=$('[data-admin-result]'); if (panelOut) panelOut.innerHTML='<div class="ok">Настройки сохранены.</div>'; } catch(err) { out.innerHTML=`<div class="err">${esc(err.response?.error || err.message)}</div>`; } });
    $('[data-test-email]')?.addEventListener('click', async e => { const btn=e.currentTarget; const out=$('[data-email-test-result]'); btn.disabled=true; if (out) out.innerHTML='<div class="note">Проверяю SMTP и отправляю тестовое письмо...</div>'; try { const r = await apiPost('/api/admin/test-email', {}); if (out) out.innerHTML=`<div class="ok">Тестовое письмо отправлено на ${esc(r.to || '')}. Проверьте Inbox и Spam.</div>`; } catch(err) { if (out) out.innerHTML=`<div class="err">Ошибка SMTP: ${esc(err.response?.details || err.response?.error || err.message)}</div>`; } finally { btn.disabled=false; } });
  }

  function cookieValue(name) {
    return document.cookie.split(';').map(x => x.trim()).find(x => x.startsWith(name + '='))?.split('=').slice(1).join('=') || '';
  }
  function saveCookieConsent(value) {
    const payload = { required:true, analytics:value === 'all', at:new Date().toISOString() };
    try { localStorage.setItem('brexor_cookie_consent', JSON.stringify(payload)); } catch (_) {}
    document.cookie = `brexor_cookie_consent=${encodeURIComponent(value)}; Path=/; Max-Age=31536000; SameSite=Lax`;
  }
  function showCookieBanner() {
    const root = $('#cookie-root');
    if (!root) return;
    if (cookieValue('brexor_cookie_consent') || localStorage.getItem('brexor_cookie_consent')) { root.innerHTML = ''; return; }
    const text = boot?.settings?.cookies?.text || tt('cookieText');
    root.innerHTML = `<div class="cookie" role="dialog" aria-label="Cookie"><p>${esc(text)} <a href="/cookies" data-link>${tt('cookiePolicy')}</a></p><div class="cookie-actions"><button class="btn small" type="button" data-cookie-accept>${tt('accept')}</button><button class="btn small outline" type="button" data-cookie-decline>${tt('decline')}</button></div></div>`;
    root.querySelector('[data-cookie-accept]')?.addEventListener('click', () => { saveCookieConsent('all'); root.innerHTML=''; });
    root.querySelector('[data-cookie-decline]')?.addEventListener('click', () => { saveCookieConsent('required'); root.innerHTML=''; });
    bindLinks(root);
  }

  const STATIC_RU_TRANSLATIONS = {
    en: {
      'Новые заказы':'New orders','Заявки в процессе':'Requests in progress','Выполненные заказы':'Completed orders','Товары':'Products','Документы / сертификаты':'Documents / certificates','Фото и файлы':'Photos and files','Настройки сайта':'Site settings','Google вход':'Google login','Пользователи':'Users','Выгрузить CSV':'Export CSV','Поиск товара':'Product search','Основное':'Main','Название':'Name','Короткое описание':'Short description','Описание':'Description','Применение':'Application','Свойства':'Features','Упаковка и цены':'Packaging and prices','Фото товара':'Product photo','Сохранить товар':'Save product','Удалить товар':'Delete product','Новый товар':'New product','Добавляйте товар, фото, TDS, SDS и сертификаты без ручного JSON.':'Add products, photos, TDS, SDS and certificates without manual JSON editing.','ID':'ID','Slug / URL':'Slug / URL','Статус':'Status','Сегмент':'Segment','Категория':'Category','Подкатегория':'Subcategory','Масла':'Oils','Смазки':'Greases','Охлаждающие жидкости':'Coolants','Показывать на главной':'Show on homepage','Документы':'Documents','Файл и привязка':'File and linking','Показывать':'Show','URL файла':'File URL','Загрузить файл':'Upload file','ID товаров, через запятую':'Product IDs, comma-separated','Сохранить документ':'Save document','Открыть файл':'Open file','Удалить':'Delete','Удалить документ':'Delete document','Название документа':'Document title','Новый документ':'New document','Файл':'File','Медиа':'Media','Настройки':'Settings','Сохранить настройки':'Save settings','Заявки':'Requests','Почта':'Email','Телефон':'Phone','Компания':'Company','Город / адрес':'City / address','Продукт':'Product','Язык':'Language','Источник':'Source','Дата':'Date','Нет заявок':'No requests','Нужны права администратора.':'Admin rights are required.','будет создан':'will be created','Копировать URL':'Copy URL','Скопировано':'Copied','Отправка...':'Sending...','Отправить':'Send','Сохранить':'Save','Редактировать':'Edit','Загрузить':'Upload','Пароль':'Password','ФИО':'Full name','Вход':'Login','Регистрация':'Register'
    },
    tr: {
      'Новые заказы':'Yeni siparişler','Заявки в процессе':'İşlemdeki talepler','Выполненные заказы':'Tamamlanan siparişler','Товары':'Ürünler','Документы / сертификаты':'Belgeler / sertifikalar','Фото и файлы':'Fotoğraflar ve dosyalar','Настройки сайта':'Site ayarları','Google вход':'Google girişi','Пользователи':'Kullanıcılar','Выгрузить CSV':'CSV indir','Поиск товара':'Ürün arama','Основное':'Ana bilgiler','Название':'Ad','Короткое описание':'Kısa açıklama','Описание':'Açıklama','Применение':'Uygulama','Свойства':'Özellikler','Упаковка и цены':'Ambalaj ve fiyatlar','Фото товара':'Ürün fotoğrafı','Сохранить товар':'Ürünü kaydet','Удалить товар':'Ürünü sil','Новый товар':'Yeni ürün','Добавляйте товар, фото, TDS, SDS и сертификаты без ручного JSON.':'JSON dosyasını elle düzenlemeden ürün, fotoğraf, TDS, SDS ve sertifika ekleyin.','ID':'ID','Slug / URL':'Slug / URL','Статус':'Durum','Сегмент':'Segment','Категория':'Kategori','Подкатегория':'Alt kategori','Масла':'Yağlar','Смазки':'Gresler','Охлаждающие жидкости':'Soğutma sıvıları','Показывать на главной':'Ana sayfada göster','Документы':'Belgeler','Файл и привязка':'Dosya ve bağlantı','Показывать':'Göster','URL файла':'Dosya URL','Загрузить файл':'Dosya yükle','ID товаров, через запятую':'Ürün IDleri, virgülle ayrılmış','Сохранить документ':'Belgeyi kaydet','Открыть файл':'Dosyayı aç','Удалить':'Sil','Удалить документ':'Belgeyi sil','Название документа':'Belge adı','Новый документ':'Yeni belge','Файл':'Dosya','Медиа':'Medya','Настройки':'Ayarlar','Сохранить настройки':'Ayarları kaydet','Заявки':'Talepler','Почта':'E-posta','Телефон':'Telefon','Компания':'Şirket','Город / адрес':'Şehir / adres','Продукт':'Ürün','Язык':'Dil','Источник':'Kaynak','Дата':'Tarih','Нет заявок':'Talep yok','Нужны права администратора.':'Yönetici yetkisi gerekiyor.','будет создан':'oluşturulacak','Копировать URL':'URL kopyala','Скопировано':'Kopyalandı','Отправка...':'Gönderiliyor...','Отправить':'Gönder','Сохранить':'Kaydet','Редактировать':'Düzenle','Загрузить':'Yükle','Пароль':'Şifre','ФИО':'Ad Soyad','Вход':'Giriş','Регистрация':'Kayıt'
    }
  };
  function translateStaticRussian(root=document) {
    if (lang === 'ru') return;
    const dict = STATIC_RU_TRANSLATIONS[lang] || {};
    const apply = (text) => dict[text] || text;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode(node) { return node.nodeValue && /[А-Яа-яЁё]/.test(node.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; }});
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      const raw = node.nodeValue;
      const trimmed = raw.trim();
      const translated = apply(trimmed);
      if (translated !== trimmed) node.nodeValue = raw.replace(trimmed, translated);
    });
    $$('input[placeholder], textarea[placeholder]').forEach(el => { const v = el.getAttribute('placeholder'); if (v && dict[v]) el.setAttribute('placeholder', dict[v]); });
    $$('input[value], button[value]').forEach(el => { const v = el.getAttribute('value'); if (v && dict[v]) el.setAttribute('value', dict[v]); });
  }

  function render404() { setTitle(tt('route404')); $('#app').innerHTML = `${pageHero(tt('route404'))}<section class="section"><div class="wrap"><a class="btn" href="/" data-link>${tt('home')}</a></div></section>`; bindLinks(); }

  async function render() {
    const requested=new URLSearchParams(location.search).get('lang')||history.state?.lang;
    if(LANGS.includes(requested))lang=requested;
    history.replaceState({lang},'',languageUrl(location.href));
    if(boot)$('#app').innerHTML = '<div class="loading">Loading Brexor...</div>';
    await loadBoot(); renderShell();
    const path = location.pathname==='/index.html'?'/':location.pathname.replace(/\/+$/, '') || '/';
    if (path === '/') renderHome();
    else if (path === '/catalog' || path === '/katalog') renderCatalog();
    else if (path === '/masla-brexor-oil' || path === '/oils') renderFamily('oil');
    else if (path === '/smazki-brexor-grease' || path === '/greases') renderFamily('grease');
    else if (path === '/coolants') renderFamily('coolant');
    else if (path.startsWith('/category/')) renderCategory(decodeURIComponent(path.split('/').pop()));
    else if (path.startsWith('/product/')) renderProduct(decodeURIComponent(path.split('/').pop()));
    else if (path === '/downloads' || path === '/documents') renderDownloads();
    else if (path === '/search') renderSearch();
    else if (path === '/analogs' || path === '/analogi') renderAnalogs();
    else if (path === '/quality') renderQuality();
    else if (path === '/contacts') renderSectionLanding('contacts');
    else if (path === '/privacy') renderLegal('privacy');
    else if (path === '/cookies') renderLegal('cookies');
    else if (path === '/login') renderLogin(false);
    else if (path === '/register') renderLogin(true);
    else if (path === '/account') await renderAccount();
    else if (path === '/admin') await renderAdmin();
    else if (path === '/about') renderSectionLanding('about');
    else if (path === '/partners' || path === '/dealer') renderDealer(path==='/partners');
    else if (path === '/news') renderSectionLanding('press');
    else if (INFO_PAGES[path.slice(1)]) renderInfoPage(path.slice(1));
    else render404();
    translateStaticRussian();
    refreshMeta();
    showCookieBanner();
  }
  window.addEventListener('popstate', render);
  document.addEventListener('DOMContentLoaded', render);
})();
