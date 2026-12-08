// [2026-12-08 保安加強] 舊客用電話帶入資料，要先輸入寄去登記電郵嘅 6 位驗證碼。
// 之前單憑電話就攞到客戶資料，任何人都可以逐個號碼試，所以改咗。
// 用法：const json = await pwSecureLookup(APPS_SCRIPT_URL, phone, 放驗證框嘅元素, { onWaiting });
//   驗證成功 → 回傳同舊 lookup 一樣格式嘅 JSON（另加 session，存喺 window.pwLookupSession）
//   客人揀略過／新客 → 回傳 { found:false, skipped:true }
(function () {
  var css = '.pw-otp-box{margin-top:11px;padding:13px 14px;border-radius:12px;background:#FFF8EC;border:1.5px solid #F4D9A8;font-size:13px;line-height:1.55;color:#2C4A6E}' +
    '.pw-otp-row{display:flex;gap:8px;margin-top:9px}' +
    '.pw-otp-row input{flex:1;min-width:0;padding:10px 12px;border:1.5px solid #E5DCCB;border-radius:10px;font-size:16px;letter-spacing:4px;font-weight:700}' +
    '.pw-otp-row button{padding:10px 16px;border:0;border-radius:10px;background:#2C4A6E;color:#fff;font-weight:800;font-size:13px;cursor:pointer}' +
    '.pw-otp-row button:disabled{opacity:.5}' +
    '.pw-otp-err{color:#B4432F;font-weight:700;margin-top:7px}' +
    '.pw-otp-skip{margin-top:9px;background:none;border:0;padding:0;color:#2C4A6E;text-decoration:underline;font-size:12.5px;cursor:pointer}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  async function post(url, payload) {
    var r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) });
    return JSON.parse(await r.text());
  }

  window.pwLookupSession = null;

  window.pwSecureLookup = function (apiUrl, phone, anchorEl, opts) {
    opts = opts || {};
    return new Promise(async function (resolve) {
      var old = document.getElementById('pwOtpBox');
      if (old) old.remove();
      var box = document.createElement('div');
      box.id = 'pwOtpBox';
      box.className = 'pw-otp-box';
      anchorEl.insertAdjacentElement('afterend', box);
      var finished = false;
      function done(v) { if (finished) return; finished = true; box.remove(); resolve(v); }
      var skipBtn = '<button type="button" class="pw-otp-skip">我係新客／收唔到電郵，直接填寫表格</button>';

      box.innerHTML = '正在發送驗證碼…';
      var r;
      try { r = await post(apiUrl, { action: 'request_lookup_code', phone: phone }); }
      catch (e) { r = { success: false, error: '發送失敗，請稍後再試，或直接填寫表格。' }; }
      if (opts.onWaiting) opts.onWaiting();

      if (!r || !r.success) {
        box.innerHTML = '<div class="pw-otp-err">' + esc((r && r.error) || '發送失敗，請稍後再試。') + '</div>' + skipBtn;
        box.querySelector('.pw-otp-skip').onclick = function () { done({ found: false, skipped: true }); };
        return;
      }

      box.innerHTML =
        '<div>🔒 為保障客戶私隱，' + esc(r.message) + '</div>' +
        '<div class="pw-otp-row"><input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 位驗證碼"/>' +
        '<button type="button">確認</button></div>' +
        '<div class="pw-otp-err" style="display:none"></div>' + skipBtn;
      var inp = box.querySelector('input'), btn = box.querySelector('.pw-otp-row button'), err = box.querySelector('.pw-otp-err');
      box.querySelector('.pw-otp-skip').onclick = function () { done({ found: false, skipped: true }); };
      inp.focus();

      async function verify() {
        var code = inp.value.replace(/\D/g, '');
        if (!/^\d{6}$/.test(code)) { err.textContent = '請輸入 6 位數字驗證碼'; err.style.display = 'block'; return; }
        btn.disabled = true; err.style.display = 'none';
        try {
          var v = await post(apiUrl, { action: 'verify_lookup_code', phone: phone, code: code });
          if (v && v.success) { window.pwLookupSession = v.session || null; done(v); return; }
          err.textContent = (v && v.error) || '驗證失敗，請再試。';
        } catch (e) { err.textContent = '驗證失敗，請稍後再試。'; }
        err.style.display = 'block';
        btn.disabled = false;
      }
      btn.onclick = verify;
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); verify(); } };
    });
  };
})();
