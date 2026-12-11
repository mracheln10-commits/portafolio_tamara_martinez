/* Portafolio de Tamara Martínez: navegación, idioma y efecto de lectura. */
(function () {
  'use strict';

  // Si conectas el formulario a Make (webhook), pega aquí la URL.
  // Vacío = el formulario abre el correo con el mensaje ya escrito.
  var FORM_ENDPOINT = '';
  var EMAIL = 'mrachel.n10@gmail.com';
  var PHONE = '+507 6921-3098';
  var PHONE_LINK = 'tel:+50769213098';
  var LINKEDIN = 'https://www.linkedin.com/in/tamaramart%C3%ADnez/';
  var CV_PDF = 'assets/docs/Tamara_Martinez_CV.pdf';
  var APPS = ['Claude', 'Notion', 'Slack', 'HubSpot', 'Excel', 'Google Sheets', 'Make', 'Power BI', 'Meta Ads', 'The Factory HKA', 'Alegra'];
  var SCREENS = ['home', 'about', 'portfolio', 'notion', 'sheets', 'web', 'contact', 'cv'];
  var CATS = ['notion', 'sheets', 'web'];

  var state = { screen: readHash(), lang: readLang(), aboutP: 0, sent: false, svc: {} };
  var app = document.getElementById('app');
  var topLeft = document.getElementById('topLeft');
  var aboutEl = null, startTop = null, timer = null;

  function readHash() {
    var h = (location.hash || '').replace('#', '');
    return SCREENS.indexOf(h) >= 0 ? h : 'home';
  }
  function readLang() {
    try { var l = localStorage.getItem('lang'); if (l === 'en' || l === 'es') return l; } catch (e) {}
    return (navigator.language || 'es').toLowerCase().indexOf('es') === 0 ? 'es' : 'en';
  }
  function esc(v) {
    return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var ARROW = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="#F5F5F5" stroke-width="1.4" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12v6.5"/></svg>';

  /* ---------- Navegación con historial (deslizar para regresar funciona) ---------- */
  function navigate(screen, push) {
    var prev = state.screen;
    clearInterval(timer);
    state.screen = screen; state.sent = false; state.aboutP = 0; startTop = null;
    if (push && screen !== prev) {
      var url = screen === 'home' ? location.pathname + location.search : '#' + screen;
      history.pushState({ screen: screen, prev: prev }, '', url);
    }
    render();
    window.scrollTo(0, 0);
    if (screen === 'about') setTimeout(startAbout, 80);
  }
  function goBack(parent) {
    if (history.state && history.state.prev === parent) { history.back(); return; }
    navigate(parent, true);
  }
  window.addEventListener('popstate', function (e) {
    navigate((e.state && e.state.screen) || readHash(), false);
  });

  /* ---------- Efecto de lectura en Sobre mí ---------- */
  function measure() {
    if (state.screen !== 'about' || !aboutEl) return;
    var r = aboutEl.getBoundingClientRect();
    if (startTop == null) startTop = r.top;
    var byText = (startTop - r.top) / Math.max(1, r.height * 0.85);
    var de = document.scrollingElement || document.documentElement;
    var max = de.scrollHeight - window.innerHeight;
    var byPage = max > 0 ? de.scrollTop / max : 0;
    var p = Math.max(0, Math.min(1, Math.max(byText, byPage)));
    if (Math.abs(p - state.aboutP) > 0.001) { state.aboutP = p; paintAbout(); }
  }
  function startAbout() {
    clearInterval(timer);
    startTop = null;
    var de = document.scrollingElement || document.documentElement;
    if (de.scrollHeight <= window.innerHeight + 40) {
      timer = setInterval(function () {
        state.aboutP = Math.min(1, state.aboutP + 0.006); paintAbout();
        if (state.aboutP >= 1) clearInterval(timer);
      }, 30);
    } else { measure(); }
  }
  function paintAbout() {
    if (!aboutEl) return;
    var paras = T[state.lang].paras;
    var total = paras.reduce(function (a, x) { return a + x.length; }, 0);
    var left = Math.round(state.aboutP * total);
    var ps = aboutEl.querySelectorAll('p[data-i]');
    paras.forEach(function (text, i) {
      var n = Math.max(0, Math.min(text.length, left)); left -= text.length;
      if (ps[i]) ps[i].innerHTML = '<span class="typed">' + esc(text.slice(0, n)) + '</span><span class="rest">' + esc(text.slice(n)) + '</span>';
    });
  }
  window.addEventListener('scroll', measure, { passive: true });
  window.addEventListener('resize', measure);

  /* ---------- Pantallas ---------- */
  function tile(action, cls, label, extra) {
    return '<button type="button" data-go="' + action + '" class="glass lift card tile ' + cls + '">' + (extra || '') +
      '<span class="tile-row"><span class="ct">' + esc(label) + '</span><span class="glass arrow">' + ARROW + '</span></span></button>';
  }
  function vHome(t) {
    var apps = APPS.concat(APPS).map(function (a) { return '<span class="chip">' + esc(a) + '</span>'; }).join('');
    return '<main class="screen home"><h1>Tamara Martínez</h1><div class="bento">' +
      tile('about', 'g-about', t.about) +
      tile('portfolio', 'g-port between', t.portfolio, '<span class="tease lab" style="line-height:1.6">' + esc(t.tagline) + '</span>') +
      tile('contact', 'g-contact', t.contact) +
      '<div class="photo g-photo"><img src="assets/img/tamara.jpg" alt="Tamara Martínez"></div>' +
      '<div class="glass apps g-apps"><span class="lab">' + esc(t.apps) + '</span><div class="marquee">' + apps + '</div></div>' +
      tile('cv', 'g-cv', t.cv) +
      '</div></main>';
  }
  function vAbout(t) {
    var paras = t.paras.map(function (_, i) { return '<p data-i="' + i + '"></p>'; }).join('');
    var reviews = [
      [t.r1, 'Margarita Prado', 'International Polygraph Center'],
      [t.r2, 'Beatriz Quintero', 'ELS Language Center'],
      [t.r3, 'Santiago Ruiz', 'Total Education Program']
    ].map(function (r) {
      return '<figure class="glass r28 card stack g20" style="justify-content:space-between"><blockquote>“' + esc(r[0]) + '”</blockquote>' +
        '<figcaption class="stack" style="gap:4px"><span style="font-size:15px;font-weight:600">' + esc(r[1]) + '</span><span class="muted" style="font-size:13px">' + esc(r[2]) + '</span></figcaption></figure>';
    }).join('');
    return '<main class="screen stack" style="gap:72px">' +
      '<div class="about-text" id="aboutText"><span class="lab">' + esc(t.about) + '</span>' + paras +
      '<span style="font-size:13px;color:#6A6A6A">' + esc(t.scrollHint) + ' ↓</span></div>' +
      '<section class="portrait"><img src="assets/img/tamara.jpg" alt="Tamara Martínez"></section>' +
      '<section class="stack g20"><h2 style="margin:0;font-size:clamp(28px,3.4vw,40px);font-weight:500;letter-spacing:-.02em">' + esc(t.reviewsTitle) + '</h2>' +
      '<div class="trio">' + reviews + '</div></section></main>';
  }
  function vPortfolio(t) {
    function cat(go, count, name, desc) {
      return '<button type="button" data-go="' + go + '" class="glass lift card tile cat"><span class="lab">' + esc(count) + '</span>' +
        '<span class="stack" style="gap:10px"><span class="name">' + esc(name) + '</span><span class="muted" style="font-size:15px;line-height:1.5">' + esc(desc) + '</span></span>' +
        '<span style="display:flex;justify-content:flex-end">' + ARROW + '</span></button>';
    }
    return '<main class="screen mt"><h2 class="h2" style="margin-bottom:28px">' + esc(t.portfolio) + '</h2><div class="trio">' +
      cat('notion', t.ex7, 'Notion', t.notionDesc) + cat('sheets', t.ex2, 'Google Sheets', t.sheetsDesc) + cat('web', t.ex3, t.webTitle, t.webDesc) +
      '</div></main>';
  }
  function mini(label, text, result) {
    return '<div class="stack g8"><span class="lab' + (result ? ' strong' : '') + '">' + esc(label) + '</span><p class="tx">' + esc(text) + '</p></div>';
  }
  function vNotion(t, c) {
    function group(num, title, cases) {
      return '<section class="stack g24"><div class="row-title"><span class="lab">' + num + '</span><h3 class="h3">' + esc(title) + '</h3></div>' +
        cases.map(function (k) {
          return '<article class="glass r28 case"><div class="stack g8"><span style="font-size:22px;font-weight:600">' + esc(k.title) + '</span>' +
            '<span class="muted" style="font-size:17px;line-height:1.5">' + esc(k.hook) + '</span></div>' +
            '<img class="shot" src="' + k.img + '" alt="' + esc(k.alt) + '" loading="lazy">' +
            '<div class="trio">' + mini(t.lProblem, k.p) + mini(t.lSolution, k.s) + mini(t.lResult, k.r, true) + '</div>' +
            '<a class="btn" href="' + k.link + '" target="_blank" rel="noopener">' + esc(t.notionLink) + ' ↗</a></article>';
        }).join('') + '</section>';
    }
    var others = c.others.map(function (o) {
      return '<article class="glass r22 other"><img src="' + o.img + '" alt="' + esc(o.alt) + '" loading="lazy">' +
        '<div class="stack g8" style="padding:0 8px 10px"><span style="font-size:19px;font-weight:600">' + esc(o.title) + '</span>' +
        '<span class="muted" style="font-size:15px;line-height:1.5">' + esc(o.hook) + '</span><p class="tx" style="font-size:15px">' + esc(o.text) + '</p>' +
        '<a class="btn ghost" style="margin-top:6px" href="' + o.link + '" target="_blank" rel="noopener">' + esc(t.notionLink) + ' ↗</a></div></article>';
    }).join('');
    return '<main class="screen mt stack g64"><h2 class="h2">' + esc(t.notionTitle) + '</h2>' +
      group('01', 'CRMs', c.crms) + group('02', state.lang === 'es' ? 'Finanzas' : 'Finances', c.fin) +
      '<section class="stack g24"><div class="row-title"><span class="lab">03</span><h3 class="h3">' + esc(t.n3Title) + '</h3></div><div class="trio">' + others + '</div></section>' +
      '<a class="btn" href="https://app.notion.com/p/Proyectos-3f70729210af8089b843f7a1bfa21aa9" target="_blank" rel="noopener">' + esc(t.allNotion) + ' ↗</a></main>';
  }
  function vSheets(t, c) {
    return '<main class="screen mt stack g64"><h2 class="h2">' + esc(t.sheetsTitle) + '</h2>' +
      c.sheets.map(function (k) {
        return '<section class="stack g24"><div class="row-title"><span class="lab">' + k.num + '</span><h3 class="h3">' + esc(k.title) + '</h3></div>' +
          '<article class="glass r28 case"><span class="muted" style="font-size:19px;line-height:1.5">' + esc(k.hook) + '</span>' +
          '<img class="shot" src="' + k.img + '" alt="' + esc(k.alt) + '" loading="lazy">' +
          '<div class="trio">' + mini(t.lProblem, k.p) + mini(t.lHow, k.h) + mini(t.lSolution, k.s, true) + '</div>' +
          '<div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="' + k.sheet + '" target="_blank" rel="noopener">' + esc(t.sheetLink) + ' ↗</a>' +
          '<a class="btn ghost" href="' + k.code + '" target="_blank" rel="noopener">' + esc(t.code) + ' ↗</a></div></article></section>';
      }).join('') + '</main>';
  }
  function glassMini(label, text) {
    return '<div class="glass mini"><span class="lab">' + esc(label) + '</span><p class="tx">' + esc(text) + '</p></div>';
  }
  function vWeb(t) {
    return '<main class="screen mt stack g64"><div class="stack g16"><h2 class="h2">' + esc(t.webTitle) + '</h2><p class="tx muted" style="max-width:760px">' + esc(t.webIntro) + '</p></div>' +
      '<section class="stack g20"><span class="lab">01</span><h3 class="h3">' + esc(t.w1Title) + '</h3>' +
      '<img class="shot" style="border-radius:22px" src="assets/img/areia-web.png" alt="Inicio de la página web de Areia" loading="lazy">' +
      '<div class="trio">' + glassMini(t.lIdea, t.w1Idea) + glassMini(t.lStructure, t.w1Structure) + glassMini(t.lWhy, t.w1Why) + '</div>' +
      '<p class="tx" style="max-width:760px">' + esc(t.w1Pages) + '</p>' +
      '<p class="tx muted" style="max-width:760px">' + esc(t.makeNote) + '</p>' +
      '<a class="btn" href="https://areia-web.vercel.app/" target="_blank" rel="noopener">' + esc(t.visit) + ' ↗</a></section>' +
      '<section class="stack g20"><span class="lab">02</span><h3 class="h3">' + esc(t.w2Title) + '</h3>' +
      '<div class="duo" style="align-items:center"><img src="assets/img/areia-portafolio.png" alt="Portada del portafolio de Areia" loading="lazy" style="width:min(100%,360px);justify-self:center;display:block;border-radius:28px;border:1px solid rgba(255,255,255,.1)">' +
      '<div class="stack g16">' + glassMini(t.lIdea, t.w2Idea) + glassMini(t.lStructure, t.w2Structure) + glassMini(t.lWhy, t.w2Why) +
      '<a class="btn" href="https://areia-web.vercel.app/portafolio/" target="_blank" rel="noopener">' + esc(t.visit) + ' ↗</a></div></div></section>' +
      '<section class="stack g20"><span class="lab">03</span><h3 class="h3">' + esc(t.w3Title) + '</h3>' +
      '<img class="shot" style="border-radius:22px" src="assets/img/este-portafolio.png" alt="Inicio de este portafolio" loading="lazy">' +
      '<div class="stack g8" style="max-width:760px"><span style="font-size:22px;font-weight:600">' + esc(t.w3Hook) + '</span><p class="tx muted">' + esc(t.w3Text) + '</p></div></section></main>';
  }
  function catNav(t) {
    var i = CATS.indexOf(state.screen);
    var label = { notion: 'Notion', sheets: 'Google Sheets', web: t.webTitle };
    var prev = CATS[(i + 2) % 3], next = CATS[(i + 1) % 3];
    return '<nav class="catnav"><p class="note">' + esc(t.note) + '</p><div>' +
      '<button type="button" data-go="' + prev + '" class="glass lift pill">← ' + esc(label[prev]) + '</button>' +
      '<button type="button" data-go="' + next + '" class="glass lift pill">' + esc(label[next]) + ' →</button></div></nav>';
  }
  function vContact(t) {
    var svc = t.svc.map(function (s, i) {
      return '<button type="button" data-svc="' + i + '" aria-pressed="' + (!!state.svc[i]) + '">' + esc(s) + '</button>';
    }).join('');
    var form = state.sent ? '<p style="margin:0;padding:40px 0;font-size:22px;line-height:1.4">' + esc(t.sentMsg) + '</p>' :
      '<fieldset><legend>' + esc(t.svcLabel) + '</legend><div class="svc">' + svc + '</div></fieldset>' +
      '<div class="fields"><label>' + esc(t.fName) + '<input required name="name" type="text" autocomplete="name"></label>' +
      '<label>' + esc(t.fEmail) + '<input required name="email" type="email" autocomplete="email"></label></div>' +
      '<label>' + esc(t.fCompany) + '<input name="company" type="text" autocomplete="organization"></label>' +
      '<label>' + esc(t.fMsg) + '<textarea required name="message" rows="3"></textarea></label>' +
      '<button type="submit" class="btn">' + esc(t.send) + '</button>';
    return '<main class="screen duo" style="margin-top:24px;align-items:start">' +
      '<div class="stack g16" style="padding-top:12px"><h2 class="h2" style="font-size:clamp(36px,4.6vw,64px)">' + esc(t.contactTitle) + '</h2>' +
      '<p class="muted" style="margin:0;font-size:18px;line-height:1.55;max-width:420px">' + esc(t.contactSub) + '</p>' +
      '<div class="contact-links"><a href="mailto:' + EMAIL + '">' + EMAIL + '</a><a href="' + PHONE_LINK + '">' + PHONE + '</a>' +
      '<a href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn ↗</a></div></div>' +
      '<form id="contactForm" class="glass r28 stack g12" style="padding:24px">' + form + '</form></main>';
  }
  function vCv(t, cv) {
    var jobs = cv.jobs.slice(0, 3).map(function (j) {
      var groups = j.groups.map(function (g) {
        return '<div class="stack g8">' + (g.title ? '<span style="font-size:13px;font-weight:700;color:#A0A0A0">' + esc(g.title) + '</span>' : '') +
          '<ul class="list">' + g.items.map(function (it) { return '<li>' + esc(it) + '</li>'; }).join('') + '</ul></div>';
      }).join('');
      return '<div class="cvrow"><div class="stack" style="gap:4px"><span style="font-size:15px;font-weight:600">' + esc(j.company) + '</span>' +
        '<span class="muted" style="font-size:13px;line-height:1.5">' + esc(j.meta) + '</span></div>' +
        '<div class="stack" style="gap:14px"><span style="font-size:19px;font-weight:700;line-height:1.3">' + esc(j.role) + '</span>' + groups + '</div></div>';
    }).join('');
    return '<main class="screen duo" style="margin-top:36px;align-items:start">' +
      '<div class="stack g20" style="padding-top:12px"><h2 class="h2">' + esc(t.cvTitle) + '</h2>' +
      '<p class="muted" style="margin:0;font-size:18px;line-height:1.55;max-width:420px">' + esc(t.cvSub) + '</p>' +
      '<a class="btn" href="' + CV_PDF + '" download="Tamara_Martinez_CV.pdf">' + esc(t.download) + ' ↓</a></div>' +
      '<div class="glass r28" style="padding:16px"><img src="assets/img/cv-preview.png" alt="Vista previa del CV de Tamara Martínez" style="width:100%;display:block;border-radius:18px"></div>' +
      '<section class="cvfull"><div class="stack" style="gap:10px"><span style="font-size:clamp(32px,4vw,52px);font-weight:500;letter-spacing:-.03em;line-height:1">Tamara Martínez</span>' +
      '<span class="muted" style="font-size:15px;line-height:1.5">' + esc(cv.contact) + '</span></div>' +
      '<div class="cvrow"><span class="lab">' + esc(cv.hExp) + '</span><span></span></div>' + jobs + '</section></main>';
  }

  /* ---------- Render ---------- */
  function render() {
    var L = state.lang, t = T[L], s = state.screen;
    document.documentElement.lang = L;
    var isCat = CATS.indexOf(s) >= 0;
    topLeft.innerHTML = s === 'home' ? '<span class="role">' + esc(t.role) + '</span>' :
      '<button type="button" id="backBtn" class="glass pill">← ' + esc(isCat ? t.back : t.home) + '</button>';
    document.querySelectorAll('[data-lang]').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-lang') === L); });
    var html = '';
    if (s === 'home') html = vHome(t);
    else if (s === 'about') html = vAbout(t);
    else if (s === 'portfolio') html = vPortfolio(t);
    else if (s === 'notion') html = vNotion(t, C[L]);
    else if (s === 'sheets') html = vSheets(t, C[L]);
    else if (s === 'web') html = vWeb(t);
    else if (s === 'contact') html = vContact(t);
    else if (s === 'cv') html = vCv(t, CV[L]);
    if (isCat) html += catNav(t);
    app.innerHTML = html;
    aboutEl = document.getElementById('aboutText');
    if (aboutEl) paintAbout();
  }

  /* ---------- Eventos ---------- */
  document.addEventListener('click', function (e) {
    var go = e.target.closest('[data-go]');
    if (go) { navigate(go.getAttribute('data-go'), true); return; }
    if (e.target.closest('#backBtn')) { goBack(CATS.indexOf(state.screen) >= 0 ? 'portfolio' : 'home'); return; }
    var lang = e.target.closest('[data-lang]');
    if (lang) {
      state.lang = lang.getAttribute('data-lang');
      try { localStorage.setItem('lang', state.lang); } catch (err) {}
      render(); return;
    }
    var sv = e.target.closest('[data-svc]');
    if (sv) {
      var i = sv.getAttribute('data-svc'); state.svc[i] = !state.svc[i];
      sv.setAttribute('aria-pressed', String(!!state.svc[i]));
    }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id !== 'contactForm') return;
    e.preventDefault();
    var f = e.target, t = T[state.lang];
    var services = t.svc.filter(function (_, i) { return state.svc[i]; });
    var data = { name: f.name.value, email: f.email.value, company: f.company.value, message: f.message.value, services: services, lang: state.lang };
    function done() { state.sent = true; render(); }
    if (FORM_ENDPOINT) {
      fetch(FORM_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) })
        .then(done).catch(done);
    } else {
      var body = data.message + '\n\n' + (services.length ? 'Servicios: ' + services.join(', ') + '\n' : '') +
        data.name + (data.company ? ' · ' + data.company : '') + '\n' + data.email;
      window.location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Portafolio · ' + data.name) + '&body=' + encodeURIComponent(body);
      done();
    }
  });

  history.replaceState({ screen: state.screen }, '', location.href);
  render();
  if (state.screen === 'about') setTimeout(startAbout, 80);
})();
