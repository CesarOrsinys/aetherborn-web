// ─────────────────────────────────────────────────────────────────────────────
// AETHERBORN · AAA Closed Beta Interactive Engine (Vanilla ES6, Zero Deps)
// ─────────────────────────────────────────────────────────────────────────────

(() => {
  const I18N = window.AETHER_I18N;
  const LINEAGES = window.AETHER_LINEAGES;
  const CRESTS = window.AETHER_CRESTS;

  let currentLang = localStorage.getItem('aetherborn_lang') || 'es';
  if (!I18N[currentLang]) currentLang = 'es';
  let activeLore = 'veil';
  let activeLineageId = 'poseidon';
  let lbIndex = 0;

  const t = (key) => (I18N[currentLang] && I18N[currentLang][key]) || I18N.es[key] || key;

  // ── 0) Capture referral code (?ref=CODE), always overwrite on each visit ──
  // Sent to backend ONLY when the user actually submits the Beta form.
  (() => {
    const params = new URLSearchParams(window.location.search);
    const rawRef = params.get('ref') || params.get('referral') || params.get('r') || '';
    const cleanRef = rawRef.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 32);
    if (cleanRef) {
      localStorage.setItem('aetherborn_ref', cleanRef);
      params.delete('ref');
      params.delete('referral');
      params.delete('r');
      const qs = params.toString();
      history.replaceState(null, '', window.location.pathname + (qs ? '?' + qs : ''));
    }
  })();

  // Always start cleanly at the top on reload (no stuck scroll/hash)
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  if (window.location.hash) {
    history.replaceState(null, '', window.location.pathname + window.location.search);
  }
  window.scrollTo(0, 0);

  // Smooth in-page navigation without changing the browser URL
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      if (!href || href === '#') return;
      if (href === '#hero' || href === '#top') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // ── 1) Ceremonial AAA Entry Gate (guarantees sound on first user click across all browsers & mobile) ──
  const preloader = document.getElementById('preloader');
  let gateClosed = false;
  document.body.classList.add('no-scroll');
  const openGate = (withSound) => {
    if (gateClosed) return;
    gateClosed = true;
    preloader.classList.add('done');
    preloader.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
    document.body.classList.add('loaded');
    const gv = document.getElementById('gateVideo');
    const hv = document.getElementById('heroVideo');
    if (gv) setTimeout(() => { try { gv.pause(); } catch { } }, 800);
    if (hv && hv.paused) hv.play().catch(() => { });
    if (typeof window.__aetherEnterAudio === 'function') {
      window.__aetherEnterAudio(withSound);
    }
  };
  const gateEnterBtn = document.getElementById('gateEnter');
  const gateMuteBtn = document.getElementById('gateMute');
  if (gateEnterBtn) gateEnterBtn.addEventListener('click', () => openGate(true));
  if (gateMuteBtn) gateMuteBtn.addEventListener('click', () => openGate(false));
  window.addEventListener('keydown', (e) => {
    if (!gateClosed && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      openGate(true);
    }
  });

  // ── 2) i18n Engine (ES / EN / PT) ──
  function applyLang(lang) {
    if (!I18N[lang]) return;
    currentLang = lang;
    localStorage.setItem('aetherborn_lang', lang);
    document.documentElement.lang = lang;
    document.title = t('meta_title');

    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      el.textContent = t(k);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.lang === lang);
    });

    renderLore(activeLore, false);
    renderLineageDetail(activeLineageId);
    renderGallery();
    populateBetaLineages();
    if (typeof updateAudioLabel === 'function') updateAudioLabel();
  }

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => applyLang(btn.dataset.lang));
  });

  // ── 3) Sticky Header + Scroll Progress + Active Nav Highlight ──
  const header = document.getElementById('siteHeader');
  const scrollBar = document.getElementById('scrollBar');
  const navLinks = [...document.querySelectorAll('.main-nav a')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

  function onScroll() {
    const sy = window.scrollY;
    header.classList.toggle('scrolled', sy > 48);
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollBar.style.width = `${Math.min(100, (sy / maxScroll) * 100)}%`;

    let current = '';
    for (const sec of sections) {
      if (sy >= sec.offsetTop - 220) current = sec.id;
    }
    navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${current}`));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile nav
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.querySelector('.main-nav');
  const closeMenu = () => {
    mainNav.classList.remove('open');
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
  };
  menuToggle.addEventListener('click', (e) => {
    e.stopPropagation();
    const open = mainNav.classList.toggle('open');
    menuToggle.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  });
  navLinks.forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('click', (e) => {
    if (mainNav.classList.contains('open') && !mainNav.contains(e.target) && !menuToggle.contains(e.target)) {
      closeMenu();
    }
  });

  // ── 4) Custom Cinematic Cursor & Magnetic Buttons ──
  const cRing = document.getElementById('cursorRing');
  const cDot = document.getElementById('cursorDot');
  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  let rx = mx, ry = my;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (finePointer) {
    window.addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY;
      cRing.style.opacity = '1'; cDot.style.opacity = '1';
      cDot.style.left = `${mx}px`; cDot.style.top = `${my}px`;
    }, { passive: true });

    const interactSel = 'a, button, input, select, textarea, label.collab-check, .gal-item';
    document.addEventListener('mouseover', e => {
      if (e.target.closest(interactSel)) cRing.classList.add('active');
    });
    document.addEventListener('mouseout', e => {
      if (e.target.closest(interactSel)) cRing.classList.remove('active');
    });

    (function followCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      cRing.style.left = `${rx}px`;
      cRing.style.top = `${ry}px`;
      requestAnimationFrame(followCursor);
    })();

    // Magnetic hover pull on primary CTAs
    document.querySelectorAll('[data-magnet]').forEach(el => {
      el.addEventListener('mousemove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
        const dy = (e.clientY - (r.top + r.height / 2)) * 0.22;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
  }

  // ── 5) Hero Parallax + Live Storm / Ember / Cursor-Arc Canvas ──
  const heroMedia = document.getElementById('heroMedia');
  const heroCanvas = document.getElementById('heroCanvas');
  const hCtx = heroCanvas.getContext('2d');
  let hW = 1280, hH = 720;
  let mouseNormX = 0.5, mouseNormY = 0.5;
  let heroFlash = 0;

  function resizeHero() {
    hW = heroCanvas.width = heroCanvas.offsetWidth || window.innerWidth;
    hH = heroCanvas.height = heroCanvas.offsetHeight || window.innerHeight;
  }
  resizeHero();
  window.addEventListener('resize', resizeHero);

  window.addEventListener('mousemove', e => {
    mouseNormX = e.clientX / window.innerWidth;
    mouseNormY = e.clientY / window.innerHeight;
    if (finePointer && window.scrollY < window.innerHeight) {
      const tx = (0.5 - mouseNormX) * 26;
      const ty = (0.5 - mouseNormY) * 18;
      heroMedia.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }
  }, { passive: true });

  const stormEmbers = Array.from({ length: 78 }, () => ({
    x: Math.random(), y: Math.random(),
    r: 1 + Math.random() * 2.4,
    vx: (Math.random() - 0.5) * 0.018,
    vy: -0.02 - Math.random() * 0.045,
    phase: Math.random() * Math.PI * 2,
    gold: Math.random() > 0.38
  }));
  const rainDrops = Array.from({ length: 65 }, () => ({
    x: Math.random(), y: Math.random(),
    sp: 0.55 + Math.random() * 0.65,
    len: 18 + Math.random() * 28
  }));

  let lastHeroT = performance.now();
  function drawHeroFX(now) {
    const dt = Math.min(0.05, (now - lastHeroT) / 1000);
    lastHeroT = now;
    const sec = now * 0.001;

    if (window.scrollY < window.innerHeight * 1.15) {
      hCtx.clearRect(0, 0, hW, hH);

      // Subtle atmospheric rain streaks
      hCtx.strokeStyle = 'rgba(180, 215, 255, 0.14)';
      hCtx.lineWidth = 1;
      hCtx.beginPath();
      for (const r of rainDrops) {
        r.x -= dt * 0.06;
        r.y += dt * r.sp;
        if (r.y > 1.05) { r.y = -0.05; r.x = Math.random() * 1.15; }
        if (r.x < -0.05) r.x = 1.05;
        const px = r.x * hW, py = r.y * hH;
        hCtx.moveTo(px, py);
        hCtx.lineTo(px - 6, py + r.len);
      }
      hCtx.stroke();

      // Occasional distant storm lightning shimmer
      if (Math.random() < 0.004 && heroFlash <= 0) heroFlash = 0.22;
      if (heroFlash > 0) {
        hCtx.fillStyle = `rgba(180, 225, 255, ${heroFlash})`;
        hCtx.fillRect(0, 0, hW, hH);
        heroFlash -= dt * 0.9;
      }

      // Soft interactive cyan/gold ether glow following cursor over hero
      const gx = mouseNormX * hW, gy = mouseNormY * hH;
      const gr = hCtx.createRadialGradient(gx, gy, 0, gx, gy, 240);
      gr.addColorStop(0, 'rgba(34, 211, 238, 0.09)');
      gr.addColorStop(0.5, 'rgba(234, 185, 92, 0.04)');
      gr.addColorStop(1, 'rgba(0, 0, 0, 0)');
      hCtx.fillStyle = gr;
      hCtx.fillRect(gx - 240, gy - 240, 480, 480);

      // Rising golden embers & azure sparks
      for (const p of stormEmbers) {
        p.x += (p.vx + Math.sin(sec * 0.9 + p.phase) * 0.008) * dt;
        p.y += p.vy * dt;
        if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
        if (p.x < -0.02) p.x = 1.02;
        if (p.x > 1.02) p.x = -0.02;
        const a = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(sec * 2.4 + p.phase));
        hCtx.fillStyle = p.gold ? `rgba(253, 224, 142, ${a})` : `rgba(103, 232, 249, ${a})`;
        hCtx.beginPath();
        hCtx.arc(p.x * hW, p.y * hH, p.r, 0, Math.PI * 2);
        hCtx.fill();
      }
    }
    requestAnimationFrame(drawHeroFX);
  }
  requestAnimationFrame(drawHeroFX);

  // ── 6) Scroll Reveal Observer + Animated Metric Counters ──
  const revObs = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        revObs.unobserve(e.target);
      }
    }
  }, { threshold: 0.14 });
  document.querySelectorAll('.reveal').forEach(el => revObs.observe(el));

  const cntObs = new IntersectionObserver(entries => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const el = e.target;
      const target = Number(el.dataset.count || 0);
      const dur = 1200;
      const start = performance.now();
      (function step(now) {
        const p = Math.min(1, (now - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
      })(start);
      cntObs.unobserve(el);
    }
  }, { threshold: 0.4 });
  document.querySelectorAll('[data-count]').forEach(el => cntObs.observe(el));

  // ── 7) Interactive World & Lore Showcase (Original Élide / Eleos / Ekecheiria Mythos) ──
  const LORE_CHAPTERS = {
    veil: { img: 'assets/img/combat_storm.jpg', tag: 'lore_veil_tag', title: 'lore_veil_title', body: 'lore_veil_body' },
    elis: { img: 'assets/img/mount_elida.jpg', tag: 'lore_elis_tag', title: 'lore_elis_title', body: 'lore_elis_body' },
    ekecheiria: { img: 'assets/img/beta_portal.jpg', tag: 'lore_ekecheiria_tag', title: 'lore_ekecheiria_title', body: 'lore_ekecheiria_body' },
    eleos: { img: 'assets/img/quiron_sanctuary.jpg', tag: 'lore_eleos_tag', title: 'lore_eleos_title', body: 'lore_eleos_body' },
    pisa: { img: 'assets/img/fallen_ones.jpg', tag: 'lore_pisa_tag', title: 'lore_pisa_title', body: 'lore_pisa_body' },
    beyond: { img: 'assets/img/bestiary_labyrinth.jpg', tag: 'lore_beyond_tag', title: 'lore_beyond_title', body: 'lore_beyond_body' }
  };

  function renderLore(key, fade = true) {
    activeLore = key;
    const ch = LORE_CHAPTERS[key];
    const img = document.getElementById('loreImg');
    const copy = document.querySelector('.lore-copy');
    document.querySelectorAll('.lore-tab').forEach(b => b.classList.toggle('active', b.dataset.lore === key));

    const apply = () => {
      img.src = ch.img;
      document.getElementById('loreTag').textContent = t(ch.tag);
      document.getElementById('loreTitle').textContent = t(ch.title);
      document.getElementById('loreBody').textContent = t(ch.body);
      img.classList.remove('fading');
      copy.classList.remove('fading');
    };
    if (!fade) { apply(); return; }
    img.classList.add('fading');
    copy.classList.add('fading');
    setTimeout(apply, 190);
  }
  document.querySelectorAll('.lore-tab').forEach(b => b.addEventListener('click', () => renderLore(b.dataset.lore, true)));

  // ── 8) 11-Lineage Pantheon Showcase + Live Mini Constellation Canvas ──
  const linSelector = document.getElementById('lineageSelector');
  linSelector.innerHTML = LINEAGES.map(L => `
    <button type="button" class="lin-pill ${L.id === activeLineageId ? 'active' : ''}" data-lin="${L.id}"
      style="--pill-color:${L.accent};--pill-glow:rgba(${L.rgb},0.42)">
      <svg viewBox="0 0 24 24" fill="none">${CRESTS[L.id](L.accent, '#fff6dc')}</svg>
      <span>${L.name}</span>
    </button>
  `).join('');
  linSelector.querySelectorAll('.lin-pill').forEach(btn => {
    btn.addEventListener('click', () => renderLineageDetail(btn.dataset.lin));
  });

  function renderLineageDetail(id) {
    const L = LINEAGES.find(x => x.id === id) || LINEAGES[0];
    activeLineageId = L.id;
    document.documentElement.style.setProperty('--lin-accent', L.accent);
    document.documentElement.style.setProperty('--lin-rgb', L.rgb);

    linSelector.querySelectorAll('.lin-pill').forEach(b => b.classList.toggle('active', b.dataset.lin === L.id));
    document.getElementById('linCrest').innerHTML = `<svg width="34" height="34" viewBox="0 0 24 24" fill="none">${CRESTS[L.id](L.accent, '#fff8e1')}</svg>`;
    document.getElementById('linDomain').textContent = L.domain[currentLang] || L.domain.es;
    document.getElementById('linName').textContent = L.name;
    document.getElementById('linRole').textContent = L.role[currentLang] || L.role.es;
    document.getElementById('linLore').textContent = L.lore[currentLang] || L.lore.es;

    for (const [k, barId, valId] of [
      ['power', 'barPower', 'valPower'],
      ['defense', 'barDefense', 'valDefense'],
      ['mobility', 'barMobility', 'valMobility'],
      ['control', 'barControl', 'valControl']
    ]) {
      document.getElementById(barId).style.width = `${L.stats[k]}%`;
      document.getElementById(valId).textContent = L.stats[k];
    }
    const skills = L.skills[currentLang] || L.skills.es;
    document.getElementById('linSkills').innerHTML = skills.map(s => `<span class="skill-tag">${s}</span>`).join('');
  }

  // Animated Mini Constellation Preview Canvas
  const mCanvas = document.getElementById('miniTreeCanvas');
  const mCtx = mCanvas.getContext('2d');
  const MINI_NODES = [
    { x: 42, y: 195, r: 9, major: true },
    { x: 108, y: 112, r: 5 }, { x: 122, y: 195, r: 5 }, { x: 108, y: 278, r: 5 },
    { x: 185, y: 80, r: 7, major: true }, { x: 205, y: 185, r: 7, major: true }, { x: 185, y: 310, r: 7, major: true },
    { x: 268, y: 122, r: 5 }, { x: 274, y: 268, r: 5 },
    { x: 332, y: 78, r: 7, major: true }, { x: 344, y: 195, r: 8, major: true }, { x: 332, y: 312, r: 7, major: true },
    { x: 418, y: 132, r: 6 }, { x: 418, y: 258, r: 6 },
    { x: 482, y: 195, r: 10, major: true }, { x: 526, y: 195, r: 11, core: true }
  ];
  const MINI_EDGES = [
    [0, 1], [0, 2], [0, 3], [1, 4], [2, 4], [1, 5], [2, 5], [3, 5], [2, 6], [3, 6],
    [4, 7], [5, 7], [5, 8], [6, 8], [7, 9], [7, 10], [8, 10], [8, 11],
    [9, 12], [10, 12], [10, 13], [11, 13], [12, 14], [13, 14], [10, 14], [14, 15]
  ];

  function drawMiniTree(now) {
    const sec = now * 0.001;
    const L = LINEAGES.find(x => x.id === activeLineageId) || LINEAGES[0];
    const W = mCanvas.width, H = mCanvas.height;
    mCtx.clearRect(0, 0, W, H);

    // Subtle astrolabe arcs
    mCtx.strokeStyle = 'rgba(234, 185, 92, 0.1)';
    mCtx.lineWidth = 1;
    for (const r of [140, 260, 390]) {
      mCtx.beginPath();
      mCtx.arc(42, 195, r, -0.7, 0.7);
      mCtx.stroke();
    }

    // Curved tendrils + animated comets
    MINI_EDGES.forEach(([aIdx, bIdx], i) => {
      const a = MINI_NODES[aIdx], b = MINI_NODES[bIdx];
      const cx1 = a.x + (b.x - a.x) * 0.45, cy1 = a.y + Math.sin(i * 1.7) * 14;
      const cx2 = b.x - (b.x - a.x) * 0.45, cy2 = b.y - Math.cos(i * 1.7) * 12;
      mCtx.strokeStyle = `rgba(${L.rgb}, 0.25)`;
      mCtx.lineWidth = 5;
      mCtx.beginPath(); mCtx.moveTo(a.x, a.y); mCtx.bezierCurveTo(cx1, cy1, cx2, cy2, b.x, b.y); mCtx.stroke();

      mCtx.strokeStyle = `rgba(${L.rgb}, 0.78)`;
      mCtx.lineWidth = 1.6;
      mCtx.beginPath(); mCtx.moveTo(a.x, a.y); mCtx.bezierCurveTo(cx1, cy1, cx2, cy2, b.x, b.y); mCtx.stroke();

      if (i % 2 === 0) {
        const u = (sec * 0.48 + i * 0.17) % 1;
        const v = 1 - u;
        const px = v * v * v * a.x + 3 * v * v * u * cx1 + 3 * v * u * u * cx2 + u * u * u * b.x;
        const py = v * v * v * a.y + 3 * v * v * u * cy1 + 3 * v * u * u * cy2 + u * u * u * b.y;
        mCtx.fillStyle = '#fff8dc';
        mCtx.shadowColor = L.accent; mCtx.shadowBlur = 10;
        mCtx.beginPath(); mCtx.arc(px, py, 2.3, 0, Math.PI * 2); mCtx.fill();
        mCtx.shadowBlur = 0;
      }
    });

    // Sculpted nodes
    MINI_NODES.forEach((n, idx) => {
      const pulse = 1 + 0.12 * Math.sin(sec * 2.5 + idx * 0.6);
      if (n.major || n.core) {
        mCtx.strokeStyle = `rgba(${L.rgb}, 0.45)`;
        mCtx.lineWidth = 1.6;
        mCtx.beginPath(); mCtx.arc(n.x, n.y, (n.r + 5) * pulse, 0, Math.PI * 2); mCtx.stroke();
      }
      const g = mCtx.createRadialGradient(n.x - 2, n.y - 2, 1, n.x, n.y, n.r);
      g.addColorStop(0, '#fff8dc');
      g.addColorStop(0.55, n.core ? '#fb7185' : L.accent);
      g.addColorStop(1, '#090e1a');
      mCtx.fillStyle = g;
      mCtx.beginPath(); mCtx.arc(n.x, n.y, n.r, 0, Math.PI * 2); mCtx.fill();
      mCtx.strokeStyle = n.core ? '#fde68a' : '#fff';
      mCtx.lineWidth = 1.1;
      mCtx.stroke();
    });

    requestAnimationFrame(drawMiniTree);
  }
  requestAnimationFrame(drawMiniTree);

  // ── 9) 3D Tilt Spotlight Cards (desktop fine pointer only) ──
  if (finePointer) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 11;
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-4px)`;
        card.style.setProperty('--mx', `${px * 100}%`);
        card.style.setProperty('--my', `${py * 100}%`);
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; });
    });
  }

  // ── 10) Media Gallery & Fullscreen Lightbox ──
  const GALLERY = [
    { src: 'assets/img/hero_elida.jpg', cap: 'gal_cap_hero' },
    { src: 'assets/img/combat_storm.jpg', cap: 'gal_cap_combat' },
    { src: 'assets/img/quiron_sanctuary.jpg', cap: 'gal_cap_chiron' },
    { src: 'assets/img/bestiary_labyrinth.jpg', cap: 'gal_cap_labyrinth' },
    { src: 'assets/img/fallen_ones.jpg', cap: 'gal_cap_fallen' },
    { src: 'assets/img/beta_portal.jpg', cap: 'gal_cap_portal' }
  ];

  function renderGallery() {
    const grid = document.getElementById('galleryGrid');
    if (!grid) return;
    grid.innerHTML = GALLERY.map((g, i) => `
      <button type="button" class="gal-item" data-idx="${i}">
        <img src="${g.src}" alt="${t(g.cap)}" loading="lazy" />
        <span class="gal-cap">${t(g.cap)}</span>
      </button>
    `).join('');
    grid.querySelectorAll('.gal-item').forEach(btn => {
      btn.addEventListener('click', () => openLightbox(Number(btn.dataset.idx)));
    });
  }

  const lb = document.getElementById('lightbox');
  function openLightbox(idx) {
    lbIndex = (idx + GALLERY.length) % GALLERY.length;
    document.getElementById('lbImg').src = GALLERY[lbIndex].src;
    document.getElementById('lbCap').textContent = t(GALLERY[lbIndex].cap);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
  }
  function closeLightbox() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  }
  document.getElementById('lbClose').addEventListener('click', closeLightbox);
  document.getElementById('lbPrev').addEventListener('click', () => openLightbox(lbIndex - 1));
  document.getElementById('lbNext').addEventListener('click', () => openLightbox(lbIndex + 1));
  lb.addEventListener('click', e => { if (e.target === lb) closeLightbox(); });
  // Touch swipe navigation in Lightbox
  let lbTouchX = null;
  lb.addEventListener('touchstart', e => {
    if (e.touches && e.touches.length === 1) lbTouchX = e.touches[0].clientX;
  }, { passive: true });
  lb.addEventListener('touchend', e => {
    if (lbTouchX === null || !e.changedTouches || !e.changedTouches.length) return;
    const dx = e.changedTouches[0].clientX - lbTouchX;
    lbTouchX = null;
    if (Math.abs(dx) > 48) openLightbox(dx < 0 ? lbIndex + 1 : lbIndex - 1);
  }, { passive: true });
  window.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
  });

  // ── 11) Beta Registration Flow + Collaborator Forge Drawer + Forged Herald Ticket ──
  // Plug a Formspree / Google Apps Script / Worker POST URL here to receive live submissions:
  const BETA_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwUUPwcrJi8WOWyoVssjmfipgYTsSoTjZ7q-oitkz29_V0N7XAuh0Ff0eWF9H1rajRY/exec';

  function populateBetaLineages() {
    const sel = document.getElementById('betaLineage');
    if (!sel) return;
    const prev = sel.value || 'poseidon';
    sel.innerHTML = LINEAGES.map(L => `<option value="${L.id}">${L.name} · ${L.domain[currentLang] || L.domain.es}</option>`).join('');
    sel.value = prev;
  }

  const betaForm = document.getElementById('betaForm');
  const betaError = document.getElementById('betaError');
  const betaModal = document.getElementById('betaModal');
  const collabToggle = document.getElementById('betaCollabToggle');
  const collabDrawer = document.getElementById('collabDrawer');

  if (collabToggle && collabDrawer) {
    const syncCollabDrawer = () => {
      const open = !!collabToggle.checked;
      collabDrawer.classList.toggle('open', open);
      collabDrawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    };
    collabToggle.addEventListener('change', syncCollabDrawer);
    syncCollabDrawer();
  }

  function fireTicketEmbers() {
    const cv = document.getElementById('ticketCanvas');
    const ctx = cv.getContext('2d');
    const sparks = Array.from({ length: 42 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
      const sp = 50 + Math.random() * 160;
      return { x: cv.width / 2, y: cv.height / 2, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, r: 1.5 + Math.random() * 3, life: 1, col: i % 2 ? '#fde68a' : '#22d3ee' };
    });
    let prev = performance.now();
    (function anim(now) {
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      ctx.clearRect(0, 0, cv.width, cv.height);
      let alive = false;
      for (const s of sparks) {
        if (s.life <= 0) continue;
        alive = true;
        s.life -= dt * 0.9;
        s.x += s.vx * dt; s.y += s.vy * dt;
        s.vx *= 0.94; s.vy *= 0.94;
        ctx.globalAlpha = Math.max(0, s.life);
        ctx.fillStyle = s.col;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (alive) requestAnimationFrame(anim);
    })(prev);
  }

  if (betaForm) betaForm.addEventListener('submit', e => {
    e.preventDefault();
    const nameEl = document.getElementById('betaName');
    const name = nameEl ? nameEl.value.trim() : '';
    const email = document.getElementById('betaEmail').value.trim().toLowerCase();
    const lineageId = document.getElementById('betaLineage').value;
    const platform = document.getElementById('betaPlatform').value;
    const roleSel = document.getElementById('betaRole');
    const roleVal = roleSel ? roleSel.value : 'combat';
    const roleLabel = roleSel && roleSel.selectedOptions[0] ? roleSel.selectedOptions[0].textContent : roleVal;

    const wantsCollab = !!(collabToggle && collabToggle.checked);
    const collabRoleSel = document.getElementById('collabRole');
    const collabUrlEl = document.getElementById('collabPortfolio');
    const collabMsgEl = document.getElementById('collabMessage');
    const portfolioUrl = collabUrlEl ? collabUrlEl.value.trim() : '';
    const collabMsg = collabMsgEl ? collabMsgEl.value.trim() : '';
    const collabRoleLabel = collabRoleSel && collabRoleSel.selectedOptions[0] ? collabRoleSel.selectedOptions[0].textContent : '';

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      betaError.textContent = t('beta_err_email');
      return;
    }
    if (wantsCollab && portfolioUrl && !/^https?:\/\/\S+\.\S+/.test(portfolioUrl)) {
      betaError.textContent = t('beta_err_url');
      return;
    }
    const saved = JSON.parse(localStorage.getItem('aetherborn_beta_list') || '[]');
    if (saved.some(x => x.email === email)) {
      betaError.textContent = t('beta_dup_msg');
      return;
    }
    betaError.textContent = '';

    const code = `ELIDA-${Math.floor(1000 + Math.random() * 9000)}`;
    const linObj = LINEAGES.find(l => l.id === lineageId) || LINEAGES[0];
    const hpEl = document.getElementById('betaHoneypot');
    const hpVal = hpEl ? hpEl.value.trim() : '';
    const entry = {
      name, email, lineage: lineageId, platform, playtestRole: roleVal,
      wantsCollab,
      collabRole: wantsCollab && collabRoleSel ? collabRoleSel.value : '',
      portfolioUrl: wantsCollab ? portfolioUrl : '',
      collabMessage: wantsCollab ? collabMsg : '',
      ref: localStorage.getItem('aetherborn_ref') || '',
      website: hpVal,
      code, lang: currentLang, at: new Date().toISOString()
    };
    saved.push(entry);
    localStorage.setItem('aetherborn_beta_list', JSON.stringify(saved));

    if (BETA_ENDPOINT) {
      fetch(BETA_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(entry)
      }).catch(() => { });
    }

    document.getElementById('ticketCode').textContent = code;
    document.getElementById('ticketLineage').textContent = linObj.name;
    const tr = document.getElementById('ticketRole');
    if (tr) tr.textContent = roleLabel;
    const tcr = document.getElementById('ticketCollabRow');
    const tc = document.getElementById('ticketCollab');
    if (tcr && tc) {
      tcr.hidden = !wantsCollab;
      tc.textContent = collabRoleLabel || '—';
    }

    betaModal.classList.add('open');
    betaModal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('no-scroll');
    fireTicketEmbers();
    betaForm.reset();
    if (collabDrawer) {
      collabDrawer.classList.remove('open');
      collabDrawer.setAttribute('aria-hidden', 'true');
    }
  });

  document.getElementById('ticketClose').addEventListener('click', () => {
    betaModal.classList.remove('open');
    betaModal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('no-scroll');
  });
  betaModal.addEventListener('click', e => { if (e.target === betaModal) document.getElementById('ticketClose').click(); });

  // ── 12) FAQ Accordion ──
  document.querySelectorAll('.faq-item').forEach(item => {
    const q = item.querySelector('.faq-q');
    const a = item.querySelector('.faq-a');
    q.addEventListener('click', () => {
      const open = item.classList.toggle('open');
      a.style.maxHeight = open ? `${a.scrollHeight}px` : '0px';
    });
  });

  // ── 13) Exact Left->Right Sequential Greek-Glyph Wave (recreated from gemini_generated_video_e0cb085c.mp4) ──
  // Frame-by-frame observed sequence: A -> AΞTHERBORN -> AEΡHERBORN -> AETTTRBORN -> AETHEΒBORN -> AETHEHΞORN -> AETHERBΘΘN -> AETHERBORΩ -> AETHERBORN
  const WAVE_RUNES = [
    ['Λ', 'Α'],      // A
    ['Ξ', 'Σ'],      // E
    ['Ρ', 'Τ', 'Ψ'], // T
    ['Τ', 'Η', 'Π'], // H
    ['Ξ', 'Ε', 'ℇ'], // E
    ['Β', 'Η', 'Ρ'], // R
    ['Ξ', 'Β', 'Θ'], // B
    ['Θ', 'Ω', 'Ο'], // O
    ['Θ', 'Ρ', 'Η'], // R
    ['Ω', 'Ν', 'Π'], // N
  ];
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const titleSpark = document.getElementById('titleSpark');

  function initGreekMorph(el) {
    const word = el.dataset.text || el.textContent.trim();
    const rate = el.dataset.morphRate || 'hero';
    el.setAttribute('aria-label', word);
    el.textContent = '';

    const spans = [...word].map((ch, idx) => {
      const s = document.createElement('span');
      s.className = 'glyph';
      s.textContent = ch;
      s.dataset.orig = ch;
      s.dataset.idx = String(idx);
      s.setAttribute('aria-hidden', 'true');
      el.appendChild(s);
      return s;
    });

    if (prefersReduced) return;

    let waveBusy = false;
    const runWave = () => {
      if (waveBusy) return;
      waveBusy = true;

      const stepDelay = rate === 'hero' ? 125 : 155; // Smooth left-to-right cadence matching video
      const holdMs = rate === 'hero' ? 210 : 190;

      spans.forEach((span, i) => {
        const pool = WAVE_RUNES[i % WAVE_RUNES.length];
        const startAt = i * stepDelay;

        setTimeout(() => {
          span.classList.add('morphing');
          // First flash the Latin glyph warm white-gold (just like A at start of wave)
          if (rate === 'hero' && titleSpark) {
            titleSpark.style.left = `${((i + 0.5) / spans.length) * 100}%`;
            titleSpark.classList.add('lit');
          }
          // Swap to primary Greek rune matching the reference frame sequence
          if (i > 0) {
            setTimeout(() => { span.textContent = pool[0]; }, 35);
            // Brief second Greek glyph shimmer right on the crest (like Θ -> Ω / Η -> Ξ)
            setTimeout(() => {
              span.textContent = pool[1 % pool.length];
              span.classList.add('morphing-fade');
            }, Math.floor(holdMs * 0.55));
          }
          // Crystallize back cleanly to brushed-gold Latin right behind the wave
          setTimeout(() => {
            span.textContent = span.dataset.orig;
            span.classList.remove('morphing', 'morphing-fade');
            if (i === spans.length - 1) {
              if (rate === 'hero' && titleSpark) titleSpark.classList.remove('lit');
              waveBusy = false;
            }
          }, holdMs + 75);
        }, startAt);
      });
    };

    const scheduleWave = () => {
      const restMs = rate === 'hero'
        ? 3800 + Math.random() * 2900   // Organic unhurried pause between hero waves (3.8–6.7 s)
        : 6800 + Math.random() * 4800;  // Rare subtle shimmer on navbar/footer (6.8–11.6 s)
      setTimeout(() => {
        if (!document.hidden) runWave();
        scheduleWave();
      }, restMs);
    };

    setTimeout(() => {
      if (rate === 'hero') runWave();
      scheduleWave();
    }, rate === 'hero' ? 800 : 2400);

    // Replay the exact sequential wave smoothly on hover over the main title
    if (rate === 'hero') {
      el.addEventListener('mouseenter', runWave);
    }
  }

  document.querySelectorAll('.greek-morph').forEach(initGreekMorph);

  // ── 13b) Rare Ambient Greek-Glyph Whisper on Important Headings ──
  // Picks one visible heading at long random intervals (6.5–14.5 s), flickers
  // 1–2 letters through matched Greek runes, and restores the exact original text.
  if (!prefersReduced) {
    const GREEK_MAP = {
      A: ['Λ', 'Α'], B: ['Β'], C: ['Σ', 'Κ'], D: ['Δ'], E: ['Ξ', 'Σ'],
      F: ['Φ'], G: ['Γ'], H: ['Η'], I: ['Ι'], K: ['Κ'], L: ['Λ'],
      M: ['Μ'], N: ['Ν', 'Π'], O: ['Θ', 'Ω'], P: ['Ρ', 'Π'], Q: ['Θ'],
      R: ['Ρ'], S: ['Σ'], T: ['Τ'], U: ['Υ'], V: ['Ν'], W: ['Ω'],
      X: ['Χ'], Y: ['Ψ', 'Υ'], Z: ['Ζ']
    };
    const AMBIENT_SEL = '.section-title, .lore-chapter-title, .lin-name, .beta-title, .sys-body h3';
    let lastAmbientEl = null;

    const normalizeLetter = (ch) =>
      ch.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

    const triggerAmbientWhisper = () => {
      if (document.hidden || !gateClosed) return;
      const vh = window.innerHeight || 800;
      const candidates = [...document.querySelectorAll(AMBIENT_SEL)].filter(el => {
        if (el.dataset.runeBusy === '1') return false;
        if (el.childNodes.length !== 1 || el.firstChild.nodeType !== 3) return false;
        const txt = el.textContent;
        if (!txt || txt.trim().length < 4) return false;
        const r = el.getBoundingClientRect();
        return r.width > 0 && r.height > 0 && r.top < vh * 0.92 && r.bottom > 56;
      });
      if (!candidates.length) return;

      const pool = candidates.length > 1 ? candidates.filter(e => e !== lastAmbientEl) : candidates;
      const el = pool[Math.floor(Math.random() * pool.length)];
      lastAmbientEl = el;

      const origText = el.textContent;
      const charIndices = [];
      for (let i = 0; i < origText.length; i++) {
        const key = normalizeLetter(origText[i]);
        if (GREEK_MAP[key]) charIndices.push({ idx: i, runes: GREEK_MAP[key], orig: origText[i] });
      }
      if (!charIndices.length) return;

      // Pick 1–2 distinct random letters (kept subtle & majestic)
      const count = charIndices.length > 6 && Math.random() < 0.48 ? 2 : 1;
      const chosen = [];
      while (chosen.length < count && charIndices.length) {
        const pickAt = Math.floor(Math.random() * charIndices.length);
        chosen.push(charIndices.splice(pickAt, 1)[0]);
      }
      chosen.sort((a, b) => a.idx - b.idx);

      el.dataset.runeBusy = '1';
      el.setAttribute('aria-label', origText);
      const frag = document.createDocumentFragment();
      const runeSpans = [];
      let cursor = 0;
      for (const c of chosen) {
        if (c.idx > cursor) frag.appendChild(document.createTextNode(origText.slice(cursor, c.idx)));
        const sp = document.createElement('span');
        sp.className = 'ambient-rune';
        sp.setAttribute('aria-hidden', 'true');
        sp.textContent = c.orig;
        frag.appendChild(sp);
        runeSpans.push({ sp, info: c });
        cursor = c.idx + 1;
      }
      if (cursor < origText.length) frag.appendChild(document.createTextNode(origText.slice(cursor)));

      el.textContent = '';
      el.appendChild(frag);

      // Subtle staggered rune shimmer (each letter morphs & settles back gently)
      let maxEnd = 0;
      runeSpans.forEach(({ sp, info }, n) => {
        const delay = n * (140 + Math.floor(Math.random() * 140));
        const hold = 360 + Math.floor(Math.random() * 240);
        maxEnd = Math.max(maxEnd, delay + hold + 140);

        setTimeout(() => {
          if (el.dataset.runeBusy !== '1' || !sp.isConnected) return;
          sp.classList.add('lit');
          sp.textContent = info.runes[0];
        }, delay + 30);

        if (info.runes.length > 1) {
          setTimeout(() => {
            if (el.dataset.runeBusy !== '1' || !sp.isConnected) return;
            sp.textContent = info.runes[1];
          }, delay + Math.floor(hold * 0.55));
        }

        setTimeout(() => {
          if (el.dataset.runeBusy !== '1' || !sp.isConnected) return;
          sp.textContent = info.orig;
          sp.classList.remove('lit');
        }, delay + hold);
      });

      // Restore clean plain text node once complete (only if external i18n/tab hasn't changed it!)
      setTimeout(() => {
        if (el.querySelector('.ambient-rune')) {
          el.textContent = origText;
        }
        el.removeAttribute('aria-label');
        delete el.dataset.runeBusy;
      }, maxEnd);
    };

    const scheduleAmbientWhisper = () => {
      const waitMs = 6500 + Math.random() * 8000; // Long organic 6.5–14.5 s pause
      setTimeout(() => {
        triggerAmbientWhisper();
        scheduleAmbientWhisper();
      }, waitMs);
    };
    setTimeout(scheduleAmbientWhisper, 4200);
  }

  // ── 14) Ambient Background Music (Gapless Web Audio API Loop + HTML5 Fallback + Auto-unlock) ──
  const bgMusic = document.getElementById('bgMusic');
  const audioToggle = document.getElementById('audioToggle');
  const audioControl = document.getElementById('audioControl');
  const audioVolBtn = document.getElementById('audioVolBtn');
  const audioVolume = document.getElementById('audioVolume');
  const audioVolPct = document.getElementById('audioVolPct');
  const DEFAULT_VOL = 0.55;
  let storedVol = Number(localStorage.getItem('aetherborn_audio_vol'));
  let targetVol = Number.isFinite(storedVol) && localStorage.getItem('aetherborn_audio_vol') !== null
    ? Math.max(0, Math.min(1, storedVol))
    : DEFAULT_VOL;
  let fadeRaf = null;
  let userMuted = localStorage.getItem('aetherborn_audio_muted') === '1' || targetVol === 0;

  // Web Audio gapless engine state (eliminates the MP3 loop-seam millisecond cut on iOS/Android!)
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const musicUrl = bgMusic ? (bgMusic.getAttribute('src') || 'assets/audio/aether_theme.mp3?v=3') : '';
  let audioCtx = null;
  let gainNode = null;
  let bufferSource = null;
  let gaplessBuffer = null;
  let rawArrayBufferPromise = null;
  let decodePromise = null;
  let wantPlaying = false;
  let webAudioActive = false;

  function ensureAudioContext() {
    if (!AudioCtx) return null;
    if (!audioCtx) {
      try {
        audioCtx = new AudioCtx();
        gainNode = audioCtx.createGain();
        gainNode.gain.value = 0;
        gainNode.connect(audioCtx.destination);
      } catch {
        audioCtx = null;
        gainNode = null;
        return null;
      }
    }
    return audioCtx;
  }

  function decodeAudioCompat(ctx, arrayBuf) {
    // Copy buffer because some mobile decoders detach the passed ArrayBuffer
    const copy = arrayBuf.slice(0);
    return new Promise((resolve, reject) => {
      let settled = false;
      const ok = (b) => { if (!settled) { settled = true; resolve(b); } };
      const fail = (e) => { if (!settled) { settled = true; reject(e); } };
      try {
        const p = ctx.decodeAudioData(copy, ok, fail);
        if (p && typeof p.then === 'function') p.then(ok, fail);
      } catch (err) {
        fail(err);
      }
    });
  }

  function buildGaplessBuffer(ctx, rawBuf) {
    const ch = rawBuf.numberOfChannels;
    const len = rawBuf.length;
    const sr = rawBuf.sampleRate;
    const threshold = 0.0008;

    // Trim any leading/trailing MP3 encoder silence padding across all channels
    let start = 0;
    let end = len - 1;
    outerStart: for (let i = 0; i < len; i++) {
      for (let c = 0; c < ch; c++) {
        if (Math.abs(rawBuf.getChannelData(c)[i]) > threshold) { start = i; break outerStart; }
      }
    }
    outerEnd: for (let i = len - 1; i > start; i--) {
      for (let c = 0; c < ch; c++) {
        if (Math.abs(rawBuf.getChannelData(c)[i]) > threshold) { end = i; break outerEnd; }
      }
    }
    let cleanLen = end - start + 1;
    if (cleanLen < sr * 2) {
      start = 0;
      cleanLen = len;
    }

    // Apply a tiny 16 ms equal-power wrap crossfade so loopEnd -> loopStart never clicks or dips
    const xf = Math.min(Math.floor(0.016 * sr), Math.floor(cleanLen * 0.05));
    const outLen = cleanLen - xf;
    const outBuf = ctx.createBuffer(ch, outLen, sr);
    for (let c = 0; c < ch; c++) {
      const src = rawBuf.getChannelData(c);
      const dst = outBuf.getChannelData(c);
      // Copy main body shifted to start cleanly
      dst.set(src.subarray(start, start + outLen), 0);
      // Crossfade the final xf samples seamlessly into the opening xf samples
      for (let i = 0; i < xf; i++) {
        const theta = (i / xf) * (Math.PI * 0.5);
        const tailSample = src[start + outLen + i];
        const headSample = src[start + i];
        dst[i] = tailSample * Math.cos(theta) + headSample * Math.sin(theta);
      }
    }
    return outBuf;
  }

  function prefetchMusicBuffer() {
    if (!AudioCtx || !musicUrl || rawArrayBufferPromise) return rawArrayBufferPromise;
    rawArrayBufferPromise = fetch(musicUrl)
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .catch(() => {
        rawArrayBufferPromise = null;
        return null;
      });
    return rawArrayBufferPromise;
  }

  function ensureGaplessBuffer() {
    if (gaplessBuffer) return Promise.resolve(gaplessBuffer);
    if (decodePromise) return decodePromise;
    const ctx = ensureAudioContext();
    if (!ctx) return Promise.resolve(null);
    const p = prefetchMusicBuffer();
    if (!p) return Promise.resolve(null);
    decodePromise = p
      .then((arr) => (arr ? decodeAudioCompat(ctx, arr) : null))
      .then((rawBuf) => {
        if (!rawBuf) return null;
        gaplessBuffer = buildGaplessBuffer(ctx, rawBuf);
        return gaplessBuffer;
      })
      .catch(() => null)
      .finally(() => { decodePromise = null; });
    return decodePromise;
  }

  function rampGain(to, durationMs = 700, onDone) {
    if (!audioCtx || !gainNode) return;
    const now = audioCtx.currentTime;
    const g = gainNode.gain;
    const clampedTo = Math.max(0, Math.min(1, to));
    g.cancelScheduledValues(now);
    g.setValueAtTime(g.value, now);
    g.linearRampToValueAtTime(clampedTo, now + Math.max(0.01, durationMs / 1000));
    if (onDone) setTimeout(onDone, Math.max(20, durationMs + 15));
  }

  function stopBufferSource() {
    if (bufferSource) {
      try { bufferSource.stop(); } catch { }
      try { bufferSource.disconnect(); } catch { }
      bufferSource = null;
    }
    webAudioActive = false;
  }

  function startWebAudioLoop(offsetSec = 0, fadeMs = 850) {
    if (!audioCtx || !gainNode || !gaplessBuffer) return false;
    stopBufferSource();
    const src = audioCtx.createBufferSource();
    src.buffer = gaplessBuffer;
    src.loop = true;
    src.loopStart = 0;
    src.loopEnd = gaplessBuffer.duration;
    src.connect(gainNode);
    const safeOffset = gaplessBuffer.duration > 0 ? (offsetSec % gaplessBuffer.duration) : 0;
    gainNode.gain.cancelScheduledValues(audioCtx.currentTime);
    gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
    src.start(0, safeOffset);
    bufferSource = src;
    webAudioActive = true;
    rampGain(targetVol, fadeMs);
    return true;
  }

  function syncVolumeUI(vol, mutedState) {
    const shown = mutedState ? 0 : Math.round(vol * 100);
    if (audioVolume) {
      audioVolume.value = String(shown);
      audioVolume.style.setProperty('--vol-pct', shown + '%');
      const vLbl = t('audio_volume');
      audioVolume.setAttribute('aria-label', vLbl);
      audioVolume.setAttribute('title', `${vLbl}: ${shown}%`);
    }
    if (audioVolBtn) {
      const vLbl = t('audio_volume');
      audioVolBtn.setAttribute('aria-label', vLbl);
      audioVolBtn.setAttribute('title', `${vLbl}: ${shown}%`);
    }
    if (audioVolPct) audioVolPct.textContent = shown + '%';
  }

  function isMusicPlaying() {
    if (webAudioActive && audioCtx && audioCtx.state === 'running' && targetVol > 0 && !userMuted) return true;
    return !!(bgMusic && !bgMusic.paused && !bgMusic.muted && bgMusic.volume > 0);
  }

  function updateAudioLabel() {
    if (!audioToggle || !bgMusic) return;
    const isPlaying = isMusicPlaying();
    audioToggle.classList.toggle('playing', isPlaying);
    audioToggle.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
    const lbl = t(isPlaying ? 'audio_mute' : 'audio_play');
    audioToggle.setAttribute('aria-label', lbl);
    audioToggle.setAttribute('title', lbl);
    syncVolumeUI(targetVol, userMuted || (!webAudioActive && bgMusic.muted));
  }

  function fadeVolume(to, durationMs = 700, onDone) {
    if (!bgMusic) return;
    if (fadeRaf) cancelAnimationFrame(fadeRaf);
    const from = bgMusic.volume;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min(1, (now - start) / durationMs);
      bgMusic.volume = Math.max(0, Math.min(1, from + (to - from) * p));
      if (p < 1) {
        fadeRaf = requestAnimationFrame(step);
      } else {
        fadeRaf = null;
        if (onDone) onDone();
      }
    };
    fadeRaf = requestAnimationFrame(step);
  }

  function startMusic() {
    if (!bgMusic) return Promise.resolve(false);
    if (targetVol <= 0) {
      targetVol = 0.35;
      localStorage.setItem('aetherborn_audio_vol', String(targetVol));
    }
    wantPlaying = true;
    bgMusic.muted = false;

    const ctx = ensureAudioContext();
    if (ctx) {
      if (ctx.state !== 'running') {
        ctx.resume().catch(() => { });
      }
      // If decoded buffer is already ready, start sample-accurate gapless Web Audio loop immediately!
      if (gaplessBuffer) {
        if (!bgMusic.paused) {
          const offset = bgMusic.currentTime || 0;
          bgMusic.pause();
          startWebAudioLoop(offset, 260);
        } else if (!webAudioActive) {
          startWebAudioLoop(0, 850);
        } else {
          rampGain(targetVol, 450);
        }
        updateAudioLabel();
        return Promise.resolve(true);
      }
      // Otherwise start HTML5 <audio> right inside the user gesture for instant playback,
      // then seamlessly upgrade to the gapless Web Audio buffer as soon as decoding completes!
      const html5Start = (!bgMusic.paused)
        ? Promise.resolve(true)
        : ((bgMusic.volume = 0), bgMusic.play().then(() => { fadeVolume(targetVol, 700); return true; }).catch(() => false));

      ensureGaplessBuffer().then((buf) => {
        if (!buf || !wantPlaying || userMuted || !audioCtx) return;
        const activate = () => {
          if (!wantPlaying || userMuted || !audioCtx || audioCtx.state !== 'running' || webAudioActive) return;
          const offset = (!bgMusic.paused && bgMusic.currentTime) ? bgMusic.currentTime : 0;
          if (!bgMusic.paused) {
            fadeVolume(0, 120, () => { bgMusic.pause(); });
          }
          startWebAudioLoop(offset, 180);
          updateAudioLabel();
        };
        if (audioCtx.state === 'running') {
          activate();
        } else {
          audioCtx.resume().then(activate).catch(() => { });
        }
      });

      return html5Start.then((ok) => { updateAudioLabel(); return ok; });
    }

    // Fallback when Web Audio API isn't supported
    if (!bgMusic.paused) {
      if (Math.abs(bgMusic.volume - targetVol) > 0.01) fadeVolume(targetVol, 500);
      updateAudioLabel();
      return Promise.resolve(true);
    }
    bgMusic.volume = 0;
    return bgMusic.play().then(() => {
      fadeVolume(targetVol, 850);
      updateAudioLabel();
      return true;
    }).catch(() => {
      updateAudioLabel();
      return false;
    });
  }

  function stopMusic() {
    wantPlaying = false;
    if (webAudioActive && audioCtx && gainNode) {
      rampGain(0, 320, () => {
        if (!wantPlaying) {
          stopBufferSource();
          updateAudioLabel();
        }
      });
    }
    if (bgMusic && !bgMusic.paused) {
      fadeVolume(0, 320, () => {
        if (!wantPlaying) {
          bgMusic.pause();
          updateAudioLabel();
        }
      });
    } else {
      updateAudioLabel();
    }
  }

  if (bgMusic && audioToggle) {
    // Begin fetching the MP3 right away so the gapless buffer is ready when the user enters!
    prefetchMusicBuffer();
    if (bgMusic.paused) bgMusic.volume = 0;

    // Keep iOS Safari AudioContext alive after locking/unlocking or switching tabs
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && wantPlaying && !userMuted && audioCtx && audioCtx.state !== 'running') {
        audioCtx.resume().then(() => {
          if (wantPlaying && !userMuted && !webAudioActive && gaplessBuffer) {
            startWebAudioLoop(0, 400);
          }
          updateAudioLabel();
        }).catch(() => { });
      }
    });

    // Disarm gesture unlock once active or explicitly muted
    const GESTURE_EVENTS = ['pointerdown', 'pointerup', 'click', 'keydown', 'touchstart'];
    const removeGestureHooks = () => {
      GESTURE_EVENTS.forEach(ev => window.removeEventListener(ev, onFirstGesture));
    };
    const onFirstGesture = (e) => {
      if (e.target && e.target.closest && (e.target.closest('#audioControl') || e.target.closest('#audioToggle') || e.target.closest('#gateMute'))) {
        removeGestureHooks();
        return;
      }
      if (!gateClosed) return;
      if (!userMuted) {
        startMusic().then(ok => { if (ok) removeGestureHooks(); });
      } else {
        removeGestureHooks();
      }
    };

    audioToggle.addEventListener('click', () => {
      if (!isMusicPlaying() || userMuted) {
        userMuted = false;
        localStorage.setItem('aetherborn_audio_muted', '0');
        removeGestureHooks();
        startMusic();
      } else {
        userMuted = true;
        localStorage.setItem('aetherborn_audio_muted', '1');
        stopMusic();
      }
    });

    if (audioVolume) {
      audioVolume.addEventListener('input', () => {
        if (fadeRaf) { cancelAnimationFrame(fadeRaf); fadeRaf = null; }
        const pct = Math.max(0, Math.min(100, Number(audioVolume.value) || 0));
        const vol = pct / 100;
        targetVol = vol;
        localStorage.setItem('aetherborn_audio_vol', String(vol));

        if (vol === 0) {
          userMuted = true;
          wantPlaying = false;
          localStorage.setItem('aetherborn_audio_muted', '1');
          stopBufferSource();
          bgMusic.volume = 0;
          bgMusic.muted = true;
          bgMusic.pause();
          updateAudioLabel();
          return;
        }

        userMuted = false;
        wantPlaying = true;
        localStorage.setItem('aetherborn_audio_muted', '0');
        removeGestureHooks();
        if (webAudioActive && audioCtx && gainNode) {
          if (audioCtx.state !== 'running') audioCtx.resume().catch(() => { });
          rampGain(vol, 40);
          updateAudioLabel();
        } else {
          bgMusic.muted = false;
          bgMusic.volume = vol;
          if (bgMusic.paused) {
            startMusic();
          } else {
            updateAudioLabel();
          }
        }
      });
    }

    if (audioVolBtn && audioControl) {
      audioVolBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const open = audioControl.classList.toggle('vol-open');
        audioVolBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (audioControl.classList.contains('vol-open') && !audioControl.contains(e.target)) {
          audioControl.classList.remove('vol-open');
          audioVolBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Triggered synchronously from the ceremonial Entry Gate button (100% browser autoplay compliance!)
    window.__aetherEnterAudio = (withSound) => {
      if (withSound) {
        userMuted = false;
        localStorage.setItem('aetherborn_audio_muted', '0');
        removeGestureHooks();
        startMusic();
      } else {
        userMuted = true;
        localStorage.setItem('aetherborn_audio_muted', '1');
        removeGestureHooks();
        stopMusic();
      }
    };

    if (!userMuted) {
      const attemptAutoStart = () => {
        if (userMuted) return;
        startMusic().then(ok => {
          if (ok) removeGestureHooks();
        });
      };
      GESTURE_EVENTS.forEach(ev => window.addEventListener(ev, onFirstGesture, { passive: true }));
      attemptAutoStart();
      bgMusic.addEventListener('playing', () => {
        if (!userMuted && !webAudioActive && Math.abs(bgMusic.volume - targetVol) > 0.01) fadeVolume(targetVol, 600);
        updateAudioLabel();
        removeGestureHooks();
      });
    }
    updateAudioLabel();
  }

  // Boot!
  applyLang(currentLang);
})();
