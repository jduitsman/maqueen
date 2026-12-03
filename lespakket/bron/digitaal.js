(function () {
  var KEY = 'ai-robot-digitaal-v1', data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) {}
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }

  // invulvelden: lijnen -> tekstvak, streepjes -> invoerveld, lege tabelcellen -> invulbaar, vinkvakjes aanklikbaar
  var n = 0;
  function sleutel() { return 'k' + (n++); }
  document.querySelectorAll('.lines').forEach(function (l) {
    var k = sleutel(), t = document.createElement('textarea'); t.className = 'antw'; t.rows = 3; t.value = data[k] || '';
    t.addEventListener('input', function () { data[k] = t.value; bewaar(); }); l.replaceWith(t);
  });
  document.querySelectorAll('.blank').forEach(function (b) {
    var k = sleutel(), i = document.createElement('input'); i.className = 'antwveld'; i.value = data[k] || '';
    i.addEventListener('input', function () { data[k] = i.value; bewaar(); }); b.replaceWith(i);
  });
  document.querySelectorAll('table.fill td').forEach(function (td) {
    if (td.textContent.trim() !== '') return;
    var k = sleutel(); td.contentEditable = 'true'; td.textContent = data[k] || '';
    td.addEventListener('input', function () { data[k] = td.textContent; bewaar(); });
  });
  document.querySelectorAll('ul.tick li, .box.doe ul li').forEach(function (li) {
    var k = sleutel(); if (data[k]) li.classList.add('klaar');
    li.addEventListener('click', function () { li.classList.toggle('klaar'); data[k] = li.classList.contains('klaar') ? 1 : 0; bewaar(); });
  });
  document.querySelectorAll('.box.doe > h4 .gedaan').forEach(function (g) {
    var k = sleutel(); g.style.cursor = 'pointer';
    if (data[k]) g.textContent = '✓ gedaan';
    g.addEventListener('click', function () { data[k] = data[k] ? 0 : 1; g.textContent = data[k] ? '✓ gedaan' : '☐ gedaan'; bewaar(); });
  });
  document.querySelectorAll('input.inp').forEach(function (i) {
    var k = 'w_' + i.getAttribute('data-w'); i.value = data[k] || '';
    i.addEventListener('input', function () { data[k] = i.value; bewaar(); });
  });

  // plaatjes groter bekijken
  document.addEventListener('click', function (e) {
    var im = e.target.closest('figure img'); if (!im) return;
    var z = document.createElement('div'); z.className = 'zoom'; z.innerHTML = '<img src="' + im.src + '" alt="">';
    z.addEventListener('click', function () { z.remove(); }); document.body.appendChild(z);
  });

  // knoppen per les
  var artikelen = Array.prototype.slice.call(document.querySelectorAll('article'));
  var knoppen = Array.prototype.slice.call(document.querySelectorAll('.top nav a'));
  function toon() {
    var id = (location.hash || '#start').slice(1);
    if (!document.getElementById('a-' + id)) id = 'start';
    artikelen.forEach(function (a) { a.hidden = a.id !== 'a-' + id; });
    knoppen.forEach(function (k) { k.classList.toggle('actief', k.getAttribute('data-t') === id); });
    window.scrollTo(0, 0);
    try { localStorage.setItem(KEY + '-pos', id); } catch (e) {}
  }
  window.addEventListener('hashchange', toon);
  if (!location.hash) { try { var p = localStorage.getItem(KEY + '-pos'); if (p && p !== 'start') location.hash = '#' + p; } catch (e) {} }
  toon();
})();
