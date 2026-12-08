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
      var skipBtn = '<button type="button" class="pw-otp-skip">新客戶或未能收到電郵？請直接填寫表格</button>';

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

// [2026-12-08 保安加強 第二步] 提交預約前驗證電郵（新客一定要；舊客已用「快速查詢」驗證就唔使）
// 用法：const auth = await pwEnsureSubmitAuth(APPS_SCRIPT_URL, { phone, email, t });
//   auth.ok → 將 auth.extra（session／t／emailToken）加入提交 payload
//   !auth.ok → 唔好提交（auth.error 有就 alert；auth.cancelled＝家長撳咗取消）
(function () {
  var css = '.pw-ev-mask{position:fixed;inset:0;background:rgba(20,30,45,.55);z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px}' +
    '.pw-ev-card{background:#fff;border-radius:16px;max-width:380px;width:100%;padding:22px 20px;box-shadow:0 18px 50px rgba(0,0,0,.25);color:#2C4A6E;font-size:13.5px;line-height:1.6}' +
    '.pw-ev-card h3{margin:0 0 8px;font-size:17px}' +
    '.pw-ev-email{font-weight:800;word-break:break-all}' +
    '.pw-ev-card input{width:100%;box-sizing:border-box;margin-top:12px;padding:11px 12px;border:1.5px solid #E5DCCB;border-radius:10px;font-size:18px;letter-spacing:5px;font-weight:800;text-align:center}' +
    '.pw-ev-err{color:#B4432F;font-weight:700;margin-top:8px;display:none}' +
    '.pw-ev-btns{display:flex;gap:8px;margin-top:14px}' +
    '.pw-ev-btns button{flex:1;padding:11px;border-radius:10px;font-weight:800;font-size:13.5px;cursor:pointer;border:0}' +
    '.pw-ev-ok{background:#2C4A6E;color:#fff}.pw-ev-ok:disabled{opacity:.5}' +
    '.pw-ev-cancel{background:#F1ECE3;color:#2C4A6E}' +
    '.pw-ev-resend{margin-top:10px;background:none;border:0;padding:0;color:#2C4A6E;text-decoration:underline;font-size:12.5px;cursor:pointer}';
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

  // 彈出驗證框；成功 → emailToken，取消 → null
  function emailModal(apiUrl, email) {
    return new Promise(function (resolve) {
      var mask = document.createElement('div');
      mask.className = 'pw-ev-mask';
      mask.innerHTML =
        '<div class="pw-ev-card" role="dialog" aria-modal="true">' +
        '<h3>🔒 驗證電郵</h3>' +
        '<div class="pw-ev-msg">正在發送驗證碼至 <span class="pw-ev-email">' + esc(email) + '</span>…</div>' +
        '<input type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="6 位驗證碼" />' +
        '<div class="pw-ev-err"></div>' +
        '<button type="button" class="pw-ev-resend">未收到驗證碼？重新發送</button>' +
        '<div class="pw-ev-btns"><button type="button" class="pw-ev-cancel">取消</button><button type="button" class="pw-ev-ok">確認提交</button></div>' +
        '</div>';
      document.body.appendChild(mask);
      var msg = mask.querySelector('.pw-ev-msg'), inp = mask.querySelector('input'),
          err = mask.querySelector('.pw-ev-err'), ok = mask.querySelector('.pw-ev-ok');
      function showErr(t) { err.textContent = t; err.style.display = t ? 'block' : 'none'; }
      function done(v) { mask.remove(); resolve(v); }
      async function send() {
        showErr('');
        try {
          var r = await post(apiUrl, { action: 'request_email_code', email: email });
          if (r && r.success) msg.innerHTML = '為保障您及毛孩的資料，我們已將 6 位數字驗證碼發送至 <span class="pw-ev-email">' + esc(email) + '</span>，請於 10 分鐘內輸入。如電郵地址有誤，請按「取消」修改後再提交。';
          else showErr((r && r.error) || '發送失敗，請稍後再試。');
        } catch (e) { showErr('發送失敗，請稍後再試。'); }
      }
      async function verify() {
        var code = inp.value.replace(/\D/g, '');
        if (!/^\d{6}$/.test(code)) { showErr('請輸入 6 位數字驗證碼'); return; }
        ok.disabled = true; showErr('');
        try {
          var v = await post(apiUrl, { action: 'verify_email_code', email: email, code: code });
          if (v && v.success) { done(v.emailToken); return; }
          showErr((v && v.error) || '驗證失敗，請再試。');
        } catch (e) { showErr('驗證失敗，請稍後再試。'); }
        ok.disabled = false;
      }
      mask.querySelector('.pw-ev-cancel').onclick = function () { done(null); };
      mask.querySelector('.pw-ev-resend').onclick = send;
      ok.onclick = verify;
      inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); verify(); } };
      inp.focus();
      send();
    });
  }

  window.pwEnsureSubmitAuth = async function (apiUrl, info) {
    var base = {
      phone: String(info.phone || '').trim(),
      email: String(info.email || '').trim(),
      session: window.pwLookupSession || '',
      t: info.t || '',
    };
    var r;
    try { r = await post(apiUrl, Object.assign({ action: 'check_submit_auth' }, base)); }
    catch (e) { return { ok: false, error: '網絡錯誤，請稍後再試。' }; }
    if (r && r.ok) return { ok: true, extra: { session: base.session, t: base.t } };
    if (!r || !r.needEmailVerify) return { ok: false, error: (r && r.error) || '未能提交，請透過 WhatsApp 9459 6420 聯絡我們。' };
    var tok = await emailModal(apiUrl, base.email);
    if (!tok) return { ok: false, cancelled: true };
    try { r = await post(apiUrl, Object.assign({ action: 'check_submit_auth', emailToken: tok }, base)); }
    catch (e) { return { ok: false, error: '網絡錯誤，請稍後再試。' }; }
    if (r && r.ok) return { ok: true, extra: { session: base.session, t: base.t, emailToken: tok } };
    return { ok: false, error: (r && r.error) || '未能提交，請透過 WhatsApp 9459 6420 聯絡我們。' };
  };
})();
