/* varenne · barra superior: buscador (solo Ops), índice del menú con teclado (números, flechas, Esc) y cierre con Esc. */
(function () {
  function norm(s) { return (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function filter(inp) {
    var box = inp.closest('.gs'); if (!box) return;
    var q = norm(inp.value).trim(), n = 0;
    box.querySelectorAll('.gr').forEach(function (a) {
      var ok = !q || norm(a.textContent + ' ' + (a.getAttribute('data-k') || '')).indexOf(q) >= 0;
      a.hidden = !ok; if (ok) n++;
    });
    box.querySelectorAll('.gh').forEach(function (h) {
      var any = false, el = h.nextElementSibling;
      while (el && el.classList.contains('gr')) { if (!el.hidden) any = true; el = el.nextElementSibling; }
      h.hidden = !any;
    });
    var none = box.querySelector('.gnone'); if (none) none.hidden = n > 0;
  }
  document.addEventListener('input', function (e) {
    if (e.target && e.target.matches && e.target.matches('.gs .gq')) filter(e.target);
  });

  /* el punto de pestañas y segmentados: mide la opción activa y deja el resultado en dos variables CSS */
  var VK_SEL = '.tabs,.seg,.ctabs';
  function vkTrace(el) {
    var on = el.querySelector('[aria-selected="true"],[aria-pressed="true"]');
    if (!on || !on.getBoundingClientRect().width) return;
    /* primero el modo con anchos naturales, después se mide (si no, la medida queda vieja) */
    if (!el.classList.contains('vk-js')) el.classList.add('vk-js');
    var r = on.getBoundingClientRect(), c = el.getBoundingClientRect();
    var tx = (r.left - c.left).toFixed(1) + 'px', tw = r.width.toFixed(1) + 'px';
    if (el.style.getPropertyValue('--tx') !== tx) el.style.setProperty('--tx', tx);
    if (el.style.getPropertyValue('--tw') !== tw) el.style.setProperty('--tw', tw);
  }
  function vkAll() { var l = document.querySelectorAll(VK_SEL); for (var i = 0; i < l.length; i++) vkTrace(l[i]); }
  function vkStart() {
    vkAll();
    if (window.MutationObserver) new MutationObserver(vkAll).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-selected', 'aria-pressed'] });
    window.addEventListener('resize', vkAll);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(vkAll);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', vkStart); else vkStart();
  function rows() { return Array.prototype.slice.call(document.querySelectorAll('.vk .vk-r')); }
  function openMenu(tgl, focusRow) {
    tgl.checked = true;
    if (focusRow) { var cur = document.querySelector('.vk .vk-r.cur') || rows()[0]; if (cur) setTimeout(function () { cur.focus(); }, 30); }
  }
  function closeMenu(tgl) { tgl.checked = false; var gv = document.querySelector('.gv'); if (gv && document.activeElement && document.activeElement.closest && document.activeElement.closest('.vk')) gv.focus(); }
  document.addEventListener('keydown', function (e) {
    var tgl = document.getElementById('gmt');
    var ae = document.activeElement || {};
    var typing = /^(TEXTAREA|SELECT)$/.test(ae.tagName || '') || (ae.tagName === 'INPUT' && ae.id !== 'gmt');
    /* panel de alcance: flechas entre filas, pestañas con flechas o 1 a 4, ⌘ Enter aplica, / busca */
    var pnl = document.querySelector('.asd:not(.au)');
    if (pnl && !pnl.classList.contains('is-out')) {
      var qin = pnl.querySelector('.as-q');
      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') { var ap = pnl.querySelector('.asd-ap'); if (ap && ap.getAttribute('aria-disabled') !== 'true') { e.preventDefault(); ap.click(); } return; }
      if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if (qin) qin.focus(); return; }
      if (!e.metaKey && !e.ctrlKey && !e.altKey) {
        var items = Array.prototype.slice.call(pnl.querySelectorAll('.asd-main .asd-r, .asd-main .asd-rb'));
        var tabs = Array.prototype.slice.call(pnl.querySelectorAll('.asd-tabs .tab'));
        var cur = document.activeElement, ix = items.indexOf(cur), tx = tabs.indexOf(cur);
        if (e.key === '/' && !typing) { e.preventDefault(); if (qin) qin.focus(); return; }
        if (/^[1-4]$/.test(e.key) && !typing && tabs[+e.key - 1]) { e.preventDefault(); tabs[+e.key - 1].click(); return; }
        if (tx >= 0 && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); var nt = tabs[(tx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length]; nt.focus(); nt.click(); return; }
        if ((cur === qin || tx >= 0) && e.key === 'ArrowDown' && items.length) { e.preventDefault(); items[0].focus(); return; }
        if (ix >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End')) {
          e.preventDefault();
          if (e.key === 'ArrowUp' && ix === 0) { if (qin) qin.focus(); return; }
          var ni = e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : Math.min(items.length - 1, Math.max(0, ix + (e.key === 'ArrowDown' ? 1 : -1)));
          items[ni].focus(); return;
        }
      }
    }
    /* auditoría de una cartera: flechas entre grupos y posiciones, → y ← abren o cierran un grupo, D y P cambian el linaje */
    var aup = document.querySelector('.au');
    if (aup && !aup.classList.contains('is-out') && !e.metaKey && !e.ctrlKey && !e.altKey) {
      var ai = Array.prototype.slice.call(aup.querySelectorAll('.au-gh, .au-r')).filter(function (x) { return x.offsetParent !== null; }).map(function (x, i) { return [x, i]; }).sort(function (a, b) { return ((+a[0].style.order || 0) - (+b[0].style.order || 0)) || (a[1] - b[1]); }).map(function (x) { return x[0]; }), ac = document.activeElement, ax = ai.indexOf(ac);
      if (ax >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End')) {
        e.preventDefault();
        var an = e.key === 'Home' ? 0 : e.key === 'End' ? ai.length - 1 : Math.min(ai.length - 1, Math.max(0, ax + (e.key === 'ArrowDown' ? 1 : -1)));
        ai[an].focus(); if (ai[an].scrollIntoView) ai[an].scrollIntoView({ block: 'nearest' }); return;
      }
      if (ax >= 0 && ac.classList.contains('au-gh') && ((e.key === 'ArrowRight' && ac.getAttribute('aria-expanded') === 'false') || (e.key === 'ArrowLeft' && ac.getAttribute('aria-expanded') === 'true'))) { e.preventDefault(); ac.click(); return; }
      var atabs = aup.querySelectorAll('.au-rt .seg button');
      if (!typing && (e.key === 'd' || e.key === 'D') && atabs[0]) { e.preventDefault(); atabs[0].click(); return; }
      if (!typing && (e.key === 'p' || e.key === 'P') && atabs[1]) { e.preventDefault(); atabs[1].click(); return; }
    }
    /* la palabra varenne se abre con Enter o espacio */
    if (tgl && (e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.classList && document.activeElement.classList.contains('gv')) {
      e.preventDefault(); if (tgl.checked) closeMenu(tgl); else openMenu(tgl, true); return;
    }
    /* menú abierto: un número abre la opción, las flechas recorren el índice */
    if (tgl && tgl.checked && !e.metaKey && !e.ctrlKey && !e.altKey && !typing) {
      if (/^[1-9]$/.test(e.key)) {
        var t = document.querySelector('.vk [data-n="' + e.key + '"]');
        if (t) { e.preventDefault(); t.click(); return; }
      }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Home' || e.key === 'End') {
        var rs = rows(); if (rs.length) {
          e.preventDefault();
          var i = rs.indexOf(document.activeElement), n = rs.length;
          if (e.key === 'Home') i = 0; else if (e.key === 'End') i = n - 1;
          else if (i < 0) i = (e.key === 'ArrowDown') ? Math.max(0, rs.indexOf(document.querySelector('.vk .vk-r.cur'))) : n - 1;
          else i = (i + (e.key === 'ArrowDown' ? 1 : -1) + n) % n;
          rs[i].focus(); return;
        }
      }
    }
    if (e.key === 'Escape') {
      if (tgl && tgl.checked) { closeMenu(tgl); return; }
      var dv = document.querySelector('.gdveil'); if (dv) { dv.click(); return; }
      var dr = document.querySelector('.dv'); if (dr && !typing) { dr.click(); return; }
    }
    var inp = document.querySelector('.gs .gq');
    if (!inp) return;
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); inp.focus(); return; }
    if (e.key === '/' && !typing) { e.preventDefault(); inp.focus(); return; }
    if (document.activeElement === inp) {
      if (e.key === 'Escape') { inp.value = ''; filter(inp); inp.blur(); }
      if (e.key === 'Enter') { var first = inp.closest('.gs').querySelector('.gr:not([hidden])'); if (first) { e.preventDefault(); first.click(); } }
    }
  });
})();

/* Ask varenne (solo espacio del equipo): pantalla completa con fondo de paisaje desenfocado, saludo y una barra de pregunta.
   Vive fuera del árbol de la página para que no se pierda al redibujar. Responde las preguntas sugeridas con datos de ejemplo
   del 30 nov 2026 y dice en qué pantalla está cada cifra; no calcula ni decide. */
(function () {
  var ASK = [
    { q: '¿Qué tengo pendiente hoy?', a: 'Tienes 7 casos abiertos en 5 cartolas. Lo más urgente: el código X29 de Andes Custodia bloquea el D+0 de Altamira a las 10:00, y la misma clave resuelve también el cargo de ACC-6050. Después vienen CFIRENTAPRIV-B (activo nuevo) y la caja de ACC-6050 (+450 CLP), ambos antes de las 10:30.', s: 'Proceso del día · Casuísticas', h: 'Proceso.dc.html' },
    { q: '¿Llego a la meta de las 12:00?', a: 'Llevas 22 de 36 cartolas liberadas y vas 7 sobre el ritmo parejo. El riesgo está en Beltrán: 4 cartolas de ACC-1863 esperan los saldos de Atlas Global Custody del fin de semana, con corte a las 11:30.', s: 'Mi día · Ritmo de liberación', h: 'Main.dc.html' },
    { q: '¿Qué archivos no han llegado?', a: 'Falta Atlas Global Custody · saldos de Beltrán: debía llegar a las 08:30 y el corte es a las 10:30. Andes Custodia · saldos llegó 87 minutos tarde, a las 09:12, y ya se está procesando. El resto llegó a tiempo.', s: 'Flujo de ingesta · Archivos esperados', h: 'Flujo.dc.html' },
    { q: '¿Por qué no cuadra ACC-1863?', a: 'A la caja de Atlas Global Custody le faltan 2.000 CLP frente a lo que informa el custodio. Lo más probable es un cargo de comisión que vendrá en el archivo de saldos que aún no llega. La cartola sigue incompleta hasta recibirlo.', s: 'Conciliación · ACC-1863', h: 'Conciliacion.dc.html' },
    { q: '¿Qué excepciones de QA retienen cartolas?', a: 'Hay 12 excepciones abiertas: 4 de precios, 4 de rentabilidades y 4 de posiciones. Las que más pesan son el precio de CFINRENTA (+7,1 % en el día) y el salto de rentabilidad de ACC-1031, que se explica por el aporte X29 todavía sin equivalencia.', s: 'QA · precios, rentabilidades y posiciones', h: 'QA.dc.html' }
  ];
  var EMPTY = 'En el piloto respondo solo las preguntas sugeridas. En el producto, Ask varenne lee las mismas fuentes que ves en pantalla y cita cada cifra; no calcula ni decide por ti.';
  var css = [
    '[data-ask-root][hidden]{display:none!important}',
    '.ak{position:fixed;inset:0;z-index:90;display:grid;grid-template-rows:auto 1fr;overflow:hidden;color:#fff;font-family:var(--font-sans,"Google Sans",system-ui,sans-serif);background:var(--p-d-1) url(./ask-bg.jpg) center/cover no-repeat;animation:ak-in var(--m-slow) cubic-bezier(.2,0,0,1)}',
    '.ak::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 45%,rgba(20,16,28,.05),rgba(20,16,28,.45) 75%);pointer-events:none}',
    '@keyframes ak-in{from{opacity:0}to{opacity:1}}',
    '.ak-top{position:relative;display:flex;justify-content:space-between;align-items:center;padding:16px 20px}',
    '.ak-top img{height:20px;filter:brightness(0) invert(1);opacity:.9}',
    '.ak-x{width:40px;height:40px;border:0;border-radius:20px;background:rgba(255,255,255,.14);color:#fff;cursor:pointer;display:grid;place-items:center;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}',
    '.ak-x:hover{background:rgba(255,255,255,.24)}.ak-x svg{width:20px;height:20px;stroke:currentColor;stroke-width:1.6;fill:none;stroke-linecap:round}',
    '.ak-main{position:relative;display:grid;justify-items:center;align-content:center;gap:28px;padding:0 16px 8vh;min-height:0;transition:all var(--m-slow)}',
    '.ak.has .ak-main{align-content:end;padding-bottom:5vh}',
    '.ak-h{margin:0;font:400 clamp(40px,6vw,76px)/1.05 var(--font-sans,"Google Sans",system-ui,sans-serif);letter-spacing:-.03em;text-shadow:0 2px 24px rgba(0,0,0,.18);transition:font-size var(--m-slow)}',
    '.ak.has .ak-h{font-size:28px;letter-spacing:-.01em}',
    '.ak-th{display:none;width:min(760px,100%);max-height:52vh;overflow:auto;gap:18px;padding:4px 4px 8px;scrollbar-width:thin}',
    '.ak.has .ak-th{display:grid}',
    '.ak-q{justify-self:end;max-width:80%;padding:10px 16px;border-radius:18px 18px 4px 18px;background:rgba(255,255,255,.22);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);font:400 15px/1.45 var(--font-sans,"Google Sans",system-ui,sans-serif)}',
    '.ak-a{display:grid;gap:10px;padding:16px 18px;border-radius:18px;background:rgba(20,18,28,.42);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12)}',
    '.ak-a p{margin:0;font:400 15px/1.6 var(--font-sans,"Google Sans",system-ui,sans-serif);color:rgba(255,255,255,.95)}',
    '.ak-a span{font:400 12px/1.4 var(--font-sans,"Google Sans",system-ui,sans-serif);color:rgba(255,255,255,.7)}.ak-a a{color:#fff;text-decoration:underline;text-underline-offset:2px}',
    '.ak-bar{position:relative;display:flex;align-items:center;gap:8px;width:min(680px,100%);height:64px;padding:0 10px 0 26px;box-sizing:border-box;border-radius:32px;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(255,255,255,.38),0 10px 40px rgba(0,0,0,.18);backdrop-filter:blur(22px) saturate(1.2);-webkit-backdrop-filter:blur(22px) saturate(1.2)}',
    '.ak-bar:focus-within{box-shadow:inset 0 0 0 1px rgba(255,255,255,.7),0 10px 40px rgba(0,0,0,.22)}',
    '.ak-bar input{flex:1;min-width:0;height:100%;border:0;background:transparent;color:#fff;font:400 17px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);outline:none}',
    '.ak-bar input::placeholder{color:rgba(255,255,255,.72)}',
    '.ak-b{flex:none;width:44px;height:44px;border:0;border-radius:22px;background:rgba(255,255,255,.16);color:#fff;cursor:pointer;display:grid;place-items:center;transition:background var(--m-fast)}',
    '.ak-b:hover{background:rgba(255,255,255,.28)}.ak-b:disabled{opacity:.5;cursor:default}',
    '.ak-b svg{width:20px;height:20px;stroke:currentColor;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round}',
    '.ak-b.on{background:#fff;color:var(--p-ac-lavanda);animation:ak-p 1.4s ease-in-out infinite}@keyframes ak-p{0%,100%{box-shadow:0 0 0 0 rgba(255,255,255,.5)}50%{box-shadow:0 0 0 8px rgba(255,255,255,0)}}',
    '.ak-hint{margin-top:-16px;font:400 12px/1.4 var(--font-sans,"Google Sans",system-ui,sans-serif);color:rgba(255,255,255,.66)}',
    '.ak-ex{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;width:min(760px,100%)}',
    '.ak-ex button{height:34px;padding:0 14px;border:0;border-radius:17px;background:rgba(255,255,255,.12);box-shadow:inset 0 0 0 1px rgba(255,255,255,.22);color:#fff;font:400 13px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);cursor:pointer;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}',
    '.ak-ex button:hover{background:rgba(255,255,255,.24)}',
    '.ak.has .ak-ex{display:none}',
    '@media (prefers-reduced-motion:reduce){.ak,.ak-b.on{animation:none}}'
  ].join('\n');
  var st = null, rec = null;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function who() { var g = document.querySelector('.gav .gl'), l = g ? (g.getAttribute('aria-label') || '') : ''; var n = l.split('·')[0].trim(); return n || ''; }
  var IC = {
    x: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"></path></svg>',
    mic: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="7.5" y="3" width="5" height="9" rx="2.5"></rect><path d="M5 9.5a5 5 0 0 0 10 0M10 14.5V17"></path></svg>',
    up: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 15.5v-11M5.5 9L10 4.5 14.5 9"></path></svg>'
  };
  function build() {
    var s0 = document.createElement('style'); s0.setAttribute('data-ask', '1'); s0.textContent = css; document.head.appendChild(s0);
    var root = document.createElement('div'); root.setAttribute('data-ask-root', '1');
    var n = who();
    root.innerHTML = '<div class="ak" role="dialog" aria-modal="true" aria-label="Ask varenne">' +
      '<div class="ak-top"><img src="./wordmark.svg" alt="varenne"><button class="ak-x" type="button" aria-label="Cerrar" data-ask-close="1">' + IC.x + '</button></div>' +
      '<div class="ak-main"><h2 class="ak-h">Hola' + (n ? ', ' + esc(n) : '') + '.</h2>' +
      '<div class="ak-th" aria-live="polite"></div>' +
      '<form class="ak-bar" data-ask-form="1"><input type="text" aria-label="Pregunta a varenne" placeholder="Pregunta a varenne" autocomplete="off"><button class="ak-b" type="button" aria-label="Hablar" title="Hablar" data-ask-mic="1">' + IC.mic + '</button><button class="ak-b" type="submit" aria-label="Enviar" title="Enviar">' + IC.up + '</button></form>' +
      '<div class="ak-hint" data-ask-hint="1">Escribe o habla. varenne prepara; la decisión es tuya.</div>' +
      '<div class="ak-ex" role="group" aria-label="Preguntas sugeridas"></div></div></div>';
    document.body.appendChild(root);
    var ex = root.querySelector('.ak-ex');
    ASK.forEach(function (it, i) { var b = document.createElement('button'); b.type = 'button'; b.textContent = it.q; b.setAttribute('data-ask-i', i); ex.appendChild(b); });
    st = root;
  }
  function say(q, it) {
    var ak = st.querySelector('.ak'), th = st.querySelector('.ak-th');
    ak.classList.add('has');
    th.insertAdjacentHTML('beforeend', '<div class="ak-q">' + esc(q) + '</div><div class="ak-a"><p>' + esc(it ? it.a : EMPTY) + '</p>' + (it ? '<span>Dónde verlo: <a href="' + it.h + '">' + esc(it.s) + '</a> · datos de ejemplo del 22 sep 2026</span>' : '') + '</div>');
    th.scrollTop = th.scrollHeight;
  }
  function match(v) {
    var n = v.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), hit = null;
    ASK.forEach(function (it) { var w = it.q.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[¿?]/g, '').split(' ').filter(function (x) { return x.length > 3; }); var k = w.filter(function (x) { return n.indexOf(x) >= 0; }).length; if (k >= 2 && !hit) hit = it; });
    return hit;
  }
  function send() { var inp = st.querySelector('.ak-bar input'), v = (inp.value || '').trim(); if (!v) return; say(v, match(v)); inp.value = ''; }
  function open() { if (!st) build(); st.hidden = false; var t = st.querySelector('.ak-bar input'); setTimeout(function () { if (t) t.focus(); }, 30); }
  function close() { if (st) st.hidden = true; if (rec) try { rec.stop(); } catch (e) { } }
  function mic(btn) {
    var hint = st.querySelector('[data-ask-hint]'), SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { hint.textContent = 'Este navegador no permite dictar; escribe tu pregunta.'; return; }
    if (rec) { try { rec.stop(); } catch (e) { } return; }
    rec = new SR(); rec.lang = 'es-CL'; rec.interimResults = true;
    var inp = st.querySelector('.ak-bar input');
    btn.classList.add('on'); hint.textContent = 'Te escucho…';
    rec.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; inp.value = t; };
    rec.onend = function () { btn.classList.remove('on'); hint.textContent = 'Escribe o habla. varenne prepara; la decisión es tuya.'; rec = null; if ((inp.value || '').trim()) send(); };
    rec.onerror = function () { hint.textContent = 'No pude escucharte; intenta de nuevo o escribe.'; };
    try { rec.start(); } catch (e) { btn.classList.remove('on'); rec = null; }
  }
  document.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('[data-ask]')) { e.preventDefault(); open(); return; }
    if (!st || st.hidden) return;
    if (t.closest('[data-ask-close]')) { close(); return; }
    var m = t.closest('[data-ask-mic]'); if (m) { mic(m); return; }
    var b = t.closest('[data-ask-i]'); if (b) { var it = ASK[+b.getAttribute('data-ask-i')]; say(it.q, it); return; }
  });
  document.addEventListener('submit', function (e) { if (e.target && e.target.hasAttribute && e.target.hasAttribute('data-ask-form')) { e.preventDefault(); send(); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && st && !st.hidden) { close(); e.stopPropagation(); } }, true);
})();

/* ==== vk-tables · kit de tablas de varenne ====
   Regla de la casa: toda tabla se puede ordenar por columna, filtrar (filtros complejos en un panel derecho de 3/4),
   exportar a CSV y Excel y abrir en pantalla completa, como en Notion.
   Cómo se engancha: la tabla lleva data-vk="id" data-vk-name="Nombre" data-vk-h="<selector del encabezado>" data-vk-r="<selector de las filas>"
   (opcional data-vk-skip="<filas de grupo>", data-vk-off="sort,filter,export,full"); justo antes va <div class="vk-tt" data-vk-for="id"></div>
   y ambos dentro de <div class="vk-w" data-vk-w="id">. El kit lee el DOM ya dibujado, no toca el estado de la página. */
(function () {
  if (window.__vkTables) return;
  var W = window, D = document, ST = {}, OPEN = null, MENU = null, RAF = 0;
  W.__vkTables = { state: ST };

  /* ---------- utilidades ---------- */
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sq(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function mainText(n) {
    if (n.nodeType === 3) return n.nodeValue;
    if (n.nodeType !== 1) return '';
    var cl = n.classList, tn = n.tagName;
    if (tn === 'svg' || tn === 'STYLE' || tn === 'SCRIPT' || tn === 'INPUT') return '';
    if ((cl && (cl.contains('sub') || cl.contains('mini') || cl.contains('vk-skip'))) || (n.hasAttribute && n.hasAttribute('data-vk-sub'))) return '';
    var s = '', c = n.childNodes, i; for (i = 0; i < c.length; i++) s += mainText(c[i]);
    return s;
  }
  function subText(n) {
    var o = [], l = $$('.sub,.mini,[data-vk-sub]', n), i; for (i = 0; i < l.length; i++) { var t = sq(l[i].textContent); if (t) o.push(t); }
    return o.join(' · ');
  }
  function cellVal(c) { var a = c.getAttribute('data-vk-v'); return a != null ? sq(a) : sq(mainText(c)); }
  var NUMRE = /^([-+]?)(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d+))?(%|pts|pp|d|M)?$/;
  function parseNum(s) {
    var t = String(s).replace(/[−–—]/g, '-').replace(/[\s ]/g, '');
    var m = NUMRE.exec(t); if (!m) return NaN;
    var v = parseFloat(m[2].replace(/\./g, '') + (m[3] ? '.' + m[3] : ''));
    return m[1] === '-' ? -v : v;
  }
  function slug(s) { return norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 56) || 'tabla'; }
  var IC = {
    filter: '<svg class="vk-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M3.5 5.5h13M6 10h8M8.5 14.5h3"/></svg>',
    dl: '<svg class="vk-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v9M6.5 9.5L10 13l3.5-3.5M4 16h12"/></svg>',
    full: '<svg class="vk-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 8V4h4M16 12v4h-4M16 4l-5 5M4 16l5-5"/></svg>',
    shrink: '<svg class="vk-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4v4H4M12 16v-4h4M4 4l5 5M16 16l-5-5"/></svg>',
    x: '<svg class="vk-ic" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg>',
    search: '<svg class="vk-ic" viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5"/><path d="M13 13l4 4"/></svg>',
    ck: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 6.5l2.5 2.5L9.5 3.5"/></svg>'
  };

  /* ---------- estilos ---------- */
  var CSS = [
    '.vk-w{display:grid;gap:10px;min-width:0}',
    '.vk-tt{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:36px;flex-wrap:wrap}',
    '.vk-tt:empty{display:none}',
    '.vk-l{display:grid;gap:2px;min-width:0}',
    '.vk-ttl{display:none;margin:0;font:500 24px/1.33 var(--font-sans);letter-spacing:-.24px;color:var(--fg)}',
    '.vk-cnt{font:400 13px/1.3 var(--font-sans);color:var(--fg-muted);font-variant-numeric:tabular-nums}',
    '.vk-cnt b{font-weight:500;color:var(--fg)}',
    '.vk-act{display:flex;align-items:center;gap:8px;margin-left:auto;flex-wrap:wrap}',
    '.vk-btn{position:relative;display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 16px;border:1px solid var(--line-2);border-radius:18px;background:var(--bg);color:var(--fg);font:500 14px/1 var(--font-sans);cursor:pointer;white-space:nowrap;transition:background var(--m-fast),border-color var(--m-fast),box-shadow var(--m-fast)}',
    '.vk-btn:hover{background:var(--vk-hover));border-color:var(--fg-muted)}',
    '.vk-btn:active{transform:scale(.98)}',
    '.vk-btn[aria-expanded=true]{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-weak)}',
    '.vk-btn .vk-ic{width:16px;height:16px;color:var(--fg-body)}',
    '.vk-btn:focus-visible,.vk-th:focus-visible,.vk-lk:focus-visible,.vk-px:focus-visible,.vk-it:focus-visible,.vk-tab:focus-visible,.vk-rb:focus-visible,.vk-only:focus-visible,.vk-rmx:focus-visible,.vk-sx:focus-visible{outline:2px solid var(--accent);outline-offset:2px}',
    '.vk-ic{fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;flex:none}',
    '.vk-bd0{width:8px;height:8px;border-radius:50%;background:var(--accent);flex:none}',
    '.vk-ico{width:36px;padding:0;justify-content:center;border-color:transparent;background:transparent}',
    '.vk-ico:hover{background:var(--vk-hover);border-color:transparent}',
    '.vk-lkb{border:0;background:transparent;padding:8px 10px;border-radius:8px;font:500 13px/1 var(--font-sans);color:var(--accent-ink);cursor:pointer;transition:background var(--m-fast)}',
    '.vk-lkb:hover{background:var(--accent-weak)}',
    '.vk-mw{position:relative}',
    '.vk-mn{position:absolute;top:calc(100% + 6px);right:0;z-index:36;min-width:260px;padding:6px;background:var(--bg);border:1px solid var(--line-1);border-radius:16px;box-shadow:var(--shadow-overlay);animation:vkTkPop var(--m-mod) ease-out backwards}',
    '.vk-it{display:grid;grid-template-columns:minmax(0,1fr);gap:2px;width:100%;padding:10px 12px;border:0;border-radius:10px;background:transparent;text-align:left;cursor:pointer;font:inherit;color:var(--fg)}',
    '.vk-it:hover{background:var(--vk-hover)}',
    '.vk-it b{font:500 14px/1.3 var(--font-sans)}.vk-it small{font:400 12px/1.3 var(--font-sans);color:var(--fg-muted)}',
    '.vk-th{cursor:pointer;user-select:none;transition:color var(--m-fast)}',
    '.vk-th:hover{color:var(--fg)}',
    '.vk-th[data-vk-s]{color:var(--fg)}',
    '.vk-th[data-vk-s]::before{content:"";display:inline-block;width:6px;height:6px;margin-right:6px;border-radius:50%;background:var(--accent);vertical-align:1px}',
    '.vk-th[data-vk-s=asc]::after{content:"\\2191";margin-left:5px;color:var(--accent-ink);font-weight:600}',
    '.vk-th[data-vk-s=desc]::after{content:"\\2193";margin-left:5px;color:var(--accent-ink);font-weight:600}',
    '[data-vk-x]{display:none!important}',
    '.vk-full{position:fixed;inset:44px 0 0 0;z-index:35;box-sizing:border-box;padding:24px 32px 32px;background:var(--bg);overflow:auto;align-content:start;animation:vkTkFull var(--m-slow) cubic-bezier(.05,.7,.1,1) backwards}',
    '.vk-full>.vk-tt{position:sticky;top:-24px;z-index:3;background:var(--bg);padding:0 0 10px;margin-top:-4px}',
    '.vk-full .vk-ttl{display:block}',
    '.vk-lock{overflow:hidden!important}',
    '.vk-tt.vk-in{display:flex;min-height:0;flex-wrap:nowrap;gap:0;justify-content:flex-end;flex:none}',
    '.vk-in .vk-act{flex-wrap:nowrap;gap:2px;margin-left:0}',
    '.vk-in .vk-btn.vk-ico{width:32px;height:32px;border-radius:50%;border-color:transparent;background:transparent;color:var(--fg-body)}',
    '.vk-in .vk-btn.vk-ico:hover{background:var(--vk-hover);border-color:transparent}',
    '.vk-in .vk-btn.vk-ico[aria-expanded=true]{background:var(--accent-weak);box-shadow:none}',
    '.vk-nb{position:absolute;top:-2px;right:-2px;min-width:16px;height:16px;padding:0 4px;box-sizing:border-box;border-radius:8px;background:var(--accent-ink);color:#fff;font:600 10px/16px var(--font-sans);text-align:center}',
    '.vk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}',
    '.vk-in .vk-mn{right:-4px}',
    '[data-vk-fr].vk-full{display:block;border-radius:0;border:0;box-shadow:none;margin:0}',
    '[data-vk-fr].vk-full .card-h{position:sticky;top:-24px;z-index:3;background:var(--bg);padding-top:0}',
    '.vk-full [data-vk]{max-width:none}',
    /* panel lateral: la misma hoja que Alcance (75 %, bajo la barra, pestañas con la bolita azul, lista con bolita, resumen a la derecha) */
    '.vk-v{position:fixed;inset:44px 0 0 0;z-index:44;background:var(--veil);animation:vkTkVeil var(--m-slow) ease-out backwards}',
    '.vk-v.is-out{animation:vkTkVeilOut var(--m-mod) ease-in forwards}',
    '.vk-pn{position:fixed;top:44px;right:0;bottom:0;z-index:45;width:75%;min-width:min(100%,560px);display:grid;grid-template-rows:auto minmax(0,1fr);background:var(--bg);border-radius:var(--r-lg) 0 0 var(--r-lg);box-shadow:var(--shadow-overlay);overflow:hidden;animation:vkTkIn var(--m-slow) var(--vk-out,cubic-bezier(.05,.7,.1,1)) backwards}',
    '.vk-pn.is-out{animation:vkTkOut var(--m-mod) ease-in forwards}',
    '.vk-ph{display:grid;grid-template-columns:minmax(0,1fr) minmax(220px,340px) 40px;grid-template-areas:"t s x" "tb tb tb";align-items:center;gap:0 14px;padding:22px 24px 0 32px;border-bottom:1px solid var(--line-1)}',
    '.vk-pt{grid-area:t;min-width:0}',
    '.vk-pt h3{margin:0;font:500 24px/1.33 var(--font-sans);letter-spacing:-.24px;color:var(--fg)}',
    '.vk-pt p{margin:2px 0 0;font:400 13px/1.4 var(--font-sans);color:var(--fg-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.vk-pt p b{font-weight:500;color:var(--fg);font-variant-numeric:tabular-nums}',
    '.vk-ps{grid-area:s;display:flex;align-items:center;gap:10px;height:44px;padding:0 8px 0 16px;border:1px solid var(--line-2);border-radius:22px;background:var(--bg);transition:border-color var(--m-fast),box-shadow var(--m-fast)}',
    '.vk-ps:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-weak)}',
    '.vk-ps .vk-ic{width:18px;height:18px;color:var(--fg-muted)}',
    '.vk-ps input{flex:1;min-width:0;height:100%;border:0;outline:0;background:transparent;font:400 14px/1 var(--font-sans);color:var(--fg);-webkit-appearance:none;appearance:none}',
    '.vk-ps input::placeholder{color:var(--fg-muted)}',
    '.vk-ps input::-webkit-search-cancel-button{display:none}',
    '.vk-sx[hidden]{display:none}',
    '.vk-sx{width:28px;height:28px;border:0;border-radius:50%;background:var(--surface-2);color:var(--fg-body);display:grid;place-items:center;cursor:pointer;flex:none;padding:0}',
    '.vk-sx .vk-ic{width:14px;height:14px;color:inherit}',
    '.vk-px{grid-area:x;width:40px;height:40px;border:0;border-radius:50%;background:transparent;color:var(--fg-body);display:grid;place-items:center;cursor:pointer;transition:background var(--m-fast)}',
    '.vk-px:hover{background:var(--vk-hover)}.vk-px .vk-ic{width:20px;height:20px}',
    '.vk-tw{grid-area:tb;min-width:0;margin-top:12px;padding-bottom:3px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}',
    '.vk-tw::-webkit-scrollbar{display:none}',
    '.vk-tabs{position:relative;display:inline-flex;gap:28px;width:max-content}',
    '.vk-tabs::after{content:"";position:absolute;left:0;bottom:-3px;width:6px;height:6px;border-radius:50%;background:var(--accent);transform:translateX(calc(var(--tx,0px) + var(--tw,0px) / 2 - 3px));transition:transform var(--m-slow) var(--vk-spring,cubic-bezier(.3,1.4,.45,1));pointer-events:none}',
    '.vk-tab{height:40px;padding:0;border:0;background:transparent;color:var(--fg-muted);font:500 14px/1 var(--font-sans);white-space:nowrap;cursor:pointer;transition:color var(--m-fast)}',
    '.vk-tab:hover,.vk-tab[aria-selected=true]{color:var(--fg)}',
    '.vk-tab .n{margin-left:6px;font-variant-numeric:tabular-nums;opacity:.7}',
    '.vk-tab .n.on{color:var(--accent-ink);opacity:1;font-weight:600}',
    '.vk-bd{display:grid;grid-template-columns:minmax(0,1fr) 340px;min-height:0}',
    '.vk-main{overflow:auto;padding:4px 24px 40px 32px;min-width:0}',
    '.vk-lead{margin:16px 0 8px;max-width:62ch;font:400 14px/1.5 var(--font-sans);color:var(--fg-muted)}',
    '.vk-bar{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:44px}',
    '.vk-bar p{margin:0;font:400 14px/1.4 var(--font-sans);color:var(--fg-muted)}',
    '.vk-bar p b{font-weight:500;color:var(--fg);font-variant-numeric:tabular-nums}',
    '.vk-ba{display:flex;gap:4px}',
    '.vk-lk{border:0;background:transparent;padding:8px 10px;border-radius:8px;font:500 13px/1 var(--font-sans);color:var(--accent-ink);cursor:pointer;transition:background var(--m-fast)}',
    '.vk-lk:hover{background:var(--accent-weak)}',
    '.vk-lk[disabled]{opacity:.38;pointer-events:none}',
    '.vk-l2{display:grid;border-top:1px solid var(--line-1)}',
    '.vk-rc{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto 104px;align-items:center;min-height:64px;border-bottom:1px solid var(--line-1)}',
    '.vk-rc::before{content:"";position:absolute;left:16px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:var(--accent);transform:scale(0);transition:transform var(--m-slow) var(--vk-spring,cubic-bezier(.3,1.4,.45,1));pointer-events:none}',
    '.vk-rc:has(.vk-rb[aria-checked=true])::before{transform:scale(1)}',
    '.vk-rc::after{content:"";position:absolute;left:12px;top:50%;width:16px;height:16px;margin-top:-8px;box-sizing:border-box;border-radius:50%;border:1.5px solid var(--accent);opacity:0;transform:scale(.4);transition:transform var(--m-slow) var(--vk-spring,cubic-bezier(.3,1.4,.45,1)),opacity var(--m-fast);pointer-events:none}',
    '.vk-rc:hover::after,.vk-rc:has(:focus-visible)::after{opacity:1;transform:scale(1)}',
    '.vk-rb{display:grid;align-items:center;min-height:64px;margin:0;padding:8px 6px 8px 40px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;min-width:0}',
    '.vk-rb b{font:500 15px/1.25 var(--font-sans);color:var(--fg-body);transition:color var(--m-fast);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.vk-rb[aria-checked=true] b,.vk-rc:hover .vk-rb b{color:var(--fg)}',
    '.vk-rc[data-z] .vk-rb b{color:var(--fg-muted)}',
    '.vk-rm{padding:0 14px 0 20px;font:500 14px/1 var(--font-sans);font-variant-numeric:tabular-nums;color:var(--fg);text-align:right;white-space:nowrap}',
    '.vk-rm small{font:400 11px/1 var(--font-sans);color:var(--fg-muted)}',
    '.vk-rc[data-z] .vk-rm{color:var(--fg-muted)}',
    '.vk-only{justify-self:end;border:0;background:transparent;padding:8px 10px;border-radius:8px;font:500 13px/1 var(--font-sans);color:var(--accent-ink);cursor:pointer;opacity:0;transition:opacity var(--m-fast),background var(--m-fast)}',
    '.vk-rc:is(:hover,:focus-within) .vk-only{opacity:1}',
    '.vk-only:hover{background:var(--accent-weak)}',
    '.vk-ls{display:flex;align-items:center;gap:10px;height:44px;padding:0 16px;margin:8px 0 4px;border:1px solid var(--line-2);border-radius:22px;max-width:380px;transition:border-color var(--m-fast),box-shadow var(--m-fast)}',
    '.vk-ls:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-weak)}',
    '.vk-ls .vk-ic{width:16px;height:16px;color:var(--fg-muted)}',
    '.vk-ls input{flex:1;min-width:0;border:0;outline:0;background:transparent;font:400 14px/1 var(--font-sans);color:var(--fg)}',
    '.vk-rg{display:grid;grid-template-columns:repeat(2,minmax(0,240px));gap:16px;margin-top:12px}',
    '.vk-fd{display:grid;gap:6px}.vk-fd label{font:500 12px/1.3 var(--font-sans);color:var(--fg-muted)}',
    '.vk-fd input{height:44px;box-sizing:border-box;padding:0 16px;border:1px solid var(--line-2);border-radius:22px;background:var(--bg);font:400 15px/1 var(--font-sans);color:var(--fg);font-variant-numeric:tabular-nums;outline:0;transition:border-color var(--m-fast),box-shadow var(--m-fast)}',
    '.vk-fd input:focus{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-weak)}',
    '.vk-none{padding:32px 0;max-width:48ch;font:400 15px/1.5 var(--font-sans);color:var(--fg-muted)}',
    '.vk-pv{display:grid;grid-template-rows:minmax(0,1fr) auto;min-height:0;border-left:1px solid var(--line-1);background:var(--surface-1)}',
    '.vk-pvb{overflow:auto;padding:22px 24px 12px;display:grid;grid-template-columns:minmax(0,1fr);gap:16px;align-content:start}',
    '.vk-st{display:grid;gap:12px;margin:0}',
    '.vk-st dt{font:400 12px/1.3 var(--font-sans);color:var(--fg-muted)}',
    '.vk-st dd{margin:3px 0 0;font:400 30px/1.1 var(--font-sans);letter-spacing:-.7px;font-variant-numeric:tabular-nums;color:var(--fg)}',
    '.vk-st dd small{margin-left:6px;font:400 13px/1 var(--font-sans);letter-spacing:0;color:var(--fg-muted)}',
    '.vk-sec{display:grid;gap:6px;min-width:0;padding-top:14px;border-top:1px solid var(--line-1)}',
    '.vk-sec>small{font:500 12px/1.2 var(--font-sans);color:var(--fg-muted)}',
    '.vk-sec p{margin:0;font:400 14px/1.45 var(--font-sans);color:var(--fg-body)}',
    '.vk-ul{list-style:none;margin:0;padding:0;display:grid}',
    '.vk-ul li{display:flex;align-items:flex-start;gap:10px;min-height:40px;padding:8px 0;font:400 14px/1.35 var(--font-sans);color:var(--fg-body)}',
    '.vk-ul li span{flex:1;min-width:0;overflow-wrap:anywhere}',
    '.vk-ul li span b{font-weight:500;color:var(--fg)}',
    '.vk-rmx{width:24px;height:24px;border:0;border-radius:50%;background:transparent;color:var(--fg-muted);display:grid;place-items:center;cursor:pointer;padding:0;flex:none}',
    '.vk-rmx:hover{background:var(--vk-hover);color:var(--fg)}.vk-rmx .vk-ic{width:12px;height:12px}',
    '.vk-pf{display:grid;gap:10px;padding:14px 24px 20px;border-top:1px solid var(--line-1);background:var(--surface-1)}',
    '.vk-pl{display:none;margin:0;font:400 13px/1.4 var(--font-sans);color:var(--fg-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.vk-pl b{font-weight:500;color:var(--fg)}',
    '.vk-pa{display:flex;gap:10px;align-items:center}',
    '.vk-ap{flex:1;height:44px;padding:0 22px}',
    '.vk-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60;padding:12px 18px;border-radius:14px;background:var(--p-n-900);color:#fff;font:400 13px/1.4 var(--font-sans);box-shadow:var(--shadow-overlay);animation:vkTkPop var(--m-mod) ease-out backwards;max-width:calc(100vw - 32px)}',
    '@keyframes vkTkVeil{from{opacity:0}}@keyframes vkTkVeilOut{to{opacity:0}}',
    '@keyframes vkTkIn{from{opacity:0;transform:translateX(64px)}}@keyframes vkTkOut{to{opacity:0;transform:translateX(40px)}}',
    '@keyframes vkTkPop{from{opacity:0;transform:translateY(-4px)}}@keyframes vkTkFull{from{opacity:0;transform:scale(.992)}}',
    '@media (max-width:1199px){.vk-bd{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto}.vk-pv{grid-template-rows:auto;border-left:0;border-top:1px solid var(--line-1)}.vk-pvb{display:none}.vk-pl{display:block}.vk-pf{border-top:0;padding:12px 24px 16px}}',
    '@media (max-width:767px){.vk-pn{width:100%;border-radius:0}.vk-ph{grid-template-columns:minmax(0,1fr) 40px;grid-template-areas:"t x" "s s" "tb tb";padding:18px 16px 0;gap:10px 8px}.vk-main{padding:4px 16px 32px}.vk-only{opacity:1}.vk-rg{grid-template-columns:1fr 1fr}.vk-full{padding:16px}}',
    '@media (hover:none){.vk-only{opacity:1}}',
    '@media (prefers-reduced-motion:reduce){.vk-pn,.vk-v,.vk-full,.vk-mn,.vk-toast{animation:none!important}.vk-rc::before,.vk-rc::after,.vk-tabs::after{transition:none!important}}'
  ].join('\n');
  function injectCss() {
    if (D.getElementById('vk-tables-css')) return;
    var s = D.createElement('style'); s.id = 'vk-tables-css'; s.textContent = CSS; (D.head || D.documentElement).appendChild(s);
  }

  /* ---------- modelo de una tabla (se vuelve a leer del DOM cada vez) ---------- */
  function state(id) { return ST[id] || (ST[id] = { c: -1, dir: '', q: '', f: {}, full: false }); }
  function off(el, k) { return (' ' + (el.getAttribute('data-vk-off') || '').replace(/,/g, ' ') + ' ').indexOf(' ' + k + ' ') >= 0; }
  function model(el) {
    var hs = el.getAttribute('data-vk-h'), rs = el.getAttribute('data-vk-r'), ks = el.getAttribute('data-vk-skip');
    var kids = Array.prototype.slice.call(el.children), head = null, rows = [], skips = [], i;
    for (i = 0; i < kids.length; i++) {
      var k = kids[i];
      if (hs ? k.matches(hs) : (!head && i === 0)) { if (!head) head = k; continue; }
      if (ks && k.matches(ks)) { skips.push(k); continue; }
      if (rs ? k.matches(rs) : true) rows.push(k);
    }
    var hc = head ? Array.prototype.slice.call(head.children) : [], cols = [];
    for (i = 0; i < hc.length; i++) { var nm = sq(mainText(hc[i])); cols.push({ i: i, name: nm, ok: nm !== '' }); }
    return { el: el, id: el.getAttribute('data-vk'), name: el.getAttribute('data-vk-name') || el.getAttribute('aria-label') || 'Tabla', head: head, hc: hc, cols: cols, rows: rows, skips: skips };
  }
  function rowVals(m, r) {
    var cs = r.children, o = [], i;
    for (i = 0; i < m.cols.length; i++) o.push(cs[i] ? cellVal(cs[i]) : '');
    return o;
  }
  /* tipo de cada columna: num (números), cat (pocos valores repetidos), txt (muchos valores distintos) */
  function classify(m) {
    var data = m.rows.map(function (r) { return rowVals(m, r); });
    var info = m.cols.map(function (c) {
      if (!c.ok) return { kind: 'none' };
      var vals = data.map(function (v) { return v[c.i]; }), ne = vals.filter(function (v) { return v !== ''; }), nn = 0, dist = {}, i;
      for (i = 0; i < ne.length; i++) { if (!isNaN(parseNum(ne[i]))) nn++; dist[ne[i]] = 1; }
      var nd = Object.keys(dist).length;
      if (!ne.length) return { kind: 'none' };
      var isnum = nn >= ne.length * 0.8 && nn > 0;
      if (isnum && nd > 3) return { kind: 'num', isnum: true };
      if (nd <= 40) return { kind: 'cat', isnum: isnum };
      return { kind: 'txt', isnum: false };
    });
    return { data: data, info: info };
  }
  function passes(m, cl, ri, s, skipCol) {
    var v = cl.data[ri], c;
    if (s.q) { var q = norm(s.q), hay = norm(v.join(' ')); if (hay.indexOf(q) < 0) return false; }
    for (c in s.f) {
      if (!s.f.hasOwnProperty(c) || +c === skipCol) continue;
      var f = s.f[c], x = v[+c], k = cl.info[+c] && cl.info[+c].kind;
      if (f.v && Object.keys(f.v).length && !f.v[x]) return false;
      if (f.t && norm(x).indexOf(norm(f.t)) < 0) return false;
      if ((f.min !== '' && f.min != null) || (f.max !== '' && f.max != null)) {
        var n = parseNum(x); if (isNaN(n)) return false;
        if (f.min !== '' && f.min != null && n < f.min) return false;
        if (f.max !== '' && f.max != null && n > f.max) return false;
      }
    }
    return true;
  }
  function nFilters(s) {
    var n = 0, c; for (c in s.f) if (s.f.hasOwnProperty(c)) { var f = s.f[c]; if ((f.v && Object.keys(f.v).length) || f.t || (f.min !== '' && f.min != null) || (f.max !== '' && f.max != null)) n++; }
    return n + (s.q ? 1 : 0);
  }
  function colActive(f) { return !!f && ((f.v && Object.keys(f.v).length) || f.t || (f.min !== '' && f.min != null) || (f.max !== '' && f.max != null)); }

  /* ---------- aplicar orden y filtros sobre el DOM ---------- */
  function apply(el) {
    var m = model(el), s = state(m.id); if (!m.head) return null;
    var cl = classify(m), vis = [], i;
    m.rows.forEach(function (r, ri) {
      var ok = off(el, 'filter') ? true : passes(m, cl, ri, s, -1);
      if (ok) { vis.push(ri); r.removeAttribute('data-vk-x'); } else r.setAttribute('data-vk-x', '1');
    });
    var active = nFilters(s) > 0 || (s.c >= 0 && s.dir);
    m.skips.forEach(function (k) { if (active) k.setAttribute('data-vk-x', '1'); else k.removeAttribute('data-vk-x'); });
    /* orden con la propiedad CSS order: no se mueve ningún nodo, así el render de la página no se entera */
    if (s.c >= 0 && s.dir && !off(el, 'sort') && cl.info[s.c] && cl.info[s.c].kind !== 'none') {
      var num = !!cl.info[s.c].isnum, sign = s.dir === 'desc' ? -1 : 1;
      var keyed = vis.map(function (ri) { var t = cl.data[ri][s.c]; return { ri: ri, t: t, n: num ? parseNum(t) : 0 }; });
      keyed.sort(function (a, b) {
        var r;
        if (num) { var an = isNaN(a.n), bn = isNaN(b.n); if (an && bn) r = 0; else if (an) return 1; else if (bn) return -1; else r = a.n - b.n; }
        else { if (a.t === '' && b.t !== '') return 1; if (b.t === '' && a.t !== '') return -1; r = a.t.localeCompare(b.t, 'es', { numeric: true, sensitivity: 'base' }); }
        return (r || (a.ri - b.ri)) * (r ? sign : 1);
      });
      var disp = getComputedStyle(el).display;
      if (disp !== 'grid' && disp !== 'flex' && disp !== 'inline-grid' && disp !== 'inline-flex') { el.setAttribute('data-vk-fx', '1'); el.style.display = 'flex'; el.style.flexDirection = 'column'; }
      keyed.forEach(function (k, idx) { m.rows[k.ri].style.order = String(idx + 1); });
    } else {
      m.rows.forEach(function (r) { if (r.style.order) r.style.order = ''; });
      if (el.getAttribute('data-vk-fx')) { el.style.display = ''; el.style.flexDirection = ''; el.removeAttribute('data-vk-fx'); }
    }
    /* encabezados ordenables */
    m.hc.forEach(function (h, ci) {
      var c = m.cols[ci], can = c && c.ok && !off(el, 'sort') && cl.info[ci].kind !== 'none';
      if (can) { if (!h.classList.contains('vk-th')) { h.classList.add('vk-th'); h.setAttribute('tabindex', '0'); h.setAttribute('data-vk-ci', String(ci)); } }
      else if (h.classList.contains('vk-th')) { h.classList.remove('vk-th'); h.removeAttribute('tabindex'); h.removeAttribute('data-vk-s'); }
      if (can) { if (s.c === ci && s.dir) { if (h.getAttribute('data-vk-s') !== s.dir) h.setAttribute('data-vk-s', s.dir); } else if (h.hasAttribute('data-vk-s')) h.removeAttribute('data-vk-s'); }
    });
    return { m: m, cl: cl, vis: vis };
  }

  /* ---------- barra de herramientas ---------- */
  function tools(el) {
    var res = apply(el); if (!res) return;
    var m = res.m, s = state(m.id), host = $('.vk-tt[data-vk-for="' + m.id + '"]'); if (!host) return;
    var nf = nFilters(s), total = m.rows.length, shown = res.vis.length, nsel = selCount(el, m, res);
    var sig = [total, shown, nf, nsel, s.full ? 1 : 0, (MENU === m.id) ? 1 : 0, (OPEN && OPEN.id === m.id) ? 1 : 0, m.name, (W.__vkBooks && W.__vkBooks[m.id]) ? 1 : 0, off(el, 'filter') ? 1 : 0, off(el, 'export') ? 1 : 0, off(el, 'full') ? 1 : 0, el.hasAttribute('data-vk-inline') ? 1 : 0, (W.__vkUnits && !el.hasAttribute('data-vk-inline') && W.__vkUnits.hasMoney(el)) ? 1 : 0].join('|');
    if (host.getAttribute('data-vk-sig') === sig && host.firstChild) return;
    host.setAttribute('data-vk-sig', sig);
    var inl = el.hasAttribute('data-vk-inline');
    var cnt = nf ? '<b>' + shown + '</b> de ' + total + ' filas' : '<b>' + total + '</b> ' + (total === 1 ? 'fila' : 'filas');
    var h = inl ? '<div class="vk-act"><span class="vk-sr" aria-live="polite">' + (nf ? shown + ' de ' + total + ' filas' : total + ' filas') + '</span>' : '<div class="vk-l"><h2 class="vk-ttl">' + esc(m.name) + '</h2><span class="vk-cnt" aria-live="polite">' + cnt + '</span></div><div class="vk-act">' + ((W.__vkUnits && W.__vkUnits.hasMoney(el)) ? W.__vkUnits.toggleHTML() : '');
    if (nf && !off(el, 'filter')) h += '<button class="vk-lkb" type="button" data-vk-a="clear">Quitar filtros</button>';
    if (!off(el, 'filter')) h += '<button class="vk-btn' + (inl ? ' vk-ico vk-on' : '') + '" type="button" data-vk-a="filter" aria-haspopup="dialog"' + (inl ? ' aria-label="Filtros' + (nf ? ' (' + nf + ')' : '') + '" title="Filtros"' : '') + ' aria-expanded="' + ((OPEN && OPEN.id === m.id) ? 'true' : 'false') + '">' + (nf && !inl ? '<i class="vk-bd0"></i>' : IC.filter) + (inl ? (nf ? '<span class="vk-nb">' + nf + '</span>' : '') : 'Filtros' + (nf ? ' · ' + nf : '')) + '</button>';
    if (!off(el, 'export')) {
      h += '<span class="vk-mw"><button class="vk-btn' + (inl ? ' vk-ico vk-on' : '') + '" type="button" data-vk-a="export" aria-haspopup="menu"' + (inl ? ' aria-label="Exportar" title="Exportar a CSV o Excel"' : '') + ' aria-expanded="' + (MENU === m.id ? 'true' : 'false') + '">' + IC.dl + (inl ? '' : 'Exportar') + '</button>';
      if (MENU === m.id) h += '<div class="vk-mn" role="menu"><button class="vk-it" role="menuitem" type="button" data-vk-a="csv"><b>CSV</b><small>' + shown + ' filas · lo que ves ahora</small></button><button class="vk-it" role="menuitem" type="button" data-vk-a="xlsx"><b>Excel (.xlsx)</b><small>' + shown + ' filas · lo que ves ahora</small></button>' + (nsel ? '<button class="vk-it" role="menuitem" type="button" data-vk-a="csvsel"><b>CSV · solo la selección</b><small>' + nsel + (nsel === 1 ? ' fila marcada' : ' filas marcadas') + '</small></button><button class="vk-it" role="menuitem" type="button" data-vk-a="xlsxsel"><b>Excel · solo la selección</b><small>' + nsel + (nsel === 1 ? ' fila marcada' : ' filas marcadas') + '</small></button>' : '') + bookItem(m.id) + '</div>';
      h += '</span>';
    }
    if (!off(el, 'full')) h += '<button class="vk-btn vk-ico" type="button" data-vk-a="full" aria-label="' + (s.full ? 'Salir de pantalla completa' : 'Pantalla completa') + '" title="' + (s.full ? 'Salir de pantalla completa (Esc)' : 'Pantalla completa') + '">' + (s.full ? IC.shrink : IC.full) + '</button>';
    h += '</div>';
    host.innerHTML = h;
    var w = host.closest('.vk-w') || el.closest('[data-vk-fr]');
    if (w) { if (s.full) w.classList.add('vk-full'); else w.classList.remove('vk-full'); }
  }
  function bookItem(id) {
    var b = W.__vkBooks && W.__vkBooks[id]; if (!b) return '';
    var i = b.info();
    return '<button class="vk-it" role="menuitem" type="button" data-vk-a="book"><b>Flujo completo · Excel (.xlsx)</b><small>' + i.names.length + (i.names.length === 1 ? ' hoja: ' : ' hojas: ') + esc(i.names.join(', ')) + (i.note ? ' · ' + esc(i.note) : '') + '</small></button>';
  }
  function selCount(el, m, res) {
    if (!el.hasAttribute('data-vk-sel')) return 0; var n = 0;
    res.vis.forEach(function (ri) { if (m.rows[ri].getAttribute('aria-selected') === 'true') n++; }); return n;
  }
  function tableEl(id) { return $('[data-vk="' + id + '"]'); }
  function refreshAll() {
    RAF = 0;
    var l = $$('[data-vk]'), i; for (i = 0; i < l.length; i++) { try { tools(l[i]); } catch (e) { if (W.console) console.warn('vk-tables', e); } }
    var any = false; for (var k in ST) if (ST.hasOwnProperty(k) && ST[k].full && tableEl(k)) any = true;
    D.documentElement.classList.toggle('vk-lock', any);
  }
  function schedule() { if (!RAF) RAF = (W.requestAnimationFrame || setTimeout)(refreshAll, 16); }
  function forceRefresh(id) { var el = tableEl(id); if (!el) return; var h = $('.vk-tt[data-vk-for="' + id + '"]'); if (h) h.removeAttribute('data-vk-sig'); tools(el); }

  /* ---------- exportar ---------- */
  function exportData(m, res, only) {
    var s = state(m.id), cl = res.cl, order = res.vis.slice();
    if (only) order = order.filter(function (ri) { return m.rows[ri].getAttribute('aria-selected') === 'true'; });
    if (s.c >= 0 && s.dir) {
      var o = {}; m.rows.forEach(function (r, ri) { o[ri] = +r.style.order || 1e6; }); order.sort(function (a, b) { return o[a] - o[b]; });
    }
    var cols = [];
    m.cols.forEach(function (c) {
      if (!c.ok || cl.info[c.i].kind === 'none') return;
      cols.push({ name: c.name, ci: c.i, num: !!cl.info[c.i].isnum, sub: false });
      var hasSub = order.some(function (ri) { var cell = m.rows[ri].children[c.i]; return cell && subText(cell); });
      if (hasSub) cols.push({ name: c.name + ' (detalle)', ci: c.i, num: false, sub: true });
    });
    var rows = order.map(function (ri) {
      return cols.map(function (c) {
        var cell = m.rows[ri].children[c.ci]; if (!cell) return '';
        return c.sub ? subText(cell) : cellVal(cell);
      });
    });
    return { cols: cols, rows: rows };
  }
  function guard(v) {
    v = String(v);
    if (/^[=@\t\r]/.test(v) || (/^[+\-]/.test(v) && isNaN(parseNum(v)))) return "'" + v;
    return v;
  }
  function csv(d) {
    function q(v) { v = guard(v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
    var out = [d.cols.map(function (c) { return q(c.name); }).join(';')];
    d.rows.forEach(function (r) { out.push(r.map(q).join(';')); });
    return new Blob(['﻿' + out.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  }
  function crc32(b) {
    var t = crc32.t; if (!t) { t = crc32.t = []; for (var n = 0, c; n < 256; n++) { c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } }
    var v = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) v = t[(v ^ b[i]) & 255] ^ (v >>> 8);
    return (v ^ 0xFFFFFFFF) >>> 0;
  }
  function zip(files, type) {
    var enc = new TextEncoder(), parts = [], cd = [], off2 = 0;
    files.forEach(function (f) {
      var nm = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data), sz = data.length;
      var lh = new Uint8Array(30 + nm.length), dv = new DataView(lh.buffer);
      dv.setUint32(0, 0x04034b50, true); dv.setUint16(4, 20, true); dv.setUint16(6, 0x0800, true); dv.setUint16(10, 0, true); dv.setUint16(12, 0x21, true);
      dv.setUint32(14, crc, true); dv.setUint32(18, sz, true); dv.setUint32(22, sz, true); dv.setUint16(26, nm.length, true); lh.set(nm, 30);
      parts.push(lh, data);
      var ch = new Uint8Array(46 + nm.length), cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true); cv.setUint16(4, 20, true); cv.setUint16(6, 20, true); cv.setUint16(8, 0x0800, true); cv.setUint16(14, 0x21, true);
      cv.setUint32(16, crc, true); cv.setUint32(20, sz, true); cv.setUint32(24, sz, true); cv.setUint16(28, nm.length, true); cv.setUint32(42, off2, true); ch.set(nm, 46);
      cd.push(ch); off2 += lh.length + sz;
    });
    var cds = cd.reduce(function (a, c) { return a + c.length; }, 0), eo = new Uint8Array(22), ev = new DataView(eo.buffer);
    ev.setUint32(0, 0x06054b50, true); ev.setUint16(8, files.length, true); ev.setUint16(10, files.length, true); ev.setUint32(12, cds, true); ev.setUint32(16, off2, true);
    return new Blob(parts.concat(cd, [eo]), { type: type });
  }
  function colL(i) { var s = ''; i++; while (i > 0) { var r = (i - 1) % 26; s = String.fromCharCode(65 + r) + s; i = Math.floor((i - 1) / 26); } return s; }
  function xe(v) { return String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function numStr(s) { var t = String(s).replace(/[−–—]/g, '-').replace(/[\s ]/g, ''), m = NUMRE.exec(t); if (!m) return ''; return (m[1] === '-' ? '-' : '') + m[2].replace(/\./g, '') + (m[3] ? '.' + m[3] : ''); }
  function stamp() { var d = new Date(); function p(n) { return (n < 10 ? '0' : '') + n; } return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ' (hora de este navegador)'; }
  function ctxData(m, only, d) { return { cols: [{ name: 'Dato' }, { name: 'Valor' }], rows: [['Tabla', m.name], ['Filas exportadas', String(d.rows.length)], ['Alcance', only ? 'Solo las filas seleccionadas' : 'Vista actual: con los filtros y el orden aplicados'], ['Filtros activos', String(nFilters(state(m.id)))], ['Generado', stamp()], ['Origen', 'Datos de ejemplo del piloto. No son resultados de un cliente.']] }; }
  function sheetXml(d) {
    var NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
    var widths = d.cols.map(function (c, i) { var w = c.name.length; d.rows.forEach(function (r) { w = Math.max(w, String(r[i]).length); }); return Math.min(60, Math.max(8, w + 2)); });
    var sd = '<row r="1">' + d.cols.map(function (c, i) { return '<c r="' + colL(i) + '1" s="1" t="inlineStr"><is><t>' + xe(c.name) + '</t></is></c>'; }).join('') + '</row>';
    d.rows.forEach(function (r, ri) {
      sd += '<row r="' + (ri + 2) + '">' + r.map(function (v, i) {
        var ref = colL(i) + (ri + 2), n = d.cols[i].num ? parseNum(v) : NaN;
        if (v === '') return '';
        return !isNaN(n) ? '<c r="' + ref + '"><v>' + numStr(v) + '</v></c>' : '<c r="' + ref + '" t="inlineStr"><is><t xml:space="preserve">' + xe(v) + '</t></is></c>';
      }).join('') + '</row>';
    });
    var last = colL(Math.max(0, d.cols.length - 1)) + (d.rows.length + 1);
    return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet ' + NS + '><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' +
      widths.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + w + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + sd + '</sheetData><autoFilter ref="A1:' + last + '"/></worksheet>';
  }
  /* libro de N hojas: list = [{ name, d: { cols:[{name,num}], rows:[[...]] } }] */
  function xlsxBook(list) {
    var NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"', used = {};
    var names = list.map(function (it) {
      var base = (String(it.name).replace(/[:\\\/?*\[\]]/g, ' ').trim().slice(0, 28) || 'Hoja'), n = base, k = 2;
      while (used[n.toLowerCase()]) { n = base + ' ' + k; k++; }
      used[n.toLowerCase()] = 1; return n;
    });
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      list.map(function (it, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>';
    var wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook ' + NS + ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      names.map(function (n, i) { return '<sheet name="' + xe(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      list.map(function (it, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') +
      '<Relationship Id="rId' + (list.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>';
    var files = [
      { name: '[Content_Types].xml', text: ct },
      { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', text: wb },
      { name: 'xl/_rels/workbook.xml.rels', text: rels },
      { name: 'xl/styles.xml', text: STYLES.replace('@@NS@@', NS) }
    ];
    list.forEach(function (it, i) { files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', text: sheetXml(it.d) }); });
    return zip(files, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  }
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet @@NS@@><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left/><right/><top/><bottom style="thin"><color rgb="FF999999"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
  function xlsx(d, title) { return xlsxBook([{ name: title, d: d }]); }
  function toast(msg) {
    var old = $('.vk-toast'); if (old) old.remove();
    var t = D.createElement('div'); t.className = 'vk-toast'; t.setAttribute('role', 'status'); t.textContent = msg; D.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3600);
  }
  function download(blob, name) {
    var a = D.createElement('a'), url = (W.URL || W.webkitURL).createObjectURL(blob);
    a.href = url; a.download = name; a.style.display = 'none'; D.body.appendChild(a); a.click();
    setTimeout(function () { D.body.removeChild(a); (W.URL || W.webkitURL).revokeObjectURL(url); }, 4000);
  }
  function doExport(id, kind, only) {
    var el = tableEl(id); if (!el) return false; var res = apply(el); if (!res) return false;
    if (only && !selCount(el, res.m, res)) only = false;
    var d = exportData(res.m, res, only), file = 'varenne-' + slug(res.m.name) + (kind === 'csv' ? '.csv' : '.xlsx');
    download(kind === 'csv' ? csv(d) : xlsxBook([{ name: res.m.name, d: d }, { name: 'Contexto', d: ctxData(res.m, only, d) }]), file);
    MENU = null; forceRefresh(id);
    toast((kind === 'csv' ? 'CSV' : 'Excel') + ' listo: ' + d.rows.length + (only ? ' filas de la selección · ' : ' filas · ') + file);
    return true;
  }
  function doBook(id) {
    var b = W.__vkBooks && W.__vkBooks[id]; if (!b) return false;
    var bk = b.build(); download(xlsxBook(bk.sheets.map(function (x) { return { name: x.name, d: { cols: x.cols, rows: x.rows } }; })), bk.file + '.xlsx');
    MENU = null; forceRefresh(id);
    toast('Excel listo: ' + bk.sheets.length + (bk.sheets.length === 1 ? ' hoja · ' : ' hojas · ') + bk.file + '.xlsx');
    return true;
  }
  W.__vkTables.exportBook = function (id) { return doBook(id); };
  W.__vkTables.countVisible = function () { return $$('[data-vk]').filter(function (x) { return x.offsetParent !== null || x.getClientRects().length; }).length; };
  W.__vkTables.toast = function (m) { toast(m); };
  W.__vkTables.exportAll = function (title) {
    var l = $$('[data-vk]').filter(function (x) { return x.offsetParent !== null || x.getClientRects().length; }), sh = [];
    l.forEach(function (el) { var res = apply(el); if (!res) return; var d = exportData(res.m, res, false); if (d.cols.length) sh.push({ name: res.m.name, d: d }); });
    if (!sh.length) return 0;
    var file = 'varenne-' + slug(title || 'pantalla') + '.xlsx';
    download(xlsxBook(sh.concat([{ name: 'Contexto', d: { cols: [{ name: 'Dato' }, { name: 'Valor' }], rows: [['Pantalla', String(title || '')], ['Tablas', String(sh.length)], ['Alcance', 'Vista actual: con los filtros y el orden aplicados'], ['Generado', stamp()], ['Origen', 'Datos de ejemplo del piloto. No son resultados de un cliente.']] } }])), file);
    toast('Excel listo: ' + sh.length + (sh.length === 1 ? ' tabla · ' : ' tablas · ') + file);
    return sh.length;
  };
  W.__vkTables.exportActive = function (kind, only) {
    var l = $$('[data-vk]').filter(function (x) { return x.offsetParent !== null || x.getClientRects().length; });
    return l.length ? doExport(l[0].getAttribute('data-vk'), kind || 'xlsx', !!only) : false;
  };

  /* ---------- orden ---------- */
  function sortBy(id, ci) {
    var s = state(id);
    var el = tableEl(id), m = el && model(el), cl = m && classify(m), isn = !!(cl && cl.info[ci] && cl.info[ci].isnum);
    /* números: primero de mayor a menor, luego de menor a mayor; texto: al revés. Un tercer clic quita el orden. */
    if (s.c === ci) { s.dir = isn ? (s.dir === 'desc' ? 'asc' : (s.dir === 'asc' ? '' : 'desc')) : (s.dir === 'asc' ? 'desc' : (s.dir === 'desc' ? '' : 'asc')); if (!s.dir) s.c = -1; }
    else { s.c = ci; s.dir = isn ? 'desc' : 'asc'; }
    var el2 = tableEl(id); if (el2) { apply(el2); forceRefresh(id); }
  }

  /* ---------- panel de filtros: la hoja de Alcance (3/4 a la derecha, pestañas con la bolita azul, Cancelar / Aplicar) ---------- */
  function copyObj(o) { var r = {}, k; for (k in (o || {})) if (o.hasOwnProperty(k)) r[k] = true; return r; }
  function cloneS(s) {
    var f = {}, c; for (c in s.f) if (s.f.hasOwnProperty(c)) { var o = s.f[c]; f[c] = { v: copyObj(o.v), t: o.t || '', min: o.min == null ? '' : o.min, max: o.max == null ? '' : o.max }; }
    return { q: s.q || '', f: f };
  }
  function fmtNum(n) { return String(n).replace('.', ','); }
  function valSummary(f, kind) {
    if (f.v && Object.keys(f.v).length) { var k = Object.keys(f.v); return k.length <= 2 ? k.join(', ') : k.length + ' valores'; }
    if (f.t) return 'contiene «' + f.t + '»';
    return ((f.min !== '' && f.min != null) ? 'desde ' + fmtNum(f.min) : '') + ((f.max !== '' && f.max != null) ? ((f.min !== '' && f.min != null) ? ' ' : '') + 'hasta ' + fmtNum(f.max) : '');
  }
  function openPanel(id) {
    var el = tableEl(id); if (!el) return;
    closePanel(true);
    var m = model(el), cl = classify(m), cols = [], i;
    for (i = 0; i < m.cols.length; i++) if (m.cols[i].ok && cl.info[m.cols[i].i].kind !== 'none') cols.push(i);
    OPEN = { id: id, ci: cols.length ? cols[0] : -1, listQ: '', opener: D.activeElement, d: cloneS(state(id)), cols: cols };
    var v = D.createElement('div'); v.className = 'vk-v'; v.setAttribute('data-vk-a', 'close'); v.setAttribute('data-vk-pv', '1');
    var p = D.createElement('aside'); p.className = 'vk-pn'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', 'Filtros de ' + m.name); p.setAttribute('data-vk-pn', id);
    var tabs = cols.map(function (ci) { return '<button class="vk-tab" type="button" role="tab" data-vk-ci="' + ci + '" aria-selected="false"><span class="t">' + esc(m.cols[ci].name) + '</span><span class="n"></span></button>'; }).join('');
    p.innerHTML = '<header class="vk-ph"><div class="vk-pt"><h3>Filtros</h3><p data-vk-sub></p></div>' +
      '<label class="vk-ps">' + IC.search + '<input type="search" data-vk-q placeholder="Busca en toda la tabla" aria-label="Buscar en toda la tabla" spellcheck="false" autocomplete="off" value="' + esc(OPEN.d.q) + '"><button class="vk-sx" type="button" data-vk-a="qclear" aria-label="Borrar la búsqueda" hidden>' + IC.x + '</button></label>' +
      '<button class="vk-px" type="button" data-vk-a="close" aria-label="Cerrar los filtros">' + IC.x + '</button>' +
      '<div class="vk-tw"><div class="vk-tabs" role="tablist" aria-label="Columnas de la tabla" data-vk-tabs>' + tabs + '</div></div></header>' +
      '<div class="vk-bd"><div class="vk-main" role="tabpanel" data-vk-pane></div>' +
      '<aside class="vk-pv"><div class="vk-pvb" data-vk-pvb></div><div class="vk-pf"><p class="vk-pl" data-vk-pl></p><div class="vk-pa"><button class="btn btn-ghost" type="button" data-vk-a="close">Cancelar</button><button class="btn btn-accent vk-ap" type="button" data-vk-a="apply" data-vk-done></button></div></div></aside></div>';
    D.body.appendChild(v); D.body.appendChild(p);
    paintPanel();
    var sel = $('.vk-tab[aria-selected="true"]', p) || $('[data-vk-q]', p); if (sel) setTimeout(function () { try { sel.focus(); } catch (e) { } }, 40);
    forceRefresh(id);
  }
  function closePanel(now) {
    if (!OPEN) return;
    var id = OPEN.id, opener = OPEN.opener; OPEN = null;
    var v = $('.vk-v[data-vk-pv]'), p = $('.vk-pn');
    function rm() { if (v && v.parentNode) v.parentNode.removeChild(v); if (p && p.parentNode) p.parentNode.removeChild(p); }
    if (now) rm(); else { if (v) v.classList.add('is-out'); if (p) p.classList.add('is-out'); setTimeout(rm, 180); }
    forceRefresh(id);
    var b = $('.vk-tt[data-vk-for="' + id + '"] [data-vk-a="filter"]'); if (!now && b) setTimeout(function () { try { b.focus(); } catch (e) { } }, 30); else if (!now && opener && opener.focus) try { opener.focus(); } catch (e) { }
  }
  function applyPanel() {
    if (!OPEN) return; var s = state(OPEN.id); s.f = OPEN.d.f; s.q = OPEN.d.q;
    var el = tableEl(OPEN.id); if (el) apply(el);
    closePanel(false);
  }
  function paintPanel() {
    if (!OPEN) return;
    var el = tableEl(OPEN.id), p = $('.vk-pn'); if (!el || !p) return;
    var m = model(el), cl = classify(m), d = OPEN.d, i, shown = 0;
    m.rows.forEach(function (r, ri) { if (passes(m, cl, ri, d, -1)) shown++; });
    var total = m.rows.length, nf = nFilters(d);
    $('[data-vk-sub]', p).innerHTML = esc(m.name) + ' · <b>' + shown + ' de ' + total + ' filas</b>';
    var qi = $('[data-vk-q]', p), qx = $('.vk-sx', p); if (qx) qx.hidden = !d.q;
    $('[data-vk-done]', p).textContent = shown ? 'Aplicar · ' + shown + (shown === 1 ? ' fila' : ' filas') : 'Aplicar · ninguna fila';
    $('[data-vk-pl]', p).innerHTML = '<b>' + shown + ' de ' + total + ' filas</b>' + (nf ? ' · ' + nf + (nf === 1 ? ' filtro' : ' filtros') : '');
    /* pestañas: se actualizan en su sitio para que la bolita viaje */
    var tabsEl = $('[data-vk-tabs]', p), tabs = $$('.vk-tab', tabsEl);
    tabs.forEach(function (t) {
      var ci = +t.getAttribute('data-vk-ci'), f = d.f[ci], act = colActive(f), kind = cl.info[ci].kind, n = $('.n', t), txt = '', on = false;
      if (act) { on = true; txt = (f.v && Object.keys(f.v).length) ? String(Object.keys(f.v).length) : '1'; }
      else if (kind === 'cat') { var dist = {}; cl.data.forEach(function (v) { if (v[ci] !== '') dist[v[ci]] = 1; }); txt = String(Object.keys(dist).length); }
      if (n.textContent !== txt) n.textContent = txt; if (n.classList.contains('on') !== on) n.classList.toggle('on', on);
      var sel = ci === OPEN.ci ? 'true' : 'false'; if (t.getAttribute('aria-selected') !== sel) t.setAttribute('aria-selected', sel);
      t.setAttribute('tabindex', ci === OPEN.ci ? '0' : '-1');
    });
    var cur = $('.vk-tab[aria-selected="true"]', tabsEl);
    if (cur) { tabsEl.style.setProperty('--tx', cur.offsetLeft + 'px'); tabsEl.style.setProperty('--tw', cur.offsetWidth + 'px'); var tw = tabsEl.parentNode, l = cur.offsetLeft, r = l + cur.offsetWidth; if (l < tw.scrollLeft) tw.scrollLeft = Math.max(0, l - 24); else if (r > tw.scrollLeft + tw.clientWidth) tw.scrollLeft = r - tw.clientWidth + 24; }
    paintPane(m, cl);
    /* resumen a la derecha: qué entra antes de aplicar */
    var h = '<dl class="vk-st"><div><dt>Filas que entran</dt><dd>' + shown + '<small>de ' + total + '</small></dd></div></dl><div class="vk-sec"><small>Filtros elegidos</small>';
    if (!nf) h += '<p>Sin filtros: ves las ' + total + ' filas.</p>';
    else {
      h += '<ul class="vk-ul">';
      if (d.q) h += '<li><span><b>Búsqueda</b> · «' + esc(d.q) + '»</span><button class="vk-rmx" type="button" data-vk-rm="q" aria-label="Quitar la búsqueda">' + IC.x + '</button></li>';
      OPEN.cols.forEach(function (ci) { var f = d.f[ci]; if (colActive(f)) h += '<li><span><b>' + esc(m.cols[ci].name) + '</b> · ' + esc(valSummary(f, cl.info[ci].kind)) + '</span><button class="vk-rmx" type="button" data-vk-rm="' + ci + '" aria-label="Quitar el filtro de ' + esc(m.cols[ci].name) + '">' + IC.x + '</button></li>'; });
      h += '</ul><button class="vk-lk" type="button" data-vk-a="dclear" style="justify-self:start;padding-left:0">Quitar todos</button>';
    }
    $('[data-vk-pvb]', p).innerHTML = h + '</div>';
  }
  function paintPane(m, cl) {
    var p = $('.vk-pn'), pane = $('[data-vk-pane]', p), ci = OPEN.ci, d = OPEN.d, top = pane.scrollTop;
    if (ci < 0 || !m.cols[ci]) { pane.innerHTML = '<div class="vk-none">Esta tabla no tiene columnas para filtrar.</div>'; return; }
    var c = m.cols[ci], kind = cl.info[ci].kind, f = d.f[ci] || {};
    var ae = D.activeElement, keep = ae && ae.getAttribute && pane.contains(ae) ? ae.getAttribute('data-vk-in') : null, ss = null, se = null;
    if (keep && ae.selectionStart != null) { ss = ae.selectionStart; se = ae.selectionEnd; }
    var h = '';
    if (kind === 'cat') {
      var counts = {}, order = [];
      m.rows.forEach(function (r, ri) { var v = cl.data[ri][ci]; if (v === '') return; if (!(v in counts)) { counts[v] = 0; order.push(v); } if (passes(m, cl, ri, d, ci)) counts[v]++; });
      order.sort(function (a, b) { return counts[b] - counts[a] || a.localeCompare(b, 'es', { numeric: true }); });
      var sel = f.v || {}, n = Object.keys(sel).length, q = norm(OPEN.listQ), many = order.length > 12;
      var rows = order.filter(function (v) { return !q || norm(v).indexOf(q) >= 0; });
      h += '<p class="vk-lead">' + (n ? 'Entran solo las filas con los valores marcados.' : 'Marca los valores que quieras ver. Sin marcar, entran todos.') + '</p>';
      h += '<div class="vk-bar"><p><b>' + n + '</b> ' + (n === 1 ? 'valor marcado' : 'valores marcados') + '</p><div class="vk-ba"><button class="vk-lk" type="button" data-vk-a="all"' + (rows.length ? '' : ' disabled') + '>Marcar todos</button><button class="vk-lk" type="button" data-vk-a="none"' + (n ? '' : ' disabled') + '>Limpiar</button></div></div>';
      if (many) h += '<label class="vk-ls">' + IC.search + '<input type="search" data-vk-in="list" placeholder="Busca en ' + esc(c.name) + '" aria-label="Buscar en ' + esc(c.name) + '" value="' + esc(OPEN.listQ) + '" autocomplete="off" spellcheck="false"></label>';
      h += '<div class="vk-l2" role="group" aria-label="Valores de ' + esc(c.name) + '">';
      rows.forEach(function (v) { h += '<div class="vk-rc"' + (counts[v] ? '' : ' data-z="1"') + '><button class="vk-rb" type="button" role="checkbox" aria-checked="' + (sel[v] ? 'true' : 'false') + '" data-vk-val="' + esc(v) + '"><b>' + esc(v) + '</b></button><span class="vk-rm">' + counts[v] + '<small> ' + (counts[v] === 1 ? 'fila' : 'filas') + '</small></span><button class="vk-only" type="button" data-vk-only="' + esc(v) + '" aria-label="Ver solo ' + esc(v) + '">Solo este</button></div>'; });
      h += '</div>';
      if (!rows.length) h += '<div class="vk-none">Nada coincide con «' + esc(OPEN.listQ) + '» en ' + esc(c.name) + '.</div>';
    } else if (kind === 'num') {
      var nums = []; cl.data.forEach(function (v) { var x = parseNum(v[ci]); if (!isNaN(x)) nums.push(x); });
      var mn = Math.min.apply(null, nums), mx = Math.max.apply(null, nums), act = colActive(f);
      h += '<p class="vk-lead">Pon un rango. Los valores de ' + esc(c.name) + ' van de ' + fmtNum(mn) + ' a ' + fmtNum(mx) + '.</p>';
      h += '<div class="vk-bar"><p>' + (act ? 'Rango puesto' : 'Sin rango: entra cualquier valor') + '</p><div class="vk-ba"><button class="vk-lk" type="button" data-vk-a="none"' + (act ? '' : ' disabled') + '>Limpiar</button></div></div>';
      h += '<div class="vk-rg"><div class="vk-fd"><label for="vk-min">Desde</label><input id="vk-min" inputmode="decimal" data-vk-in="min" placeholder="' + esc(fmtNum(mn)) + '" value="' + esc(f.min !== '' && f.min != null ? fmtNum(f.min) : '') + '" autocomplete="off"></div><div class="vk-fd"><label for="vk-max">Hasta</label><input id="vk-max" inputmode="decimal" data-vk-in="max" placeholder="' + esc(fmtNum(mx)) + '" value="' + esc(f.max !== '' && f.max != null ? fmtNum(f.max) : '') + '" autocomplete="off"></div></div>';
    } else {
      var actT = colActive(f);
      h += '<p class="vk-lead">Entran las filas cuyo valor de ' + esc(c.name) + ' contiene el texto.</p>';
      h += '<div class="vk-bar"><p>' + (actT ? 'Texto puesto' : 'Sin texto: entran todas') + '</p><div class="vk-ba"><button class="vk-lk" type="button" data-vk-a="none"' + (actT ? '' : ' disabled') + '>Limpiar</button></div></div>';
      h += '<label class="vk-ls">' + IC.search + '<input type="search" data-vk-in="txt" placeholder="Contiene…" aria-label="Texto que debe contener ' + esc(c.name) + '" value="' + esc(f.t || '') + '" autocomplete="off" spellcheck="false"></label>';
    }
    pane.innerHTML = h; pane.scrollTop = top;
    if (keep) { var again = $('[data-vk-in="' + keep + '"]', pane); if (again) { again.focus(); try { again.setSelectionRange(ss, se); } catch (e) { } } }
  }
  function setD(ci, patch) {
    var f = OPEN.d.f[ci] || (OPEN.d.f[ci] = { v: {}, t: '', min: '', max: '' }), k;
    for (k in patch) if (patch.hasOwnProperty(k)) f[k] = patch[k];
    if (!colActive(f)) delete OPEN.d.f[ci];
    paintPanel();
  }
  function focusVal(attr, val) { var l = $$('[' + attr + ']'), i; for (i = 0; i < l.length; i++) if (l[i].getAttribute(attr) === val) { l[i].focus(); return; } }

  /* ---------- eventos ---------- */
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var th = t.closest('.vk-th');
    if (th) { var te = th.closest('[data-vk]'); if (te) { sortBy(te.getAttribute('data-vk'), +th.getAttribute('data-vk-ci')); e.preventDefault(); return; } }
    var a = t.closest('[data-vk-a]');
    if (!a) { if (MENU && !t.closest('.vk-mw')) { var pm = MENU; MENU = null; forceRefresh(pm); } return; }
    var act = a.getAttribute('data-vk-a'), host = a.closest('.vk-tt'), id = host ? host.getAttribute('data-vk-for') : (OPEN && OPEN.id);
    if (act === 'filter') { MENU = null; openPanel(id); }
    else if (act === 'close') closePanel(false);
    else if (act === 'apply') applyPanel();
    else if (act === 'clear') { var s = state(id); s.f = {}; s.q = ''; var el = tableEl(id); if (el) apply(el); forceRefresh(id); }
    else if (act === 'dclear' && OPEN) { OPEN.d = { q: '', f: {} }; var qi = $('[data-vk-q]'); if (qi) qi.value = ''; paintPanel(); }
    else if (act === 'qclear' && OPEN) { OPEN.d.q = ''; var qi2 = $('[data-vk-q]'); if (qi2) { qi2.value = ''; qi2.focus(); } paintPanel(); }
    else if (act === 'export') { MENU = (MENU === id) ? null : id; forceRefresh(id); }
    else if (act === 'csv' || act === 'xlsx') doExport(id, act, false);
    else if (act === 'csvsel' || act === 'xlsxsel') doExport(id, act.slice(0, -3), true);
    else if (act === 'book') doBook(id);
    else if (act === 'full') { var st = state(id); st.full = !st.full; MENU = null; forceRefresh(id); schedule(); }
    else if (act === 'all' && OPEN) { var el3 = tableEl(OPEN.id), m3 = model(el3), cl3 = classify(m3), v = {}; m3.rows.forEach(function (r, ri) { var x = cl3.data[ri][OPEN.ci]; if (x !== '' && (!OPEN.listQ || norm(x).indexOf(norm(OPEN.listQ)) >= 0)) v[x] = true; }); setD(OPEN.ci, { v: v }); }
    else if (act === 'none' && OPEN) setD(OPEN.ci, { v: {}, t: '', min: '', max: '' });
  }, false);
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest || !OPEN) return;
    var tab = t.closest('.vk-tab'); if (tab) { OPEN.ci = +tab.getAttribute('data-vk-ci'); OPEN.listQ = ''; paintPanel(); return; }
    var rmx = t.closest('.vk-rmx'); if (rmx) { var k = rmx.getAttribute('data-vk-rm'); if (k === 'q') { OPEN.d.q = ''; var qi = $('[data-vk-q]'); if (qi) qi.value = ''; } else delete OPEN.d.f[+k]; paintPanel(); return; }
    var on = t.closest('.vk-only'); if (on) { var ov = on.getAttribute('data-vk-only'), o1 = {}; o1[ov] = true; setD(OPEN.ci, { v: o1 }); focusVal('data-vk-val', ov); return; }
    var ck = t.closest('.vk-rb'); if (ck) {
      var val = ck.getAttribute('data-vk-val'), f = OPEN.d.f[OPEN.ci] || {}, v = copyObj(f.v);
      if (v[val]) delete v[val]; else v[val] = true; setD(OPEN.ci, { v: v }); focusVal('data-vk-val', val);
    }
  }, false);
  D.addEventListener('input', function (e) {
    var t = e.target; if (!t || !t.getAttribute || !OPEN) return;
    if (t.hasAttribute('data-vk-q')) { OPEN.d.q = t.value; paintPanel(); return; }
    var k = t.getAttribute('data-vk-in'); if (!k) return;
    if (k === 'list') { OPEN.listQ = t.value; var el2 = tableEl(OPEN.id), m2 = model(el2); paintPane(m2, classify(m2)); }
    else if (k === 'txt') setD(OPEN.ci, { t: t.value });
    else { var raw = t.value.replace(/\s/g, ''), n = raw === '' ? '' : parseFloat(raw.replace(/\./g, '').replace(',', '.').replace(/[−]/g, '-')); if (n !== '' && isNaN(n)) return; setD(OPEN.ci, k === 'min' ? { min: n } : { max: n }); }
  }, false);
  D.addEventListener('keydown', function (e) {
    var t = e.target;
    if (e.key === 'Escape') {
      if (OPEN) { e.stopImmediatePropagation(); e.preventDefault(); closePanel(false); return; }
      if (MENU) { var pm = MENU; MENU = null; forceRefresh(pm); e.stopImmediatePropagation(); return; }
      var fid = null, k; for (k in ST) if (ST.hasOwnProperty(k) && ST[k].full && tableEl(k)) fid = k;
      if (fid && (!$('.dv,.asd-v,.vk-v,.gdveil,.au') || (tableEl(fid).closest('.au, .dr')))) { ST[fid].full = false; forceRefresh(fid); schedule(); e.stopImmediatePropagation(); e.preventDefault(); return; }
    }
    if (t && t.classList && t.classList.contains('vk-th') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); t.click(); return; }
    if (OPEN && (e.metaKey || e.ctrlKey) && e.key === 'Enter') { e.preventDefault(); applyPanel(); return; }
    if (OPEN && t && t.classList && t.classList.contains('vk-tab') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Home' || e.key === 'End')) {
      var l = $$('.vk-tab'), i = l.indexOf(t), ni = e.key === 'Home' ? 0 : e.key === 'End' ? l.length - 1 : Math.min(l.length - 1, Math.max(0, i + (e.key === 'ArrowRight' ? 1 : -1)));
      e.preventDefault(); OPEN.ci = +l[ni].getAttribute('data-vk-ci'); OPEN.listQ = ''; paintPanel(); var nt = $('.vk-tab[aria-selected="true"]'); if (nt) nt.focus(); return;
    }
    if (OPEN && e.key === 'Tab') {   /* el foco se queda dentro del panel */
      var p = $('.vk-pn'); if (!p) return; var f = $$('button:not([disabled]),input,[tabindex="0"]', p).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return; var a = f[0], b = f[f.length - 1];
      if (e.shiftKey && D.activeElement === a) { e.preventDefault(); b.focus(); } else if (!e.shiftKey && D.activeElement === b) { e.preventDefault(); a.focus(); }
    }
  }, true);

  function start() {
    injectCss(); refreshAll();
    if (W.MutationObserver) new MutationObserver(function () { schedule(); }).observe(D.body || D.documentElement, { childList: true, subtree: true, characterData: true });
    W.addEventListener('resize', schedule);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* ==== vk-units · cifras en M o completas ====
   Regla de la casa: en monedas de cifras muy grandes (CLP y parecidas) toda cifra se puede ver en millones redondeados ("9.353,0 M")
   o completa con 2 decimales ("9.353.012.345,67"), con un solo interruptor para toda la app. En M, pasar el cursor por una cifra muestra
   la cifra completa; en completo, muestra los millones.
   Cómo funciona: lee el texto ya dibujado y cambia solo el valor de los nodos de texto (nunca mueve ni envuelve nodos de la página):
     1) números con unidad pegada  "2.540,0 M" / "44.153,0 M CLP"
     2) número suelto seguido de su unidad en otro elemento  (<b>44.153,0</b> <small>M CLP</small>)
     3) columnas de tabla (data-vk) cuyo encabezado termina en ", M CLP" / ", M" o que se listan en data-vk-money="Patrimonio|Aporte"
     4) cualquier elemento con data-m="<valor exacto en M>" (si la página conoce el valor sin redondear, se usa ese)
   Al volver a M se restaura el texto original. El estado se guarda en localStorage (varenne-units) y se comparte entre pantallas. */
(function () {
  if (window.__vkUnits) return;
  var W = window, D = document, KEY = 'varenne-units', MODE = 'M', CUR = 'CLP';
  try { if (W.localStorage && W.localStorage.getItem(KEY) === 'full') MODE = 'full'; } catch (e) { }

  var UN = '(?:CLP|USD|COP|PEN|UF|EUR)';
  var NUM = '[+\\u2212\\-]?(?:\\d{1,3}(?:\\.\\d{3})+|\\d+)(?:,\\d+)?';
  var INL = new RegExp('(?<![\\p{L}\\d.,])(' + NUM + ')(\\s?)M(?:(\\s)(' + UN + '))?(?![\\p{L}\\d])', 'gu');
  var PURE = new RegExp('^\\s*(' + NUM + ')\\s*$');
  var UNIT_SIB = new RegExp('^(\\s*)M(?:\\s+(' + UN + '))?(?![\\p{L}\\d])(?=\\s*$|\\s*[\u00b7,;)\u2014\u2013])', 'u');
  var UNITONLY = new RegExp('(^|[\\s,(\u00b7])M(\\s+)(' + UN + ')(?![\\p{L}\\d])', 'gu');
  var HDRM = new RegExp('(?:^|,\\s*|\\s)M(?:\\s+' + UN + ')?\\s*$');
  var HDRSUB = new RegExp('(^|,\\s*|\\s)M(?:(\\s+)(' + UN + '))?(\\s*)$');

  var ORIG = new WeakMap(), CLAIM = new WeakMap(), LIVE = new Set(), PEND = new Set(), MC = new Map(), HAS = false, RO = null, ROSET = new WeakSet(), FITT = 0, RAF2 = 0;
  var raf = W.requestAnimationFrame ? W.requestAnimationFrame.bind(W) : function (f) { return setTimeout(f, 16); };

  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function curOf(el) { var e = el && el.closest ? el.closest('[data-vk-cur]') : null; return (e && e.getAttribute('data-vk-cur')) || CUR; }
  function sq(s) { return String(s).replace(/\s+/g, ' ').trim(); }

  /* ---------- números ---------- */
  function toM(t) {
    var s = String(t).replace(/[\s ]/g, ''), c0 = s.charAt(0), sg = (c0 === '+' || c0 === '-' || c0 === '−') ? c0 : '';
    var body = s.replace(/^[+\-−]/, ''), v = parseFloat(body.replace(/\./g, '').replace(',', '.'));
    if (sg === '-' || sg === '−') v = -v;
    return { v: v, sg: sg };
  }
  function group(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
  function fmtFull(v, sg) {
    var cents = Math.round(Math.abs(v) * 1e8), ip = Math.floor(cents / 100), fp = cents % 100, neg = v < 0 && cents > 0;
    var out = group(ip) + ',' + (fp < 10 ? '0' : '') + fp;
    if (neg) return (sg === '-' ? '-' : '−') + out;
    return (sg === '+' ? '+' : '') + out;
  }
  function lead(t) { return /^\s*/.exec(t)[0]; }
  function trail(t) { return /\s*$/.exec(t)[0]; }
  function signOf(t) { var c = t.replace(/^\s+/, '').charAt(0); return (c === '+' || c === '-' || c === '−') ? c : ''; }

  /* ---------- nodos de texto ---------- */
  function origOf(n) { var r = ORIG.get(n); return r && n.nodeValue === r.s ? r.o : n.nodeValue; }
  function skipNode(n) {
    var p = n.parentElement; if (!p) return true;
    var tn = p.tagName; if (tn === 'SCRIPT' || tn === 'STYLE' || tn === 'TEXTAREA' || tn === 'INPUT' || tn === 'TITLE' || tn === 'OPTION') return true;
    return !!p.closest('[data-vk-nounit]');
  }
  function firstText(el) { var w = D.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n; while ((n = w.nextNode())) if (n.nodeValue.trim()) return n; return null; }
  function headOf(el) {
    var hs = el.getAttribute('data-vk-h'), k = el.children, i;
    for (i = 0; i < k.length; i++) { if (hs ? k[i].matches(hs) : i === 0) return k[i]; }
    return null;
  }
  function headTxt(c) {
    var w = D.createTreeWalker(c, NodeFilter.SHOW_TEXT, null), n, s = '';
    while ((n = w.nextNode())) { if (n.parentElement && n.parentElement.closest('.sub,.mini,[data-vk-sub]')) continue; s += origOf(n); }
    return sq(s);
  }
  function moneyCols(el) {
    var c = MC.get(el); if (c) return c;
    var set = {}, head = headOf(el), named = (el.getAttribute('data-vk-money') || '').split('|').map(sq).filter(Boolean);
    var auto = named.indexOf('auto') >= 0;
    if (head) $$(':scope > *', head).forEach(function (h, i) { var t = headTxt(h); if (t && (HDRM.test(t) || named.indexOf(t) >= 0)) set[i] = 1; });
    /* "auto": una columna es de montos si todas sus celdas de datos son un número sin % ni texto */
    if (auto && head) {
      var rs = el.getAttribute('data-vk-r'), rows = $$(':scope > *', el).filter(function (r) { return r !== head && (!rs || r.matches(rs)); });
      var nc = head.children.length, i2, ok, any;
      for (i2 = 1; i2 < nc; i2++) {
        ok = true; any = false;
        rows.forEach(function (r) {
          var c = r.children[i2]; if (!c) return;
          var w = D.createTreeWalker(c, NodeFilter.SHOW_TEXT, null), n, s = '';
          while ((n = w.nextNode())) { if (n.parentElement && n.parentElement.closest('.sub,.mini,[data-vk-sub]')) continue; s += origOf(n); }
          s = sq(s); if (!s) return; any = true;
          if (!PURE.test(s) || /%/.test(s)) ok = false;
        });
        if (ok && any) set[i2] = 1;
      }
    }
    MC.set(el, set); return set;
  }
  function hasMoney(el) { return Object.keys(moneyCols(el)).length > 0; }
  function ctxCell(node) {
    var c = node.parentElement, cell = null;
    while (c) {
      var par = c.parentElement;
      if (par && par.hasAttribute && par.hasAttribute('data-vk')) {
        var hs = par.getAttribute('data-vk-h'), isHead = hs ? c.matches(hs) : c === par.firstElementChild;
        if (!cell) return { table: par, row: c, cell: null, isHead: isHead, idx: -1, isMoney: false };
        var idx = Array.prototype.indexOf.call(c.children, cell);
        return { table: par, row: c, cell: cell, isHead: isHead, idx: idx, isMoney: !!moneyCols(par)[idx] };
      }
      cell = c; c = par;
    }
    return null;
  }
  function unitSibNode(node) {
    var n = node, p = n.parentElement;
    if (p && p.childNodes.length === 1 && !(p.parentElement && p.parentElement.hasAttribute('data-vk'))) n = p;
    var s = n.nextSibling; while (s && s.nodeType === 3 && !s.nodeValue.trim()) s = s.nextSibling;
    if (!s) return null;
    if (s.nodeType === 3) return s;
    if (s.nodeType === 1) { if (s.matches && s.matches('script,style')) return null; return firstText(s); }
    return null;
  }

  /* qué haría falta cambiar en este nodo: {to, tm, tf, sib:{node,to}} o null */
  function analyze(node) {
    var t = origOf(node); if (!/\d|\bM\b/.test(t)) return null;
    var p = node.parentElement, pm = PURE.exec(t), cx = ctxCell(node), v, a, CU = curOf(p);
    /* encabezados de tablas con columnas en M */
    if (cx && cx.isHead) {
      var h = t.replace(HDRSUB, function (m, sep, sp, cur, tail) { return sep + (cur || CU) + tail; });
      return h !== t ? { to: h, hdr: true } : null;
    }
    /* 4) valor exacto en data-m */
    var dm = p.getAttribute && p.getAttribute('data-m');
    if (pm && dm != null && dm !== '' && isFinite(parseFloat(dm))) {
      v = parseFloat(dm); var s0 = signOf(t);
      return { to: lead(t) + fmtFull(v, s0) + trail(t), tm: t.trim() + ' M ' + CU, tf: fmtFull(v, '') + ' ' + CU };
    }
    if (pm) {
      v = toM(pm[1]); if (!isFinite(v.v)) return null;
      var full = fmtFull(v.v, v.sg), tm = pm[1].replace(/^\+/, '');
      /* 2) número suelto + unidad en el elemento de al lado */
      var sn = cx && cx.cell ? null : unitSibNode(node);
      if (sn) {
        var st = origOf(sn), um = UNIT_SIB.exec(st);
        if (um) return { to: lead(t) + full + trail(t), tm: tm + ' M ' + (um[2] || CU), tf: fmtFull(v.v, '') + ' ' + (um[2] || CU), sib: { node: sn, to: um[1] + (um[2] || CU) + st.slice(um[0].length) } };
      }
      /* 5) lista marcada con data-vk-munit: todo número suelto está en M */
      if (!(cx && cx.cell) && p.closest('[data-vk-munit]') && !p.closest('.sub,.mini,[data-vk-sub]')) return { to: lead(t) + full + trail(t), tm: tm + ' M ' + CU, tf: fmtFull(v.v, '') + ' ' + CU };
      /* 3) columna de tabla en M */
      if (cx && cx.cell && cx.isMoney && !p.closest('.sub,.mini,[data-vk-sub]')) return { to: lead(t) + full + trail(t), tm: tm + ' M ' + CU, tf: fmtFull(v.v, '') + ' ' + CU };
      return null;
    }
    /* 1) número con la M pegada, dentro de una frase */
    INL.lastIndex = 0; var n = 0, first = null;
    var to = t.replace(INL, function (m, num, sp, sp2, cur) {
      n++; var q = toM(num); if (!first) first = { tm: num.replace(/^\+/, '') + ' M ' + (cur || CU), tf: fmtFull(q.v, '') + ' ' + (cur || CU) };
      return fmtFull(q.v, q.sg) + (cur ? sp2 + cur : '');
    });
    var to2 = to.replace(UNITONLY, '$1$3');
    if (!n && to2 === t) return null;
    a = { to: to2 }; if (n === 1) { a.tm = first.tm; a.tf = first.tf; }
    return a;
  }

  function restore(n) { var r = ORIG.get(n); if (r && n.nodeValue === r.s) n.nodeValue = r.o; ORIG.delete(n); LIVE.delete(n); }
  function setTo(n, to) {
    var r = ORIG.get(n), o = r && n.nodeValue === r.s ? r.o : n.nodeValue;
    if (r && n.nodeValue === r.s && r.s === to) { LIVE.add(n); return; }
    ORIG.set(n, { o: o, s: to }); n.nodeValue = to; LIVE.add(n);
  }
  function conv(node) {
    var rec = ORIG.get(node);
    if (rec && node.nodeValue !== rec.s) { ORIG.delete(node); LIVE.delete(node); rec = null; }   /* la página cambió el valor: es un valor nuevo */
    var a = analyze(node), sn;
    if (!a) {
      if (rec && !CLAIM.has(node)) restore(node);
      sn = unitSibNode(node); if (sn && ORIG.has(sn)) { CLAIM.delete(sn); restore(sn); }
      return;
    }
    if (a.tm) { var p = node.parentElement; if (p) { if (p.getAttribute('data-vk-tm') !== a.tm) p.setAttribute('data-vk-tm', a.tm); if (p.getAttribute('data-vk-tf') !== a.tf) p.setAttribute('data-vk-tf', a.tf); } HAS = true; }
    if (MODE === 'full') { setTo(node, a.to); if (a.sib) { CLAIM.set(a.sib.node, node); setTo(a.sib.node, a.sib.to); } }
    else { if (rec) restore(node); if (a.sib) { CLAIM.delete(a.sib.node); if (ORIG.has(a.sib.node)) restore(a.sib.node); } }
  }
  function scan(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skipNode(root)) conv(root); return; }
    if (root.nodeType !== 1) return;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, l = [];
    while ((n = w.nextNode())) l.push(n);
    l.forEach(function (x) { if (!skipNode(x)) conv(x); });
  }

  /* ---------- que quepa: columnas más anchas y números grandes que se achican ---------- */
  function rangeW(n) { var r = D.createRange(); r.selectNodeContents(n); return r.getBoundingClientRect().width; }
  function restoreLayout() {
    $$('[data-vk-gt]').forEach(function (e) { e.style.gridTemplateColumns = ''; e.removeAttribute('data-vk-gt'); });
    $$('[data-vk-fs]').forEach(function (e) { e.style.fontSize = e.getAttribute('data-vk-fs') === '-' ? '' : e.getAttribute('data-vk-fs'); e.removeAttribute('data-vk-fs'); });
    $$('[data-vk-nw]').forEach(function (e) { e.style.whiteSpace = e.getAttribute('data-vk-nw') === '-' ? '' : e.getAttribute('data-vk-nw'); e.removeAttribute('data-vk-nw'); });
  }
  function nowrap(e) { if (!e.hasAttribute('data-vk-nw')) { e.setAttribute('data-vk-nw', e.style.whiteSpace || '-'); e.style.whiteSpace = 'nowrap'; } }
  function widen(el) {
    var cols = Object.keys(moneyCols(el)); if (!cols.length) return;
    var head = headOf(el); if (!head) return;
    var hcs = getComputedStyle(head); if (hcs.display.indexOf('grid') < 0) return;
    var htpl = hcs.gridTemplateColumns, tr = htpl.split(/\s+/).map(parseFloat); if (!tr.length || tr.some(isNaN)) return;
    /* columnas ocultas (display:none) no ocupan pista: la pista de cada celda es su posición entre las visibles */
    var vis = [], hk = Array.prototype.slice.call(head.children);
    hk.forEach(function (c, i) { var d = getComputedStyle(c).display, pos = getComputedStyle(c).position; if (d !== 'none' && pos !== 'absolute' && pos !== 'fixed') vis.push(i); });
    if (vis.length !== tr.length) return;
    var kids = Array.prototype.slice.call(el.children), need = {}, tcols = [];
    cols.forEach(function (k) { var ti = vis.indexOf(+k); if (ti >= 0) tcols.push({ k: +k, ti: ti }); });
    kids.forEach(function (row) {
      if (row.hasAttribute('data-vk-x')) return;
      tcols.forEach(function (c) {
        var cell = row.children[c.k]; if (!cell) return;
        var w = D.createTreeWalker(cell, NodeFilter.SHOW_TEXT, null), n, any = false;
        while ((n = w.nextNode())) { if (ORIG.has(n) && n.nodeValue === ORIG.get(n).s) { any = true; nowrap(n.parentElement); } }
        if (!any) return;
        var cs = getComputedStyle(cell);
        need[c.ti] = Math.max(need[c.ti] || 0, rangeW(cell) + (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0) + 2);
      });
    });
    var tr0 = tr.slice(), deficit = 0, any2 = false, isM = {};
    tcols.forEach(function (c) { isM[c.ti] = 1; if (need[c.ti] && need[c.ti] > tr[c.ti] + 0.5) { deficit += need[c.ti] - tr[c.ti]; any2 = true; } });
    if (!any2) return;
    var donor = -1, big = 0; tr.forEach(function (w, i) { if (!isM[i] && w > big) { big = w; donor = i; } });
    tcols.forEach(function (c) { if (need[c.ti] && need[c.ti] > tr[c.ti] + 0.5) tr[c.ti] = Math.ceil(need[c.ti]); });
    if (donor >= 0) tr[donor] = Math.max(120, big - deficit);
    var tpl = tr.map(function (w) { return w + 'px'; }).join(' ');
    kids.forEach(function (row) {
      var rs = getComputedStyle(row); if (rs.display.indexOf('grid') < 0) return;
      /* la misma plantilla, con 2 px de tolerancia (una barra de desplazamiento que aparece cambia el ancho en menos de 1 px) */
      var rt = rs.gridTemplateColumns.split(/\s+/).map(parseFloat);
      if (rt.length !== tr0.length || rt.some(function (w, i) { return isNaN(w) || Math.abs(w - tr0[i]) > 2; })) return;
      row.style.gridTemplateColumns = tpl; row.setAttribute('data-vk-gt', '1');
    });
  }
  function shrink(node) {
    if (!node.isConnected) { LIVE.delete(node); return; }
    if (node.parentElement && node.parentElement.closest('[data-vk]')) return;
    var p = node.parentElement; if (!p) return;
    var box = p; while (box && getComputedStyle(box).display.indexOf('inline') === 0 && box.parentElement) box = box.parentElement;
    var bs = getComputedStyle(box), avail = box.clientWidth - (parseFloat(bs.paddingLeft) || 0) - (parseFloat(bs.paddingRight) || 0);
    if (avail <= 0) return;
    var need = rangeW(node), sn = unitSibNode(node);
    if (sn && ORIG.has(sn)) { var rr = D.createRange(); rr.setStartBefore(node.parentElement && node.parentElement.childNodes.length === 1 ? node.parentElement : node); rr.setEndAfter(sn); need = rr.getBoundingClientRect().width + 8; }
    if (need <= avail + 0.5) return;
    var fs = parseFloat(getComputedStyle(p).fontSize) || 14, nf = Math.max(11, Math.floor(fs * avail / need * 10) / 10);
    if (nf < fs) { if (!p.hasAttribute('data-vk-fs')) p.setAttribute('data-vk-fs', p.style.fontSize || '-'); p.style.fontSize = nf + 'px'; }
  }
  function fit() {
    FITT = 0; MC = new Map();
    restoreLayout();
    if (MODE !== 'full') return;
    $$('[data-vk]').forEach(function (el) { try { widen(el); } catch (e) { } if (W.ResizeObserver && !ROSET.has(el)) { ROSET.add(el); if (!RO) RO = new ResizeObserver(function () { fitSoon(); }); RO.observe(el); } });
    LIVE.forEach(function (n) { try { shrink(n); } catch (e) { } });
  }
  function fitSoon() { if (FITT) clearTimeout(FITT); FITT = setTimeout(fit, 60); }

  /* ---------- interruptor ---------- */
  function toggleHTML() {
    var on = MODE === 'M';
    return '<button type="button" class="vk-un" role="switch" data-vk-un-sw="1" aria-checked="' + on + '" data-on="' + MODE + '" aria-label="Cifras en millones (M)" title="' + (on ? 'Cifras en millones (M). Apágalo para ver la cifra completa con 2 decimales' : 'Cifra completa con 2 decimales. Enciéndelo para ver en millones (M)') + '">' +
      '<span class="vk-un-l">M</span><i class="vk-un-tr" aria-hidden="true"><i class="vk-un-th"></i></i></button>';
  }
  function paintHosts() {
    $$('[data-vk-un-host]').forEach(function (h) {
      var want = HAS ? MODE : '';
      if (h.getAttribute('data-vk-un-sig') === want) return;
      h.setAttribute('data-vk-un-sig', want); h.innerHTML = HAS ? toggleHTML() : '';
    });
    $$('.vk-un').forEach(function (g) { if (g.getAttribute('data-on') !== MODE) { g.setAttribute('data-on', MODE); g.setAttribute('aria-checked', String(MODE === 'M')); g.setAttribute('title', MODE === 'M' ? 'Cifras en millones (M). Apágalo para ver la cifra completa con 2 decimales' : 'Cifra completa con 2 decimales. Enciéndelo para ver en millones (M)'); } });
  }
  function setMode(m, fromStorage) {
    m = m === 'full' ? 'full' : 'M'; if (m === MODE && fromStorage !== 'force') return;
    MODE = m; if (!fromStorage) { try { W.localStorage.setItem(KEY, m); } catch (e) { } }
    D.documentElement.setAttribute('data-vk-units', m);
    MC = new Map(); scan(D.body); paintHosts(); fit(); hideTip();
    try { W.dispatchEvent(new Event('vk-units')); } catch (e) { }
  }

  /* ---------- detalle al pasar el cursor ---------- */
  var TIP = null, TIPFOR = null;
  function hideTip() { if (TIP) TIP.style.display = 'none'; TIPFOR = null; }
  function showTip(el) {
    var tm = el.getAttribute('data-vk-tm'), tf = el.getAttribute('data-vk-tf'); if (!tm || !tf) return;
    if (!TIP) { TIP = D.createElement('div'); TIP.className = 'vk-tip'; TIP.setAttribute('role', 'tooltip'); D.body.appendChild(TIP); }
    TIP.innerHTML = MODE === 'M' ? '<small>Cifra completa</small><b>' + esc(tf) + '</b>' : '<small>En millones</small><b>' + esc(tm) + '</b>';
    TIP.style.display = 'block'; TIPFOR = el;
    var r = el.getBoundingClientRect(), tw = TIP.offsetWidth, th = TIP.offsetHeight, x = Math.min(Math.max(8, r.right - tw), W.innerWidth - tw - 8), y = r.bottom + 8;
    if (y + th > W.innerHeight - 8) y = r.top - th - 8;
    TIP.style.left = x + 'px'; TIP.style.top = y + 'px';
  }
  D.addEventListener('mouseover', function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-vk-tm]') : null; if (t) { if (t !== TIPFOR) showTip(t); } else if (TIPFOR) hideTip(); }, true);
  D.addEventListener('focusin', function (e) { var t = e.target && e.target.closest ? e.target.closest('[data-vk-tm]') : null; if (t) showTip(t); }, true);
  D.addEventListener('focusout', hideTip, true);
  D.addEventListener('scroll', hideTip, true);
  D.addEventListener('click', function (e) {
    var sw = e.target && e.target.closest ? e.target.closest('[data-vk-un-sw]') : null;
    if (sw) { e.preventDefault(); setMode(MODE === 'M' ? 'full' : 'M'); return; }
    var b = e.target && e.target.closest ? e.target.closest('[data-vk-un]') : null;
    if (b) { e.preventDefault(); setMode(b.getAttribute('data-vk-un')); }
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') hideTip(); }, true);
  W.addEventListener('storage', function (e) { if (e.key === KEY) setMode(e.newValue === 'full' ? 'full' : 'M', true); });
  W.addEventListener('resize', fitSoon);

  /* ---------- estilos ---------- */
  var CSS = [
    '.gun{display:flex;align-items:center}.gun:empty{display:none}',
    '.vk-un{display:inline-flex;align-items:center;gap:8px;height:30px;padding:0 10px 0 12px;border:0;border-radius:15px;background:var(--surface-1,var(--p-n-100));color:var(--fg,var(--p-n-900));font:500 13px/1 var(--font-sans,system-ui,sans-serif);cursor:pointer}',
    '.vk-un-tr{position:relative;display:inline-block;width:28px;height:16px;border-radius:8px;background:var(--chart-gray-3,var(--p-n-400));transition:background var(--m-fast)}',
    '.vk-un-th{position:absolute;top:2px;left:2px;width:12px;height:12px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(32,33,36,.3);transition:transform var(--m-mod) var(--vk-spring,cubic-bezier(.3,1.4,.45,1))}',
    '.vk-un[aria-checked=true] .vk-un-tr{background:var(--accent,var(--p-ac-lavanda))}',
    '.vk-un[aria-checked=true] .vk-un-th{transform:translateX(12px)}',
    '.vk-un:focus-visible{outline:2px solid var(--accent,var(--p-ac-lavanda));outline-offset:1px}',
    '.vk-un-in{display:inline-flex}',
    '.gbar .vk-un{background:rgba(255,255,255,.10);color:#fff;font:500 12.5px/1 \'Google Sans\',system-ui,sans-serif}',
    '.gbar .vk-un-tr{background:rgba(255,255,255,.28)}',
    '.gbar .vk-un[aria-checked=true] .vk-un-tr{background:var(--vk-dot,var(--p-d-4))}',
    '.gbar .vk-un:focus-visible{outline-color:var(--vk-dot,var(--p-d-4))}',
    '.vk-tip{position:fixed;z-index:70;display:none;max-width:320px;padding:8px 12px;border-radius:10px;background:var(--p-n-900);color:#fff;box-shadow:0 6px 20px rgba(17,20,28,.28);pointer-events:none;font:400 12px/1.3 var(--font-sans,system-ui,sans-serif)}',
    '.vk-tip small{display:block;margin-bottom:2px;color:rgba(255,255,255,.62);font-size:11px}',
    '.vk-tip b{font:500 14px/1.3 var(--font-sans,system-ui,sans-serif);font-variant-numeric:tabular-nums;letter-spacing:0}',
    '[data-vk-tm]{cursor:default}',
    '@media(prefers-reduced-motion:reduce){.vk-un-th{transition:none}}'
  ].join('\n');
  function injectCss() { if (D.getElementById('vk-units-css')) return; var s = D.createElement('style'); s.id = 'vk-units-css'; s.textContent = CSS; (D.head || D.documentElement).appendChild(s); }

  function flush() {
    RAF2 = 0; MC = new Map();
    var l = Array.from(PEND); PEND.clear();
    l.forEach(function (n) { if (n.isConnected) scan(n); });
    paintHosts(); if (MODE === 'full') fitSoon();
  }
  function start() {
    injectCss(); D.documentElement.setAttribute('data-vk-units', MODE);
    scan(D.body); paintHosts(); if (MODE === 'full') fitSoon();
    if (W.MutationObserver) new MutationObserver(function (ms) {
      ms.forEach(function (m) { if (m.type === 'characterData') PEND.add(m.target); else Array.prototype.forEach.call(m.addedNodes, function (n) { PEND.add(n); }); });
      if (PEND.size && !RAF2) RAF2 = raf(flush);
    }).observe(D.body || D.documentElement, { childList: true, subtree: true, characterData: true });
  }
  W.__vkUnits = { mode: function () { return MODE; }, set: setMode, fmtFull: fmtFull, hasMoney: hasMoney, has: function () { return HAS; }, toggleHTML: toggleHTML, scan: function () { MC = new Map(); scan(D.body); paintHosts(); fitSoon(); }, live: function () { return LIVE.size; } };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* ==== vk-fb · filtros globales de fecha, cliente, portafolio, custodio y moneda ====
   Se pintan en cada [data-vk-fb-host]. La selección se recuerda entre pantallas (localStorage de este navegador)
   y oculta las filas de las tablas [data-vk] que nombran otro cliente, portafolio, custodio, moneda o fecha.
   Las filas que no nombran nada de eso no se tocan. Datos de ejemplo. */
(function () {
  var W = window, D = document, KEY = 'vk-fb-v1';
  var TODAY = new Date(2026, 10, 30);
  var MON = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, oct: 9, nov: 10, dic: 11 };
  var MN = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var CLI = ['Familia Altamira', 'Familia Beltrán', 'Familia Cifuentes', 'Familia Donoso', 'Familia Echeverría', 'Familia Fuenzalida', 'Familia Garcés', 'Familia Hidalgo', 'Familia Irarrázaval', 'Familia Jaramillo', 'Familia Larraín', 'Familia Montalva'];
  var POR = [
    ['ACC-1031', 'Cartera conservadora', 'Altamira'], ['ACC-2210', 'Cartera crecimiento', 'Altamira'],
    ['ACC-1863', 'Cartera balanceada', 'Beltrán'], ['ACC-6050', 'Cartera renta fija', 'Cifuentes'],
    ['77001122%:90:EUR', 'Root sin portafolio · EUR', 'Cifuentes'], ['ACC-7615', 'Cartera global', 'Donoso'],
    ['ACC-1044', 'Cartera dólar', 'Donoso'], ['ACC-8012', 'Fondo mixto', 'Echeverría'], ['ACC-8015', 'Fondo mixto II', 'Echeverría'],
    ['ACC-1180', 'Familia Hidalgo · 5 cuentas', 'Familia Hidalgo'], ['ACC-4471', 'Familia Irarrázaval · 6 cuentas', 'Familia Irarrázaval'], ['ACC-5120', 'Familia Jaramillo · 3 cuentas', 'Familia Jaramillo']
  ];
  var CUS = ['Andes Custodia', 'Atlas Global Custody', 'Puerto Valores', 'Andes Custodia Pactual', 'Puerto Valores', 'Atlas Global Custody'];
  var CUSA = { 'Andes Custodia Pactual': 'btg' };
  function cusIn(t, c) { return new RegExp('\\b' + (CUSA[c] || norm(c)) + '\\b').test(t); }
  var CCY = ['CLP', 'USD', 'EUR', 'UF'];
  var PRE = [['hoy', 'Hoy'], ['ayer', 'Ayer'], ['7d', 'Últimos 7 días'], ['mes', 'Mes en curso'], ['anio', 'Año en curso'], ['cust', 'Rango personalizado']];
  function norm(s) { return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function fromIso(s) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function sh(d) { return d.getDate() + ' ' + MN[d.getMonth()] + ' ' + d.getFullYear(); }
  function blank() { return { dt: 'hoy', from: iso(TODAY), to: iso(TODAY), cli: [], por: [], cus: [], ccy: [] }; }
  var S = blank();
  try { var raw = W.localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && typeof o === 'object') S = Object.assign(blank(), o); } } catch (e) { }
  function save() { try { W.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function range() {
    var a = new Date(TODAY), b = new Date(TODAY);
    if (S.dt === 'ayer') { a.setDate(a.getDate() - 1); b = new Date(a); }
    else if (S.dt === '7d') a.setDate(a.getDate() - 6);
    else if (S.dt === 'mes') a = new Date(TODAY.getFullYear(), TODAY.getMonth(), 1);
    else if (S.dt === 'anio') a = new Date(TODAY.getFullYear(), 0, 1);
    else if (S.dt === 'cust') { a = fromIso(S.from) || a; b = fromIso(S.to) || b; if (a > b) { var t = a; a = b; b = t; } }
    return [a, b];
  }
  function dtLabel() {
    var r = range(), p = PRE.filter(function (x) { return x[0] === S.dt; })[0];
    if (S.dt === 'hoy' || S.dt === 'ayer') return p[1] + ' · ' + sh(r[0]);
    return (S.dt === 'cust' ? '' : p[1] + ' · ') + r[0].getDate() + ' ' + MN[r[0].getMonth()] + ' al ' + sh(r[1]);
  }
  /* ---- qué hay en esta pantalla: cuentas ACC-#### que no están en la lista base se agregan solas ---- */
  function harvest(t) {
    var out = POR.slice(), seen = {}; POR.forEach(function (p) { seen[norm(p[0])] = 1; });
    var re = /acc-\d{4}/g, m; while ((m = re.exec(t))) if (!seen[m[0]]) { seen[m[0]] = 1; out.push([m[0].toUpperCase(), 'cuenta en esta pantalla', '']); }
    return out;
  }
  function pageText() { var pg = D.querySelector('.pg') || D.body; return norm(pg.textContent || ''); }
  function present() {
    var t = pageText();
    return {
      cli: CLI.filter(function (c) { return t.indexOf(norm(c)) >= 0; }),
      por: harvest(t).filter(function (p) { return t.indexOf(norm(p[0])) >= 0; }),
      cus: CUS.filter(function (c) { return cusIn(t, c); }),
      ccy: CCY.filter(function (c) { return new RegExp('\\b' + norm(c) + '\\b').test(t); })
    };
  }
  /* ---- filtrar filas ---- */
  function rowsOf(el) { var sel = el.getAttribute('data-vk-r'); if (!sel) return []; try { return Array.prototype.slice.call(el.querySelectorAll(sel)); } catch (e) { return []; } }
  function datesIn(t) {
    var out = [], m, re1 = /(\d{1,2})-(\d{1,2})-(\d{4})/g, re2 = /\b(\d{1,2}) (ene|feb|mar|abr|may|jun|jul|ago|sep|oct|nov|dic)\b(?:\.? (\d{4}))?/g;
    while ((m = re1.exec(t))) out.push(new Date(+m[3], +m[2] - 1, +m[1]));
    while ((m = re2.exec(t))) out.push(new Date(m[3] ? +m[3] : 2026, MON[m[2]], +m[1]));
    return out;
  }
  function hits(t, list) { return list.filter(function (x) { return t.indexOf(norm(x)) >= 0; }); }
  function keep(r) {
    var t = norm(r.textContent || '');
    if (S.cli.length) { var hc = hits(t, CLI); if (hc.length && !hc.some(function (x) { return S.cli.indexOf(x) >= 0; })) return false; }
    if (S.por.length) { var hp = harvest(t).filter(function (p) { return t.indexOf(norm(p[0])) >= 0; }).map(function (p) { return p[0]; }); if (hp.length && !hp.some(function (x) { return S.por.indexOf(x) >= 0; })) return false; }
    if (S.cus.length) { var hu = CUS.filter(function (c) { return cusIn(t, c); }); if (hu.length && !hu.some(function (x) { return S.cus.indexOf(x) >= 0; })) return false; }
    if (S.ccy.length) { var hy = CCY.filter(function (c) { return new RegExp('\\b' + norm(c) + '\\b').test(t); }); if (hy.length && !hy.some(function (x) { return S.ccy.indexOf(x) >= 0; })) return false; }
    if (S.dt !== 'hoy') { var ds = datesIn(t); if (ds.length) { var rg = range(), a = rg[0].getTime(), b = rg[1].getTime() + 86399999; if (!ds.some(function (d) { var x = d.getTime(); return x >= a && x <= b; })) return false; } }
    return true;
  }
  var hidden = 0;
  function apply() {
    hidden = 0;
    var tables = D.querySelectorAll('[data-vk]');
    for (var i = 0; i < tables.length; i++) rowsOf(tables[i]).forEach(function (r) {
      var k = keep(r);
      if (k) { if (r.hasAttribute('data-vk-g')) r.removeAttribute('data-vk-g'); } else { hidden++; if (!r.hasAttribute('data-vk-g')) r.setAttribute('data-vk-g', '1'); }
    });
    D.querySelectorAll('[data-vk-fb-n]').forEach(function (n) { var t = active() ? (hidden ? hidden + (hidden === 1 ? ' fila oculta' : ' filas ocultas') + ' en esta pantalla' : 'Ninguna fila oculta en esta pantalla') : ''; if (n.textContent !== t) n.textContent = t; });
  }
  function active() { return S.dt !== 'hoy' || S.cli.length || S.por.length || S.cus.length || S.ccy.length; }
  /* ---- dibujo ---- */
  var OPEN = null, DRAFT = null, Q = '';
  var IC = {
    cal: '<svg class="pc-ic" viewBox="0 0 20 20" aria-hidden="true"><rect x="3.5" y="4.5" width="13" height="12" rx="2.5"></rect><path d="M3.5 8.5h13M7 3v3M13 3v3"></path></svg>',
    chev: '<svg class="vk-fb-ch" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 8l4 4 4-4"></path></svg>'
  };
  function lbl(k) {
    var a = S[k];
    if (k === 'por') { if (!a.length) return 'Todos'; return a[0] + (a.length > 1 ? ' +' + (a.length - 1) : ''); }
    if (!a.length) return k === 'ccy' ? 'Todas' : 'Todos';
    return a[0] + (a.length > 1 ? ' +' + (a.length - 1) : '');
  }
  var NAMES = { cli: 'Cliente', por: 'Portafolio', cus: 'Custodio', ccy: 'Moneda' };
  function chip(k, txt, on, skip) {
    if (skip) return '';
    return '<div class="vk-fb-w"><button type="button" class="vk-fb-c" data-vk-fb-o="' + k + '" aria-haspopup="dialog" aria-expanded="' + (OPEN === k) + '" aria-pressed="' + !!on + '">' + (k === 'dt' ? IC.cal : '') + '<span class="vk-fb-k">' + (k === 'dt' ? 'Fecha' : NAMES[k]) + '</span><b>' + esc(txt) + '</b>' + IC.chev + '</button>' + (OPEN === k ? pop(k) : '') + '</div>';
  }
  function pop(k) {
    if (k === 'dt') {
      return '<div class="vk-fb-p vk-fb-pd" role="dialog" aria-label="Fecha"><div class="vk-fb-ph">Fecha</div>' +
        PRE.map(function (p) { return '<label class="vk-fb-o"><input type="radio" name="vk-fb-dt" value="' + p[0] + '"' + (DRAFT.dt === p[0] ? ' checked' : '') + ' data-vk-fb-dt="1"><span>' + p[1] + '</span></label>'; }).join('') +
        '<div class="vk-fb-rg"><label><small>Desde</small><input type="date" data-vk-fb-from="1" value="' + esc(DRAFT.from) + '"' + (DRAFT.dt === 'cust' ? '' : ' disabled') + '></label><label><small>Hasta</small><input type="date" data-vk-fb-to="1" value="' + esc(DRAFT.to) + '"' + (DRAFT.dt === 'cust' ? '' : ' disabled') + '></label></div>' +
        '<div class="vk-fb-pf"><button type="button" class="btn btn-ghost tk-sm" data-vk-fb-clr="dt">Volver a hoy</button><button type="button" class="btn btn-accent tk-sm" data-vk-fb-ok="dt">Aplicar</button></div></div>';
    }
    var pr = present(), opts, here;
    if (k === 'cli') { here = pr.cli; opts = CLI.map(function (c) { return { v: c, t: c, s: '' }; }); }
    else if (k === 'por') { here = pr.por.map(function (p) { return p[0]; }); opts = harvest(pageText()).filter(function (p) { return !DRAFT.cli.length || !p[2] || DRAFT.cli.indexOf(p[2]) >= 0; }).map(function (p) { return { v: p[0], t: p[0], s: p[1] + (p[2] ? ' · ' + p[2] : '') }; }); }
    else if (k === 'cus') { here = pr.cus; opts = CUS.map(function (c) { return { v: c, t: c, s: '' }; }); }
    else { here = pr.ccy; opts = CCY.map(function (c) { return { v: c, t: c, s: '' }; }); }
    var q = norm(Q);
    opts = opts.filter(function (o) { return !q || norm(o.t + ' ' + o.s).indexOf(q) >= 0; });
    opts.sort(function (a, b) { return (here.indexOf(b.v) >= 0) - (here.indexOf(a.v) >= 0); });
    var sel = DRAFT[k];
    return '<div class="vk-fb-p" role="dialog" aria-label="' + NAMES[k] + '"><div class="vk-fb-ph">' + NAMES[k] + (k === 'por' && S.cli.length ? '<small>de los clientes elegidos</small>' : '<small>primero los que aparecen en esta pantalla</small>') + '</div>' +
      (k === 'cli' || k === 'por' ? '<input class="vk-fb-q" type="search" placeholder="Buscar ' + NAMES[k].toLowerCase() + '" value="' + esc(Q) + '" data-vk-fb-q="1" aria-label="Buscar">' : '') +
      '<div class="vk-fb-l">' + (opts.length ? opts.map(function (o) { var h = here.indexOf(o.v) >= 0; return '<label class="vk-fb-o' + (h ? '' : ' far') + '"><input type="checkbox" value="' + esc(o.v) + '" data-vk-fb-x="' + k + '"' + (sel.indexOf(o.v) >= 0 ? ' checked' : '') + '><span>' + esc(o.t) + (o.s ? '<small>' + esc(o.s) + '</small>' : '') + '</span>' + (h ? '<i class="vk-fb-here">en pantalla</i>' : '') + '</label>'; }).join('') : '<div class="vk-fb-none">Sin resultados</div>') + '</div>' +
      '<div class="vk-fb-pf"><button type="button" class="btn btn-ghost tk-sm" data-vk-fb-clr="' + k + '">Quitar</button><button type="button" class="btn btn-accent tk-sm" data-vk-fb-ok="' + k + '">Aplicar</button></div></div>';
  }
  function html(h) {
    var skip = (h.getAttribute('data-vk-fb-skip') || '').split(/[\s,]+/);
    return '<div class="vk-fb" role="group" aria-label="Filtros de la vista">' +
      chip('dt', dtLabel(), S.dt !== 'hoy', skip.indexOf('dt') >= 0) +
      chip('cli', lbl('cli'), S.cli.length, skip.indexOf('cli') >= 0) + chip('por', lbl('por'), S.por.length, skip.indexOf('por') >= 0) +
      chip('cus', lbl('cus'), S.cus.length, skip.indexOf('cus') >= 0) + chip('ccy', lbl('ccy'), S.ccy.length, skip.indexOf('ccy') >= 0) +
      (active() ? '<button type="button" class="vk-fb-clrall" data-vk-fb-all="1">Limpiar filtros</button>' : '') +
      '<span class="vk-fb-n" data-vk-fb-n="1" aria-live="polite"></span></div>';
  }
  function paint() {
    D.querySelectorAll('[data-vk-fb-host]').forEach(function (h) {
      var want = JSON.stringify([S, OPEN, DRAFT, Q, h.getAttribute('data-vk-fb-skip')]);
      if (h.getAttribute('data-vk-fb-sig') === want && h.firstChild) return;
      h.setAttribute('data-vk-fb-sig', want); h.innerHTML = html(h);
    });
    var r = range(), txt = S.dt === 'hoy' ? sh(TODAY) : (+r[0] === +r[1] ? sh(r[0]) : r[0].getDate() + ' ' + MN[r[0].getMonth()] + ' al ' + sh(r[1]));
    D.querySelectorAll('.gdt .gdp-s > span:last-child').forEach(function (n) { if (!n.hasAttribute('data-vk-fb-d0')) n.setAttribute('data-vk-fb-d0', n.textContent); var w = S.dt === 'hoy' ? n.getAttribute('data-vk-fb-d0') : txt; if (n.textContent !== w) n.textContent = w; });
    apply();
  }
  function openP(k) { OPEN = k; DRAFT = JSON.parse(JSON.stringify(S)); Q = ''; paint(); var q = D.querySelector('[data-vk-fb-q]'); if (q) setTimeout(function () { q.focus(); }, 20); }
  function closeP() { OPEN = null; DRAFT = null; Q = ''; paint(); }
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var o = t.closest('[data-vk-fb-o]'); if (o) { var k = o.getAttribute('data-vk-fb-o'); if (OPEN === k) closeP(); else openP(k); return; }
    var ok = t.closest('[data-vk-fb-ok]'); if (ok) { var k2 = ok.getAttribute('data-vk-fb-ok'); if (k2 === 'dt') { S.dt = DRAFT.dt; S.from = DRAFT.from; S.to = DRAFT.to; } else { S[k2] = DRAFT[k2].slice(); if (k2 === 'cli' && S.por.length && S.cli.length) S.por = S.por.filter(function (v) { var p = POR.filter(function (x) { return x[0] === v; })[0]; return !p || S.cli.indexOf(p[2]) >= 0; }); } save(); closeP(); return; }
    var c = t.closest('[data-vk-fb-clr]'); if (c) { var k3 = c.getAttribute('data-vk-fb-clr'); if (k3 === 'dt') { S.dt = 'hoy'; } else S[k3] = []; save(); closeP(); return; }
    if (t.closest('[data-vk-fb-all]')) { S = blank(); save(); closeP(); return; }
    if (OPEN && !t.closest('.vk-fb-p')) closeP();
  });
  D.addEventListener('change', function (e) {
    var t = e.target; if (!t || !DRAFT) return;
    if (t.hasAttribute('data-vk-fb-x')) { var k = t.getAttribute('data-vk-fb-x'), a = DRAFT[k], i = a.indexOf(t.value); if (t.checked && i < 0) a.push(t.value); if (!t.checked && i >= 0) a.splice(i, 1); }
    else if (t.hasAttribute('data-vk-fb-dt')) { DRAFT.dt = t.value; paint(); }
    else if (t.hasAttribute('data-vk-fb-from')) DRAFT.from = t.value;
    else if (t.hasAttribute('data-vk-fb-to')) DRAFT.to = t.value;
  });
  D.addEventListener('input', function (e) { var t = e.target; if (t && t.hasAttribute && t.hasAttribute('data-vk-fb-q')) { Q = t.value; var pos = t.selectionStart; paint(); var q = D.querySelector('[data-vk-fb-q]'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (x) { } } } });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && OPEN) { closeP(); e.stopPropagation(); } }, true);
  W.addEventListener('storage', function (e) { if (e.key === KEY) { try { S = Object.assign(blank(), JSON.parse(e.newValue || '{}')); } catch (x) { S = blank(); } paint(); } });
  var css = [
    '[data-vk-g]{display:none!important}',
    '.vk-fb-host:empty{display:none}',
    '.vk-fb{display:flex;flex-wrap:wrap;align-items:center;gap:8px}',
    '.vk-fb-w{position:relative}',
    '.vk-fb-c{display:inline-flex;align-items:center;gap:6px;height:36px;padding:0 10px 0 14px;border:1px solid var(--line-2,var(--p-n-300));border-radius:18px;background:var(--bg,#fff);color:var(--fg,var(--p-n-900));font:400 14px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);cursor:pointer;white-space:nowrap;transition:background var(--m-fast),border-color var(--m-fast)}',
    '.vk-fb-c:hover{background:var(--vk-hover)}',
    '.vk-fb-c b{font-weight:500}',
    '.vk-fb-k{color:var(--fg-muted,var(--p-n-600))}',
    '.vk-fb-c[aria-pressed=true]{background:var(--p-st-info-bg);border-color:var(--p-ac-lavanda);color:var(--p-ac-lavanda)}.vk-fb-c[aria-pressed=true] .vk-fb-k{color:var(--p-ac-lavanda)}',
    '.vk-fb-c .pc-ic{width:18px;height:18px}',
    '.vk-fb-ch{width:16px;height:16px;stroke:currentColor;stroke-width:1.6;fill:none;stroke-linecap:round;stroke-linejoin:round;transition:transform var(--m-mod)}',
    '.vk-fb-c[aria-expanded=true] .vk-fb-ch{transform:rotate(180deg)}',
    '.vk-fb-clrall{height:36px;padding:0 12px;border:0;border-radius:18px;background:transparent;color:var(--accent-ink);font:500 14px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);cursor:pointer}',
    '.vk-fb-clrall:hover{background:var(--p-n-100)}',
    '.vk-fb-n{margin-left:4px;font:400 12px/1.3 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--fg-muted,var(--p-n-600))}',
    '.vk-fb-p{position:absolute;top:calc(100% + 6px);left:0;z-index:60;width:320px;max-width:calc(100vw - 32px);display:grid;gap:8px;padding:14px;background:var(--bg,#fff);border-radius:16px;box-shadow:0 8px 28px rgba(32,33,36,.18),0 0 0 1px rgba(32,33,36,.06);font:400 14px/1.4 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--fg,var(--p-n-900))}',
    '.vk-fb-ph{display:grid;gap:2px;font-weight:500}.vk-fb-ph small{font-weight:400;font-size:12px;color:var(--fg-muted,var(--p-n-600))}',
    '.vk-fb-q{height:36px;padding:0 12px;border:1px solid var(--line-2,var(--p-n-300));border-radius:18px;font:inherit;outline:none}.vk-fb-q:focus{border-color:var(--p-n-900)}',
    '.vk-fb-l{display:grid;gap:2px;max-height:300px;overflow:auto;margin:0 -6px;padding:0 6px}',
    '.vk-fb-o{display:flex;align-items:center;gap:10px;min-height:36px;padding:4px 8px;border-radius:10px;cursor:pointer}.vk-fb-o:hover{background:var(--vk-hover)}',
    '.vk-fb-o input{width:16px;height:16px;margin:0;accent-color:var(--p-n-900);flex:none}',
    '.vk-fb-o span{display:grid;gap:1px;flex:1;min-width:0}.vk-fb-o small{font-size:12px;color:var(--fg-muted,var(--p-n-600))}',
    '.vk-fb-o.far span{color:var(--fg-muted,var(--p-n-600))}',
    '.vk-fb-here{font-style:normal;font-size:11px;color:var(--fg-muted,var(--p-n-600));white-space:nowrap}',
    '.vk-fb-none{padding:12px 8px;color:var(--fg-muted,var(--p-n-600))}',
    '.vk-fb-rg{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding-top:4px}.vk-fb-rg label{display:grid;gap:4px}.vk-fb-rg small{font-size:12px;color:var(--fg-muted,var(--p-n-600))}',
    '.vk-fb-rg input{height:36px;padding:0 10px;border:1px solid var(--line-2,var(--p-n-300));border-radius:10px;font:inherit;min-width:0}.vk-fb-rg input:disabled{opacity:.5}',
    '.vk-fb-pf{display:flex;justify-content:flex-end;gap:8px;padding-top:6px;border-top:1px solid var(--line-1,var(--p-n-200))}'
  ].join('\n');
  function start() {
    var st = D.createElement('style'); st.setAttribute('data-vk-fb', '1'); st.textContent = css; D.head.appendChild(st);
    paint();
    var tm = null;
    if (W.MutationObserver) new MutationObserver(function (ms) {
      for (var i = 0; i < ms.length; i++) { var n = ms[i].target; if (n && n.closest && n.closest('[data-vk-fb-host]')) continue; if (tm) clearTimeout(tm); tm = setTimeout(paint, 60); return; }
    }).observe(D.body, { subtree: true, childList: true, characterData: true });
  }
  W.__vkFb = { state: function () { return S; }, apply: apply };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* ==== vk-meta · meta de liberación fija en la barra superior de todas las pantallas ====
   El contador parte a las 09:40:00 de la sesión de ejemplo (140 min hasta las 12:00) y sigue corriendo al cambiar de pantalla. */
(function () {
  var W = window, D = document, KEY = 'vk-meta-t0', TOTAL = 140 * 60, t0 = Date.now();
  try { var s = +W.localStorage.getItem(KEY); if (s && Date.now() - s < 6 * 3600 * 1000) t0 = s; else W.localStorage.setItem(KEY, String(t0)); } catch (e) { }
  function left() { return Math.max(0, TOTAL - Math.floor((Date.now() - t0) / 1000)); }
  function p2(x) { return ('0' + x).slice(-2); }
  function txt() { var l = left(); return l ? 'faltan ' + p2(Math.floor(l / 3600)) + ':' + p2(Math.floor(l % 3600 / 60)) + ':' + p2(l % 60) : 'meta vencida'; }
  var HG = '<svg class="g-hg" viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3.5h8M6 16.5h8M6.5 3.5c0 3.2 3.5 4.6 3.5 6.5S6.5 13.3 6.5 16.5M13.5 3.5c0 3.2-3.5 4.6-3.5 6.5s3.5 3.3 3.5 6.5"></path><path class="g-hg-s" d="M8 15.5h4l-2-2.2z"></path></svg>';
  function paint() {
    var t = txt();
    D.querySelectorAll('[data-vk-meta-host]').forEach(function (h) {
      var c = h.querySelector('.vk-meta-cd');
      if (!c) { var ck = h.querySelector('.vk-clk'); h.innerHTML = '<span class="gdp gdp-s vk-meta" role="timer" title="Meta de liberación del día: 12:00">' + HG + '<span>Meta 12:00 · <span class="vk-meta-cd"></span></span></span>'; if (ck) h.insertBefore(ck, h.firstChild); c = h.querySelector('.vk-meta-cd'); }
      if (c.textContent !== t) c.textContent = t;
      var sp = h.querySelector('.vk-meta'); if (sp && sp.getAttribute('aria-label') !== 'Meta de liberación 12:00, ' + t) sp.setAttribute('aria-label', 'Meta de liberación 12:00, ' + t);
    });
  }
  var css = '.g-hg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round;transform-origin:50% 50%;animation:g-hg-flip 3s ease-in-out infinite}.g-hg .g-hg-s{fill:currentColor;stroke:none;opacity:.85}@keyframes g-hg-flip{0%,80%{transform:rotate(0)}100%{transform:rotate(180deg)}}@media (prefers-reduced-motion:reduce){.g-hg{animation:none}}.vk-meta-cd{font-variant-numeric:tabular-nums}';
  function start() { var st = D.createElement('style'); st.setAttribute('data-vk-meta', '1'); st.textContent = css; D.head.appendChild(st); paint(); setInterval(paint, 1000); if (W.MutationObserver) new MutationObserver(function () { var h = D.querySelector('[data-vk-meta-host]'); if (h && !h.querySelector('.vk-meta-cd')) paint(); }).observe(D.body, { subtree: true, childList: true }); }
  W.__vkMeta = { t0: function () { return t0; }, left: left, text: txt };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* ==== vk-clock · hora actual en la barra superior, con zona horaria elegible por usuario ====
   Se pinta dentro de [data-vk-meta-host], antes de la meta. La zona elegida se guarda en localStorage (vk-tz);
   en producción va en las preferencias del usuario. Por defecto: la zona del navegador si está en la lista, si no Santiago. */
(function () {
  var W = window, D = document, KEY = 'vk-tz';
  var Z = [['America/Santiago', 'Chile', 'CL'], ['America/Lima', 'Perú', 'PE'], ['America/Bogota', 'Colombia', 'CO'], ['America/Mexico_City', 'México', 'MX'], ['America/Panama', 'Panamá', 'PA'], ['America/Guayaquil', 'Ecuador', 'EC'], ['America/Argentina/Buenos_Aires', 'Argentina', 'AR'], ['America/Sao_Paulo', 'Brasil', 'BR'], ['America/New_York', 'EE. UU. (Nueva York)', 'US'], ['Europe/Madrid', 'España', 'ES']];
  function find(tz) { for (var i = 0; i < Z.length; i++) if (Z[i][0] === tz) return Z[i]; return null; }
  var tz = null;
  try { tz = W.localStorage.getItem(KEY); } catch (e) { }
  if (!find(tz)) { var b = ''; try { b = Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { } tz = find(b) ? b : 'America/Santiago'; }
  function hm(z, sec) { try { return new Intl.DateTimeFormat('es-CL', { timeZone: z, hour: '2-digit', minute: '2-digit', second: sec ? '2-digit' : undefined, hour12: false }).format(new Date()); } catch (e) { return '--:--'; } }
  function off(z) { try { var p = new Intl.DateTimeFormat('en-US', { timeZone: z, timeZoneName: 'shortOffset' }).formatToParts(new Date()); for (var i = 0; i < p.length; i++) if (p[i].type === 'timeZoneName') return p[i].value.replace('GMT', 'UTC'); } catch (e) { } return ''; }
  var IC = '<svg class="pc-ic" viewBox="0 0 20 20" aria-hidden="true" style="width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round"><circle cx="10" cy="10" r="6.5"></circle><path d="M10 6.5V10l2.5 1.6"></path></svg>';
  var CV = '<svg viewBox="0 0 20 20" aria-hidden="true" style="width:12px;height:12px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round"><path d="M6 8l4 4 4-4"></path></svg>';
  var pop = null;
  function label() { var z = find(tz); return hm(tz, false) + ' · ' + z[2]; }
  function paint() {
    D.querySelectorAll('[data-vk-meta-host]').forEach(function (h) {
      var k = h.querySelector('.vk-clk');
      if (!k) {
        k = D.createElement('button'); k.type = 'button'; k.className = 'gdp vk-clk'; k.setAttribute('aria-haspopup', 'listbox');
        k.innerHTML = IC + '<span class="vk-clk-t"></span>' + CV;
        k.addEventListener('click', function (e) { e.stopPropagation(); toggle(k); });
        h.insertBefore(k, h.firstChild);
      }
      var t = k.querySelector('.vk-clk-t'), l = label(); if (t.textContent !== l) t.textContent = l;
      var z = find(tz); k.title = 'Hora en ' + z[1] + ' (' + off(tz) + '). Clic para cambiar tu zona horaria';
      k.setAttribute('aria-label', 'Hora actual ' + hm(tz, false) + ' en ' + z[1] + '. Cambiar zona horaria');
      k.setAttribute('aria-expanded', String(!!pop));
    });
    if (pop) pop.querySelectorAll('[data-tz]').forEach(function (o) { var tt = o.querySelector('.t'); var v = hm(o.getAttribute('data-tz'), false); if (tt.textContent !== v) tt.textContent = v; });
  }
  function close() { if (pop) { pop.remove(); pop = null; paint(); } }
  function toggle(btn) {
    if (pop) { close(); return; }
    var r = btn.getBoundingClientRect();
    pop = D.createElement('div'); pop.className = 'vk-tzp'; pop.setAttribute('role', 'listbox'); pop.setAttribute('aria-label', 'Zona horaria');
    pop.style.top = (r.bottom + 8) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, W.innerWidth - 300)) + 'px';
    var html = '<div class="h"><b>Tu zona horaria</b><span>La hora de la barra y de los avisos se muestra en esta zona.</span></div>';
    Z.forEach(function (z) { html += '<button type="button" role="option" data-tz="' + z[0] + '" aria-selected="' + (z[0] === tz) + '"><span class="c">' + z[2] + '</span><span class="n">' + z[1] + '<small>' + off(z[0]) + '</small></span><span class="t"></span></button>'; });
    pop.innerHTML = html;
    pop.addEventListener('click', function (e) {
      e.stopPropagation(); var o = e.target.closest('[data-tz]'); if (!o) return;
      tz = o.getAttribute('data-tz'); try { W.localStorage.setItem(KEY, tz); } catch (er) { }
      try { W.dispatchEvent(new CustomEvent('vk-tz', { detail: { tz: tz } })); } catch (er) { }
      close();
    });
    D.body.appendChild(pop); paint();
    var cur = pop.querySelector('[aria-selected="true"]'); if (cur) cur.focus();
  }
  D.addEventListener('click', function (e) { if (pop && !pop.contains(e.target)) close(); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  W.addEventListener('resize', close);
  var css = '[data-vk-meta-host]{display:inline-flex;align-items:center;gap:8px}.vk-clk .vk-clk-t{font-variant-numeric:tabular-nums}.vk-clk:hover{background:rgba(255,255,255,.18)}' +
    '.vk-tzp{position:fixed;z-index:2147482000;width:290px;max-height:min(460px,70vh);overflow:auto;background:#fff;color:var(--p-n-900);border-radius:16px;box-shadow:0 8px 28px rgba(0,0,0,.22);padding:8px;font:400 13px/1.35 var(--font-sans,"Google Sans",system-ui,sans-serif)}' +
    '.vk-tzp .h{display:grid;gap:2px;padding:8px 10px 10px}.vk-tzp .h b{font-weight:500;font-size:14px}.vk-tzp .h span{color:var(--p-n-600);font-size:12px}' +
    '.vk-tzp button{display:grid;grid-template-columns:30px 1fr auto;align-items:center;gap:8px;width:100%;padding:8px 10px;border:0;border-radius:10px;background:transparent;text-align:left;font:inherit;color:inherit;cursor:pointer}' +
    '.vk-tzp button:hover,.vk-tzp button:focus-visible{background:var(--p-n-100);outline:none}.vk-tzp button[aria-selected="true"]{background:var(--p-st-info-bg)}' +
    '.vk-tzp .c{font:500 11px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-600);border:1px solid var(--p-n-300);border-radius:6px;padding:4px 0;text-align:center}' +
    '.vk-tzp .n small{display:block;color:var(--p-n-600);font-size:11px}.vk-tzp .t{font-variant-numeric:tabular-nums;font-weight:500}';
  function start() { var st = D.createElement('style'); st.setAttribute('data-vk-clk', '1'); st.textContent = css; D.head.appendChild(st); paint(); setInterval(paint, 1000); if (W.MutationObserver) new MutationObserver(function () { var h = D.querySelector('[data-vk-meta-host]'); if (h && !h.querySelector('.vk-clk')) paint(); }).observe(D.body, { subtree: true, childList: true }); }
  W.__vkClock = { tz: function () { return tz; }, zones: Z };
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();

/* ==== vk-notes · notas personales flotantes en todas las pantallas ====
   Botón junto a Ask varenne ([data-vk-notes-host]). Ventana movible y redimensionable, con tamaños rápidos
   (compacta, media y modo reunión a pantalla completa), formato (negrita, cursiva, subrayado, título, listas, checklist, resaltado)
   y varias notas. Se guardan solo en este navegador (localStorage): en el producto se guardan por usuario. */
(function () {
  var W = window, D = document, KEY = 'vk-notes-v1', root = null, S = null, saveT = null;
  function load() {
    var o = null; try { o = JSON.parse(W.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    if (!o || !o.notes || !o.notes.length) o = { cur: 'n1', size: 'm', pos: null, notes: [{ id: 'n1', t: 'Reunión Cifuentes · 15:00', h: '<h3>Reunión Cifuentes</h3><ul class="nt-ck"><li data-ck="1">Revisar rentabilidad de agosto</li><li data-ck="0">Explicar el root EUR sin portafolio</li><li data-ck="0">Confirmar fecha del comité</li></ul><p><b>Acuerdos:</b> </p>', at: Date.now() }, { id: 'n0b', ar: 1, t: 'Cierre de agosto · pendientes Andes Custodia', h: '<h3>Cierre de agosto · pendientes Andes Custodia</h3><p>El código X29 apareció 3 veces: pedir a Andes Custodia la glosa y proponer homologación.</p><ul class="nt-ck"><li data-ck="1">Escalar a Puerto Valores la cartola de ACC-2210</li><li data-ck="1">Revisar dividendos del FI Rentas IV</li></ul>', at: Date.now() - 86400000 * 26 }, { id: 'n0a', ar: 1, t: 'Comité Familia Hidalgo · julio', h: '<h3>Comité Familia Hidalgo · julio</h3><p><b>Acuerdos:</b> mantener el compromiso en CHL Infraestructura; revisar el NAV del 30 jun cuando llegue.</p>', at: Date.now() - 86400000 * 58 }] };
    return o;
  }
  function save() { try { W.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { } }
  function cur() { return S.notes.filter(function (n) { return n.id === S.cur; })[0] || S.notes[0]; }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var I = {
    note: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3.5h7.5L15.5 6.5v10H5z"></path><path d="M12.5 3.5v3h3M7.5 10h5M7.5 13h3.5"></path></svg>',
    x: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"></path></svg>',
    plus: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4.5v11M4.5 10h11"></path></svg>',
    del: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4.5h4V6M6 6l.8 10h6.4L14 6"></path></svg>',
    find: '<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5"></circle><path d="M12.3 12.3L16.5 16.5"></path></svg>',
    arch: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3.5" y="4" width="13" height="3.5" rx="1"></rect><path d="M4.8 7.5v8h10.4v-8M8 10.5h4"></path></svg>'
  };
  var TB = [
    ['bold', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4.5h5a2.75 2.75 0 0 1 0 5.5H6zM6 10h5.75a2.75 2.75 0 0 1 0 5.5H6z"/></svg>', 'Negrita (Ctrl+B)'], ['italic', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 4.5h6M5.5 15.5h6M11.5 4.5l-3 11"/></svg>', 'Cursiva (Ctrl+I)'], ['underline', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4v5.5a4 4 0 0 0 8 0V4M5 16.5h10"/></svg>', 'Subrayado (Ctrl+U)'], ['h', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4.5v11M13 4.5v11M5 10h8M16 9.5l1.5-1v7"/></svg>', 'Título'],
    ['sep'], ['insertUnorderedList', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 6h8.5M8 10h8.5M8 14h8.5"/><circle cx="4.5" cy="6" r=".9"/><circle cx="4.5" cy="10" r=".9"/><circle cx="4.5" cy="14" r=".9"/></svg>', 'Lista con viñetas'], ['insertOrderedList', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 6h8M8.5 10h8M8.5 14h8M3.5 4.5l1-.5v3.5M3.3 12.2a1 1 0 0 1 1.9.3c0 .9-1.9 1.6-1.9 2.5h2"/></svg>', 'Lista numerada'], ['check', '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="3.5" y="4" width="5" height="5" rx="1.2"/><path d="M4.6 6.5l1 1 1.8-2M11 6.5h5.5M3.5 11.5h5v5h-5zM11 14h5.5"/></svg>', 'Lista de tareas'],
    ['sep'], ['hilite', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.5 4l4.5 4.5-6 6H5.5V10zM4 16.5h12"/></svg>', 'Resaltar'], ['removeFormat', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 4.5h10M10 4.5l-2.5 11M5.5 12.5l5 5M10.5 12.5l-5 5"/></svg>', 'Quitar formato']
  ];
  var css = [
    '.nt-btn{cursor:pointer}.nt-btn[aria-pressed=true]{background:rgba(255,255,255,.22)}',
    '.nt{position:fixed;z-index:85;display:grid;grid-template-rows:auto auto auto 1fr auto;min-width:300px;min-height:260px;max-width:calc(100vw - 16px);max-height:calc(100vh - 56px);background:var(--bg,#fff);border-radius:20px;box-shadow:0 12px 40px rgba(32,33,36,.22),0 0 0 1px var(--line-1,var(--p-n-200));overflow:hidden;resize:both;font-family:var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-900)}',
    '.nt.full{inset:52px 12px 12px 12px!important;width:auto!important;height:auto!important;max-height:none;resize:none;border-radius:20px}',
    '.nt-h{display:flex;align-items:center;gap:8px;padding:10px 10px 8px 16px;cursor:move;user-select:none;background:var(--bg,#fff);border-bottom:1px solid var(--line-1,var(--p-n-200))}',
    '.nt-h select{flex:1 1 0;width:0;min-width:0;height:32px;padding:0 8px;border:0;border-radius:10px;background:transparent;font:500 14px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-900);cursor:pointer}',
    '.nt-h select:hover{background:var(--vk-hover)}',
    '.nt-sz{margin-left:auto;display:flex;gap:2px;padding:2px;border-radius:12px;background:var(--surface-1,var(--p-n-100))}',
    '.nt-sz button{height:26px;padding:0 8px;border:0;border-radius:8px;background:transparent;font:500 12px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-600);cursor:pointer;white-space:nowrap}',
    '.nt-sz button[aria-pressed=true]{background:#fff;color:var(--p-n-900);box-shadow:0 1px 2px rgba(0,0,0,.12)}',
    '.nt-ib{width:32px;height:32px;flex:none;border:0;border-radius:16px;background:transparent;color:var(--p-n-600);cursor:pointer;display:grid;place-items:center}.nt-ib:hover{background:rgba(0,0,0,.06);color:var(--p-n-900)}',
    '.nt-ib svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}',
    '.nt-tb{display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:6px 10px;border-bottom:1px solid var(--line-1,var(--p-n-200));background:var(--surface-1,var(--p-n-50))}',
    '.nt-tb button{min-width:30px;height:30px;padding:0 6px;border:0;border-radius:8px;background:transparent;font:400 14px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-ac-grafito-ink);cursor:pointer}.nt-tb button:hover{background:rgba(0,0,0,.06)}',
    '.nt-tb i.s{width:1px;height:18px;margin:0 4px;background:var(--line-2,var(--p-n-300))}',
    '.nt-hl{background:var(--accent-weak,var(--p-st-info-bg));padding:0 2px;border-radius:2px}',
    '.nt-ed{overflow:auto;padding:14px 18px 18px;outline:none;font:400 15px/1.55 var(--font-sans,"Google Sans",system-ui,sans-serif);min-height:0}',
    '.nt.full .nt-ed{padding:22px 32px;font-size:17px;max-width:none}',
    '.nt-ed:empty::before{content:attr(data-ph);color:var(--p-ac-grafito)}',
    '.nt-ed h3{margin:6px 0 8px;font:500 19px/1.3 var(--font-sans,"Google Sans",system-ui,sans-serif)}.nt-ed p{margin:0 0 6px}.nt-ed ul,.nt-ed ol{margin:4px 0 8px;padding-left:22px}',
    '.nt-ed ul.nt-ck{list-style:none;padding-left:2px}.nt-ed ul.nt-ck li{position:relative;padding-left:28px;margin:4px 0}',
    '.nt-ed ul.nt-ck li::before{content:"";position:absolute;left:0;top:3px;width:16px;height:16px;border:1.5px solid var(--p-n-500);border-radius:4px;background:#fff;cursor:pointer}',
    '.nt-ed ul.nt-ck li[data-ck="1"]{color:var(--p-n-600);text-decoration:line-through}',
    '.nt-ed ul.nt-ck li[data-ck="1"]::before{background:var(--p-ac-lavanda) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath d=%27M3.5 8.5l3 3 6-7%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/12px no-repeat;border-color:var(--p-ac-lavanda)}',
    '.nt-ed mark{background:var(--accent-weak,var(--p-st-info-bg))}',
    '.nt-f{display:flex;justify-content:space-between;gap:8px;padding:6px 16px 8px;border-top:1px solid var(--line-1,var(--p-n-200));font:400 11px/1.3 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-600)}',
    '.nt-ib[aria-pressed=true]{background:var(--accent-weak,var(--p-st-info-bg));color:var(--accent-ink)}',
    '.nt-ar{display:flex;align-items:center;gap:10px;padding:8px 16px;background:var(--surface-1,var(--p-n-100));font:400 13px/1.3 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-ac-grafito-ink)}.nt-ar[hidden]{display:none}',
    '.nt-ar button{margin-left:auto;height:28px;padding:0 12px;border:1px solid var(--line-2,var(--p-n-300));border-radius:14px;background:var(--bg,#fff);font:500 12px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--accent-ink);cursor:pointer}',
    '.nt-sr{grid-row:2/5;display:grid;grid-template-rows:auto auto 1fr;min-height:0}.nt-sr[hidden]{display:none}',
    '.nt-sr .q{display:flex;align-items:center;gap:8px;margin:12px 14px 8px;height:40px;padding:0 14px;border-radius:20px;background:var(--surface-1,var(--p-n-100))}.nt-sr .q svg{width:18px;height:18px;fill:none;stroke:var(--p-n-600);stroke-width:1.6;stroke-linecap:round}',
    '.nt-sr .q input{flex:1;min-width:0;border:0;background:transparent;outline:none;font:400 14px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-900)}',
    '.nt-sr .fl{display:flex;gap:6px;padding:0 14px 8px;flex-wrap:wrap}.nt-sr .fl button{height:30px;padding:0 12px;border:1px solid var(--line-2,var(--p-n-300));border-radius:15px;background:var(--bg,#fff);font:500 12.5px/1 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-ac-grafito-ink);cursor:pointer}',
    '.nt-sr .fl button[aria-pressed=true]{background:var(--fg,var(--p-n-900));border-color:var(--fg,var(--p-n-900));color:#fff}.nt-sr .fl i{font-style:normal;opacity:.7;margin-left:4px}',
    '.nt-sr ul{list-style:none;margin:0;padding:0 8px 10px;overflow:auto;min-height:0}.nt-sr li button{display:grid;gap:3px;width:100%;padding:10px 10px;border:0;border-radius:12px;background:transparent;text-align:left;cursor:pointer;font-family:var(--font-sans,"Google Sans",system-ui,sans-serif)}',
    '.nt-sr li button:hover,.nt-sr li button:focus-visible{background:var(--vk-hover);outline:none}.nt-sr li button[aria-current=true]{background:var(--accent-weak,var(--p-st-info-bg))}',
    '.nt-sr .r1{display:flex;align-items:center;gap:8px;font:500 14px/1.3 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-900)}.nt-sr .r1 span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.nt-sr .chp{flex:none;height:20px;padding:0 8px;border-radius:10px;font:500 11px/20px var(--font-sans,"Google Sans",system-ui,sans-serif);background:var(--surface-1,var(--p-n-100));color:var(--p-n-600)}.nt-sr .chp.op{background:var(--accent-weak,var(--p-st-info-bg));color:var(--accent-ink)}',
    '.nt-sr .r2{font:400 12.5px/1.4 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-600);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.nt-sr .r2 mark{background:var(--accent-weak,var(--p-st-info-bg));color:var(--p-n-900);border-radius:2px;padding:0 1px}',
    '.nt-sr .r3{font:400 11.5px/1.3 var(--font-sans,"Google Sans",system-ui,sans-serif);color:var(--p-n-600)}.nt-sr .em{padding:24px 16px;text-align:center;color:var(--p-n-600);font:400 13px/1.4 var(--font-sans,"Google Sans",system-ui,sans-serif)}',
    '.nt.srch .nt-tb,.nt.srch .nt-ed,.nt.srch .nt-ar{display:none}',
    '.nt{display:flex!important;flex-direction:column}.nt>*{flex:none}.nt>.nt-ed{flex:1 1 auto;min-height:0}.nt>.nt-sr:not([hidden]){flex:1 1 auto;min-height:0}',
    '.nt-tb{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.nt-tb::-webkit-scrollbar{display:none}',
    '.nt-tb button{display:inline-grid;place-items:center;width:30px;min-width:30px;padding:0}.nt-tb button svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}.nt-tb button svg circle{fill:currentColor;stroke:none}',
    '.nt-tb .nt-sz{flex:none;margin-left:auto}.nt-tb .nt-sz button{width:auto;min-width:26px;padding:0 7px;display:inline-grid;place-items:center}.nt-sz button svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}',
    '.nt-ed ul.nt-ck li[data-ck="1"]::before{background-color:var(--p-n-900)!important;border-color:var(--p-n-900)!important}',
    '.nt-btn[aria-pressed=true]{background:var(--vk-active,rgba(11,11,12,.08))!important;box-shadow:inset 0 0 0 1px rgba(11,11,12,.16)}',
    '.nt-ed mark,.nt-hl{background:var(--accent-weak)}',
    '@media print{.nt{display:none}}'
  ].join('\n');
  function paintBtn() {
    D.querySelectorAll('[data-vk-notes-host]').forEach(function (h) {
      if (!h.querySelector('.nt-btn')) h.innerHTML = '<button class="gdp nt-btn" type="button" data-nt-toggle="1" aria-pressed="false" title="Notas · abre tu bloc en cualquier pantalla">' + I.note.replace('<svg ', '<svg class="pc-ic" ') + '<span>Notas</span></button>';
      var b = h.querySelector('.nt-btn'); var on = String(!!(root && !root.hidden)); if (b.getAttribute('aria-pressed') !== on) b.setAttribute('aria-pressed', on);
    });
  }
  function sizes() { return [['s', 'S', 340, 300], ['m', 'M', 460, 440], ['l', 'L', 680, 600], ['full', '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5"/></svg>', 0, 0]]; }
  function place() {
    var el = root.querySelector('.nt'), sz = sizes().filter(function (x) { return x[0] === S.size; })[0] || sizes()[1];
    el.classList.toggle('full', S.size === 'full');
    if (S.size !== 'full') {
      if (S.w && S.h && S.size === 'custom') { el.style.width = S.w + 'px'; el.style.height = S.h + 'px'; }
      else { el.style.width = sz[2] + 'px'; el.style.height = sz[3] + 'px'; }
      var p = S.pos || { x: W.innerWidth - (parseInt(el.style.width, 10) || 460) - 24, y: 60 };
      p.x = Math.max(8, Math.min(p.x, W.innerWidth - 120)); p.y = Math.max(48, Math.min(p.y, W.innerHeight - 80));
      el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
    } else { el.style.left = ''; el.style.top = ''; }
    root.querySelectorAll('.nt-sz button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-sz') === S.size)); });
  }
  function fill() {
    var n = cur(), sel = root.querySelector('.nt-h select');
    sel.innerHTML = S.notes.filter(function (x) { return !x.ar || x.id === n.id; }).map(function (x) { return '<option value="' + x.id + '"' + (x.id === n.id ? ' selected' : '') + '>' + esc((x.ar ? 'Archivada · ' : '') + (x.t || 'Sin título')) + '</option>'; }).join('');
    root.querySelector('.nt-ed').innerHTML = n.h || '';
    var ar = root.querySelector('.nt-ar'); ar.hidden = !n.ar; ar.querySelector('span').textContent = 'Nota archivada el ' + fdt(n.arAt || n.at) + '. Puedes editarla o reabrirla.';
    var ab = root.querySelector('[data-nt-arch]'); ab.title = n.ar ? 'Reabrir nota' : 'Archivar nota · sale de la lista de abiertas, sigue en la búsqueda'; ab.setAttribute('aria-label', ab.title);
    stamp();
  }
  function stamp() { var n = cur(); var d = new Date(n.at || Date.now()); root.querySelector('.nt-st').textContent = 'Guardada ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2) + ' · solo la ves tú'; var no = S.notes.filter(function (x) { return !x.ar; }).length, na = S.notes.length - no; root.querySelector('.nt-ct').textContent = no + (no === 1 ? ' abierta' : ' abiertas') + (na ? ' · ' + na + (na === 1 ? ' archivada' : ' archivadas') : ''); }
  function plain(h) { var t = D.createElement('div'); t.innerHTML = String(h || '').replace(/<\/(h\d|p|li|div|ul|ol)>|<br\s*\/?>/gi, '\n'); return (t.textContent || ''); }
  function title(h) { var s = plain(h).split('\n').map(function (x) { return x.trim(); }).filter(Boolean)[0] || ''; return s.slice(0, 48) || 'Nota sin título'; }
  function fdt(ms) { var d = new Date(ms || Date.now()), M = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']; return d.getDate() + ' ' + M[d.getMonth()] + (d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : '') + ' · ' + ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function norm(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var Q = { q: '', f: 'all' };
  function snip(txt, q) {
    var t = txt.replace(/\s+/g, ' ').trim(); if (!q) return esc(t.slice(0, 160));
    var i = norm(t).indexOf(norm(q)); if (i < 0) return esc(t.slice(0, 160));
    var a = Math.max(0, i - 50), pre = (a ? '…' : '') + t.slice(a, i), hit = t.slice(i, i + q.length), post = t.slice(i + q.length, i + q.length + 110);
    return esc(pre) + '<mark>' + esc(hit) + '</mark>' + esc(post) + (i + q.length + 110 < t.length ? '…' : '');
  }
  function renderSearch() {
    var box = root.querySelector('.nt-sr'), q = Q.q.trim(), nq = norm(q);
    var all = S.notes.slice().sort(function (a, b) { return (b.at || 0) - (a.at || 0); });
    var cnt = { all: all.length, op: all.filter(function (n) { return !n.ar; }).length, ar: all.filter(function (n) { return n.ar; }).length };
    box.querySelectorAll('.fl button').forEach(function (b) { var k = b.getAttribute('data-f'); b.setAttribute('aria-pressed', String(Q.f === k)); b.querySelector('i').textContent = cnt[k]; });
    var rows = all.filter(function (n) { return Q.f === 'all' || (Q.f === 'ar' ? n.ar : !n.ar); }).filter(function (n) { return !nq || norm((n.t || '') + ' ' + plain(n.h)).indexOf(nq) >= 0; });
    var ul = box.querySelector('ul');
    if (!rows.length) { ul.innerHTML = '<li class="em">' + (q ? 'Ninguna nota contiene «' + esc(q) + '».' : 'No hay notas en esta lista.') + '</li>'; return; }
    ul.innerHTML = rows.map(function (n) {
      var body = plain(n.h).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); var rest = body.slice(1).join(' · ') || body.join(' · ');
      return '<li><button type="button" data-nt-open="' + n.id + '" aria-current="' + (n.id === S.cur) + '"><span class="r1"><span>' + esc(n.t || 'Nota sin título') + '</span><i class="chp' + (n.ar ? '' : ' op') + '">' + (n.ar ? 'Archivada' : 'Abierta') + '</i></span><span class="r2">' + snip(rest, q) + '</span><span class="r3">Editada ' + fdt(n.at) + '</span></button></li>';
    }).join('');
  }
  function setSearch(on) { var el = root.querySelector('.nt'); el.classList.toggle('srch', !!on); root.querySelector('.nt-sr').hidden = !on; root.querySelector('[data-nt-find]').setAttribute('aria-pressed', String(!!on)); if (on) { renderSearch(); var i = root.querySelector('.nt-sr input'); i.value = Q.q; setTimeout(function () { i.focus(); }, 10); } }
  function changed() {
    var n = cur(), ed = root.querySelector('.nt-ed'); n.h = ed.innerHTML; n.t = title(n.h); n.at = Date.now();
    clearTimeout(saveT); saveT = setTimeout(function () { save(); var o = root.querySelector('.nt-h select option[value="' + n.id + '"]'); if (o) o.textContent = n.t; stamp(); W.dispatchEvent(new Event('vk-notes')); }, 300);
  }
  function build() {
    var s0 = D.createElement('style'); s0.setAttribute('data-vk-notes', '1'); s0.textContent = css; D.head.appendChild(s0);
    root = D.createElement('div'); root.setAttribute('data-nt-root', '1'); root.hidden = true;
    root.innerHTML = '<section class="nt" role="dialog" aria-label="Notas">' +
      '<div class="nt-h" data-nt-drag="1"><select aria-label="Elegir nota"></select>' +
      '<button class="nt-ib" type="button" data-nt-find="1" aria-pressed="false" title="Buscar en tus notas · abiertas y archivadas (Ctrl+K)" aria-label="Buscar notas">' + I.find + '</button>' +
      '<button class="nt-ib" type="button" data-nt-new="1" title="Nueva nota" aria-label="Nueva nota">' + I.plus + '</button>' +
      '<button class="nt-ib" type="button" data-nt-arch="1" title="Archivar nota" aria-label="Archivar nota">' + I.arch + '</button>' +
      '<button class="nt-ib" type="button" data-nt-del="1" title="Borrar esta nota" aria-label="Borrar nota">' + I.del + '</button>' +
      '<button class="nt-ib" type="button" data-nt-close="1" title="Cerrar · Esc" aria-label="Cerrar">' + I.x + '</button></div>' +
      '<div class="nt-tb" role="toolbar" aria-label="Formato">' + TB.map(function (t) { return t[0] === 'sep' ? '<i class="s"></i>' : '<button type="button" data-nt-cmd="' + t[0] + '" title="' + t[2] + '" aria-label="' + t[2] + '">' + t[1] + '</button>'; }).join('') + '<div class="nt-sz" role="group" aria-label="Tamaño">' + sizes().map(function (x) { return '<button type="button" data-sz="' + x[0] + '" title="' + ({ s: 'Compacta', m: 'Media', l: 'Grande', full: 'Modo reunión: pantalla completa' })[x[0]] + '">' + x[1] + '</button>'; }).join('') + '</div></div>' +
      '<div class="nt-ar" hidden><span></span><button type="button" data-nt-reopen="1">Reabrir</button></div>' +
      '<div class="nt-sr" hidden><label class="q">' + I.find + '<input type="search" placeholder="Buscar en tus notas" aria-label="Buscar en tus notas"></label><div class="fl" role="group" aria-label="Mostrar"><button type="button" data-f="all">Todas<i></i></button><button type="button" data-f="op">Abiertas<i></i></button><button type="button" data-f="ar">Archivadas<i></i></button></div><ul role="list"></ul></div>' +
      '<div class="nt-ed" contenteditable="true" spellcheck="true" data-ph="Escribe tus notas…" aria-label="Contenido de la nota"></div>' +
      '<div class="nt-f"><span class="nt-st"></span><span class="nt-ct"></span></div></section>';
    D.body.appendChild(root);
    var ed = root.querySelector('.nt-ed');
    ed.addEventListener('input', changed);
    ed.addEventListener('click', function (e) {
      var li = e.target.closest && e.target.closest('ul.nt-ck > li'); if (!li) return;
      var r = li.getBoundingClientRect(); if (e.clientX - r.left < 24) { li.setAttribute('data-ck', li.getAttribute('data-ck') === '1' ? '0' : '1'); changed(); e.preventDefault(); }
    });
    ed.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && !e.shiftKey) { var sel = W.getSelection(); var n = sel && sel.anchorNode; var li = n && (n.nodeType === 1 ? n : n.parentElement).closest('ul.nt-ck > li'); if (li) setTimeout(function () { var s2 = W.getSelection(), n2 = s2.anchorNode, l2 = n2 && (n2.nodeType === 1 ? n2 : n2.parentElement).closest('ul.nt-ck > li'); if (l2 && l2 !== li) l2.setAttribute('data-ck', '0'); changed(); }, 0); }
    });
    root.querySelector('.nt-h select').addEventListener('change', function (e) { S.cur = e.target.value; save(); setSearch(false); fill(); });
    root.querySelector('.nt-sr input').addEventListener('input', function (e) { Q.q = e.target.value; renderSearch(); });
    root.querySelector('.nt-sr input').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var f = root.querySelector('[data-nt-open]'); if (f) f.click(); } if (e.key === 'Escape') { e.stopPropagation(); if (Q.q) { Q.q = ''; e.target.value = ''; renderSearch(); } else setSearch(false); } });
    root.addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); setSearch(true); } });
    root.querySelector('.nt-tb').addEventListener('mousedown', function (e) { if (e.target.closest('button')) e.preventDefault(); });
    root.addEventListener('click', function (e) {
      var t = e.target; if (!t.closest) return;
      var c = t.closest('[data-nt-cmd]'); if (c) { cmd(c.getAttribute('data-nt-cmd')); return; }
      var z = t.closest('[data-sz]'); if (z) { S.size = z.getAttribute('data-sz'); save(); place(); return; }
      if (t.closest('[data-nt-find]')) { setSearch(!root.querySelector('.nt').classList.contains('srch')); return; }
      var fb = t.closest('.nt-sr .fl button'); if (fb) { Q.f = fb.getAttribute('data-f'); renderSearch(); return; }
      var on = t.closest('[data-nt-open]'); if (on) { S.cur = on.getAttribute('data-nt-open'); save(); setSearch(false); fill(); return; }
      if (t.closest('[data-nt-arch]') || t.closest('[data-nt-reopen]')) { var cn = cur(); if (cn.ar) { delete cn.ar; delete cn.arAt; } else { cn.ar = 1; cn.arAt = Date.now(); var nx = S.notes.filter(function (x) { return !x.ar; })[0]; if (nx) S.cur = nx.id; } save(); fill(); W.dispatchEvent(new Event('vk-notes')); return; }
      if (t.closest('[data-nt-new]')) { setSearch(false); var id = 'n' + Date.now(); S.notes.unshift({ id: id, t: 'Nota nueva', h: '', at: Date.now() }); S.cur = id; save(); fill(); ed.focus(); return; }
      if (t.closest('[data-nt-del]')) { if (S.notes.length === 1) { S.notes[0].h = ''; S.notes[0].t = 'Nota sin título'; } else { S.notes = S.notes.filter(function (n) { return n.id !== S.cur; }); S.cur = S.notes[0].id; } save(); fill(); W.dispatchEvent(new Event('vk-notes')); return; }
      if (t.closest('[data-nt-close]')) { close(); }
    });
    /* mover */
    var drag = null, el = root.querySelector('.nt');
    root.querySelector('[data-nt-drag]').addEventListener('pointerdown', function (e) {
      if (S.size === 'full' || e.target.closest('button,select')) return;
      var r = el.getBoundingClientRect(); drag = { dx: e.clientX - r.left, dy: e.clientY - r.top }; e.currentTarget.setPointerCapture(e.pointerId);
    });
    root.querySelector('[data-nt-drag]').addEventListener('pointermove', function (e) { if (!drag) return; el.style.left = (e.clientX - drag.dx) + 'px'; el.style.top = Math.max(48, e.clientY - drag.dy) + 'px'; });
    root.querySelector('[data-nt-drag]').addEventListener('pointerup', function () { if (!drag) return; drag = null; S.pos = { x: parseInt(el.style.left, 10), y: parseInt(el.style.top, 10) }; save(); });
    /* redimensionar a mano: recuerda el tamaño */
    if (W.ResizeObserver) { var first = true; new W.ResizeObserver(function () { if (first) { first = false; return; } if (root.hidden || S.size === 'full') return; var w = el.offsetWidth, h = el.offsetHeight, sz = sizes().filter(function (x) { return x[0] === S.size; })[0]; if (sz && Math.abs(w - sz[2]) < 4 && Math.abs(h - sz[3]) < 4) return; S.size = 'custom'; S.w = w; S.h = h; clearTimeout(saveT); saveT = setTimeout(function () { save(); root.querySelectorAll('.nt-sz button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); }); }, 200); }).observe(el); }
  }
  function cmd(c) {
    var ed = root.querySelector('.nt-ed'); ed.focus();
    if (c === 'h') { var b = D.queryCommandValue('formatBlock'); D.execCommand('formatBlock', false, /h3/i.test(b) ? 'p' : 'h3'); }
    else if (c === 'hilite') { D.execCommand('styleWithCSS', false, false); D.execCommand('hiliteColor', false, '#EEF1FF'); }
    else if (c === 'check') {
      var sel = W.getSelection(), n = sel.anchorNode, li = n && (n.nodeType === 1 ? n : n.parentElement).closest('li'), ul = li && li.parentElement;
      if (ul && ul.tagName === 'UL') { ul.classList.toggle('nt-ck'); ul.querySelectorAll(':scope > li').forEach(function (x) { if (!x.hasAttribute('data-ck')) x.setAttribute('data-ck', '0'); }); }
      else { D.execCommand('insertUnorderedList'); var s2 = W.getSelection(), n2 = s2.anchorNode, u2 = n2 && (n2.nodeType === 1 ? n2 : n2.parentElement).closest('ul'); if (u2) { u2.classList.add('nt-ck'); u2.querySelectorAll(':scope > li').forEach(function (x) { x.setAttribute('data-ck', '0'); }); } }
    }
    else D.execCommand(c, false, null);
    changed();
  }
  function open(id) { if (!root) build(); if (id) S.cur = id; root.hidden = false; fill(); place(); paintBtn(); setTimeout(function () { var ed = root.querySelector('.nt-ed'); ed.focus(); }, 20); }
  function close() { if (root) root.hidden = true; paintBtn(); }
  D.addEventListener('click', function (e) { var t = e.target; if (t && t.closest && t.closest('[data-nt-toggle]')) { e.preventDefault(); if (root && !root.hidden) close(); else open(); } });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root && !root.hidden && (!D.activeElement || D.activeElement === D.body || root.contains(D.activeElement)) && S.size !== 'full') { close(); } if (e.key === 'Escape' && root && !root.hidden && S.size === 'full') { S.size = 'm'; save(); place(); } });
  W.addEventListener('storage', function (e) { if (e.key === KEY) { S = load(); if (root && !root.hidden) fill(); } });
  S = load();
  W.__vkNotes = { open: open, list: function () { S = load(); return S.notes.map(function (n) { var ls = plain(n.h).split('\n').map(function (x) { return x.trim(); }).filter(Boolean); var txt = ls.slice(1).join(' · '); return { id: n.id, t: n.t || 'Nota sin título', x: txt.slice(0, 140), at: n.at, ar: !!n.ar }; }); }, search: function (q) { if (!root) build(); open(); Q.q = q || ''; setSearch(true); } };
  function start() { paintBtn(); if (W.MutationObserver) new MutationObserver(function () { var h = D.querySelector('[data-vk-notes-host]'); if (h && !h.querySelector('.nt-btn')) paintBtn(); }).observe(D.body, { subtree: true, childList: true }); var st = D.createElement('style'); st.textContent = css; D.head.appendChild(st); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();


/* ==== vk-ux · una sola lógica de interacción para toda la app ====
   Regla de la casa (barrido de homogeneización, 2 dic 2026):
   1) Todo menú desplegable se abre con clic (nunca al pasar el cursor), se cierra con Esc, con clic fuera o al elegir,
      y solo hay uno abierto a la vez. Vale para el menú varenne, el menú de tu cuenta, avisos, exportar, fecha y filtros.
   2) Toda pantalla se puede expandir a todo el ancho (botón de la barra, tecla E). Se recuerda entre pantallas.
   3) Todo bloque (gráfico, panel, lista) se abre a pantalla completa con el botón que aparece en su esquina; Esc lo cierra.
      Las tablas usan la pantalla completa de su propia barra (vk-tables).
   4) Toda pantalla se exporta desde el mismo botón de la barra: Excel con todas sus tablas, PDF o enlace.
      Cada tabla, además, exporta CSV o Excel desde su barra.
   5) Tu color se elige una vez en Ajustes y se aplica en todas las pantallas.
   6) Atajos iguales en todas partes: ⌘K o / buscar, E expandir, ? atajos, Esc cerrar. */
(function () {
  if (window.__vkUx) return; window.__vkUx = true;
  var W = window, D = document;
  var IC = {
    full: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11.5 4h4.5v4.5M8.5 16H4v-4.5M16 4l-5 5M4 16l5-5"/></svg>',
    shrink: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15.5 8.5H11V4M4.5 11.5H9V16M11 9l5-5M9 11l-5 5"/></svg>',
    x: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 6l8 8M14 6l-8 8"/></svg>',
    xls: '<svg viewBox="0 0 20 20" aria-hidden="true"><rect x="4" y="3" width="12" height="14" rx="2"/><path d="M7.5 7.5l5 5M12.5 7.5l-5 5"/></svg>',
    pdf: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 3h6l4 4v10H6z"/><path d="M12 3v4h4M8.5 11h5M8.5 14h3"/></svg>',
    link: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8.5 11.5a3 3 0 0 0 4.2 0l2.6-2.6a3 3 0 0 0-4.2-4.2l-.9.9M11.5 8.5a3 3 0 0 0-4.2 0l-2.6 2.6a3 3 0 0 0 4.2 4.2l.9-.9"/></svg>'
  };

  /* ---------- tu color: se guarda en Ajustes y se aplica en todas las pantallas ---------- */
  var THEMES = {
    menta: ['#2E9C78', '#22755A', '#E6F4EE', '#BEE9D7', '#E3F2C8', '#0B0B0C', '#22755A'],
    lavanda: ['#7B61FF', '#6142FF', '#EEEBFF', '#D6CCFF', '#F3D4F0', '#0B0B0C', '#6142FF'],
    rosa: ['#E0476F', '#C8224D', '#FCE9EE', '#F8C6D3', '#FBE0C9', '#0B0B0C', '#C8224D'],
    miel: ['#D9921F', '#926215', '#FBF1DE', '#F6DCA4', '#F7D0B5', '#0B0B0C', '#926215'],
    arena: ['#8C7B66', '#716250', '#F2EFEA', '#E6DCCF', '#EFE7DA', '#0B0B0C', '#716250'],
    grafito: ['#697077', '#4A4A4A', '#F0F0F0', '#DADADA', '#ECECEC', '#FFFFFF', '#4A4A4A']
  };
  function readTheme() { try { return JSON.parse(W.localStorage.getItem('vk-theme') || '{}') || {}; } catch (e) { return {}; } }
  function applyTheme() {
    var t = readTheme(), fz = D.documentElement.getAttribute('data-vk-force-theme'); if (fz && THEMES[fz]) t = { c: fz }; var k = THEMES[t.c] ? t.c : 'menta', v = THEMES[k], l = t.leftOn && THEMES[t.l] ? THEMES[t.l][3] : v[3];
    var r = D.documentElement.style;
    r.setProperty('--v-accent', v[0]); r.setProperty('--v-accent-pressed', v[1]); r.setProperty('--v-accent-weak', v[2]);
    r.setProperty('--v-accent-ink', v[6]); r.setProperty('--accent-ink', v[6]); r.setProperty('--brand-accent-ink', v[6]); r.setProperty('--v-wash-l', l); r.setProperty('--v-wash-r', v[4]);
    r.setProperty('--brand-accent', v[0]); r.setProperty('--brand-accent-pressed', v[1]); r.setProperty('--brand-accent-weak', v[2]); r.setProperty('--brand-on-accent', v[5]);
    D.documentElement.setAttribute('data-vk-theme', k);
  }
  W.__vkTheme = { apply: applyTheme, read: readTheme, save: function (o) { try { W.localStorage.setItem('vk-theme', JSON.stringify(o)); } catch (e) { } applyTheme(); } };
  applyTheme();

  /* ---------- ancho completo ---------- */
  function wideOn() { try { return W.localStorage.getItem('vk-wide') === '1'; } catch (e) { return false; } }
  function paintWide() {
    var on = wideOn();
    if (on) D.documentElement.setAttribute('data-vk-wide', '1'); else D.documentElement.removeAttribute('data-vk-wide');
    D.querySelectorAll('[data-vk-wide-t]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(on));
      var lbl = on ? 'Salir de pantalla completa (E)' : 'Pantalla completa (E)';
      b.setAttribute('aria-label', lbl); b.setAttribute('title', lbl);
      var want = on ? 'shrink' : 'full';
      if (b.getAttribute('data-ic') !== want) { b.setAttribute('data-ic', want); b.innerHTML = IC[want]; }
    });
  }
  function toggleWide() {
    var on = !wideOn();
    try { W.localStorage.setItem('vk-wide', on ? '1' : '0'); } catch (e) { }
    paintWide();
    /* expandir = pantalla completa del navegador + todo el ancho; si el navegador no deja, queda todo el ancho */
    try {
      if (on && D.documentElement.requestFullscreen && !D.fullscreenElement) { var r = D.documentElement.requestFullscreen(); if (r && r.catch) r.catch(function () { }); }
      if (!on && D.fullscreenElement && D.exitFullscreen) { var x = D.exitFullscreen(); if (x && x.catch) x.catch(function () { }); }
    } catch (e) { }
  }
  D.addEventListener('fullscreenchange', function () { if (!D.fullscreenElement && wideOn()) { try { W.localStorage.setItem('vk-wide', '0'); } catch (e) { } paintWide(); } });

  W.addEventListener('storage', function (e) { if (e.key === 'vk-theme') applyTheme(); if (e.key === 'vk-wide') paintWide(); });

  /* ---------- toast ---------- */
  function toast(msg) {
    if (W.__vkTables && W.__vkTables.toast) return W.__vkTables.toast(msg);
    var o = D.querySelector('.vk-toast'); if (o) o.remove();
    var t = D.createElement('div'); t.className = 'vk-toast'; t.setAttribute('role', 'status'); t.textContent = msg; D.body.appendChild(t);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3600);
  }

  /* ---------- menús de la barra: clic, Esc, clic fuera, uno a la vez ---------- */
  function trig(gi) { for (var i = 0; i < gi.children.length; i++) if (gi.children[i].classList.contains('gl')) return gi.children[i]; return null; }
  function closeBar(except) {
    D.querySelectorAll('.gbar .gi[data-open]').forEach(function (g) {
      if (g === except) return; g.removeAttribute('data-open'); var b = trig(g); if (b) b.setAttribute('aria-expanded', 'false');
    });
  }
  function closeVarenne() { var m = D.getElementById('gmt'); if (m && m.checked) { m.checked = false; m.dispatchEvent(new Event('change', { bubbles: true })); } }
  function closeAll(keep) { if (keep !== 'bar') closeBar(null); if (keep !== 'pm') closePm(); if (keep !== 'vk') closeVarenne(); if (keep !== 'sel' && typeof closeSel === 'function') closeSel(); if (keep !== 'cp' && typeof closeCp === 'function') closeCp(); if (keep !== 'dp' && typeof closeDp === 'function') closeDp(); }
  function items(box) { return Array.prototype.slice.call(box.querySelectorAll('a[href],button:not([disabled])')).filter(function (x) { return x.offsetParent !== null; }); }

  /* ---------- exportar la pantalla ---------- */
  var PM = null, PMT = null;
  function nTables() { return W.__vkTables && W.__vkTables.countVisible ? W.__vkTables.countVisible() : D.querySelectorAll('[data-vk]').length; }
  function screenName() {
    var c = D.querySelector('.gbar .crumbs b'); var h = D.querySelector('main h1, .pg h1, .content h1, h1');
    return (c && c.textContent.trim()) || (h && h.textContent.trim().slice(0, 60)) || D.title || 'pantalla';
  }
  function later(el, ms, fn) { el.setAttribute('data-closing', '1'); setTimeout(fn, W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : ms); }
  function closePm() { if (PM) { var m = PM; PM = null; later(m, 120, function () { m.remove(); }); } if (PMT) { PMT.setAttribute('aria-expanded', 'false'); PMT = null; } }
  function openPm(btn) {
    closeAll('pm'); closePm();
    var n = nTables(), name = screenName();
    var m = D.createElement('div'); m.className = 'vk-pm'; m.setAttribute('role', 'menu'); m.setAttribute('aria-label', 'Exportar esta pantalla');
    m.innerHTML = '<div class="vk-pm-h"><b>Exportar</b><span>' + name.replace(/[<>&]/g, '') + '</span></div>' +
      '<button type="button" role="menuitem" data-pm="xls"' + (n ? '' : ' disabled') + '>' + IC.xls + '<span><b>Excel · ' + (n ? n + (n === 1 ? ' tabla' : ' tablas') : 'sin tablas') + '</b><small>' + (n ? 'Una hoja por tabla, con los filtros y el orden que ves' : 'Esta pantalla no tiene tablas') + '</small></span></button>' +
      '<button type="button" role="menuitem" data-pm="pdf">' + IC.pdf + '<span><b>PDF de la pantalla</b><small>Imprimir o guardar como PDF, sin la barra</small></span></button>' +
      '<button type="button" role="menuitem" data-pm="link">' + IC.link + '<span><b>Copiar enlace</b><small>A esta pantalla, con tus filtros</small></span></button>' +
      '<div class="vk-pm-f">Cada tabla exporta también desde su propia barra.</div>';
    D.body.appendChild(m); PM = m; PMT = btn; btn.setAttribute('aria-expanded', 'true');
    var r = btn.getBoundingClientRect(), w = 300;
    m.style.top = (r.bottom + 10) + 'px';
    m.style.left = Math.max(12, Math.min(W.innerWidth - w - 12, r.right - w)) + 'px';
    var f = items(m)[0]; if (f) setTimeout(function () { f.focus(); }, 10);
  }
  function runPm(kind) {
    var name = screenName(); closePm();
    if (kind === 'xls') { var k = W.__vkTables && W.__vkTables.exportAll ? W.__vkTables.exportAll(name) : 0; if (!k) toast('Esta pantalla no tiene tablas para exportar.'); }
    else if (kind === 'pdf') { try { W.print(); } catch (e) { toast('Usa ⌘P para guardar la pantalla como PDF.'); } }
    else if (kind === 'link') {
      var u = String(W.location.href);
      try { if (W.navigator.clipboard) { W.navigator.clipboard.writeText(u).then(function () { toast('Enlace copiado.'); }, function () { toast('Copia el enlace desde la barra del navegador.'); }); return; } } catch (e) { }
      toast('Copia el enlace desde la barra del navegador.');
    }
  }

  /* ---------- bloques a pantalla completa ---------- */
  var XB = null, XC = null, HOV = null, OPENB = null;
  var BLOCK = '.pg section, .pg .card, .pg figure, .pg article, .content section, .content .card, .content figure, .ms section';
  function blockOf(t) {
    if (!t || !t.closest || OPENB) return null;
    if (t.closest('.gbar,.vk-pm,.vk-xb,.vk-fb-p,.vk-mn,.ak,[data-vk-panel],.dr-head,.au-h,.dr-acts')) return null;
    var b = t.closest(BLOCK);
    while (b) {
      var r = b.getBoundingClientRect();
      if (r.width >= 300 && r.height >= 150 && !b.querySelector('[data-vk]') && !b.closest('[data-vk]') && getComputedStyle(b).position !== 'fixed') return b;
      b = b.parentElement && b.parentElement.closest(BLOCK);
    }
    return null;
  }
  function ensureXb() {
    if (XB) return;
    XB = D.createElement('button'); XB.type = 'button'; XB.className = 'vk-xb'; XB.innerHTML = IC.full;
    XB.setAttribute('aria-label', 'Abrir este bloque a pantalla completa'); XB.setAttribute('title', 'Pantalla completa');
    XB.addEventListener('click', function (e) { e.stopPropagation(); if (HOV) openBlock(HOV); });
    XB.addEventListener('mouseleave', function (e) { if (!HOV || !HOV.contains(e.relatedTarget)) hideXb(); });
    D.body.appendChild(XB);
  }
  function placeXb(b) {
    ensureXb(); HOV = b; var r = b.getBoundingClientRect();
    XB.style.top = Math.max(64, r.top + 8) + 'px'; XB.style.left = (r.right - 40) + 'px'; XB.setAttribute('data-on', '1');
  }
  function hideXb() { if (XB) XB.removeAttribute('data-on'); HOV = null; }
  function openBlock(b) {
    hideXb(); OPENB = b; b.setAttribute('data-vk-xp', '1'); D.documentElement.setAttribute('data-vk-xp-open', '1');
    XC = D.createElement('button'); XC.type = 'button'; XC.className = 'vk-xc'; XC.innerHTML = IC.x + '<span>Cerrar</span><kbd>esc</kbd>';
    XC.setAttribute('aria-label', 'Cerrar la pantalla completa');
    XC.addEventListener('click', closeBlock); D.body.appendChild(XC); XC.focus();
  }
  function closeBlock() {
    if (!OPENB) return; var b = OPENB; OPENB = null;
    if (XC) { XC.remove(); XC = null; }
    later(b, 160, function () { b.removeAttribute('data-closing'); b.removeAttribute('data-vk-xp'); D.documentElement.removeAttribute('data-vk-xp-open'); });
  }

  /* ---------- atajos ---------- */
  function keysDialog() {
    if (D.querySelector('.vk-keys:not([data-closing])')) return;
    var rows = [['⌘ K  o  /', 'Buscar en toda la app'], ['E', 'Pantalla completa, a todo el ancho'], ['F', 'Bloque bajo el cursor a pantalla completa'], ['1 a 9', 'Con el menú varenne abierto, abre esa opción'], ['↑ ↓', 'Recorrer un menú abierto'], ['Esc', 'Cerrar menús, paneles y pantalla completa'], ['?', 'Ver estos atajos']];
    var d = D.createElement('div'); d.className = 'vk-keys'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Atajos de teclado');
    d.innerHTML = '<div class="vk-keys-c"><div class="vk-keys-h"><b>Atajos de teclado</b><button type="button" class="vk-keys-x" aria-label="Cerrar">' + IC.x + '</button></div>' +
      rows.map(function (r) { return '<div class="vk-keys-r"><kbd>' + r[0] + '</kbd><span>' + r[1] + '</span></div>'; }).join('') +
      '<div class="vk-keys-f">Funcionan igual en todas las pantallas.</div></div>';
    D.body.appendChild(d); d.querySelector('.vk-keys-x').focus();
  }
  function closeKeys() { var k = D.querySelector('.vk-keys:not([data-closing])'); if (k) { later(k, 120, function () { k.remove(); }); return true; } return false; }


  /* ---------- «Más» (barra en pantallas angostas) ---------- */
  function moreOpen() { return D.documentElement.hasAttribute('data-vk-more-open'); }
  function openMore(btn) {
    closeAll(); D.documentElement.setAttribute('data-vk-more-open', '');
    btn.setAttribute('aria-expanded', 'true');
    var f = D.querySelector('.gmo button:not([disabled]), .gmo [tabindex="0"], .gmo a[href]');
    if (f && (btn.matches(':focus-visible') || D.activeElement === btn)) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (x) { } }, 0);
  }
  function closeMore(refocus) {
    D.documentElement.removeAttribute('data-vk-more-open');
    var b = D.querySelector('button[data-vk-more]'); if (b) { b.setAttribute('aria-expanded', 'false'); if (refocus) b.focus(); }
  }
  function typing(t) { return t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)); }

  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    if (t.closest('.vk-keys-x') || (t.classList && t.classList.contains('vk-keys'))) { closeKeys(); return; }
    var pm = t.closest('[data-pm]'); if (pm) { runPm(pm.getAttribute('data-pm')); return; }
    if (t.closest('.vk-pm')) return;
    var mo = t.closest('button[data-vk-more]'); if (mo) { e.preventDefault(); if (moreOpen()) closeMore(false); else openMore(mo); return; }
    if (moreOpen() && !t.closest('.gmo')) closeMore(false);
    var swx = t.closest('[data-vk-switch]'); if (swx) { swx.setAttribute('aria-checked', swx.getAttribute('aria-checked') === 'true' ? 'false' : 'true'); return; }
    var px = t.closest('[data-vk-pgx]'); if (px) { e.preventDefault(); if (PMT === px) closePm(); else openPm(px); return; }
    var wd = t.closest('[data-vk-wide-t]'); if (wd) { e.preventDefault(); closeAll(); toggleWide(); return; }
    var ky = t.closest('[data-vk-keys]'); if (ky) { e.preventDefault(); closeAll(); keysDialog(); return; }
    var lo = t.closest('[data-vk-logout]'); if (lo) { e.preventDefault(); closeAll(); toast('Sesión de ejemplo: no hay nada que cerrar.'); return; }
    var th = t.closest('[data-vk-theme-set]'); if (th) { var o = readTheme(); o.c = th.getAttribute('data-vk-theme-set'); W.__vkTheme.save(o); }
    var gi = t.closest('.gbar .gi');
    if (gi && !gi.classList.contains('gs')) {
      var b = trig(gi), inPop = t.closest('.gp');
      if (b && gi.querySelector(':scope > .gp') && (t.closest('.gl') === b)) {
        e.preventDefault();
        var open = gi.hasAttribute('data-open'); closeAll('bar'); closeBar(gi);
        if (open) { gi.removeAttribute('data-open'); b.setAttribute('aria-expanded', 'false'); }
        else { gi.setAttribute('data-open', '1'); b.setAttribute('aria-expanded', 'true'); var f = items(gi.querySelector(':scope > .gp'))[0]; if (f) setTimeout(function () { f.focus(); }, 10); }
        return;
      }
      if (inPop && t.closest('a,button')) { closeBar(null); return; }
      if (inPop) return;
    }
    if (t.closest('.gv') || t.closest('label[for="gmt"]')) { closeBar(null); closePm(); return; }
    if (!t.closest('.gbar .gi[data-open]')) closeBar(null);
    if (PM && !t.closest('.vk-pm')) closePm();
  }, true);

  /* Buscar: ↑ ↓ recorren los resultados; Tab sale del buscador hacia el siguiente control de la barra */
  function barNext(from, back) {
    var bar = from.closest('.gbar'); if (!bar) return;
    var L = Array.prototype.slice.call(bar.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]),select,[tabindex="0"]')).filter(function (x) { return x.offsetParent !== null && !from.contains(x) && x.tabIndex >= 0; });
    var after = L.filter(function (x) { return from.compareDocumentPosition(x) & (back ? 2 : 4); });
    var nx = back ? after[after.length - 1] : after[0];
    if (nx) { nx.focus(); if (D.activeElement !== nx) setTimeout(function () { nx.focus(); }, 60); } else if (!back) { var m = D.querySelector('main,[role=main]'); if (m) { m.setAttribute('tabindex', '-1'); m.focus(); } }
  }
  D.addEventListener('keydown', function (e) {
    var t = e.target, gsx = t && t.closest && t.closest('.gbar .gs');
    if (gsx && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      var R = Array.prototype.slice.call(gsx.querySelectorAll('a.gr')).filter(function (x) { return x.offsetParent !== null; });
      if (R.length) { e.preventDefault(); var ri = R.indexOf(t); ri = e.key === 'ArrowDown' ? (ri + 1) % R.length : (ri <= 0 ? R.length - 1 : ri - 1); R[ri].focus(); }
      return;
    }
    if (gsx && e.key === 'Tab') { e.preventDefault(); var back = e.shiftKey; t.blur(); setTimeout(function () { barNext(gsx, back); }, 30); return; }
    if (e.key === 'Escape') {
      var any = false;
      if (closeKeys()) any = true;
      if (PM) { var p = PMT; closePm(); if (p) p.focus(); any = true; }
      var g = D.querySelector('.gbar .gi[data-open]'); if (g) { closeBar(null); var b = trig(g); if (b) b.focus(); any = true; }
      if (!any && moreOpen()) { closeMore(true); any = true; }
      if (!any && OPENB) { closeBlock(); any = true; }
      if (any) { e.stopPropagation(); }
      return;
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      var box = (PM && PM.contains(t) && PM) || (t.closest && t.closest('.gbar .gi[data-open] > .gp'));
      if (box) { var l = items(box), i = l.indexOf(t); if (l.length) { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); } return; }
    }
    if ((e.metaKey || e.ctrlKey) && (e.key === 'k' || e.key === 'K')) { var q = D.querySelector('.gbar .gq'); if (q) { e.preventDefault(); closeAll(); q.focus(); } return; }
    if (typing(t) || e.metaKey || e.ctrlKey || e.altKey) return;
    var gm = D.getElementById('gmt'); if (gm && gm.checked) return;
    if (e.key === '/') { var q2 = D.querySelector('.gbar .gq'); if (q2) { e.preventDefault(); q2.focus(); } }
    else if (e.key === 'e' || e.key === 'E') { if (!D.querySelector('.vk-full,[data-vk-panel]')) toggleWide(); }
    else if (e.key === 'f' || e.key === 'F') { if (HOV) openBlock(HOV); }
    else if (e.key === '?') keysDialog();
  });

  D.addEventListener('mousemove', function (e) {
    if (OPENB) return;
    if (XB && (e.target === XB || XB.contains(e.target))) return;
    var b = blockOf(e.target);
    if (b) { if (b !== HOV || !XB || !XB.hasAttribute('data-on')) placeXb(b); else placeXb(b); }
    else hideXb();
  }, { passive: true });
  function paintScrolled() { var on = (W.scrollY || D.documentElement.scrollTop) > 8; if (on !== D.documentElement.hasAttribute('data-vk-scrolled')) { if (on) D.documentElement.setAttribute('data-vk-scrolled', '1'); else D.documentElement.removeAttribute('data-vk-scrolled'); } }
  W.addEventListener('scroll', function () { if (HOV) placeXb(HOV); paintScrolled(); }, { passive: true, capture: true });
  D.addEventListener('change', function (e) { if (e.target && e.target.id === 'gmt' && e.target.checked) { closeBar(null); closePm(); } });

  /* encabezados de tabla fijos bajo la barra al desplazar la página */
  var stickQ = false;
  /* ancestros que impedirían fijar el encabezado: si solo recortan en x y la tabla cabe, se cambian a overflow:clip
     (no es un contenedor de scroll, así el encabezado se fija a la página); si de verdad se desplazan, no se fija */
  function blockers(el) {
    var fix = [];
    for (var n = el.parentElement; n && n !== D.body; n = n.parentElement) {
      var cs = getComputedStyle(n);
      if (cs.transform !== 'none' || cs.position === 'fixed') return null;
      if (/(auto|scroll|hidden)/.test(cs.overflowX + cs.overflowY)) {
        if (n.scrollWidth <= n.clientWidth + 1 && n.scrollHeight <= n.clientHeight + 1) fix.push(n); else return null;
      }
    }
    return fix;
  }
  function stickHeads() {
    stickQ = false;
    var bar = D.querySelector('.gbar'), top = bar ? Math.round(bar.getBoundingClientRect().height) : 0;
    D.querySelectorAll('[data-vk][data-vk-h]').forEach(function (t) {
      var h; try { h = t.querySelector(':scope > ' + t.getAttribute('data-vk-h')) || t.querySelector(t.getAttribute('data-vk-h')); } catch (e) { return; }
      if (!h || h.hasAttribute('data-vk-stick') || h.hasAttribute('data-vk-nostick')) return;
      if (t.closest('[data-vk-xp],.vk-full') || t.getBoundingClientRect().height < 320) return;
      var fx = blockers(h);
      if (!fx) return;
      fx.forEach(function (n) { n.setAttribute('data-vk-unclip', '1'); });
      h.setAttribute('data-vk-stick', '1'); h.style.top = top + 'px';
    });
  }
  W.addEventListener('resize', function () {
    D.querySelectorAll('[data-vk-unclip]').forEach(function (n) { n.removeAttribute('data-vk-unclip'); });
    D.querySelectorAll('[data-vk-stick],[data-vk-nostick]').forEach(function (n) { n.removeAttribute('data-vk-stick'); n.removeAttribute('data-vk-nostick'); n.style.top = ''; });
    queueStick();
  });
  function queueStick() { if (!stickQ) { stickQ = true; (W.requestAnimationFrame || setTimeout)(stickHeads); } }


  /* ---------- selectores del sistema: el <select> nativo conserva el valor y su onChange; el menú es del sistema ---------- */
  var SL = null, SLS = null;
  function closeSel() { if (SL) { var m = SL; SL = null; later(m, 120, function () { m.remove(); }); } if (SLS) { SLS.removeAttribute('data-vk-open'); if (SLS.tagName === 'SELECT') SLS.setAttribute('aria-expanded', 'false'); SLS = null; } }
  function pickSel(sel, v) {
    if (sel.value !== v) {
      var proto = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
      if (proto && proto.set) proto.set.call(sel, v); else sel.value = v;
      sel.dispatchEvent(new Event('input', { bubbles: true })); sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    closeSel(); try { sel.focus({ preventScroll: true }); } catch (e) { }
  }
  function openSel(sel) {
    if (SLS === sel) { closeSel(); return; }
    closeAll('sel'); closeSel();
    var opts = Array.prototype.slice.call(sel.options).filter(function (o) { return !o.hidden; });
    var m = D.createElement('div'); m.className = 'vk-sl'; m.setAttribute('role', 'listbox');
    m.setAttribute('aria-label', sel.getAttribute('aria-label') || 'Opciones');
    var html = opts.length > 8 ? '<div class="vk-sl-s"><input type="search" placeholder="Buscar" aria-label="Buscar opción" autocomplete="off"></div>' : '';
    html += '<div class="vk-sl-l">';
    var lastG = null;
    opts.forEach(function (o, i) {
      var g = o.parentElement && o.parentElement.tagName === 'OPTGROUP' ? o.parentElement.label : null;
      if (g && g !== lastG) { html += '<div class="vk-sl-g">' + g.replace(/[<>&]/g, '') + '</div>'; lastG = g; }
      html += '<button type="button" role="option" data-i="' + i + '" aria-selected="' + (o.value === sel.value) + '"' + (o.disabled ? ' disabled' : '') + '><span>' + o.textContent.replace(/[<>&]/g, '') + '</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7"/></svg></button>';
    });
    m.innerHTML = html + '</div>';
    D.body.appendChild(m); SL = m; SLS = sel; sel.setAttribute('data-vk-open', '1'); sel.setAttribute('aria-expanded', 'true');
    var r = sel.getBoundingClientRect(), w = Math.min(420, Math.max(r.width, 200, m.scrollWidth));
    m.style.minWidth = Math.max(r.width, 200) + 'px'; m.style.maxWidth = '420px';
    var below = W.innerHeight - r.bottom, h = Math.min(360, m.offsetHeight);
    m.style.left = Math.max(12, Math.min(W.innerWidth - m.offsetWidth - 12, r.left)) + 'px';
    m.style.top = (below > h + 16 || below > r.top ? r.bottom + 6 : Math.max(12, r.top - h - 6)) + 'px';
    m.querySelectorAll('button[role=option]').forEach(function (b) { b.addEventListener('click', function () { pickSel(sel, opts[+b.getAttribute('data-i')].value); }); });
    var q = m.querySelector('input');
    if (q) q.addEventListener('input', function () { var t = q.value.trim().toLowerCase(); m.querySelectorAll('button[role=option]').forEach(function (b) { b.hidden = t && b.textContent.toLowerCase().indexOf(t) < 0; }); });
    var cur = m.querySelector('[aria-selected=true]') || m.querySelector('button[role=option]');
    setTimeout(function () { (q || cur) && (q || cur).focus(); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' }); }, 10);
  }
  function isSysSel(t) { return t && t.tagName === 'SELECT' && !t.multiple && !t.closest('[data-vk-native]'); }
  D.addEventListener('mousedown', function (e) { var t = e.target; if (isSysSel(t)) { e.preventDefault(); try { t.focus({ preventScroll: true }); } catch (x) { } openSel(t); } else if (SL && !SL.contains(t)) closeSel(); }, true);
  D.addEventListener('keydown', function (e) {
    var t = e.target;
    if (isSysSel(t) && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) { e.preventDefault(); openSel(t); return; }
    if (SL && SL.contains(t)) {
      var l = Array.prototype.slice.call(SL.querySelectorAll('button[role=option]:not([hidden]):not([disabled])')), i = l.indexOf(t);
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (l.length) l[(i + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length].focus(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); var s0 = SLS; closeSel(); if (s0) s0.focus(); }
      else if (e.key === 'Tab') closeSel();
    }
  }, true);
  W.addEventListener('resize', closeSel);
  D.addEventListener('scroll', function (e) { if (SL && !SL.contains(e.target)) closeSel(); }, true);

  /* ---------- columnas configurables: cada tabla con data-vk-cols elige qué ver; se recuerda ---------- */
  var CP = null, CPT = null;
  function colMeta(id) {
    var t = D.querySelector('[data-vk="' + id + '"]'); if (!t) return null;
    var hs = Array.prototype.slice.call(t.querySelectorAll('[data-col][data-cg]'));
    var cols = hs.map(function (h) { return { k: h.getAttribute('data-col'), l: h.textContent.trim(), g: h.getAttribute('data-cg'), p: (h.getAttribute('data-p') || '').split(' '), w: h.getAttribute('data-w') || '96px', lock: h.hasAttribute('data-lock') }; });
    var pre = (t.getAttribute('data-vk-presets') || '').split('|').filter(Boolean).map(function (x) { var a = x.split(':'); return { k: a[0], l: a[1] }; });
    return { t: t, cols: cols, pre: pre };
  }
  function colState(id, meta) {
    var v; try { v = JSON.parse(W.localStorage.getItem('vk-cols:' + id) || 'null'); } catch (e) { v = null; }
    if (!v || !v.length) v = meta.cols.filter(function (c) { return c.p.indexOf(meta.pre[0] ? meta.pre[0].k : 'all') >= 0 || c.lock; }).map(function (c) { return c.k; });
    return v;
  }
  function colApply(id) {
    var meta = colMeta(id); if (!meta) return;
    var on = colState(id, meta), st = D.getElementById('vk-cols-' + id);
    if (!st) { st = D.createElement('style'); st.id = 'vk-cols-' + id; D.head.appendChild(st); }
    var vis = meta.cols.filter(function (c) { return c.lock || on.indexOf(c.k) >= 0; });
    var minW = vis.reduce(function (a, c) { var m = /(\d+)px/.exec(c.w); return a + (m ? +m[1] : 96); }, 0) + 14 * (vis.length - 1) + 48;
    var css = '[data-vk="' + id + '"]{--vkc:' + vis.map(function (c) { return c.w; }).join(' ') + ';--vkc-n:' + vis.length + ';--vkc-min:' + minW + 'px}';
    meta.cols.forEach(function (c) { if (!(c.lock || on.indexOf(c.k) >= 0)) css += 'html body [data-vk="' + id + '"][data-vk] [data-col="' + c.k + '"][data-col]{display:none!important}'; });
    if (st.textContent !== css) st.textContent = css;
    D.querySelectorAll('[data-vk-cols-n="' + id + '"]').forEach(function (b) { var n = String(vis.length - 1); if (b.textContent !== n) b.textContent = n; });
  }
  function colSave(id, arr) { try { W.localStorage.setItem('vk-cols:' + id, JSON.stringify(arr)); } catch (e) { } colApply(id); }
  function closeCp() { if (CP) { var m = CP; CP = null; later(m, 120, function () { m.remove(); }); } if (CPT) { CPT.setAttribute('aria-expanded', 'false'); CPT = null; } }
  function renderCp(id) {
    var meta = colMeta(id); if (!meta || !CP) return;
    var on = colState(id, meta), groups = [];
    meta.cols.forEach(function (c) { if (c.lock) return; var g = groups.filter(function (x) { return x.g === c.g; })[0]; if (!g) { g = { g: c.g, c: [] }; groups.push(g); } g.c.push(c); });
    var curPre = meta.pre.filter(function (p) { var want = meta.cols.filter(function (c) { return !c.lock && c.p.indexOf(p.k) >= 0; }).map(function (c) { return c.k; }).sort().join(','); return want === on.filter(function (k) { return meta.cols.some(function (c) { return c.k === k && !c.lock; }); }).sort().join(','); })[0];
    var n = on.filter(function (k) { return meta.cols.some(function (c) { return c.k === k && !c.lock; }); }).length;
    CP.innerHTML = '<div class="vk-cp-h"><b>Columnas</b><span>' + n + ' de ' + (meta.cols.length - 1) + ' a la vista · se recuerda para la próxima vez</span></div>' +
      '<div class="vk-cp-pr" role="group" aria-label="Vistas">' + meta.pre.map(function (p) { return '<button type="button" data-cp-pre="' + p.k + '" aria-pressed="' + (!!curPre && curPre.k === p.k) + '">' + p.l + '</button>'; }).join('') + '</div>' +
      '<div class="vk-cp-b">' + groups.map(function (g) {
        return '<fieldset><legend>' + (g.g === 'varenne' ? '<i class="vk-cp-dot"></i>Señales de varenne' : g.g) + '</legend>' + g.c.map(function (c) {
          return '<label><input type="checkbox" data-cp-k="' + c.k + '"' + (on.indexOf(c.k) >= 0 ? ' checked' : '') + '><span>' + c.l + '</span></label>';
        }).join('') + '</fieldset>';
      }).join('') + '</div>' +
      '<div class="vk-cp-f"><button type="button" class="btn btn-ghost tk-sm" data-cp-reset="1">Restablecer</button><button type="button" class="btn btn-primary tk-sm" data-cp-done="1">Listo</button></div>';
  }
  function openCp(btn) {
    var id = btn.getAttribute('data-vk-cols-btn');
    if (CPT === btn) { closeCp(); return; }
    closeAll('cp'); closeCp();
    var m = D.createElement('div'); m.className = 'vk-cp'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-modal', 'true'); m.setAttribute('aria-label', 'Columnas de la tabla');
    D.body.appendChild(m); CP = m; CPT = btn; btn.setAttribute('aria-expanded', 'true'); m.setAttribute('data-for', id);
    renderCp(id);
    var r = btn.getBoundingClientRect();
    m.style.top = Math.min(r.bottom + 8, W.innerHeight - m.offsetHeight - 12) + 'px';
    m.style.left = Math.max(12, Math.min(W.innerWidth - m.offsetWidth - 12, r.right - m.offsetWidth)) + 'px';
    m.addEventListener('change', function (e) {
      var k = e.target.getAttribute && e.target.getAttribute('data-cp-k'); if (!k) return;
      var meta = colMeta(id), on = colState(id, meta).filter(function (x) { return x !== k; });
      if (e.target.checked) on.push(k);
      on = meta.cols.filter(function (c) { return on.indexOf(c.k) >= 0 || c.lock; }).map(function (c) { return c.k; });
      colSave(id, on); renderCp(id);
    });
    m.addEventListener('click', function (e) {
      var pb = e.target.closest('[data-cp-pre]');
      if (pb) { var meta = colMeta(id), pk = pb.getAttribute('data-cp-pre'); colSave(id, meta.cols.filter(function (c) { return c.lock || c.p.indexOf(pk) >= 0; }).map(function (c) { return c.k; })); renderCp(id); return; }
      if (e.target.closest('[data-cp-reset]')) { try { W.localStorage.removeItem('vk-cols:' + id); } catch (x) { } colApply(id); renderCp(id); return; }
      if (e.target.closest('[data-cp-done]')) { var b = CPT; closeCp(); if (b) b.focus(); }
    });
    var f = m.querySelector('[aria-pressed=true]') || m.querySelector('button'); if (f) setTimeout(function () { f.focus(); }, 10);
  }
  D.addEventListener('click', function (e) {
    var t = e.target; if (!t || !t.closest) return;
    var cb = t.closest('[data-vk-cols-btn]'); if (cb) { e.preventDefault(); e.stopPropagation(); openCp(cb); return; }
    if (CP && !CP.contains(t)) closeCp();
    var pt = t.closest('[data-vk-pane-t]'); if (pt) { e.preventDefault(); paneToggle(pt.closest('[data-vk-panes]'), pt.getAttribute('data-vk-pane-t')); }
  }, true);
  D.addEventListener('keydown', function (e) {
    if (e.key === 'Tab' && CP && CP.contains(e.target)) { var fl = items(CP).concat(Array.prototype.slice.call(CP.querySelectorAll('input:not([disabled])'))).filter(function (x) { return x.offsetParent !== null; }).sort(function (a, b) { return a.compareDocumentPosition(b) & 4 ? -1 : 1; }); if (fl.length) { var ix = fl.indexOf(e.target); if (e.shiftKey && ix <= 0) { e.preventDefault(); fl[fl.length - 1].focus(); } else if (!e.shiftKey && ix === fl.length - 1) { e.preventDefault(); fl[0].focus(); } } return; }
    if (e.key === 'Escape' && CP) { e.stopPropagation(); var b = CPT; closeCp(); if (b) b.focus(); return; }
    if ((e.key === '[' || e.key === ']') && !typing(e.target) && !e.metaKey && !e.ctrlKey) {
      var pn = D.querySelector('[data-vk-panes]'); if (pn) { e.preventDefault(); paneToggle(pn, e.key === '[' ? 'l' : 'r'); }
    }
  }, true);

  /* ---------- paneles que se esconden: izquierda y derecha; nunca los dos a la vez; se recuerda ---------- */
  function paneState(name) { try { return JSON.parse(W.localStorage.getItem('vk-panes:' + name) || '{}') || {}; } catch (e) { return {}; } }
  function paneApply(el) {
    var st = paneState(el.getAttribute('data-vk-panes'));
    ['l', 'r'].forEach(function (k) {
      var hide = !!st[k]; if (hide !== el.hasAttribute('data-hide-' + k)) { if (hide) el.setAttribute('data-hide-' + k, '1'); else el.removeAttribute('data-hide-' + k); }
      el.querySelectorAll('[data-vk-pane-t="' + k + '"]').forEach(function (b) { b.setAttribute('aria-pressed', String(!hide)); });
    });
  }
  function paneToggle(el, k) {
    if (!el) return;
    var name = el.getAttribute('data-vk-panes'), st = paneState(name), o = k === 'l' ? 'r' : 'l';
    st[k] = !st[k]; if (st[k] && st[o]) st[o] = false;
    try { W.localStorage.setItem('vk-panes:' + name, JSON.stringify(st)); } catch (e) { }
    paneApply(el);
  }

  /* ---------- fecha y hora del sistema: el input nativo guarda el valor; se ve y se elige con controles propios ---------- */
  var MNS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  var MNL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parseIso(v) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function fmtDate(v) { var d = parseIso(v); return d ? d.getDate() + ' ' + MNS[d.getMonth()] + ' ' + d.getFullYear() : 'Elegir fecha'; }
  function setNative(inp, v) {
    var pr = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); if (pr && pr.set) pr.set.call(inp, v); else inp.value = v;
    inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true }));
  }
  var DP = null, DPI = null, DPM = null;
  function closeDp() { if (DP) { var m = DP; DP = null; later(m, 120, function () { m.remove(); }); } if (DPI) { DPI.removeAttribute('data-vk-open'); DPI = null; } }
  function placePop(m, r) {
    var h = m.offsetHeight, below = W.innerHeight - r.bottom;
    m.style.left = Math.max(12, Math.min(W.innerWidth - m.offsetWidth - 12, r.left)) + 'px';
    m.style.top = (below > h + 16 || below > r.top ? r.bottom + 6 : Math.max(12, r.top - h - 6)) + 'px';
  }
  function renderDp() {
    if (!DP || !DPI) return;
    var cur = parseIso(DPI.value), mn = parseIso(DPI.min), mx = parseIso(DPI.max), today = new Date(2026, 10, 30);
    var y = DPM.getFullYear(), mo = DPM.getMonth(), first = new Date(y, mo, 1), off = (first.getDay() + 6) % 7, nd = new Date(y, mo + 1, 0).getDate();
    var cells = '';
    for (var i = 0; i < off; i++) cells += '<span></span>';
    for (var d = 1; d <= nd; d++) {
      var dt = new Date(y, mo, d), dis = (mn && dt < mn) || (mx && dt > mx);
      cells += '<button type="button" data-d="' + iso(dt) + '"' + (dis ? ' disabled' : '') + (cur && iso(cur) === iso(dt) ? ' aria-pressed="true"' : ' aria-pressed="false"') + (iso(dt) === iso(today) ? ' data-today="1"' : '') + ' aria-label="' + d + ' de ' + MNL[mo] + ' de ' + y + '">' + d + '</button>';
    }
    var keep = DP.querySelector('.vk-dp-in input'), kv = keep ? keep.value : '', kf = keep && D.activeElement === keep;
    DP.innerHTML = '<label class="vk-dp-in"><span>Escribir</span><input type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="1 sep 2026 o 01-09-2026" aria-label="Escribir la fecha" aria-describedby="vk-dp-err"></label><p class="vk-dp-err" id="vk-dp-err" role="status"></p>' + '<div class="vk-dp-h"><button type="button" data-nav="-1" aria-label="Mes anterior"><svg viewBox="0 0 20 20"><path d="M12 5l-5 5 5 5"/></svg></button><b>' + MNL[mo].charAt(0).toUpperCase() + MNL[mo].slice(1) + ' ' + y + '</b><button type="button" data-nav="1" aria-label="Mes siguiente"><svg viewBox="0 0 20 20"><path d="M8 5l5 5-5 5"/></svg></button></div>' +
      '<div class="vk-dp-w"><span>L</span><span>M</span><span>M</span><span>J</span><span>V</span><span>S</span><span>D</span></div><div class="vk-dp-g">' + cells + '</div>' +
      '<div class="vk-dp-f"><button type="button" data-d="' + iso(today) + '"' + ((mn && today < mn) || (mx && today > mx) ? ' disabled' : '') + '>Hoy · 30 nov</button></div>';
    if (keep) { var ni = DP.querySelector('.vk-dp-in input'); ni.value = kv; if (kf) ni.focus(); }
  }
  function openDp(inp, typed) {
    if (DPI === inp) { if (typed != null) { var ti = DP.querySelector('.vk-dp-in input'); if (ti) { ti.value += typed; ti.focus(); } return; } closeDp(); return; }
    closeAll('dp'); closeDp(); closeSel();
    var m = D.createElement('div'); m.className = 'vk-dp'; m.setAttribute('role', 'dialog'); m.setAttribute('aria-label', 'Elegir fecha');
    D.body.appendChild(m); DP = m; DPI = inp; inp.setAttribute('data-vk-open', '1');
    DPM = parseIso(inp.value) || parseIso(inp.max) || new Date(2026, 10, 30); DPM = new Date(DPM.getFullYear(), DPM.getMonth(), 1);
    renderDp(); placePop(m, inp.getBoundingClientRect());
    if (typed != null) { var ti = m.querySelector('.vk-dp-in input'); if (ti) { ti.value = typed; ti.focus({ preventScroll: true }); var n = ti.value.length; ti.setSelectionRange(n, n); } }
    m.addEventListener('click', function (e) {
      var n = e.target.closest('[data-nav]'); if (n) { DPM = new Date(DPM.getFullYear(), DPM.getMonth() + +n.getAttribute('data-nav'), 1); renderDp(); return; }
      var b = e.target.closest('[data-d]'); if (b && !b.disabled) { var i0 = DPI; setNative(i0, b.getAttribute('data-d')); closeDp(); paintDv(); try { i0.focus({ preventScroll: true }); } catch (x) { } }
    });
    if (typed == null) setTimeout(function () { var f = m.querySelector('[aria-pressed=true]') || m.querySelector('[data-today]') || m.querySelector('.vk-dp-g button:not([disabled])'); if (f) f.focus(); }, 10);
  }
  /* fecha escrita: «1 sep 2026», «1 septiembre 2026», «01-09-2026», «01/09/26», «2026-09-01» */
  function parseTyped(v) {
    v = (v || '').trim().toLowerCase().replace(/\s+de\s+/g, ' ').replace(/[.,]/g, ' ').replace(/\s+/g, ' ');
    var m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/.exec(v), d, mo, y;
    if (m) { y = +m[1]; mo = +m[2] - 1; d = +m[3]; }
    else if ((m = /^(\d{1,2})[-/ ](\d{1,2})[-/ ](\d{2}|\d{4})$/.exec(v))) { d = +m[1]; mo = +m[2] - 1; y = +m[3]; }
    else if ((m = /^(\d{1,2}) ([a-zé]+)(?: (\d{2}|\d{4}))?$/.exec(v))) { d = +m[1]; mo = MNS.indexOf(m[2].slice(0, 3)); if (m[2].slice(0, 4) === 'sept') mo = 8; y = m[3] ? +m[3] : 2026; }
    else return null;
    if (y < 100) y += 2000;
    var r = new Date(y, mo, d);
    return mo >= 0 && r.getMonth() === mo && r.getDate() === d ? r : null;
  }
  function commitTyped(ti) {
    var r = parseTyped(ti.value), er = DP && DP.querySelector('.vk-dp-err'), mn = parseIso(DPI && DPI.min), mx = parseIso(DPI && DPI.max);
    var msg = !r ? 'No reconozco esa fecha. Prueba «1 sep 2026» o «01-09-2026».' : (mn && r < mn) ? 'La fecha más temprana es ' + fmtDate(DPI.min) + '.' : (mx && r > mx) ? 'La fecha más tardía es ' + fmtDate(DPI.max) + '.' : '';
    if (msg) { ti.setAttribute('aria-invalid', 'true'); if (er) er.textContent = msg; return; }
    var i0 = DPI; setNative(i0, iso(r)); closeDp(); paintDv(); try { i0.focus({ preventScroll: true }); } catch (x) { }
  }
  function openTime(inp) {
    closeAll('sel'); closeSel(); closeDp();
    var m = D.createElement('div'); m.className = 'vk-sl'; m.setAttribute('role', 'listbox'); m.setAttribute('aria-label', 'Elegir hora');
    var h = '<div class="vk-sl-l">';
    for (var t = 7 * 60; t <= 20 * 60; t += 15) { var v = String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); h += '<button type="button" role="option" data-t="' + v + '" aria-selected="' + (inp.value === v) + '"><span>' + v + '</span><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5l3.2 3.2L15 7"/></svg></button>'; }
    m.innerHTML = h + '</div>'; D.body.appendChild(m); SL = m; SLS = inp; inp.setAttribute('data-vk-open', '1');
    m.style.minWidth = Math.max(inp.offsetWidth, 120) + 'px'; m.style.maxHeight = '280px'; placePop(m, inp.getBoundingClientRect());
    m.addEventListener('click', function (e) { var b = e.target.closest('[data-t]'); if (b) { var i0 = inp; setNative(i0, b.getAttribute('data-t')); closeSel(); paintDv(); } });
    var c = m.querySelector('[aria-selected=true]') || m.querySelector('[data-t="10:00"]'); setTimeout(function () { if (c) { c.focus(); c.scrollIntoView({ block: 'center' }); } }, 10);
  }
  function isDt(t) { return t && t.tagName === 'INPUT' && (t.type === 'date' || t.type === 'time') && !t.disabled && !t.readOnly; }
  D.addEventListener('mousedown', function (e) { var t = e.target; if (isDt(t)) { e.preventDefault(); try { t.focus({ preventScroll: true }); } catch (x) { } if (t.type === 'date') openDp(t); else openTime(t); } else if (DP && !DP.contains(t)) closeDp(); }, true);
  D.addEventListener('keydown', function (e) {
    var t = e.target;
    if (isDt(t) && t.type === 'date' && DPI === t && e.key.length === 1 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); openDp(t, e.key); return; }
    if (isDt(t) && (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown')) { e.preventDefault(); if (t.type === 'date') openDp(t); else openTime(t); return; }
    if (isDt(t) && e.key.length === 1 && !e.metaKey && !e.ctrlKey) { e.preventDefault(); if (t.type === 'date') openDp(t, e.key); return; }
    if (DP && DP.contains(t)) {
      var b = t.closest('.vk-dp-g button');
      if (t.closest('.vk-dp-in') && e.key === 'Enter') { e.preventDefault(); commitTyped(t); return; }
      if (t.closest('.vk-dp-in') && e.key !== 'Escape') { t.removeAttribute('aria-invalid'); var er0 = DP.querySelector('.vk-dp-err'); if (er0) er0.textContent = ''; return; }
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); var i0 = DPI; closeDp(); if (i0) i0.focus(); return; }
      if (b && /^Arrow/.test(e.key)) {
        e.preventDefault(); var dd = parseIso(b.getAttribute('data-d')), step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        dd.setDate(dd.getDate() + step); if (dd.getMonth() !== DPM.getMonth()) { DPM = new Date(dd.getFullYear(), dd.getMonth(), 1); renderDp(); }
        var nb = DP.querySelector('[data-d="' + iso(dd) + '"]'); if (nb) nb.focus();
      }
    }
  }, true);
  /* el texto de la fecha y la hora: formato del sistema («1 sep 2026», «10:30»), dibujado encima del campo nativo */
  var DV = [];
  function paintDv() {
    var ins = Array.prototype.slice.call(D.querySelectorAll('input[type=date],input[type=time]'));
    DV = DV.filter(function (o) { if (!o.i.isConnected || ins.indexOf(o.i) < 0) { o.e.remove(); return false; } return true; });
    ins.forEach(function (i) {
      var o = DV.filter(function (x) { return x.i === i; })[0];
      if (!o) { var e = D.createElement('span'); e.className = 'vk-dv'; e.setAttribute('aria-hidden', 'true'); D.body.appendChild(e); o = { i: i, e: e }; DV.push(o); i.setAttribute('data-vk-dv', '1'); }
      var r = i.getBoundingClientRect(), cs = getComputedStyle(i), vis = r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && i.offsetParent !== null;
      var p = i.parentElement; while (vis && p && p !== D.body) { var pc = getComputedStyle(p); if (/(hidden|auto|scroll|clip)/.test(pc.overflowX + pc.overflowY)) { var pr = p.getBoundingClientRect(); if (r.bottom < pr.top || r.top > pr.bottom) vis = false; } p = p.parentElement; }
      if (vis) { var tp = D.elementFromPoint(r.left + Math.min(r.width - 8, 24), r.top + r.height / 2); if (tp && tp !== i && !i.contains(tp) && !(tp.tagName === 'LABEL' && tp.contains(i))) vis = false; }
      if (!vis) { o.e.style.display = 'none'; return; }
      var txt = i.type === 'date' ? fmtDate(i.value) : (i.value || '--:--'), z = 0;
      for (var n = i; n && n !== D.body; n = n.parentElement) { var zz = parseInt(getComputedStyle(n).zIndex, 10); if (!isNaN(zz) && zz > z) z = zz; }
      var st = o.e.style; st.display = 'block'; st.left = (r.left + parseFloat(cs.paddingLeft) + parseFloat(cs.borderLeftWidth)) + 'px'; st.top = r.top + 'px'; st.height = r.height + 'px'; st.lineHeight = r.height + 'px';
      st.fontSize = cs.fontSize; st.zIndex = String(z + 1); st.opacity = i.disabled ? '.45' : '1';
      if (o.e.textContent !== txt) o.e.textContent = txt;
      o.e.classList.toggle('vk-dv-e', !i.value);
    });
  }
  var dvQ = false;
  function queueDv() { if (dvQ) return; dvQ = true; (W.requestAnimationFrame || setTimeout)(function () { dvQ = false; if (DV.length || D.querySelector('input[type=date],input[type=time]')) paintDv(); }); }
  ['scroll', 'resize', 'input', 'change', 'transitionend', 'animationend', 'click', 'keyup'].forEach(function (ev) { W.addEventListener(ev, queueDv, true); });

  /* ---------- teléfono: apila rejillas y envuelve filas que no caben (las tablas se desplazan) ---------- */
  var adQ = null;
  function adaptNarrow() {
    adQ = null;
    var narrow = W.innerWidth < 768, w = W.innerWidth;
    if (!narrow) { D.querySelectorAll('[data-vk-stack],[data-vk-wrap]').forEach(function (e) { e.removeAttribute('data-vk-stack'); e.removeAttribute('data-vk-wrap'); }); return; }
    var root = D.querySelector('main,[role=main]'); if (!root || D.documentElement.scrollWidth <= w + 1) return;
    var SKIP = '.gbar,.vx-g,.vxt,.vk-w,.vk-tt,table,[role=table],[role=grid],.tabs,.seg,svg,.vk-dp,.vk-sl,.vk-cp,.vk-pm';
    for (var pass = 0; pass < 3; pass++) {
      var hit = false;
      root.querySelectorAll('*').forEach(function (e) {
        if (e.hasAttribute('data-vk-stack') || e.hasAttribute('data-vk-wrap') || e.closest(SKIP)) return;
        var r = e.getBoundingClientRect(); if (!r.width || (r.right <= w + 1 && e.scrollWidth <= e.clientWidth + 1)) return;
        var cs = getComputedStyle(e);
        if (cs.display.indexOf('grid') >= 0 && cs.gridTemplateColumns.split(' ').length > 1) { e.setAttribute('data-vk-stack', '1'); hit = true; }
        else if (cs.display.indexOf('flex') >= 0 && cs.flexDirection.indexOf('row') === 0 && cs.flexWrap === 'nowrap') { e.setAttribute('data-vk-wrap', '1'); hit = true; }
      });
      if (!hit) break;
    }
  }
  function queueAdapt() { if (adQ) clearTimeout(adQ); adQ = setTimeout(adaptNarrow, 250); }
  W.addEventListener('resize', queueAdapt);
  function scanUx() {
    D.querySelectorAll('.gbar .gs a.gr:not([tabindex])').forEach(function (x) { x.setAttribute('tabindex', '-1'); });
    if (!D.querySelector('main,[role=main]')) { var gb = D.querySelector('.gbar'), mn = gb ? gb.nextElementSibling : (D.querySelector('.shell,.app,.pg,.slide') || D.querySelector('.sc-host')); while (mn && /^(SCRIPT|STYLE|LABEL|I)$/.test(mn.tagName)) mn = mn.nextElementSibling; if (mn) mn.setAttribute('role', 'main'); }
    D.querySelectorAll('select:not([aria-haspopup])').forEach(function (x) { if (isSysSel(x)) { x.setAttribute('aria-haspopup', 'listbox'); x.setAttribute('aria-expanded', 'false'); } });
    D.querySelectorAll('[data-vk-cols]').forEach(function (t) { colApply(t.getAttribute('data-vk')); });
    D.querySelectorAll('[data-vk-panes]').forEach(paneApply);
    if (SLS && !SLS.isConnected) closeSel();
  }
  var moQ = false;
  function start() { paintWide(); applyTheme(); queueStick(); scanUx(); setTimeout(queueStick, 600); setTimeout(queueStick, 1500); queueAdapt(); setTimeout(queueAdapt, 1200); W.addEventListener('animationend', queueStick, true); if (W.MutationObserver) new MutationObserver(function () { if (moQ) return; moQ = true; (W.requestAnimationFrame || setTimeout)(function () { moQ = false; if (D.querySelector('[data-vk-wide-t]:not([data-ic])')) paintWide(); queueStick(); scanUx(); queueDv(); if (W.innerWidth < 768 && D.documentElement.scrollWidth > W.innerWidth + 1) queueAdapt(); }); }).observe(D.body, { childList: true, subtree: true }); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', start); else start();
})();
