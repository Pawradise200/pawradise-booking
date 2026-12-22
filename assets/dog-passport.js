/* ════════════════════════════════════════════════════════════════
   狗狗證（學生證款）— 學生專屬頁用（頁面、分享圖、House 揭曉共用同一個元件）
   [2026-12-22 Erica 批] 由護照款改為學生證款，跟 Brand Book 2026：米白底、深藍字、金色只做幼線、
     校徽放大、底部校褸格紋；取消機讀碼。護照概念留返 City Dog Challenge。
   · 用法同舊版：<div data-paw-passport></div>＋載入本檔；PawPassport.fill({...})；
     PawPassport.markup('sp') 可另砌一張（分享圖）
   · fill 多咗 house（Otter／Dolphin／Seagull／Penguin）：有值先出圓章；揭曉前唔好傳
   · 字體大小用 cqw（跟卡闊度縮放）
   ════════════════════════════════════════════════════════════════ */
(function () {
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');   // …/assets/
  var HOUSE = { Otter: '#AE6151', Dolphin: '#5B799D', Seagull: '#6B7B66', Penguin: '#1F3552' };
  var CSS = [
    '.pp{position:relative;aspect-ratio:125/88;container-type:inline-size;border-radius:14px;overflow:hidden;background:#FFFDF9;color:#1F3552;border:1px solid #1F3552;box-shadow:0 6px 20px rgba(31,53,82,.14);font-family:"Noto Sans HK",sans-serif;line-height:1.2;text-align:left}',
    '.pp>div,.pp>button{position:absolute}',
    '.pp-hd{left:5.4cqw;right:5.4cqw;top:2.8cqw;height:15.8cqw;box-sizing:border-box;display:flex;align-items:center;gap:3cqw;border-bottom:.28cqw solid #F4B860;padding-bottom:1.1cqw}',
    '.pp-logo{width:18cqw;height:auto;flex-shrink:0}',
    '.pp-t1{font:600 4.7cqw/1.2 "Noto Serif HK",serif;letter-spacing:.08em;white-space:nowrap}',
    '.pp-t2{font:600 2.1cqw/1.4 Cinzel,serif;letter-spacing:.1em;white-space:nowrap}',
    '.pp-no{margin-left:auto}',
    '.pp-k{font-size:1.95cqw;font-weight:400;line-height:1.3;color:#4A5B73;white-space:nowrap}',
    '.pp-v{font-size:2.65cqw;font-weight:500;line-height:1.35;letter-spacing:.02em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.pp-v.over{color:#B91C1C}',
    '.pp-ph{left:5.4cqw;top:21.4cqw;width:25.6cqw;height:40.2cqw;border-radius:1.2cqw;overflow:hidden;background:#F5F0E8 center/cover no-repeat;display:flex;align-items:center;justify-content:center}',
    '.pp-ph img.ph{width:86%;height:auto}',
    '.pp-f{left:35.4cqw;right:5.4cqw;top:21.2cqw;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:1.75cqw 3cqw}',
    '.pp-w{grid-column:1/-1}',
    '.pp-n{height:9.6cqw;padding-right:16cqw}',
    '.pp-n .pp-v{font:600 5.5cqw/1.35 "Noto Serif HK",serif;letter-spacing:.04em}',
    '.pp-ft{left:0;right:0;bottom:0;height:4.6cqw;background:url("' + BASE + 'cape-tartan.webp") 0 30%/62cqw}',
    '.pp-hs{top:21.2cqw;right:5.4cqw;width:12.4cqw;height:12.4cqw;box-sizing:border-box;border-radius:50%;border:.7cqw solid #F4B860;padding:0;cursor:pointer;transform:rotate(-7deg);z-index:3}',
    '.pp-hs[hidden]{display:none}',
    '.pp-hs::before{content:"";position:absolute;inset:-4px}',
    '.pp-hs span{position:absolute;left:10%;top:10%;width:80%;height:80%;background:center/contain no-repeat}'
  ].join('\n');

  function injectCss() {
    if (document.getElementById('pp-css')) return;
    var st = document.createElement('style');
    st.id = 'pp-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function markup(px) {
    px = px || 'idc';
    var f = function (id, k, cls) {
      return '<div' + (cls ? ' class="' + cls + '"' : '') + '><div class="pp-k">' + k + '</div><div class="pp-v" id="' + px + id + '">—</div></div>';
    };
    return '<div class="pp">' +
      '<div class="pp-hd"><img class="pp-logo" src="' + BASE + 'pawradise-crest.png" alt="Pawradise" crossorigin="anonymous">' +
        '<div><div class="pp-t1">狗狗證</div><div class="pp-t2" id="' + px + 'Type">Student Card</div></div>' +
        '<div class="pp-no" id="' + px + 'NoBox"><div class="pp-k">學生編號 No.</div><div class="pp-v" id="' + px + 'No">—</div></div></div>' +
      '<div class="pp-ph" id="' + px + 'Ava"><img class="ph" src="' + BASE + 'shiba-sit.png" alt=""></div>' +
      '<div class="pp-f">' + f('Name', '名字 Name', 'pp-w pp-n') +
        f('Breed', '品種 Breed') + f('Sex', '性別 Sex') +
        f('Dob', '出生日期 Date of birth') + f('Chip', '晶片 Microchip') +
        f('Issue', '簽發日期 Issued') + f('Expiry', '有效期至 Valid until') +
        f('Home', '所屬地區 Region') + '</div>' +
      '<button type="button" class="pp-hs" id="' + px + 'House" hidden><span></span></button>' +
      '<div class="pp-ft"></div></div>';
  }

  // ── 格式 ──
  var MON = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
  function dateEn(s) {           // 2026-03-12 → 12 MAR 2026
    var m = String(s || '').match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
    return m ? ('0' + m[3]).slice(-2) + ' ' + MON[+m[2] - 1] + ' ' + m[1] : '';
  }
  function sexOf(v) {            // CRM：男（M）／女（F）
    var s = String(v || '');
    if (/F|女|母/i.test(s)) return { zh: '女生', en: 'F' };
    if (/M|男|公/i.test(s)) return { zh: '男生', en: 'M' };
    return null;
  }

  // root：未放入 document 嘅節點（例：分享圖）
  // p：{ name, typeEn, dogId, breed, breedEn, sex, dob, chipLast4, issued, expiry, expired, residence, house }
  function fill(p, px, root) {
    px = px || 'idc';
    var g = function (id) { return (root || document).querySelector('#' + px + id); };
    var t = function (id, v) { var e = g(id); if (e) e.textContent = v || '—'; };
    var sx = sexOf(p.sex);
    t('Name', p.name);
    var ne = g('Name'), len = String(p.name || '').replace(/[^\x00-\xff]/g, 'xx').length;   // 長名縮細，唔好截走
    if (ne) ne.style.fontSize = len > 18 ? '3.1cqw' : len > 12 ? '3.9cqw' : '';
    t('Type', p.typeEn === 'ALUMNI' ? 'Alumni Card' : 'Student Card');
    t('No', p.dogId);
    var nb = g('NoBox'); if (nb) nb.style.display = p.dogId ? '' : 'none';   // 未有編號就成格唔出，唔好出「—」
    t('Breed', p.breed);
    var b = g('Breed'); if (b) b.title = (p.breed || '') + (p.breedEn ? ' ' + p.breedEn : '');
    t('Sex', sx ? sx.zh + ' ' + sx.en : '');
    t('Dob', dateEn(p.dob));
    t('Chip', p.chipLast4 ? '＊＊＊＊ ' + p.chipLast4 : '');
    t('Issue', dateEn(p.issued));
    t('Expiry', dateEn(p.expiry));
    var ex = g('Expiry'); if (ex) ex.classList.toggle('over', !!p.expired);
    t('Home', p.residence || '香港 HK');
    house(p.house, px, root);
  }
  function house(h, px, root) {
    var e = (root || document).querySelector('#' + (px || 'idc') + 'House');
    if (!e) return;
    var c = HOUSE[h];
    e.hidden = !c;
    if (!c) return;
    e.style.backgroundColor = c;
    e.setAttribute('aria-label', h + ' House，按此查看');
    e.firstChild.style.backgroundImage = 'url("' + BASE + 'house-' + h.toLowerCase() + '.webp")';
  }

  injectCss();
  var slots = document.querySelectorAll('[data-paw-passport]');
  for (var i = 0; i < slots.length; i++) slots[i].innerHTML = markup(slots[i].getAttribute('data-paw-passport') || 'idc');
  window.PawPassport = { markup: markup, fill: fill, house: house, dateEn: dateEn, sexOf: sexOf, injectCss: injectCss, BASE: BASE };
})();
