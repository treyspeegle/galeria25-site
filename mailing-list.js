/* Galería 25 mailing-list pop-up.
   Appears ~15 s after a page opens, once per browser session, until the visitor signs up.
   Submissions go to the Netlify form "mailing-list". */
(function () {
  var DELAY = 15000;
  var root = document.documentElement;
  var dlg = document.getElementById('g25-signup');
  if (!dlg) return;
  var form = dlg.querySelector('form');
  var note = dlg.querySelector('.g25-signup-note');
  var live = /netlify\.app$|galeria25merida\.com\.mx$/.test(location.hostname);
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function es() { return root.classList.contains('lang-es'); }

  function open() {
    if (get('g25-subscribed')) return;
    dlg.hidden = false;
    document.body.classList.add('g25-signup-open');
    if (window.matchMedia && matchMedia('(pointer: fine)').matches) setTimeout(function () { var i = dlg.querySelector('input[type=email]'); if (i) i.focus({ preventScroll: true }); }, 50);
    sset('g25-signup-shown', '1');
  }
  function close() {
    dlg.hidden = true;
    document.body.classList.remove('g25-signup-open');
  }

  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('[data-g25-close]')) close(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !dlg.hidden) close(); });

  function encode(fd) { var p = []; fd.forEach(function (v, k) { p.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); }); return p.join('&'); }
  function submit(f, noteEl, source, done) {
    var fd = new FormData(f);
    fd.set('form-name', 'mailing-list');
    fd.set('source', source + ' · ' + location.pathname + ' · ' + (es() ? 'ES' : 'EN'));
    if (!live) { noteEl.textContent = es() ? 'Vista previa: el registro funciona cuando el sitio está publicado.' : 'Preview only: sign-up works once the site is live.'; return; }
    noteEl.textContent = es() ? 'Enviando…' : 'Sending…';
    fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: encode(fd) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); set('g25-subscribed', '1'); done(); })
      .catch(function () { noteEl.textContent = es() ? 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.' : 'Could not send. Check your connection and try again.'; });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    submit(form, note, 'popup', function () {
      dlg.querySelector('.g25-signup-body').hidden = true;
      dlg.querySelector('.g25-signup-thanks').hidden = false;
      setTimeout(close, 2500);
    });
  });

  /* footer "Invitations" box on the home page uses the same list */
  var foot = document.getElementById('signup');
  if (foot) {
    var footNote = document.getElementById('signup-note');
    var input = foot.querySelector('input[type=email]'); if (input) input.name = 'email';
    foot.addEventListener('submit', function (e) {
      e.preventDefault(); e.stopImmediatePropagation();
      submit(foot, footNote, 'footer', function () { footNote.textContent = es() ? 'Gracias, ya estás en la lista.' : 'Thank you, you’re on the list.'; foot.reset(); });
    }, true);
  }

  if (!get('g25-subscribed') && !sget('g25-signup-shown')) setTimeout(open, DELAY);
})();
