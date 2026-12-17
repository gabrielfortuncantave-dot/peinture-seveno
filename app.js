/* Anthony Seveno Peinture : maquette de refonte. En-tête, pied de page et interactions partagés. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  var TEL = '02 97 24 55 79', TEL_HREF = 'tel:+33297245579';
  var MOB = '06 82 61 98 63', MOB_HREF = 'tel:+33682619863';
  var MAIL = 'anthony.seveno@orange.fr';
  var ADDR = "38 rue de Bretagne, 56950 Crac'h";
  // CONFIRM: horaires repris du site actuel (lun-ven 8h-19h). La fiche Google affiche des horaires différents.
  var HOURS = { 1: [8, 19], 2: [8, 19], 3: [8, 19], 4: [8, 19], 5: [8, 19] };

  var ICON = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M4 12h15M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 12H5M11 6l-6 6 6 6"/></svg>',
    tel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"/></svg>'
  };
  window.SEVENO_ICON = ICON;

  var PHOTOS = [
    { f: 'salon-bleu-canard', t: 'Mur bleu canard', d: 'Salle à manger, peinture intérieure', c: 'peinture' },
    { f: 'panoramique-pins', t: 'Panoramique paysage', d: 'Pose de papier peint panoramique, séjour', c: 'papier' },
    { f: 'facade-blanche', t: 'Façade blanche', d: 'Ravalement et peinture extérieure', c: 'facade' },
    { f: 'escalier-1', t: 'Décor floral', d: "Papier peint panoramique en cage d'escalier", c: 'papier' },
    { f: 'salon-vert-foret', t: 'Mur vert forêt', d: 'Salon, peinture intérieure', c: 'peinture' },
    { f: 'panoramique-palmiers', t: 'Panoramique palmeraie', d: 'Pose de papier peint panoramique, chambre', c: 'papier' },
    { f: 'facade-bleue', t: 'Façade bleue', d: 'Ravalement et peinture extérieure', c: 'facade' },
    { f: 'cuisine-sauge', t: 'Vert sauge en cuisine', d: 'Peinture intérieure', c: 'peinture' },
    { f: 'couloir-feuillage', t: 'Feuillage en couloir', d: 'Papier peint et peinture des portes', c: 'papier' },
    { f: 'escalier-2', t: 'Décor floral, détail', d: "Papier peint panoramique en cage d'escalier", c: 'papier' },
    { f: 'salon-sauge-1', t: 'Pièce de vie vert sauge', d: 'Peinture intérieure, murs et plafonds', c: 'peinture' },
    { f: 'porte-verte', t: 'Porte verte', d: 'Peinture de boiseries extérieures', c: 'facade' },
    { f: 'panoramique-pins-nu', t: 'Panoramique paysage', d: 'Le décor juste après la pose', c: 'papier' },
    { f: 'salon-sauge-2', t: 'Pièce de vie vert sauge', d: 'Peinture intérieure', c: 'peinture' },
    { f: 'escalier-3', t: 'Décor floral, palier', d: "Papier peint panoramique en cage d'escalier", c: 'papier' },
    { f: 'devanture', t: 'Notre local', d: "À Crac'h, près d'Auray", c: 'entreprise' },
    { f: 'camionnette', t: 'Sur vos chantiers', d: "Le véhicule de l'entreprise", c: 'entreprise' }
  ];

  // Avis publiés sur PagesJaunes (repris du site actuel) et sur la fiche Google de l'entreprise.
  // CONFIRM: textes repris tels quels, seules l'orthographe et la ponctuation ont été légèrement corrigées.
  var REVIEWS = [
    { q: "Merci à Anthony Seveno, Kévin et toute l'équipe qui s'est occupée du ravalement de notre maison. Travail soigné et chantier rendu propre. L'équipe de professionnels est à l'écoute de son client. Beaucoup de gentillesse de la part de tous, c'est très agréable !", who: 'Avis PagesJaunes', when: 'Novembre 2026' },
    { q: "Équipe compétente et sympathique. Travail minutieux. Délais respectés. Nous pensons déjà aux prochains travaux.", who: 'Martine C., avis Google', when: 'Décembre 2024' },
    { q: "Excellente expérience : travail soigné, équipe professionnelle, agréable et discrète. Je recommande vivement et referai appel à eux sans hésiter.", who: 'Avis PagesJaunes', when: 'Avril 2026' },
    { q: "Les employées d'Anthony m'ont refait ma salle de bain et mon couloir. Travail impeccable et soigné, les filles étaient au top. Je recommande cette entreprise, merci.", who: 'Marine, avis Google', when: 'Février 2024' },
    { q: "Très satisfaits du nettoyage et traitement des façades et pignons de la maison, effectués par une équipe très professionnelle et sympathique. Nous avons apprécié la rigueur et le sérieux mis en œuvre sur le chantier, rendu très propre. Merci.", who: 'Avis PagesJaunes', when: 'Octobre 2025' },
    { q: "Je suis très satisfaite des travaux de ravalement effectués par cette entreprise. L'équipe est dynamique, ponctuelle et efficace. Le travail est rapide et soigné.", who: 'Avis PagesJaunes', when: 'Septembre 2025' },
    { q: "Excellent. Un travail de peinture intérieure et un ravalement parfaits. Un chef d'entreprise et une équipe à l'écoute du client, soucieux de fournir une prestation de qualité et des finitions. Merci.", who: 'Avis PagesJaunes', when: 'Décembre 2024' },
    { q: "Entreprise sérieuse et professionnelle. C'est un plaisir de travailler avec eux.", who: 'Sabrina G., avis Google', when: 'Avril 2023' },
    { q: "Nous avons fait appel à Monsieur Seveno pour une façade. Cet artisan est très bien. Réactif, nous vous le recommandons. Merci à son équipe.", who: 'Avis PagesJaunes', when: 'Mai 2020' }
  ];

  var page = document.body.getAttribute('data-page') || 'index';
  var NAV = [['index', 'index.html', 'Accueil'], ['prestations', 'prestations.html', 'Prestations'], ['realisations', 'realisations.html', 'Réalisations'], ['avis', 'index.html#avis', 'Avis'], ['contact', 'contact.html', 'Contact']];

  /* ---------- en-tête, pied de page ---------- */
  function shell() {
    var head = document.createElement('div');
    head.innerHTML =
      '<div class="demo-strip"><strong>Maquette de démonstration</strong><span class="long"> réalisée par Gabriel Fortun</span>. Ce n\'est pas le site officiel<span class="long"> de l\'entreprise</span>.</div>' +
      '<header class="site-header"><div class="wrap">' +
      '<a class="brand" href="index.html" aria-label="Anthony Seveno Peinture, accueil"><b>Anthony Seveno</b><span>Peinture · Décoration · Ravalement</span></a>' +
      '<nav class="nav" id="nav" aria-label="Navigation principale">' +
      NAV.map(function (n) { return '<a href="' + n[1] + '"' + (n[0] === page ? ' aria-current="page"' : '') + '>' + n[2] + '</a>'; }).join('') +
      '</nav><div class="head-cta"><a class="head-tel" href="' + TEL_HREF + '">' + ICON.tel + TEL + '</a>' +
      '<a class="btn btn-tan" href="contact.html">Devis gratuit</a>' +
      '<button class="burger" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="nav"><i></i></button></div>' +
      '</div></header>';
    while (head.lastChild) document.body.insertBefore(head.lastChild, document.body.firstChild);

    var foot = document.createElement('div');
    foot.innerHTML =
      '<footer class="site-footer"><div class="wrap"><div class="foot-grid">' +
      '<div><img class="foot-logo" src="img/logo.png" alt="Logo Anthony Seveno E.U.R.L., depuis 2008" width="378" height="246" loading="lazy">' +
      '<p>EURL Anthony Seveno Peinture. Peinture intérieure et extérieure, ravalement de façade, revêtements murs et sols, traitement de toitures.</p>' +
      '<p style="margin-top:14px"><span class="badge" data-open></span></p></div>' +
      '<div><h4>Le site</h4><ul>' + NAV.map(function (n) { return '<li><a href="' + n[1] + '">' + n[2] + '</a></li>'; }).join('') + '<li><a href="mentions-legales.html">Mentions légales</a></li></ul></div>' +
      '<div><h4>Prestations</h4><ul><li><a href="prestations.html#interieur">Peinture intérieure</a></li><li><a href="prestations.html#facade">Ravalement de façade</a></li><li><a href="prestations.html#murs">Revêtements muraux</a></li><li><a href="prestations.html#sols">Revêtements de sols</a></li><li><a href="prestations.html#toiture">Traitement de toitures</a></li></ul></div>' +
      '<div><h4>Contact</h4><ul><li><a href="' + TEL_HREF + '">' + TEL + '</a></li><li><a href="' + MOB_HREF + '">' + MOB + '</a></li><li><a href="mailto:' + MAIL + '">' + MAIL + '</a></li><li>' + ADDR + '</li><li>Du lundi au vendredi, 8h à 19h</li></ul></div>' +
      '</div><div class="foot-bottom"><span>© ' + new Date().getFullYear() + ' Anthony Seveno. SIRET 804 249 001 00020.</span><span>Maquette de refonte par Gabriel Fortun. Ce n\'est pas le site officiel.</span></div></div></footer>' +
      '<div class="mbar"><a href="' + TEL_HREF + '">' + ICON.tel + 'Appeler</a><a href="contact.html">' + ICON.doc + 'Devis gratuit</a></div>';
    while (foot.firstChild) document.body.appendChild(foot.firstChild);

    var burger = $('.burger'), nav = $('#nav');
    burger.addEventListener('click', function () {
      var o = nav.classList.toggle('open');
      burger.setAttribute('aria-expanded', o);
    });
    $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { nav.classList.remove('open'); burger.setAttribute('aria-expanded', false); }); });
  }

  /* ---------- ouvert / fermé (heure de Paris) ---------- */
  function parisNow() {
    var p = {};
    new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), h: +p.hour + (+p.minute) / 60 };
  }
  function openBadge() {
    var n = parisNow(), slot = HOURS[n.day], open = !!slot && n.h >= slot[0] && n.h < slot[1], txt;
    if (open) txt = "Ouvert, jusqu'à " + slot[1] + 'h';
    else if (slot && n.h < slot[0]) txt = 'Fermé, ouvre à ' + slot[0] + 'h';
    else { var d = n.day, k = 0; do { d = (d + 1) % 7; k++; } while (!HOURS[d]); txt = 'Fermé, ouvre ' + (k === 1 ? 'demain' : ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'][d]) + ' à ' + HOURS[d][0] + 'h'; }
    $$('[data-open]').forEach(function (b) { b.textContent = txt; b.classList.toggle('open', open); });
    $$('.hours tr[data-day]').forEach(function (tr) { tr.classList.toggle('today', +tr.getAttribute('data-day') === n.day); });
  }

  /* ---------- apparitions ---------- */
  function reveals() {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('.rv, .fan').forEach(function (el) { io.observe(el); });
    var h1 = $('.hero h1');
    if (h1) {
      var i = 0;
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = document.createDocumentFragment();
            n.textContent.split(/(\s+)/).forEach(function (w) {
              if (!w.trim()) { frag.appendChild(document.createTextNode(w)); return; }
              var s = document.createElement('span'); s.className = 'w'; s.textContent = w; s.style.animationDelay = (0.15 + i++ * 0.07) + 's'; frag.appendChild(s);
            });
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1) walk(n);
        });
      })(h1);
    }
  }

  /* ---------- bandeau de réalisations (cartes inclinées en 3D) ---------- */
  function strip() {
    var el = $('#strip'); if (!el) return;
    el.innerHTML = PHOTOS.filter(function (p) { return p.c !== 'entreprise'; }).slice(0, 10).map(function (p) {
      return '<a class="card3d" href="realisations.html"><figure><img src="img/' + p.f + '-s.webp" alt="' + p.t + ' : ' + p.d + '" loading="lazy"></figure><figcaption><b>' + p.t + '</b><span>' + p.d + '</span></figcaption></a>';
    }).join('');
    var fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
    $$('.card3d', el).forEach(function (c) {
      if (!fine) return;
      c.addEventListener('pointermove', function (e) {
        var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        c.style.transform = 'rotateY(' + (x * 14) + 'deg) rotateX(' + (-y * 10) + 'deg) translateZ(18px)';
      });
      c.addEventListener('pointerleave', function () { c.style.transform = ''; });
    });
    var step = function (d) { el.scrollBy({ left: d * Math.min(el.clientWidth * 0.8, 460), behavior: 'smooth' }); };
    var pv = $('#strip-prev'), nx = $('#strip-next');
    if (pv) pv.addEventListener('click', function () { step(-1); });
    if (nx) nx.addEventListener('click', function () { step(1); });
  }

  /* ---------- avis ---------- */
  function reviews() {
    var el = $('#revs'); if (!el) return;
    el.innerHTML = REVIEWS.map(function (r) {
      return '<article class="rev rv"><div class="stars" aria-label="5 sur 5">★★★★★</div><p>' + r.q + '</p><footer><b>' + r.who + '</b><span>' + r.when + '</span></footer></article>';
    }).join('');
  }

  /* ---------- galerie + visionneuse ---------- */
  function gallery() {
    var el = $('#grid'); if (!el) return;
    el.innerHTML = PHOTOS.map(function (p, i) {
      return '<button class="tile" data-c="' + p.c + '" data-i="' + i + '"><img src="img/' + p.f + '-s.webp" alt="' + p.t + ' : ' + p.d + '" loading="lazy"><span><b>' + p.t + '</b>' + p.d + '</span></button>';
    }).join('');
    var lb = document.createElement('div');
    lb.className = 'lightbox'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo agrandie');
    lb.innerHTML = '<img alt=""><p></p><button class="lb-btn lb-close" aria-label="Fermer">' + ICON.close + '</button><button class="lb-btn lb-prev" aria-label="Photo précédente">' + ICON.back + '</button><button class="lb-btn lb-next" aria-label="Photo suivante">' + ICON.arrow + '</button>';
    document.body.appendChild(lb);
    var cur = 0, last = null;
    function visible() { return $$('.tile:not(.hide)', el).map(function (t) { return +t.getAttribute('data-i'); }); }
    function show(i) { cur = i; var p = PHOTOS[i]; $('img', lb).src = 'img/' + p.f + '.webp'; $('img', lb).alt = p.t + ' : ' + p.d; $('p', lb).innerHTML = '<b>' + p.t + '</b>' + p.d; }
    function move(d) { var v = visible(), k = v.indexOf(cur); show(v[(k + d + v.length) % v.length]); }
    function close() { lb.classList.remove('open'); document.body.style.overflow = ''; if (last) last.focus(); }
    el.addEventListener('click', function (e) { var t = e.target.closest('.tile'); if (!t) return; last = t; show(+t.getAttribute('data-i')); lb.classList.add('open'); document.body.style.overflow = 'hidden'; $('.lb-close', lb).focus(); });
    $('.lb-close', lb).addEventListener('click', close);
    $('.lb-prev', lb).addEventListener('click', function () { move(-1); });
    $('.lb-next', lb).addEventListener('click', function () { move(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) { if (!lb.classList.contains('open')) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowLeft') move(-1); if (e.key === 'ArrowRight') move(1); });
    $$('#filters .chip').forEach(function (b) {
      b.addEventListener('click', function () {
        $$('#filters .chip').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        var c = b.getAttribute('data-f');
        $$('.tile', el).forEach(function (t) { t.classList.toggle('hide', c !== 'all' && t.getAttribute('data-c') !== c); });
      });
    });
  }

  /* ---------- calcul de surface ---------- */
  function calc() {
    var f = $('#calc'); if (!f) return;
    var fmt = function (n) { return n.toLocaleString('fr-FR', { maximumFractionDigits: 1 }); };
    function run() {
      var L = Math.max(0, +f.L.value || 0), l = Math.max(0, +f.l.value || 0), h = Math.max(0, +f.h.value || 0), p = Math.max(0, +f.p.value || 0), w = Math.max(0, +f.w.value || 0);
      var brut = 2 * (L + l) * h, open = p * 1.7 + w * 1.5, murs = Math.max(0, brut - open), plaf = L * l;
      $('#o-murs').firstChild.textContent = fmt(murs);
      $('#o-brut').textContent = fmt(brut) + ' m²'; $('#o-open').textContent = fmt(open) + ' m²'; $('#o-plaf').textContent = fmt(plaf) + ' m²'; $('#o-tot').textContent = fmt(murs + plaf) + ' m²';
      return { murs: murs, plaf: plaf };
    }
    f.addEventListener('input', run); run();
    $('#calc-send').addEventListener('click', function (e) {
      var r = run();
      try { sessionStorage.setItem('seveno-surface', 'Murs : ' + fmt(r.murs) + ' m², plafond : ' + fmt(r.plaf) + ' m² (estimation du visiteur)'); } catch (err) {}
    });
  }

  /* ---------- demande de devis ---------- */
  function quote() {
    var f = $('#quote'); if (!f) return;
    try { var s = sessionStorage.getItem('seveno-surface'); if (s) f.surface.value = s; } catch (err) {}
    function bad(el, on) { el.closest('.field').classList.toggle('bad', on); el.setAttribute('aria-invalid', on); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      [['nom', function (v) { return v.trim().length > 1; }], ['tel', function (v) { return v.replace(/\D/g, '').length >= 10; }], ['email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v); }], ['message', function (v) { return v.trim().length > 4; }]].forEach(function (r) {
        var el = f[r[0]], v = r[1](el.value); bad(el, !v); if (!v && ok) { el.focus(); ok = false; }
      });
      var c = $('#consent'); $('#consent-err').style.display = c.checked ? 'none' : 'block';
      if (!c.checked) ok = false;
      if (!ok) return;
      var works = $$('input[name=travaux]:checked', f).map(function (i) { return i.value; });
      var lines = ['Travaux : ' + (works.join(', ') || 'non précisé'), 'Type de projet : ' + (f.projet.value || 'non précisé'), 'Commune : ' + (f.commune.value || 'non précisée'), 'Surface : ' + (f.surface.value || 'non précisée'), 'Période souhaitée : ' + (f.periode.value || 'non précisée'), '', f.nom.value + ' · ' + f.tel.value + ' · ' + f.email.value, '', f.message.value];
      $('#ok-text').textContent = lines.join('\n');
      f.style.display = 'none';
      var p = $('#ok'); p.classList.add('show'); p.setAttribute('tabindex', '-1'); p.focus(); p.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
    $$('input,textarea', f).forEach(function (el) { el.addEventListener('input', function () { if (el.closest('.field')) bad(el, false); }); });
  }

  /* ---------- carte : 50 km autour de Crac'h ---------- */
  function map() {
    var el = $('#map'); if (!el) return;
    var io = new IntersectionObserver(function (es) {
      if (!es[0].isIntersecting) return; io.disconnect();
      var css = document.createElement('link'); css.rel = 'stylesheet'; css.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(css);
      var js = document.createElement('script'); js.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
      js.onload = function () {
        var L = window.L, here = [47.6678, -3.0149];
        var m = L.map(el, { scrollWheelZoom: false, attributionControl: true }).setView(here, 9);
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 16, attribution: '© OpenStreetMap' }).addTo(m);
        var circle = L.circle(here, { radius: 50000, color: '#c9a26b', weight: 1.5, fillColor: '#c9a26b', fillOpacity: 0.12 }).addTo(m);
        L.circleMarker(here, { radius: 7, color: '#fff', weight: 2, fillColor: '#c9a26b', fillOpacity: 1 }).addTo(m).bindTooltip("Anthony Seveno Peinture, Crac'h", { direction: 'top' });
        m.fitBounds(circle.getBounds(), { padding: [10, 10] });
      };
      document.body.appendChild(js);
    }, { rootMargin: '300px' });
    io.observe(el);
  }

  shell(); reviews(); strip(); gallery(); reveals(); calc(); quote(); map(); openBadge();
  setInterval(openBadge, 60000);
})();
