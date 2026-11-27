/* 孙杨昕 · Founder Profile —— 一键复制 + Toast（零依赖，兼容微信内置浏览器） */
(function () {
  'use strict';

  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-show');
    }, 2200);
  }

  /* 降级兜底：隐藏 textarea + execCommand，覆盖 iOS / Android 微信 WebView */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);

    var selected = null;
    if (/ipad|iphone|ipod/i.test(navigator.userAgent)) {
      // iOS WebView 需走 Range 选区才能稳定复制
      var range = document.createRange();
      range.selectNodeContents(ta);
      selected = window.getSelection();
      selected.removeAllRanges();
      selected.addRange(range);
      ta.setSelectionRange(0, text.length);
      ta.contentEditable = 'true';
      ta.readOnly = false;
    } else {
      ta.select();
    }

    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    if (selected && selected.removeAllRanges) selected.removeAllRanges();
    return ok;
  }

  /* 优先 Clipboard API（仅安全上下文），失败自动降级 */
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () { return true; },
        function () { return fallbackCopy(text); }
      );
    }
    return Promise.resolve(fallbackCopy(text));
  }

  var buttons = document.querySelectorAll('[data-copy]');
  for (var i = 0; i < buttons.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        var text = btn.getAttribute('data-copy');
        var msg = btn.getAttribute('data-toast');
        copyText(text).then(function (ok) {
          showToast(ok ? (msg || '已复制') : '复制失败，请长按手动复制');
        });
      });
    })(buttons[i]);
  }
})();
