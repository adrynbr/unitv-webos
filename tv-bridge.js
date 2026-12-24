(function () {
  var vp = document.querySelector('meta[name="viewport"]');
  if (!vp) {
    vp = document.createElement('meta');
    vp.name = 'viewport';
    document.head.appendChild(vp);
  }
  vp.setAttribute('content', 'width=1920, initial-scale=1.0, user-scalable=no');

  function addSkipButton() {
    if (document.getElementById('tvSkipLogin')) return;
    var isLogin = /login/i.test(location.pathname) || /OpenTv|Entrar ou crie|aprovação/i.test(document.body.innerText || '');
    if (!isLogin) return;
    var btn = document.createElement('button');
    btn.id = 'tvSkipLogin';
    btn.textContent = '▶ Ir para o Player (sem OpenTv)';
    btn.style.cssText = 'position:fixed;top:18px;right:18px;z-index:999999;padding:14px 20px;border-radius:10px;border:2px solid #00e676;background:#0a0f0a;color:#00e676;font-size:18px;font-weight:800;';
    btn.onclick = function () { location.href = 'index.html'; };
    document.body.appendChild(btn);
  }

  function isVisible(el) {
    var r = el.getBoundingClientRect();
    var st = window.getComputedStyle(el);
    return r.width > 0 && r.height > 0 && st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0;
  }

  function getFocusables() {
    var sel = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [role="button"]';
    return Array.prototype.slice.call(document.querySelectorAll(sel)).filter(isVisible);
  }

  function moveFocus(dir) {
    var list = getFocusables();
    if (!list.length) return;
    var active = document.activeElement;
    if (!active || list.indexOf(active) === -1) {
      list[0].focus();
      return;
    }
    var a = active.getBoundingClientRect();
    var acx = a.left + a.width / 2;
    var acy = a.top + a.height / 2;
    var best = null;
    var bestScore = Infinity;

    list.forEach(function (el) {
      if (el === active) return;
      var r = el.getBoundingClientRect();
      var cx = r.left + r.width / 2;
      var cy = r.top + r.height / 2;
      var dx = cx - acx;
      var dy = cy - acy;
      var valid = false;
      if (dir === 'right' && dx > 8) valid = true;
      if (dir === 'left' && dx < -8) valid = true;
      if (dir === 'down' && dy > 8) valid = true;
      if (dir === 'up' && dy < -8) valid = true;
      if (!valid) return;

      var dist = Math.hypot(dx, dy);
      var perp = (dir === 'left' || dir === 'right') ? Math.abs(dy) : Math.abs(dx);
      var score = dist + perp * 2;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    });

    if (best) {
      best.focus();
      if (best.scrollIntoView) {
        best.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
      }
    }
  }

  function findBackTarget() {
    var list = getFocusables();
    for (var i = 0; i < list.length; i++) {
      var t = (list[i].innerText || list[i].value || '').toLowerCase();
      if (t.indexOf('voltar ao player') !== -1 || t.indexOf('voltar') !== -1) return list[i];
    }
    return null;
  }

  document.addEventListener('keydown', function (e) {
    var code = e.keyCode || e.which;
    var tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
    var typing = tag === 'input' || tag === 'textarea' || tag === 'select';

    if (code === 461 || code === 27) {
      e.preventDefault();
      var back = findBackTarget();
      if (back) back.click();
      else if (history.length > 1) history.back();
      return;
    }

    if (code === 38) {
      e.preventDefault(); moveFocus('up');
    } else if (code === 40) {
      e.preventDefault(); moveFocus('down');
    } else if (code === 37) {
      if (typing) return;
      e.preventDefault(); moveFocus('left');
    } else if (code === 39) {
      if (typing) return;
      e.preventDefault(); moveFocus('right');
    } else if (code === 13) {
      if (typing) return;
      var active = document.activeElement;
      if (active && active.click) {
        e.preventDefault();
        active.click();
      }
    } else if (code === 33) {
      e.preventDefault(); window.scrollBy(0, -window.innerHeight * 0.8);
    } else if (code === 34) {
      e.preventDefault(); window.scrollBy(0, window.innerHeight * 0.8);
    }
  }, true);

  window.addEventListener('load', function () {
    addSkipButton();
    setTimeout(function () {
      var list = getFocusables();
      if (list.length) list[0].focus();
    }, 400);
  });

  new MutationObserver(function () {
    addSkipButton();
  }).observe(document.documentElement, { childList: true, subtree: true });
})();
