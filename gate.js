// Access gate: buyers enter the access code from their welcome PDF once.
// The code itself is never stored in this file, only a salted SHA-256 hash.
// To change the code: add the new hash to HASHES (keep or remove old ones).
// Anyone who already unlocked stays unlocked.
(function () {
  var SALT = 'abm-v1-293563b6b8c2';
  var HASHES = ['5c1516c2b77341dc7d9901fbff1874851b86a1c024f208dd1b4775376889c489'];
  var KEY = 'bookBuilderAccess';
  var unlocked = false;
  try { unlocked = localStorage.getItem(KEY) === 'yes'; } catch (e) {}
  if (unlocked) return;
  var root = document.documentElement;
  root.classList.add('gated');
  var css = document.createElement('style');
  css.textContent =
    'html.gated body > *:not(#gate){display:none !important}' +
    'html.gated body{overflow:hidden}' +
    '#gate{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:20px;background:#f4f1ea;font-family:Poppins,system-ui,sans-serif;color:#1a1a1a}' +
    '#gate .card{width:100%;max-width:440px;background:#fff;border:1px solid #ddd6c8;border-radius:16px;padding:32px 28px;box-shadow:0 10px 40px rgba(0,0,0,.08);text-align:center}' +
    '#gate h1{font-size:24px;line-height:1.2;margin:0 0 8px}' +
    '#gate p{font-size:15px;line-height:1.5;margin:0 0 18px;color:#555}' +
    '#gate input{width:100%;box-sizing:border-box;font:600 18px/1 Poppins,system-ui,sans-serif;letter-spacing:.06em;text-transform:uppercase;text-align:center;padding:14px;border:2px solid #ccc;border-radius:10px;outline:none}' +
    '#gate input:focus{border-color:#1f4fa8}' +
    '#gate button{margin-top:12px;width:100%;font:700 16px Poppins,system-ui,sans-serif;padding:14px;border:0;border-radius:10px;background:#1f4fa8;color:#fff;cursor:pointer}' +
    '#gate .msg{min-height:22px;margin-top:10px;font-size:14px;color:#b42318}' +
    '#gate small{display:block;margin-top:14px;color:#777;font-size:13px}';
  document.head.appendChild(css);

  function hex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join(''); }
  function check(code) {
    var norm = code.trim().toUpperCase().replace(/\s+/g, '');
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(SALT + norm)).then(function (d) { return HASHES.indexOf(hex(d)) >= 0; });
  }
  function build() {
    var g = document.createElement('div'); g.id = 'gate';
    g.innerHTML = '<form class="card" autocomplete="off"><h1>Enter your access code</h1>' +
      '<p>Your code is in the welcome PDF you got after buying. You only need to enter it once on this computer.</p>' +
      '<input id="gateCode" placeholder="BOOK-XXXX-XXXX" aria-label="Access code" maxlength="20">' +
      '<button type="submit">Unlock</button><div class="msg" id="gateMsg" role="alert"></div>' +
      '<small>Lost your code? It\u2019s in your welcome PDF from your purchase.</small></form>';
    document.body.appendChild(g);
    var input = g.querySelector('#gateCode'), msg = g.querySelector('#gateMsg');
    input.focus();
    g.querySelector('form').addEventListener('submit', function (ev) {
      ev.preventDefault();
      msg.textContent = '';
      check(input.value).then(function (ok) {
        if (!ok) { msg.textContent = "That code doesn't match. Check for typos and try again."; return; }
        try { localStorage.setItem(KEY, 'yes'); } catch (e) {}
        root.classList.remove('gated'); g.remove();
      }).catch(function () { msg.textContent = 'Something went wrong. Refresh the page and try again.'; });
    });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
