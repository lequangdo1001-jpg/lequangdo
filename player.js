/* Bộ chạy bài: mở gói HTML/SCORM, đóng vai Canvas (SCORM 1.2 và 2004), hứng câu trả lời và ghi âm. */
(function () {
  'use strict';
  const WEB = /^https?:/.test(location.protocol), GOC = WEB ? new URL('.', location.href.split('#')[0]).href : '';
  const MIME = { html: 'text/html; charset=utf-8', htm: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json', xml: 'application/xml', txt: 'text/plain; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', ico: 'image/x-icon', mp3: 'audio/mpeg', m4a: 'audio/mp4', wav: 'audio/wav', ogg: 'audio/ogg', webm: 'video/webm', mp4: 'video/mp4', vtt: 'text/vtt', pdf: 'application/pdf', woff: 'font/woff', woff2: 'font/woff2', ttf: 'font/ttf', otf: 'font/otf' };
  const mime = p => MIME[p.split('.').pop().toLowerCase()] || 'application/octet-stream';

  /* ---- mã chèn vào đầu mỗi trang HTML của bài: chép lại những gì bài gửi về Apps Script ---- */
  /* Bút highlight: bôi đen chữ trong phương án trả lời (bài HSG: mọi chỗ) rồi chọn màu. Không đổi cấu trúc trang, không tính là chọn đáp án. */
  function LQHL() {
    if (window.__lqhl || !(window.CSS && CSS.highlights && window.Highlight)) return;
    var MAU = { y: '#FFE27A', p: '#FFC2D1', b: '#B9DDFB' }, ds = [], H = {}, tip = null, cho = null, keo = null, nuot = 0, doi = null, ro = false, hen = 0, cham2 = 0, cx = 0, cy = 0;
    Object.keys(MAU).forEach(function (c) { H[c] = new Highlight(); CSS.highlights.set('lqhl-' + c, H[c]); });
    var st = document.createElement('style'); st.textContent = Object.keys(MAU).map(function (c) { return '::highlight(lqhl-' + c + '){background-color:' + MAU[c] + ';color:#1F2A4A}'; }).join('') + '.lqop,.lqop *{-webkit-user-select:text!important;user-select:text!important}#lqhlt{position:fixed;z-index:2147483000;display:flex;gap:8px;align-items:center;background:#1F2A4A;padding:7px 9px;border-radius:10px;box-shadow:0 6px 20px rgba(0,0,0,.25)}#lqhlt button{all:unset;box-sizing:border-box;width:30px;height:30px;border-radius:50%;cursor:pointer}#lqhlt button:focus-visible{outline:3px solid #fff}#lqhlt .x{width:auto;border-radius:6px;padding:0 9px;color:#fff;font:600 15px/30px system-ui,sans-serif}'; (document.head || document.documentElement).appendChild(st);
    var tatCa = function () { return document.documentElement.getAttribute('data-hl') === 'all'; };
    var NGOAI = 'nav,header,footer,dialog,#top,[data-nohl],input,textarea,select';
    // phương án trả lời: nhãn có ô chọn, nút có vai trò chọn, hoặc một nhóm nút đứng cạnh nhau
    var KHOI = 'p,li,td,th,h1,h2,h3,h4,.hl,.it .t>span', butBat = function () { var p = document.getElementById('pen'); return !!p && !p.hidden && p.getAttribute('aria-pressed') === 'true'; };
    function dv(t) { var h = 5381; for (var i = 0; i < t.length; i++) h = (h * 33 ^ t.charCodeAt(i)) >>> 0; return t.length + '.' + h.toString(36); }
    function phuongAn(n) {
      var e = n && (n.nodeType === 1 ? n : n.parentElement); if (!e || !e.closest || e.closest(NGOAI)) return null;
      var o = e.closest('label,button,[role=radio],[role=checkbox],[role=option]'); if (!o || !/[^\s✓✗]/.test(o.textContent)) return null;
      if (o.tagName === 'LABEL') return o.querySelector('input[type=radio],input[type=checkbox]') ? o : null; if (o.getAttribute('role') && o.getAttribute('role') !== 'button') return o;
      var cha = o.parentElement; for (var i = 0; i < 2 && cha; i++, cha = cha.parentElement) { var b = cha.querySelectorAll('button'); if (b.length >= 2) return b.length <= 12 ? o : null; } return null;
    }
    function khoi(n) { var o = phuongAn(n); if (o) return o; var e = n.nodeType === 1 ? n : n.parentElement; if (!e || e.closest(NGOAI) || e.closest('button,.ps')) return null; if (!tatCa() && !e.closest('.q')) return null; return e.closest(KHOI); }
    function nguCanh(o) { var c = o.parentElement; for (var i = 0; i < 4 && c; i++, c = c.parentElement) if (c.textContent.length > o.textContent.length + 12) return dv(c.textContent.replace(/\s+/g, ' ').slice(0, 70)); return ''; }
    function chi(o) { return phuongAn(o) === o ? 'o' : 'k'; }
    function viTri(o, n, k) { var r = document.createRange(); r.selectNodeContents(o); try { r.setEnd(n, k); } catch (e) { return -1; } return r.toString().length; }
    function doan(o, a, b) { var w = document.createTreeWalker(o, 4), n, i = 0, r = document.createRange(), co = 0; while ((n = w.nextNode())) { var l = n.data.length; if (!co && a < i + l) { r.setStart(n, a - i); co = 1; } if (co && b <= i + l) { r.setEnd(n, b - i); return r; } i += l; } return null; }
    function ungVien(t) { var L = parseInt(t.t, 10), s = t.k === 'o' ? 'label,button,[role=radio],[role=checkbox],[role=option]' : KHOI; return [].filter.call(document.querySelectorAll(s), function (e) { var x = e.textContent; return x.length === L && dv(x) === t.t && (t.k !== 'o' || phuongAn(e) === e) && (!t.n || nguCanh(e) === t.n); }); }
    function ve() { Object.keys(H).forEach(function (c) { H[c].clear(); }); ds.forEach(function (t) { var u = ungVien(t), e = u[t.i] || u[0]; if (!e) return; var r = doan(e, t.a, t.b); if (r) H[t.c].add(r); }); }
    function veSau() { clearTimeout(hen); hen = setTimeout(ve, 120); }
    function chonHT() { // các khối nằm trong vùng đang bôi đen
      var s = getSelection(); if (!s || !s.rangeCount || s.isCollapsed || !s.toString().trim()) return []; var r = s.getRangeAt(0), ra = [], k = khoi(r.startContainer), z = khoi(r.endContainer), goc = r.commonAncestorContainer; goc = goc.nodeType === 1 ? goc : goc.parentElement;
      var them = function (o) { if (!o || ra.some(function (x) { return x.o === o; })) return; var L = o.textContent.length, a = o.contains(r.startContainer) ? viTri(o, r.startContainer, r.startOffset) : 0, b = o.contains(r.endContainer) ? viTri(o, r.endContainer, r.endOffset) : L; var t = o.textContent; while (a < b && /\s/.test(t[a])) a++; while (b > a && /\s/.test(t[b - 1])) b--; if (a >= 0 && b > a) ra.push({ o: o, a: a, b: b }); };
      if (k && k === z) { them(k); return ra; } if (!k && !z) return ra;
      them(k); [].forEach.call(goc.querySelectorAll(KHOI + ',label,button'), function (e) { if (r.intersectsNode(e) && khoi(e) === e) them(e); }); them(z); return ra;
    }
    function khop(t, x) { if (t.t !== dv(x.o.textContent) || t.k !== chi(x.o)) return false; if (t.n && nguCanh(x.o) !== t.n) return false; var u = ungVien(t); return (u[t.i] || u[0]) === x.o; }
    function bo(xs) { xs.forEach(function (x) { var moi = []; ds.forEach(function (t) { if (!khop(t, x) || t.b <= x.a || t.a >= x.b) return moi.push(t); if (t.a < x.a) moi.push(Object.assign({}, t, { b: x.a })); if (t.b > x.b) moi.push(Object.assign({}, t, { a: x.b })); }); ds = moi; }); }
    function to(c) { var xs = cho || []; bo(xs); if (c) xs.forEach(function (x) { var t = { t: dv(x.o.textContent), n: nguCanh(x.o), k: chi(x.o), a: x.a, b: x.b, c: c, i: 0 }; t.i = Math.max(0, ungVien(t).indexOf(x.o)); ds.push(t); }); ds = ds.slice(-120); an(); var s = getSelection(); s && s.removeAllRanges(); ve(); if (doi) doi(); }
    function an() { if (tip) tip.remove(); tip = null; cho = null; }
    function hien() {
      if (ro) return; var xs = chonHT(); if (!xs.length) return an(); an(); cho = xs; var s = getSelection().getRangeAt(0).getBoundingClientRect(), dang = xs.some(function (x) { return ds.some(function (t) { return khop(t, x) && t.a < x.b && t.b > x.a; }); });
      if (butBat()) { cho = xs; return to(dang ? '' : 'y'); } // bút trên thanh công cụ đang bật: tô luôn
      tip = document.createElement('div'); tip.id = 'lqhlt'; tip.setAttribute('role', 'toolbar'); tip.setAttribute('aria-label', 'Highlight'); Object.keys(MAU).forEach(function (c) { var b = document.createElement('button'); b.type = 'button'; b.style.background = MAU[c]; b.setAttribute('aria-label', 'Highlight in ' + { y: 'yellow', p: 'pink', b: 'blue' }[c]); b.dataset.c = c; tip.appendChild(b); });
      if (dang) { var x = document.createElement('button'); x.type = 'button'; x.className = 'x'; x.textContent = 'Remove'; tip.appendChild(x); }
      (document.fullscreenElement || document.body).appendChild(tip); var w = tip.offsetWidth, h = tip.offsetHeight, y = s.top - h - 8; tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, s.left + s.width / 2 - w / 2)) + 'px'; tip.style.top = (y < 8 ? s.bottom + 8 : y) + 'px';
      tip.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); }); tip.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { e.preventDefault(); e.stopPropagation(); to(b.dataset.c || ''); } });
    }
    function tro(x, y) { var p; if (document.caretPositionFromPoint) { p = document.caretPositionFromPoint(x, y); return p && { n: p.offsetNode, k: p.offset }; } p = document.caretRangeFromPoint && document.caretRangeFromPoint(x, y); return p && { n: p.startContainer, k: p.startOffset }; }
    addEventListener('pointerdown', function (e) { if (tip && !tip.contains(e.target)) an(); keo = null; nuot = 0; clearTimeout(cham2); var o = phuongAn(e.target); if (!o || o.closest('[draggable=true]')) return; if (e.pointerType !== 'mouse') { cx = e.clientX; cy = e.clientY; cham2 = setTimeout(function () { o.classList.add('lqop'); var r = document.createRange(); r.selectNodeContents(o); var s = getSelection(); s.removeAllRanges(); s.addRange(r); nuot = Date.now() + 1500; hien(); }, 550); return; } if (e.button) return; o.classList.add('lqop'); var p = tro(e.clientX, e.clientY); if (p && o.contains(p.n)) keo = { o: o, n: p.n, k: p.k, x: e.clientX, y: e.clientY, d: 0 }; }, true);
    addEventListener('pointercancel', function () { clearTimeout(cham2); keo = null; }, true);
    addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse' && Math.abs(e.clientX - cx) + Math.abs(e.clientY - cy) > 12) clearTimeout(cham2); if (!keo || !(e.buttons & 1)) return; if (!keo.d && Math.abs(e.clientX - keo.x) < 6) return; keo.d = 1; var p = tro(e.clientX, e.clientY); if (p && keo.o.contains(p.n) && p.n.nodeType === 3) getSelection().setBaseAndExtent(keo.n, keo.k, p.n, p.k); }, true);
    addEventListener('dragstart', function (e) { if (keo) e.preventDefault(); }, true);
    addEventListener('pointerup', function (e) { clearTimeout(cham2); if (tip && tip.contains(e.target)) return; if (keo && keo.d && String(getSelection()).trim()) { nuot = Date.now(); var k = keo; var r = getSelection().getRangeAt(0).cloneRange(); setTimeout(function () { var s = getSelection(); if (s.isCollapsed) { s.removeAllRanges(); s.addRange(r); } hien(); }, 0); keo = null; return; } keo = null; if (e.pointerType === 'mouse') setTimeout(hien, 0); }, true);
    addEventListener('click', function (e) { if (nuot && Date.now() - nuot < 400 && !(tip && tip.contains(e.target))) { nuot = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true); // vừa bôi đen trong phương án thì không tính là chọn
    var cham = 0; document.addEventListener('selectionchange', function () { if (!matchMedia('(pointer:coarse)').matches) return; clearTimeout(cham); cham = setTimeout(hien, 350); });
    addEventListener('scroll', an, true);
    new MutationObserver(function (m) { if (ds.length && m.some(function (x) { return !(tip && (x.target === tip || [].indexOf.call(x.addedNodes, tip) >= 0)); })) veSau(); }).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
    window.__lqhl = { get: function () { return ds; }, set: function (d, khoa) { ds = Array.isArray(d) ? d.filter(function (t) { return t && H[t.c]; }) : []; ro = !!khoa; veSau(); }, khi: function (f) { doi = f; } };
  }
  /* Sổ tay từ vựng: nút "Save words" trên thanh đầu bài và nút lưu cạnh từng từ. Chỉ có ở bài có danh sách từ, không có trong test. hoi('tu', …) nói chuyện với sotay.js */
  function LQSOTU(hoi) {
    var T = window.TASK; if (!T || T.full || T.mods || window.__lqso) return; window.__lqso = 1;
    var e0 = document.createElement('div'), chu = function (h) { e0.innerHTML = String(h || '').replace(/<b>(.*?)<\/b>/g, '**$1**'); return e0.textContent.trim(); }, co = {}, ds = [], esc = function (t) { e0.textContent = t; return e0.innerHTML.replace(/"/g, '&quot;'); };
    var them = function (w, svg) { if (!w.w || !(w.vi || w.en) || co[w.w.toLowerCase()]) return; co[w.w.toLowerCase()] = 1; ds.push({ d: w, svg: svg, on: false }); };
    (T.words || []).forEach(function (w) { them({ w: chu(w.w), ipa: w.ipa || '', pos: w.pos || '', vi: chu(w.vi), en: '', vd: (w.ex || []).map(chu).join('\n') }, function () { try { return w.a && window.ARTS && window.ARTS[w.a] ? window.ARTS[w.a]() : ''; } catch (e) { return ''; } }); });
    (T.secs || []).forEach(function (s) { if (s.kind === 'cards') (s.sets || []).forEach(function (b) { b.items.forEach(function (w) { them({ w: chu(w.w), ipa: w.ipa || '', pos: w.pos || '', vi: chu(w.vi), en: chu(w.d), vd: [w.tr, w.use, w.ex].map(chu).filter(Boolean).join('\n') }, function () { return w.svg || ''; }); }); }); });
    if (!ds.length) return; var goi = function (d) { d.ds = ds.map(function (x) { return x.d; }); return hoi('tu', d).then(function (k) { if (!k || !k.co) return false; k.co.forEach(function (c, i) { ds[i].on = c; }); ve(); return true; }); };
    var IC = function (on) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.500L5 21V4a1 1 0 0 1 1-1z" fill="' + (on ? 'currentColor' : 'none') + '" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/></svg>'; };
    var st = document.createElement('style'); st.textContent = '.lqst{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:.45em;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;color:#1F64A8;background:#E2EEFA;border-radius:8px;padding:.55em .9em;min-height:42px;white-space:nowrap}.lqst svg{width:20px;height:20px;flex:none}.lqst[aria-pressed=true]{background:#1F64A8;color:#fff}.lqst:focus-visible{outline:3px solid #1F64A8;outline-offset:2px}.lqst.h{margin-left:.9rem;vertical-align:middle;letter-spacing:0}.lqst.g{position:absolute;right:8px;top:8px;padding:9px;min-height:0;z-index:2}#lqso{border:0;border-radius:12px;padding:0;width:min(44rem,94vw);max-height:88vh;color:#1F2A4A;font-size:17px;line-height:1.4}#lqso::backdrop{background:rgba(31,42,74,.55)}#lqso .k{padding:1.6rem}#lqso h2{font-size:1.5rem;line-height:1.2;margin:0 0 .3rem}#lqso p{margin:0 0 1rem;color:#56607C}#lqso ul{list-style:none;margin:0;padding:0;border-top:2px solid #1F2A4A;max-height:52vh;overflow:auto}#lqso li{border-bottom:1px solid #DDE1EA}#lqso label{display:grid;grid-template-columns:auto minmax(0,1fr) minmax(0,1.3fr);gap:.2rem .9rem;align-items:center;padding:.6rem .3rem;cursor:pointer;font-weight:400}#lqso label:hover{background:#F4F6FA}#lqso input{width:22px;height:22px;accent-color:#1F64A8;margin:0}#lqso b{font-weight:700}#lqso .c{display:flex;gap:.7rem;margin-top:1.2rem;align-items:center}#lqso .c span{color:#56607C}'; (document.head || document.documentElement).appendChild(st);
    function doi(i) { var x = ds[i], on = !x.on; x.on = on; ve(); var g = Object.assign({}, x.d); if (on) g.svg = x.svg(); goi(on ? { them: [g] } : { bo: [x.d] }).catch(function () { x.on = !on; ve(); }); }
    function nut(i, lop) { var b = document.createElement(lop === 'g' ? 'span' : 'button'); if (lop === 'g') { b.setAttribute('role', 'button'); } else b.type = 'button'; b.className = 'lqst ' + lop; b.dataset.lqw = i; b.setAttribute('data-nohl', ''); ['click', 'pointerdown'].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); if (t === 'click') { e.preventDefault(); doi(+b.dataset.lqw); } }); }); mat(b); return b; }
    function mat(b) { var x = ds[+b.dataset.lqw], g = b.classList.contains('g'), k = x.on ? '1' : '0'; if (b.dataset.k === k) return; b.dataset.k = k; b.setAttribute('aria-pressed', x.on); b.setAttribute('aria-label', (x.on ? 'Remove ' : 'Save ') + x.d.w + (x.on ? ' from' : ' to') + ' my notebook'); b.innerHTML = IC(x.on) + (g ? '' : x.on ? 'Saved' : 'Save word'); }
    function ve() {
      var n = ds.filter(function (x) { return x.on; }).length, top = document.getElementById('top'), b = document.getElementById('lqsob');
      if (top && !b) { b = document.createElement('button'); b.id = 'lqsob'; b.type = 'button'; b.className = 'lqst'; b.onclick = bang; var ri = top.querySelector('.ri'); ri ? ri.insertBefore(b, ri.firstChild) : top.insertBefore(b, top.querySelector('[data-cs]')); }
      if (b && b.dataset.k !== String(n)) { b.dataset.k = n; b.innerHTML = IC(n) + 'Save words' + (n ? ' (' + n + ')' : ''); }
      [].forEach.call(document.querySelectorAll('[data-lqw]'), mat);
      [].forEach.call(document.querySelectorAll('#main .two h1'), function (h) { if (h.querySelector('.lqst')) return; var t = h.textContent.trim(), i = ds.findIndex(function (x) { return x.d.w === t; }); if (i >= 0) { h.appendChild(nut(i, 'h')); } });
      [].forEach.call(document.querySelectorAll('.the>button[data-w]'), function (c) { if (c.querySelector('.lqst')) return; var t = (c.getAttribute('aria-label') || '').replace(/, turn over$/, ''), i = ds.findIndex(function (x) { return x.d.w === t; }); if (i >= 0) { c.style.position = 'relative'; c.appendChild(nut(i, 'g')); } });
    }
    function bang() {
      var d = document.createElement('dialog'); d.id = 'lqso'; d.setAttribute('data-nohl', ''); d.innerHTML = '<div class="k"><h2>Save words to my notebook</h2><p>Tick the words you want to learn again. You can practise them on the Word notebook page.</p><ul>' + ds.map(function (x, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (x.on ? ' checked' : '') + '><b>' + esc(x.d.w) + '</b><span>' + esc(x.d.vi || x.d.en) + '</span></label></li>'; }).join('') + '</ul><div class="c"><button type="button" class="lqst" data-x="1">Done</button></div></div>';
      (document.fullscreenElement && document.fullscreenElement !== document.documentElement ? document.fullscreenElement : document.body).appendChild(d); d.addEventListener('close', function () { d.remove(); }); d.addEventListener('change', function (e) { e.stopPropagation(); doi(+e.target.dataset.i); }); d.addEventListener('input', function (e) { e.stopPropagation(); }); d.addEventListener('keydown', function (e) { e.stopPropagation(); }); d.querySelector('[data-x]').onclick = function () { d.close(); }; d.showModal();
    }
    var hen = 0; goi({}).then(function (ok) { if (ok) new MutationObserver(function () { if (!hen) hen = setTimeout(function () { hen = 0; ve(); }, 60); }).observe(document.body, { childList: true, subtree: true }); }).catch(function () { });
  }
  /* Từ điển trong bài viết: nút "Dictionary" dưới ô viết, tra ngay trong trang nên không tính là thoát màn hình. Không có trong test.
   * G: { ds: các từ đã tra, luu: hàm lưu danh sách }. Trong lúc làm không có đường dẫn ra ngoài. */
  function LQTRA(hoi, G) {
    var T = window.TASK; if (!T || T.full || window.__lqtd) return; window.__lqtd = 1;
    var e0 = document.createElement('div'), esc = function (t) { e0.textContent = t == null ? '' : t; return e0.innerHTML.replace(/"/g, '&quot;'); }, mo = false, chieu = 'en', nho = {}, luot = 0, xem = null, chuoi = '', pn = null, luuTu = {};
    var st = document.createElement('style'); st.textContent = '.lqtb{all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:.45em;font-family:inherit;font-size:16px;font-weight:700;line-height:1.2;color:#1F64A8;background:#E2EEFA;border-radius:8px;padding:.55em .9em;min-height:42px;white-space:nowrap}.lqtb svg{width:21px;height:21px;flex:none}.lqtb[aria-expanded=true]{background:#1F64A8;color:#fff}.lqtb:focus-visible,.lqtd button:focus-visible,.lqtd input:focus-visible{outline:3px solid #1F64A8;outline-offset:2px}'
      + '.wr.lqm{grid-template-columns:minmax(0,1fr) minmax(0,1.25fr) minmax(19rem,23rem)}.wr>.lqtd{padding:1.1rem 1.2rem 1.4rem}.lqtd{background:#fff;border-left:1px solid #DDE1EA;color:#1F2A4A;font-size:17px;line-height:1.4;overflow:auto;-webkit-user-select:none;user-select:none}.lqtd header{display:flex;align-items:center;justify-content:space-between;margin-bottom:.7rem}.lqtd h2{font-size:1.35rem;line-height:1.2;margin:0}'
      + '.lqtd button{font:inherit;cursor:pointer}.lqtd .x{all:unset;box-sizing:border-box;cursor:pointer;padding:.5em .7em;min-height:42px;display:grid;place-items:center;border-radius:8px;color:#1F64A8;font-weight:700;font-size:16px}.lqtd .x:hover{background:#F4F6FA}.lqtd .ch{display:grid;grid-template-columns:1fr 1fr;background:#EEF1F6;border-radius:9px;padding:3px;margin-bottom:.6rem}.lqtd .ch button{all:unset;box-sizing:border-box;cursor:pointer;text-align:center;font-size:15.500px;font-weight:600;padding:.45em .3em;min-height:38px;border-radius:7px;color:#56607C}.lqtd .ch button[aria-pressed=true]{background:#fff;color:#1F2A4A;box-shadow:0 1px 3px rgba(31,42,74,.18)}'
      + '.lqtd form{display:flex;gap:.5rem;margin:0 0 1rem}.lqtd input{flex:1;min-width:0;font:inherit;font-size:17px;color:inherit;background:#fff;border:1.500px solid #8E97AD;border-radius:8px;padding:.5em .7em;min-height:44px;-webkit-user-select:text;user-select:text}.lqtd form button{border:0;border-radius:8px;background:#1F64A8;color:#fff;font-weight:700;padding:0 1em;min-height:44px}.lqtd .mo{color:#56607C;margin:0}.lqtd .tdw{font-size:1.5rem;font-weight:800;line-height:1.2;margin:0;overflow-wrap:anywhere}.lqtd .tdi{color:#56607C;margin:.1rem 0 .5rem}.lqtd .tdv{font-size:1.15rem;font-weight:700;color:#2F6E4B;margin:0}.lqtd .tdm{font-size:15px;color:#56607C;margin:.1rem 0 0}'
      + '.lqtd ol{margin:.9rem 0 0;padding:0;list-style:none;display:grid;gap:.85rem}.lqtd li i{display:block;color:#56607C;font-size:15px}.lqtd li p{margin:0}.lqtd li .v2{color:#2F6E4B}.lqtd li q{display:block;color:#56607C;quotes:none}.lqtd .dn,.lqtd .cu{display:flex;flex-wrap:wrap;gap:.4rem;margin:.9rem 0 0;align-items:center}.lqtd .dn button,.lqtd .cu button{border:0;border-radius:7px;background:#EEF1F6;color:#1F2A4A;padding:.35em .7em;min-height:36px;font-size:16px}.lqtd .lqtb{margin-top:1rem}.lqtd article+article{border-top:1px solid #DDE1EA;margin-top:1.2rem;padding-top:1.2rem}.lqtd .ng{font-size:14px;color:#56607C;margin:1.4rem 0 0;border-top:1px solid #DDE1EA;padding-top:.7rem}.lqtd .er{color:#B3261E;margin:0}'
      + '@media (max-width:1180px) and (min-width:861px){.wr.lqm{grid-template-columns:minmax(19rem,1fr) minmax(0,1.25fr)}.wr.lqm>div:first-child{display:none!important}.wr.lqm>.lqtd{order:-1;border-left:0;border-right:1px solid #DDE1EA}}@media (max-width:860px){.wr.lqm{grid-template-columns:minmax(0,1fr)}.wr>.lqtd{position:fixed;left:0;right:0;bottom:0;max-height:58vh;z-index:60;border:0;border-radius:16px 16px 0 0;box-shadow:0 -6px 28px rgba(31,42,74,.28)}}'; (document.head || document.documentElement).appendChild(st);
    var IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5a2 2 0 0 1 2-2h12v18H7a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linejoin="round"/><path d="M5 18a2 2 0 0 1 2-2h12M9.500 7.500h5" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"/></svg>';
    var oViet = function () { return document.querySelector('.wr textarea[aria-label="Essay"]'); };
    var coDau = function (t) { return /[àáảãạăằắẳẵặâầấẩẫậđèẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(t.normalize('NFC')); };
    function nut() {
      var t = oViet(); if (!t || t.readOnly) { if (pn && pn.isConnected) pn.remove(); return; } var r = t.parentElement.querySelector('.row'); if (!r) return;
      if (!r.querySelector('.lqtb')) { var b = document.createElement('button'); b.type = 'button'; b.className = 'lqtb'; b.setAttribute('data-nohl', ''); b.setAttribute('aria-expanded', mo); b.innerHTML = IC + 'Dictionary'; r.insertBefore(b, r.firstElementChild ? r.firstElementChild.nextSibling : null);
        b.onclick = function () { var c = t.value.slice(t.selectionStart, t.selectionEnd).trim(); if (mo && !c) return dat(false); dat(true); if (c && c.split(/\s+/).length <= 3) { chieu = 'en'; veChieu(); pn.querySelector('input').value = c; tra(c); } }; }
      if (mo && !(pn && pn.isConnected)) dat(true, 1);
    }
    function dat(m, im) {
      mo = m; var t = oViet(), w = t && t.closest('.wr'); if (!w) return; if (!pn) dung(); w.classList.toggle('lqm', m); if (m) { if (pn.parentElement !== w) w.appendChild(pn); if (!im) pn.querySelector('input').focus({ preventScroll: true }); } else { pn.remove(); t.focus({ preventScroll: true }); }
      [].forEach.call(document.querySelectorAll('.row .lqtb'), function (b) { b.setAttribute('aria-expanded', m); });
    }
    function veChieu() { [].forEach.call(pn.querySelectorAll('.ch button'), function (b) { b.setAttribute('aria-pressed', b.dataset.c === chieu); }); var i = pn.querySelector('input'); i.placeholder = chieu === 'en' ? 'English word' : 'Từ tiếng Việt'; i.lang = chieu; }
    function dung() {
      pn = document.createElement('section'); pn.className = 'lqtd'; pn.setAttribute('aria-label', 'Dictionary'); pn.setAttribute('data-nohl', '');
      pn.innerHTML = '<header><h2>Dictionary</h2><button type="button" class="x">Close</button></header><div class="ch" role="group" aria-label="Direction"><button type="button" data-c="en">English to Vietnamese</button><button type="button" data-c="vi">Vietnamese to English</button></div><form><input type="text" maxlength="45" aria-label="Word to look up" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" data-gramm="false" enterkeyhint="search"><button type="submit">Look up</button></form><div class="kq" role="status" aria-live="polite"></div><p class="ng">Thầy Độ can see the words you look up. Definitions: Wiktionary (CC BY-SA), through FreeDictionaryAPI.com. Other translations: Google.</p>';
      ['keydown', 'keyup', 'keypress', 'input', 'change', 'pointerdown'].forEach(function (k) { pn.addEventListener(k, function (e) { if (k === 'keydown' && e.key === 'Escape') { e.preventDefault(); dat(false); } e.stopPropagation(); }); });
      pn.querySelector('.x').onclick = function () { dat(false); }; pn.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); e.stopPropagation(); tra(pn.querySelector('input').value); });
      pn.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.dataset.c) { chieu = b.dataset.c; veChieu(); pn.querySelector('input').focus(); } if (b.dataset.t) { chieu = b.dataset.d || 'en'; veChieu(); pn.querySelector('input').value = b.dataset.t; tra(b.dataset.t); } if (b.dataset.s) luu(+b.dataset.s); });
      veChieu(); veCu();
    }
    function veCu() { var co = {}, ds = G.ds.slice().reverse().filter(function (x) { var k = x.c + x.q; return co[k] ? 0 : co[k] = 1; }).slice(0, 12); pn.querySelector('.kq').innerHTML = ds.length ? '<p class="mo">Words you looked up</p><div class="cu">' + ds.map(function (x) { return '<button type="button" data-d="' + x.c + '" data-t="' + esc(x.q) + '"' + (x.c === 'vi' ? ' lang="vi"' : '') + '>' + esc(x.q) + '</button>'; }).join('') + '</div>' : '<p class="mo">Look up one word or a short phrase. You can look up as many as you need.</p>'; }
    function tra(t) {
      t = String(t || '').trim().replace(/\s+/g, ' '); var o = pn.querySelector('.kq'); if (!t) return veCu(); if (chieu === 'en' && coDau(t)) { chieu = 'vi'; veChieu(); } if (t.split(' ').length > (chieu === 'vi' ? 5 : 3)) { o.innerHTML = '<p class="er">Look up one word or a short phrase, not a sentence.</p>'; return; }
      var c = chieu, k = c + ':' + t.toLowerCase(), l = ++luot; chuoi = t; if (nho[k]) return ra(nho[k], 1); o.innerHTML = '<p class="mo">Looking up “' + esc(t) + '”…</p>';
      hoi('tra', { tu: t, chieu: c }).then(function (r) { if (!r || !r.e) throw Error('The dictionary is not available right now.'); nho[k] = r; if (l === luot) ra(r); }).catch(function (e) { if (l === luot) o.innerHTML = '<p class="er">' + esc(e.message) + '</p>'; });
    }
    function ra(r) {
      xem = r; var o = pn.querySelector('.kq'), cuoi = G.ds[G.ds.length - 1]; if (!cuoi || cuoi.q !== r.q || cuoi.c !== r.c) { G.ds.push({ q: r.q, c: r.c, r: r.e.map(function (e) { return e.w; }), n: new Date().toISOString() }); if (G.ds.length > 300) G.ds.shift(); G.luu(); }
      if (!r.e.length) { o.innerHTML = '<p><b>No entry for “' + esc(r.q) + '”.</b></p><p class="mo">' + (r.c === 'en' ? 'Check the spelling, or look it up in Vietnamese.' : 'Try a shorter or more common word.') + '</p>'; return; }
      o.innerHTML = r.e.map(function (e, i) {
        return '<article><p class="tdw">' + esc(e.w) + '</p><p class="tdi">' + esc(e.ipa || '') + (e.dang ? (e.ipa ? '. ' : '') + '“' + esc(e.dang) + '” is a form of this word' : '') + '</p>' + (e.vi ? '<p class="tdv" lang="vi">' + esc(e.vi) + '</p>' + (e.may ? '<p class="tdm">Machine translation, it may not fit your sentence</p>' : '') : '')
          + (e.s.length ? '<ol>' + e.s.map(function (s) { return '<li>' + (s.pos ? '<i>' + esc(s.pos) + '</i>' : '') + (s.en ? '<p>' + esc(s.en) + '</p>' : '') + (s.vi && s.vi !== e.vi ? '<p class="v2" lang="vi">' + esc(s.vi) + '</p>' : '') + (s.vd ? '<q>' + esc(s.vd) + '</q>' : '') + '</li>'; }).join('') + '</ol>' : '')
          + (e.dn && e.dn.length ? '<div class="dn"><span class="mo">Similar</span>' + e.dn.map(function (d) { return '<button type="button" data-t="' + esc(d) + '">' + esc(d) + '</button>'; }).join('') + '</div>' : '') + (e.vi || e.s.length && e.s[0].en ? '<button type="button" class="lqtb" data-s="' + i + '"></button>' : '') + '</article>';
      }).join(''); pn.scrollTop = 0; r.e.forEach(function (e, i) { nutLuu(i); if (luuTu[e.w] === undefined) hoi('tu', { ds: [the(e)] }).then(function (k) { if (k && k.co) { luuTu[e.w] = k.co[0]; nutLuu(i, r); } }).catch(function () { }); });
    }
    function the(e) { var s = e.s[0] || {}; return { w: e.w, ipa: e.ipa || '', pos: s.pos || '', vi: e.vi || '', en: s.en || '', vd: s.vd || '', tra: 1 }; }
    function nutLuu(i, r) { if (r && r !== xem) return; var b = pn.querySelector('[data-s="' + i + '"]'), e = xem.e[i]; if (!b) return; b.hidden = luuTu[e.w] === undefined; b.style.display = b.hidden ? 'none' : ''; b.setAttribute('aria-pressed', !!luuTu[e.w]); b.textContent = luuTu[e.w] ? 'Saved in my notebook' : 'Save to my notebook'; }
    function luu(i) { var e = xem.e[i], g = the(e), on = !luuTu[e.w], r = xem; hoi('tu', on ? { ds: [g], them: [g] } : { ds: [g], bo: [g] }).then(function (k) { if (k && k.co) { luuTu[e.w] = k.co[0]; nutLuu(i, r); } }).catch(function () { }); }
    var hen = 0; nut(); new MutationObserver(function () { if (!hen) hen = setTimeout(function () { hen = 0; nut(); }, 60); }).observe(document.body, { childList: true, subtree: true });
  }
  /* Câu "Choose TWO letters": bài nạp dưới dạng bảng tick thì hiện thành trắc nghiệm, một danh sách phương án, chọn đủ số câu. Bảng tick chỉ còn ở Matching.
   * Bảng gốc vẫn nằm ẩn trong trang và giữ câu trả lời, nên lưu, chấm, đề đảo, full test, xem lại bài đều như cũ. */
  function LQCHON() {
    if (window.__lqchon) return; window.__lqchon = 1;
    var SO = ['', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE'], NHAN = /^(?:(?:the |your )?(?:first|second|third|fourth|fifth)(?: (?:answer|choice|letter|option|mistake|reason|statement))?|(?:one|another) answer|(?:answer|choice) ?[1-5])[.:]?$/i;
    var st = document.createElement('style'); st.textContent = '.lqc .sg.v{margin-left:0}.lqc .sg button:disabled{cursor:default;opacity:1}.lqc .dem{margin:.7rem 0 0;font-weight:600;color:var(--m,#56607C)}.lqc .dem.nhac{color:var(--r,#B3261E)}.lqc .kq{display:flex;flex-wrap:wrap;gap:.5rem 2rem;margin-top:.7rem;font-weight:600}.lqc .kq>span{display:inline-flex;align-items:center;gap:.5rem}.lqc .kq [data-m]{display:inline-flex;align-items:center;gap:.4rem}.lqc [hidden]{display:none!important}'; (document.head || document.documentElement).appendChild(st);
    function nhan(tr) { var t = ''; [].forEach.call(tr.cells[0].childNodes, function (n) { if (!(n.nodeType === 1 && (n.tagName === 'B' || n.hasAttribute('data-m')))) t += n.textContent; }); return t.trim(); }
    function hop(tb) { // có phải câu chọn nhiều đáp án không
      var r = [].slice.call(tb.tBodies[0].rows), b = tb.parentElement.querySelector('.box'), g = tb.closest('.qg'); if (!b || !g || r.length < 2 || r.length > 5) return null;
      var l = r.map(nhan), khac = l.every(function (x, i) { return l.indexOf(x) === i; }), de = g.querySelector('p'), t = de ? de.textContent : '';
      return khac && (l.every(function (x) { return NHAN.test(x); }) || l.every(function (x) { return !x; })) || new RegExp('\\b' + SO[r.length] + '\\b').test(t) && /one (letter )?in each row|order does not matter|in any order/i.test(t) ? { r: r, b: b, de: de } : null;
    }
    function suaDe(p, n, c) { // bỏ câu dặn dành cho bảng tick
      if (!p) return; var w = document.createTreeWalker(p, 4), x, cuoi = null; while ((x = w.nextNode())) { if (!x.data.trim()) continue; x.data = x.data.replace(/,? ?\bone (?:letter )?in each row\b/gi, function (m, i, s) { return /choose $/i.test(s.slice(0, i) + (m[0] === ' ' ? ' ' : '')) ? '\u0001' : ''; }).replace(/\s*Choose ?\u0001\.?/gi, '').replace(/\s*(?:The order does not matter|You can (?:answer|write them) in any order|In any order)\.?/gi, ''); cuoi = cuoi || x; }
      if (cuoi && !new RegExp('choose ' + SO[n] + '\\b', 'i').test(p.textContent)) cuoi.data = cuoi.data.replace(/\s*$/, '') + ' Choose ' + SO[n] + ' letters, ' + c[0] + '–' + c[c.length - 1] + '.';
    }
    function lam(tb) {
      var h = hop(tb); tb.__lqc = 1; if (!h) return; var n = h.r.length, hang = h.r.map(function (r) { return [].slice.call(r.querySelectorAll('[data-q]')); }), pa = [].map.call(h.b.children, function (d) { var b = d.querySelector('b'), k = b ? b.textContent.trim() : ''; return [k, d.innerHTML.replace(/^\s*<b>[^<]*<\/b>\s*/i, '')]; });
      if (pa.some(function (x) { return !x[0]; }) || hang[0].length !== pa.length) return;
      var e = document.createElement('div'), sg = document.createElement('div'), dem = document.createElement('p'), kq = document.createElement('div'); e.className = 'lqc'; sg.className = 'sg v'; sg.setAttribute('role', 'group'); sg.setAttribute('aria-label', 'Choose ' + SO[n].toLowerCase() + ' answers'); dem.className = 'dem'; dem.setAttribute('role', 'status'); kq.className = 'kq';
      var nut = pa.map(function (x) { var b = document.createElement('button'); b.type = 'button'; b.dataset.p = x[0]; b.innerHTML = '<b>' + x[0] + '</b>&ensp;' + x[1]; sg.appendChild(b); return b; });
      var dau = h.r.map(function (r) { var s = document.createElement('span'), b = document.createElement('b'), m = r.querySelector('[data-m]'); s.appendChild(b); if (m) s.appendChild(m); kq.appendChild(s); return { b: b, m: m, so: r.querySelector('b').textContent.trim() }; });
      var chon = function () { return hang.map(function (r) { var b = r.filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0]; return b ? b.dataset.v : ''; }); };
      var ve = function () {
        var c = chon(), k = c.filter(Boolean).length, khoa = hang[0][0].disabled; nut.forEach(function (b) { b.setAttribute('aria-pressed', c.indexOf(b.dataset.p) >= 0); b.disabled = khoa; });
        dem.className = 'dem'; dem.textContent = k + ' of ' + n + ' chosen'; dem.hidden = khoa; var co = false; dau.forEach(function (d, i) { d.b.textContent = d.so + (c[i] ? ': ' + c[i] : ''); if (d.m && d.m.childNodes.length) co = true; }); kq.hidden = !co;
      };
      var bam = function (i, v) { hang[i].filter(function (x) { return x.dataset.v === v; })[0].click(); };
      sg.addEventListener('click', function (ev) {
        var b = ev.target.closest('button'); if (!b || b.disabled) return; var v = b.dataset.p, c = chon(), i = c.indexOf(v);
        if (i >= 0) c.forEach(function (x, j) { if (x === v) bam(j, v); }); else if ((i = c.indexOf('')) >= 0) bam(i, v); else { dem.className = 'dem nhac'; dem.textContent = 'You have already chosen ' + SO[n].toLowerCase() + '. Click one of them to remove it first.'; return; }
        ve();
      });
      suaDe(h.de, n, pa.map(function (x) { return x[0]; })); e.appendChild(sg); e.appendChild(dem); e.appendChild(kq); tb.parentElement.appendChild(e); h.b.style.display = tb.style.display = 'none'; ve();
      var mo = new MutationObserver(ve); mo.observe(tb, { attributes: true, subtree: true, attributeFilter: ['disabled', 'aria-pressed'] }); dau.forEach(function (d) { if (d.m) mo.observe(d.m, { childList: true }); });
    }
    function quet() { [].forEach.call(document.querySelectorAll('.qg table.mx'), function (t) { if (!t.__lqc) try { lam(t); } catch (e) { console.error(e); } }); }
    new MutationObserver(quet).observe(document.documentElement, { childList: true, subtree: true }); quet();
  }
  /* Câu Matching có bảng phương án: bên trái là câu hỏi kèm ô trống, bên phải là các phương án. Kéo phương án vào ô, hoặc bấm phương án rồi bấm ô. Dùng rồi thì phương án mờ đi.
   * Bảng tick gốc vẫn nằm trong trang (giấu các ô tick) và giữ câu trả lời, nên lưu, chấm, đề đảo, full test, highlight, xem lại bài đều như cũ.
   * Giữ bảng tick: bản đồ, và "Which paragraph contains…" vì phương án chỉ là chữ cái. */
  function LQKEO() {
    if (window.__lqkeo) return; window.__lqkeo = 1;
    var st = document.createElement('style'); st.textContent = '.lqk{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:1.4rem;align-items:start}.lqk>.box,.lqk>table.mx>thead{display:none}.lqk>table.mx,.lqk>table.mx>tbody{display:block;background:none}.lqk>table.mx tr{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem .8rem;position:relative;padding:.7rem 0;border-top:1px solid var(--l,#DDE1EA)}.lqk>table.mx tr:first-child{border-top:0;padding-top:0}'
      + '.lqk>table.mx td{border:0;padding:0;background:none}.lqk>table.mx td:first-child{flex:1 1 8em;min-width:0;padding:0}.lqk>table.mx td:not(:first-child):not(.lqo){position:absolute;left:0;top:50%;width:1px;height:1px;overflow:hidden;visibility:hidden}.lqk>table.mx td.lqo{flex:1.3 1 10em;min-width:0}'
      + '.lqk .o,.lqk .the,.lqkb{font:inherit;line-height:1.3;color:var(--k,#1F2A4A);text-align:left;border-radius:9px;min-height:48px;padding:.45em .8em;box-sizing:border-box;-webkit-user-select:none;user-select:none;touch-action:none;overflow-wrap:break-word}'
      + '.lqk .o{display:flex;align-items:center;justify-content:space-between;gap:.5em;width:100%!important;height:auto!important;border:2px dashed #98A2B8;background:#fff;cursor:pointer}.lqk .o::before{content:attr(data-t);min-width:0}.lqk .o.co{border:2px solid var(--b,#1F64A8);background:var(--b2,#E2EEFA);font-weight:600;cursor:grab}.lqk .o.co:not(:disabled)::after{content:"\\00d7";font-weight:700;font-size:1.25em;line-height:1;color:var(--m,#56607C)}.lqk.cho .o:not(.co),.lqk .o.chon{border-color:var(--b,#1F64A8);background:var(--b2,#E2EEFA)}.lqk .o.tren,.lqk .o:not(:disabled):hover{border-color:var(--b,#1F64A8)}.lqk .o.tren{box-shadow:0 0 0 3px var(--b,#1F64A8)}.lqk .o.dung{border-color:var(--g,#2F6E4B);background:var(--g2,#E3F1E8)}.lqk .o.sai{border-color:var(--r,#B3261E);background:var(--r2,#FBE6E4)}'
      + '.lqk .pa{display:grid;gap:.5rem}.lqk .pa,.lqk>table.mx{position:sticky;top:1rem}.ls .lqk .pa,.ls .lqk>table.mx{top:5.2rem}.lqk .the,.lqkb{border:1.5px solid #98A2B8;background:#fff;cursor:grab}.lqk .the:not(:disabled):hover{border-color:var(--b,#1F64A8)}.lqk .the[aria-pressed=true]{background:var(--k,#1F2A4A);border-color:var(--k,#1F2A4A);color:#fff}.lqk .the.dung1{opacity:.32;border-style:dashed}.lqk .the:disabled,.lqk .o:disabled{cursor:default}.lqk .the.bay{opacity:.32}.lqk .o:focus-visible,.lqk .the:focus-visible{outline:3px solid var(--b,#1F64A8);outline-offset:2px}'
      + '.lqkb{position:fixed;left:0;top:0;z-index:2147482000;margin:0;pointer-events:none;box-shadow:0 10px 24px rgba(31,42,74,.28);border-color:var(--b,#1F64A8);font-weight:600}@media(max-width:600px){.lqk{grid-template-columns:minmax(0,1fr)}.lqk .pa,.lqk>table.mx{position:static}}'; (document.head || document.documentElement).appendChild(st);
    function suaDe(p, ma) { // bỏ câu "Choose the correct letter"; trả về true nếu đề còn nhắc tới kí hiệu phương án (ví dụ mẫu), khi đó phải giữ kí hiệu
      if (!p) return false; var w = document.createTreeWalker(p, 4), x, cuoi = null; while ((x = w.nextNode())) { if (!x.data.trim()) continue; x.data = x.data.replace(/\s*(?:Choose|Write) the correct (?:letter|number)s?(?:,? ?[A-Z] ?(?:[–-]|to) ?[A-Z]|,? ?[ivx]+ ?(?:[–-]|to) ?[ivx]+|,? (?:[A-Z], )*[A-Z],? or [A-Z])?[^.]*\.?/g, '').replace(/You may use any letter more than once/i, 'You may use any answer more than once'); cuoi = x; }
      var t = p.textContent, giu = /example/i.test(t) && ma.some(function (k) { return new RegExp('(^|[^\\w])' + k + '([^\\w]|$)').test(t.slice(t.search(/example/i))); });
      if (!giu) { w = document.createTreeWalker(p, 4); while ((x = w.nextNode())) x.data = x.data.replace(/, (?:[A-Z] ?[–-] ?[A-Z]|(?:[A-Z], )*[A-Z],? or [A-Z]|[ivx]+ ?[–-] ?[ivx]+)(?=\.)/g, ''); }
      if (cuoi) cuoi.data = (cuoi.data.replace(/\s*$/, '').replace(/([^.?!:])$/, '$1.') + ' Drag an answer into each blank, or click an answer and then click a blank.').replace(/^ /, ''); return giu;
    }
    function lam(tb) {
      if (tb.__lqk) return; tb.__lqk = 1; var cha = tb.parentElement, hop = cha.querySelector(':scope>.box'), g = tb.closest('.qg'); if (!hop || !g || g.querySelector('.mlm') || hop.style.display === 'none') return;
      var hang = [].map.call(tb.tBodies[0].rows, function (r) { return [].slice.call(r.querySelectorAll('[data-q]')); });
      var pa = [].map.call(hop.children, function (d) { var b = d.querySelector('b'), k = b ? b.textContent.trim() : '', c = d.cloneNode(true); if (b) c.querySelector('b').remove(); return { k: k, t: c.textContent.trim() }; });
      if (!hang.length || pa.length < 2 || pa.some(function (x) { return !x.k || !x.t; }) || hang.some(function (r) { return r.length !== pa.length || r.some(function (b, i) { return b.dataset.v !== pa[i].k; }); })) return;
      var de = g.querySelector('p'), lai = /more than once/i.test(de ? de.textContent : '') || hang.length > pa.length, giu = suaDe(de, pa.map(function (x) { return x.k; })), chu = {}, chon = null, oChon = -1, keo = null, vua = 0;
      pa.forEach(function (x) { chu[x.k] = giu ? x.k + '. ' + x.t : x.t; });
      var cot = document.createElement('div'); cot.className = 'pa'; cot.setAttribute('role', 'group'); cot.setAttribute('aria-label', 'Answers');
      var the = pa.map(function (x) { var b = document.createElement('button'); b.type = 'button'; b.className = 'the'; b.dataset.p = x.k; b.setAttribute('data-nohl', ''); b.textContent = chu[x.k]; cot.appendChild(b); return b; });
      // chữ trong ô trống hiện bằng CSS (data-t), để chỗ em đã highlight ở câu hỏi không bị lệch
      var o = hang.map(function (r, i) { var td = document.createElement('td'), b = document.createElement('button'); td.className = 'lqo'; b.type = 'button'; b.className = 'o'; b.dataset.i = i; b.setAttribute('data-nohl', ''); td.appendChild(b); tb.tBodies[0].rows[i].appendChild(td); return b; });
      var dang = function (i) { var b = hang[i].filter(function (x) { return x.getAttribute('aria-pressed') === 'true'; })[0]; return b ? b.dataset.v : ''; };
      var bam = function (i, v) { hang[i].filter(function (x) { return x.dataset.v === v; })[0].click(); };
      var dat = function (i, v) { if (dang(i) === v) return; if (!lai) hang.forEach(function (_, j) { if (j !== i && dang(j) === v) bam(j, v); }); bam(i, v); };
      var bo = function (i) { var v = dang(i); if (v) bam(i, v); };
      var khoa = function () { return hang[0][0].disabled; };
      function ve() {
        var c = hang.map(function (_, i) { return dang(i); }), k = khoa(); cha.classList.toggle('cho', !!chon && !k);
        the.forEach(function (b) { var d = !lai && c.indexOf(b.dataset.p) >= 0; b.classList.toggle('dung1', d); b.disabled = k || d; b.setAttribute('aria-pressed', chon === b.dataset.p); });
        o.forEach(function (b, i) { var m = tb.tBodies[0].rows[i].querySelector('[data-m] .mk'), da = tb.tBodies[0].rows[i].querySelector('[data-m] .da'); if (b.disabled !== k) b.disabled = k; b.dataset.t = c[i] ? chu[c[i]] : ''; b.className = 'o' + (c[i] ? ' co' : '') + (oChon === i ? ' chon' : '') + (c[i] && m ? m.classList.contains('ok') ? ' dung' : ' sai' : ''); b.setAttribute('aria-label', 'Question ' + hang[i][0].dataset.q + ', ' + (c[i] ? chu[c[i]] + (k ? '' : '. Click to remove') : 'blank')); if (da && chu[da.textContent.trim()]) da.textContent = chu[da.textContent.trim()]; });
      }
      cha.addEventListener('click', function (e) {
        var b = e.target.closest('.the,.o'); if (!b || b.disabled) return; if (Date.now() - vua < 350) return;
        if (b.classList.contains('the')) { var v = b.dataset.p; if (oChon >= 0) { dat(oChon, v); oChon = -1; chon = null; } else chon = chon === v ? null : v; }
        else { var i = +b.dataset.i; if (chon) { dat(i, chon); chon = null; oChon = -1; } else if (dang(i)) { bo(i); oChon = -1; } else oChon = oChon === i ? -1 : i; }
        ve();
      });
      /* kéo bằng chuột, bút hoặc ngón tay */
      function oDuoi(x, y) { var e = document.elementFromPoint(x, y), b = e && e.closest && e.closest('.lqk tr,.lqk .o'); if (!b || !tb.contains(b)) return -1; return b.tagName === 'TR' ? [].indexOf.call(tb.tBodies[0].rows, b) : +b.dataset.i; }
      function dich() { if (!keo || !keo.b) return; keo.b.style.transform = 'translate(' + (keo.x - keo.dx) + 'px,' + (keo.y - keo.dy) + 'px)'; var n = oDuoi(keo.x, keo.y); if (n !== keo.n) { if (o[keo.n]) o[keo.n].classList.remove('tren'); keo.n = n; if (o[n]) o[n].classList.add('tren'); } }
      function cuon() { // tới mép trên, mép dưới thì trang tự cuộn
        if (!keo || !keo.b) return; if (keo.s) { var r = keo.s.getBoundingClientRect(), t = Math.max(0, r.top) + 50, d = Math.min(innerHeight, r.bottom) - 50, v = keo.y < t ? keo.y - t : keo.y > d ? keo.y - d : 0; if (v) { keo.s.scrollTop += Math.max(-14, Math.min(14, v / 3)); dich(); } } requestAnimationFrame(cuon);
      }
      function thoi(tha) {
        if (!keo) return; var k = keo; keo = null; removeEventListener('pointermove', di, true); removeEventListener('pointerup', len, true); removeEventListener('pointercancel', huy, true); removeEventListener('keydown', phim, true); if (!k.b) return;
        k.b.remove(); k.g.classList.remove('bay'); vua = Date.now(); if (tha && !khoa()) { if (k.n >= 0) { if (k.tu >= 0 && k.tu !== k.n) bo(k.tu); dat(k.n, k.v); } else if (k.tu >= 0) bo(k.tu); } chon = null; oChon = -1; ve();
      }
      function di(e) {
        if (!keo || e.pointerId !== keo.id) return; keo.x = e.clientX; keo.y = e.clientY;
        if (!keo.b) {
          if (Math.abs(e.clientX - keo.x0) + Math.abs(e.clientY - keo.y0) < 6) return; var r = keo.g.getBoundingClientRect(), c = getComputedStyle(keo.g), b = document.createElement('div'); b.className = 'lqkb'; b.textContent = chu[keo.v]; b.style.width = r.width + 'px'; b.style.fontSize = c.fontSize; b.style.fontFamily = c.fontFamily; (document.fullscreenElement || document.body).appendChild(b); keo.b = b; keo.dx = keo.x0 - r.left; keo.dy = keo.y0 - r.top; keo.g.classList.add('bay');
          var s = cha; while ((s = s.parentElement) && !(/auto|scroll/.test(getComputedStyle(s).overflowY) && s.scrollHeight > s.clientHeight)); keo.s = s; cuon();
        }
        e.preventDefault(); dich();
      }
      function len(e) { if (keo && e.pointerId === keo.id) { if (keo.b) { keo.x = e.clientX; keo.y = e.clientY; dich(); } thoi(true); } }
      function huy(e) { if (keo && e.pointerId === keo.id) thoi(false); }
      function phim(e) { if (e.key === 'Escape') thoi(false); }
      cha.addEventListener('pointerdown', function (e) {
        var b = e.target.closest('.the,.o'); if (!b || b.disabled || e.button || keo) return; var i = b.classList.contains('o') ? +b.dataset.i : -1, v = i < 0 ? b.dataset.p : dang(i); if (!v) return;
        keo = { id: e.pointerId, g: b, v: v, tu: i, x0: e.clientX, y0: e.clientY, n: -1 }; addEventListener('pointermove', di, true); addEventListener('pointerup', len, true); addEventListener('pointercancel', huy, true); addEventListener('keydown', phim, true);
      });
      cha.appendChild(cot); cha.classList.add('lqk'); ve();
      new MutationObserver(ve).observe(tb, { attributes: true, childList: true, subtree: true, attributeFilter: ['aria-pressed', 'disabled'] });
    }
    function quet() { [].forEach.call(document.querySelectorAll('.qg table.mx'), function (t) { try { lam(t); } catch (e) { console.error(e); } }); }
    new MutationObserver(quet).observe(document.documentElement, { childList: true, subtree: true }); quet();
  }
  const CHEN = LQCHON.toString() + ';try{LQCHON()}catch(e){console.error(e)};' + LQKEO.toString() + ';try{LQKEO()}catch(e){console.error(e)};' + LQHL.toString() + ';' + LQTRA.toString() + ';' + LQSOTU.toString() + ';(' + function () {
    var B = null, w = window; try { for (var i = 0; i < 10 && !B; i++) { B = w.LQDBridge; if (w === w.parent) break; w = w.parent; } } catch (e) { }
    var rieng = /^https:\/\/lms\.local\/(\w+)/, hop = null, dem = 0;
    var hoi = B ? function (v, d) { return B.lms(v, d); } : function (v, d) { // khung xem trước cô lập: nói qua tin nhắn
      if (!hop) { hop = {}; addEventListener('message', function (e) { var c = e.data && hop[e.data.lqdXong]; if (c) { delete hop[e.data.lqdXong]; e.data.loi ? c[1](Error(e.data.loi)) : c[0](e.data.kq); } }); }
      return new Promise(function (r, n) { hop[++dem] = [r, n]; parent.postMessage({ lqd: dem, v: v, d: d }, '*'); });
    };
    /* xu trong bài: 1 cho mỗi câu đúng ngay lần đầu, 2 cho mỗi câu hỏi đúng ở lần kiểm tra đầu */
    var xuCu = -1, veXu = function (d) {
      if (!d || !d.sk) return; var n = (+d.sk.right || 0) + 2 * (d.first && +d.first.score || 0), s = document.getElementById('lqxu'), k = document.getElementById('sk');
      if (!s) { if (!k) return; s = document.createElement('span'); s.id = 'lqxu'; s.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#F0AE17"/><circle cx="22" cy="24" r="19" fill="#FFC93C"/><path d="M22 13l3.400 6.900 7.600 1.100-5.500 5.400 1.300 7.600-6.800-3.600-6.800 3.600 1.300-7.600-5.500-5.400 7.600-1.100Z" fill="#fff"/></svg><b></b><u aria-hidden="true"></u>'; s.title = 'Coins in this task'; k.after(s); }
      s.lastElementChild.previousElementSibling.textContent = n; if (xuCu >= 0 && n > xuCu) { var u = s.lastElementChild; u.textContent = '+' + (n - xuCu); s.className = ''; void s.offsetWidth; s.className = 'co'; } xuCu = n;
    };
    /* nhịp gõ bài viết: chỉ đếm thời gian và số chữ */
    var G = null, cuoi = 0, dai = 0, laBai = function (e) { return e && e.tagName === 'TEXTAREA' && e.getAttribute('aria-label') === 'Essay' && !e.readOnly; }, demChu = function (s) { s = s.trim(); return s ? s.split(/\s+/).length : 0; };
    addEventListener('focusin', function (e) { var t = e.target; if (!laBai(t)) return; dai = t.value.length; if (!G) G = { t: 0, k: 0, x: 0, p: 0, l: 0, s: dai, w0: demChu(t.value), b: [] }; var h = t.parentElement.querySelector('.row'); if (h && !h.querySelector('.lqgo')) { var g = document.createElement('span'); g.className = 'lqgo'; g.textContent = 'Thầy Độ can see how fast you typed.'; h.append(g); } }, true);
    addEventListener('input', function (e) {
      var t = e.target; if (!laBai(t) || !G) return; var n = Date.now(), v = t.value, d = v.length - dai, nghi = cuoi ? n - cuoi : 0, truoc = G.b.length ? G.b[G.b.length - 1] : G.w0; dai = v.length; cuoi = n;
      G.t += Math.min(nghi, 120000); if (nghi > 3000) G.p++; if (d < 0) G.x -= d; else G.k += d; if (d > 20) { G.l += d; }
      var o = Math.min(239, Math.floor(G.t / 30000)); while (G.b.length <= o) G.b.push(truoc); G.b[o] = demChu(v);
    }, true);
    try { if (B && B.daoDe) { var deBai; Object.defineProperty(window, 'TASK', { configurable: true, get: function () { return deBai; }, set: function (v) { try { B.daoDe(v); } catch (e) { } deBai = v; } }); } } catch (e) { } // đề đảo: đảo trước khi khung bài đọc đề
    /* bút highlight dùng chung: chỗ đã tô lưu kèm bài làm, trong hlx */
    var luuCuoi = null, henHL = 0, moHL = function (k) { if (!k) return; luuCuoi = k.saved || luuCuoi; LQHL(); if (!window.__lqhl) return; __lqhl.set(k.saved && k.saved.hlx, k.mode === 'review'); __lqhl.khi(function () { clearTimeout(henHL); henHL = setTimeout(function () { if (luuCuoi) hoi('save', Object.assign({}, luuCuoi, { hlx: __lqhl.get() })); }, 900); }); };
    if (B && B.khongCanh) ['fullscreenchange', 'webkitfullscreenchange', 'visibilitychange'].forEach(function (t) { addEventListener(t, function (e) { if (!(window.TASK && window.TASK.hsg)) e.stopImmediatePropagation(); }, true); }); // BTVN HSG làm bằng khung khác: bỏ luật thoát 3 lần
    var TRA = { ds: [], luu: function () { if (!luuCuoi) return; luuCuoi.tra = TRA.ds; hoi('save', Object.assign({}, luuCuoi)); } }; // các từ em đã tra, lưu và nộp kèm bài
    var g0 = window.fetch; window.fetch = function (u, o) { var m = rieng.exec(String(u && u.url || u)); if (!m) return g0.apply(this, arguments); var d0 = o && o.body ? JSON.parse(o.body) : {}; if (m[1] === 'save') { clearTimeout(henHL); if (window.__lqhl && __lqhl.get().length) d0.hlx = __lqhl.get(); else delete d0.hlx; luuCuoi = d0; } if (m[1] === 'save' || m[1] === 'exec') { if (G) d0.go = G; else delete d0.go; if (TRA.ds.length) d0.tra = TRA.ds; else delete d0.tra; } if (m[1] === 'save') try { veXu(d0); } catch (e) { } return hoi(m[1], d0).then(function (k) { if (m[1] === 'hello') { moHL(k); if (k && k.saved && Array.isArray(k.saved.tra)) TRA.ds = k.saved.tra; if (k && k.tra) setTimeout(function () { try { LQTRA(hoi, TRA); } catch (e) { console.error(e); } }, 60); if (B) setTimeout(function () { try { LQSOTU(hoi); } catch (e) { console.error(e); } }, 60); } if (m[1] === 'hello' && k && k.saved) { if (k.saved.go && k.saved.go.b) G = k.saved.go; setTimeout(function () { try { veXu(k.saved); } catch (e) { } }, 400); } return new Response(JSON.stringify(Object.assign({ ok: true }, k)), { headers: { 'Content-Type': 'application/json' } }); }); };
    if (!B) return;
    var la = function (u) { return /script\.google(usercontent)?\.com\//.test(String(u && u.url || u)); };
    var doi = function (b) {
      if (b == null) return null; if (typeof b === 'string') { try { return JSON.parse(b); } catch (e) { } try { var p = {}; new URLSearchParams(b).forEach(function (v, k) { p[k] = v; }); return Object.keys(p).length ? p : null; } catch (e) { return null; } }
      if (b.forEach && b.get) { var o = {}; b.forEach(function (v, k) { if (typeof v === 'string') o[k] = v; }); return o; } return null;
    };
    var f0 = window.fetch;
    window.fetch = function (u, o) {
      var b = o && o.body; if (!la(u) || b == null) return f0.apply(this, arguments);
      var d = doi(b), tra = function (x) { return new Response(JSON.stringify(x), { status: 200, headers: { 'Content-Type': 'application/json' } }); };
      if (B.xemLai()) return Promise.resolve(tra({ ok: false, error: 'Read only' }));
      var p = f0.apply(this, arguments); B.hung(d, p); return p;
    };
    var X = XMLHttpRequest.prototype, op = X.open, se = X.send;
    X.open = function (m, u) { this._lqd = /post/i.test(m) && la(u); return op.apply(this, arguments); };
    X.send = function (b) { if (this._lqd && !B.xemLai()) { var x = this; B.hung(doi(b), new Promise(function (r) { x.addEventListener('loadend', r); })); } else if (this._lqd) return; return se.apply(this, arguments); };
    var sb = navigator.sendBeacon; if (sb) navigator.sendBeacon = function (u, b) { if (la(u)) { if (B.xemLai()) return true; if (b && b.text) b.text().then(function (t) { B.hung(doi(t)); }); else B.hung(doi(b)); } return sb.apply(navigator, arguments); };
    var fs = HTMLFormElement.prototype.submit; HTMLFormElement.prototype.submit = function () { if (la(this.action)) { if (B.xemLai()) return; B.hung(doi(new FormData(this))); } return fs.apply(this, arguments); };
    document.addEventListener('submit', function (e) { if (!e.defaultPrevented && la(e.target.action)) { if (B.xemLai()) e.preventDefault(); else B.hung(doi(new FormData(e.target))); } });
  }.toString() + ')();';
  // sửa kiểu dáng cho mọi bài đã nạp, không cần nạp lại
  const VA = '.sg button[aria-pressed=true],.sg.v button[aria-pressed=true]{background:var(--k)!important;color:#fff!important;border-color:var(--k)!important}#lqxu{position:relative;display:inline-flex;align-items:center;gap:.3em;font-weight:800;font-variant-numeric:tabular-nums}#lqxu svg{width:1.7em;height:1.7em;display:block}#lqxu u{position:absolute;left:50%;top:100%;text-decoration:none;color:#8A5A00;background:#FEF3D9;border-radius:99px;padding:.05em .6em;opacity:0;pointer-events:none}#lqxu.co u{animation:lqxu 1.6s ease-out}@keyframes lqxu{0%{opacity:0;transform:translate(-50%,-.6em)}20%,70%{opacity:1;transform:translate(-50%,.2em)}100%{opacity:0;transform:translate(-50%,.7em)}}@media (prefers-reduced-motion:reduce){#lqxu.co u{animation:none}}.lqgo{margin-left:auto;font-size:.85em;color:var(--m,#56607C)}';
  const BANVA = 'v9'; // tăng số này khi đổi mã chèn, để máy học sinh bỏ bản đã nhớ
  const chen = t => { const s = '<style>' + VA + '</style><script>' + CHEN + '<\/script>', m = /<head(\s[^>]*)?>/i.exec(t); if (m) return t.slice(0, m.index + m[0].length) + s + t.slice(m.index + m[0].length); const d = /<!doctype[^>]*>/i.exec(t); return d ? t.slice(0, d.index + d[0].length) + s + t.slice(d.index + d[0].length) : s + t; };

  /* ---- nén, giải nén ---- */
  const chay = async (blob, T, k) => new Uint8Array(await new Response(blob.stream().pipeThrough(new T(k))).arrayBuffer());
  async function moZip(buf) {
    const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength), out = {}; let e = buf.length - 22;
    while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--; if (e < 0) throw Error('This file is not a .zip package.');
    let n = v.getUint16(e + 10, true), p = v.getUint32(e + 16, true); const td = new TextDecoder();
    for (; n--;) {
      if (v.getUint32(p, true) !== 0x02014b50) throw Error('The .zip package is damaged.');
      const kieu = v.getUint16(p + 10, true), sz = v.getUint32(p + 20, true), a = v.getUint16(p + 28, true), b = v.getUint16(p + 30, true), c = v.getUint16(p + 32, true), at = v.getUint32(p + 42, true);
      const ten = td.decode(buf.subarray(p + 46, p + 46 + a)).replace(/\\/g, '/'); p += 46 + a + b + c;
      if (ten.endsWith('/') || ten.startsWith('__MACOSX/') || ten.split('/').includes('..')) continue;
      const s = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true), d = buf.subarray(s, s + sz);
      if (kieu === 0) out[ten] = d; else if (kieu === 8) out[ten] = await chay(new Blob([d]), DecompressionStream, 'deflate-raw'); else throw Error('The .zip package uses an unsupported compression type.');
    }
    return out;
  }
  const sangB64 = u => { let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); };
  const tuB64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

  /* ---- thầy chọn file: đọc và chuẩn bị gửi lên ---- */
  const tieuDe = t => { const m = /<title[^>]*>([^<]*)/i.exec(t); return m ? new DOMParser().parseFromString(m[1], 'text/html').body.textContent.trim() : ''; };
  const rutKhoi = (t, id) => { const m = new RegExp('<script[^>]*id="' + id + '"[^>]*>([\\s\\S]*?)<\\/script>', 'i').exec(t); return m ? [JSON.parse(m[1]), t.replace(m[0], '')] : [null, t]; };
  async function docFile(file) {
    const raw = new Uint8Array(await file.arrayBuffer()), zip = /\.zip$/i.test(file.name); let kieu, vao = 'index.html', ten = '', chu = '', gui = raw, dapAn = null, meta = null;
    if (zip) {
      const f = await moZip(raw), k = Object.keys(f), td = new TextDecoder(), mf = k.filter(x => /(^|\/)imsmanifest\.xml$/i.test(x)).sort((a, b) => a.length - b.length)[0];
      if (mf) {
        kieu = 'scorm'; const x = new DOMParser().parseFromString(td.decode(f[mf]), 'text/xml'), g = t => [...x.getElementsByTagNameNS('*', t)], it = g('item').find(i => i.getAttribute('identifierref')), rs = g('resource');
        const r = (it && rs.find(q => q.getAttribute('identifier') === it.getAttribute('identifierref'))) || rs.find(q => q.getAttribute('href')), base = mf.replace(/[^/]*$/, '');
        const h = r && r.getAttribute('href'); if (h) vao = base + decodeURIComponent(h.split(/[?#]/)[0]);
        const t = g('organization')[0]; ten = t && [...t.children].find(c => c.localName === 'title')?.textContent.trim() || '';
      } else { kieu = 'html'; vao = k.filter(x => /\.html?$/i.test(x)).sort((a, b) => (/index\.html?$/i.test(b) - /index\.html?$/i.test(a)) || a.length - b.length)[0]; }
      if (!vao || !f[vao]) throw Error('No start page (index.html) was found in the package.');
      if (!ten) ten = tieuDe(td.decode(f[vao]));
      chu = k.filter(x => /\.(html?|js)$/i.test(x)).map(x => td.decode(f[x])).join('\n');
    } else if (/\.html?$/i.test(file.name)) {
      kieu = 'html'; chu = new TextDecoder().decode(raw); ten = tieuDe(chu); let co = chu; [dapAn, co] = rutKhoi(co, 'lqd-key'); [meta, co] = rutKhoi(co, 'lqd-meta'); gui = await chay(new Blob([co]), CompressionStream, 'gzip'); // đáp án tách khỏi bài trước khi gửi lên
    } else throw Error('Only .html and .zip files are accepted.');
    return { kieu: zip ? kieu + '-zip' : 'html', vao, ten, dapAn, meta, giu: !/requestFullscreen|lms\.local/i.test(chu), coNop: /script\.google\.com\/macros|LMSSetValue|SetValue\(|lms\.local/.test(chu), manh: Math.ceil(gui.length / 3e6), lay: i => sangB64(gui.subarray(i * 3e6, (i + 1) * 3e6)), nang: file.size };
  }

  // phiếu bài PDF của khoá học: gửi nguyên file
  async function docPdf(file) {
    const raw = new Uint8Array(await file.arrayBuffer()); if (!/%PDF-/.test(String.fromCharCode(...raw.subarray(0, 1024)))) throw Error('This file is not a real PDF.'); if (raw.length > 5e7) throw Error('This PDF is larger than 50 MB. Compress it first.');
    return { kieu: 'pdf', vao: 'file.pdf', manh: Math.ceil(raw.length / 3e6), lay: i => sangB64(raw.subarray(i * 3e6, (i + 1) * 3e6)), nang: raw.length };
  }

  /* gói nhiều bài: khung chung + dữ liệu + đáp án */
  const nenB64 = async t => sangB64(await chay(new Blob([t]), CompressionStream, 'gzip'));

  /* ---- học sinh mở: tải gói, cất vào bộ nhớ trình duyệt ---- */
  let sw = null;
  function dangKy() { return sw = sw || (async () => { try { if (!WEB || !('serviceWorker' in navigator) || !window.caches) return null; const r = await navigator.serviceWorker.register(GOC + 'sw.js', { scope: GOC + 'run/' }); const w = r.active || r.waiting || r.installing; if (w.state !== 'activated') await new Promise((ok, no) => { w.addEventListener('statechange', () => w.state === 'activated' ? ok() : w.state === 'redundant' && no()); setTimeout(ok, 6000); }); return r; } catch (e) { return null; } })(); }
  // cùng một bài đang tải thì dùng chung, không tải hai lần (tải sẵn ngầm rồi em bấm mở)
  const dangTai = {};
  function chuanBi(b, layManh, tien) {
    const k = b.id + '-' + b.ban, x = dangTai[k] = dangTai[k] || { n: [], t: 0 }; x.n.push(tien); tien(x.t);
    return x.p = x.p || chuanBi0(b, layManh, t => { x.t = t; x.n.forEach(f => f(t)); }).finally(() => { delete dangTai[k]; });
  }
  async function chuanBi0(b, layManh, tien) {
    const khoa = b.id + '-' + b.ban + '-' + BANVA, reg = await dangKy(), url = GOC + 'run/' + khoa + '/', zip = /zip$/.test(b.kieu), vao = b.kieu === 'goi' || b.kieu === 'test' ? 'index.html' : b.vao; let c = null;
    if (reg) { c = await caches.open('goi-' + khoa); if (await c.match(url + '__xong') && b.kieu === 'pdf') return { pdf: new Uint8Array(await (await c.match(url + duong(vao))).arrayBuffer()) }; if (await c.match(url + '__xong')) return { src: url + duong(vao) }; }
    const m = []; let xong = 0, k = 0; const tho = async () => { while (k < b.soManh) { const i = k++; const r = (await layManh(i)).d; m[i] = b.kieu === 'goi' && i ? r : tuB64(r); tien(++xong / b.soManh); } };
    await Promise.all([tho(), tho(), tho()]);
    if (b.kieu === 'goi') { const g = m.pop(); m.goi = g; } const bl = new Blob(m); let f;
    if (b.kieu === 'test') f = { [vao]: new TextEncoder().encode(await ghepTest(b, m)) }; else if (b.kieu === 'pdf') f = { [vao]: new Uint8Array(await bl.arrayBuffer()) }; else if (zip) f = await moZip(new Uint8Array(await bl.arrayBuffer())); else f = { [vao]: await chay(bl, DecompressionStream, 'gzip') };
    if (m.goi) f[vao] = new TextEncoder().encode(new TextDecoder().decode(f[vao]).replace('/*TASK*/null', () => m.goi.replace(/</g, '\\u003c')));
    if (!reg && b.kieu === 'pdf') return { pdf: f[vao] };
    if (!reg) { if (zip) throw Error('This browser can’t open this task. Use Chrome or Edge, and not a private window.'); return { doc: chen(new TextDecoder().decode(f[vao])) }; }
    for (const t in f) { const h = /\.html?$/i.test(t); await c.put(url + duong(t), new Response(h ? chen(new TextDecoder().decode(f[t])) : f[t], { headers: { 'Content-Type': mime(t), 'Accept-Ranges': 'bytes' } })); }
    await c.put(url + '__xong', new Response('1'));
    for (const n of await caches.keys()) if (n.startsWith('goi-' + b.id + '-') && n !== 'goi-' + khoa) caches.delete(n);
    return b.kieu === 'pdf' ? { pdf: f[vao] } : { src: url + duong(vao) };
  }
  // full test: lấy khung của bài đầu, gộp nội dung và audio các bài, đánh lại số câu
  async function ghepTest(b, m) {
    let k = 0; const ds = []; for (const n of String(b.manh).split(',').map(Number)) { ds.push(new TextDecoder().decode(await chay(new Blob(m.slice(k, k + n)), DecompressionStream, 'gzip'))); k += n; }
    const A = /<script type="text\/plain" id="aud">([\s\S]*?)<\/script>/, X = /window\.TASK=(\{[\s\S]*?\});<\/script>/; let so = 0, am = '', hsg = null;
    const parts = ds.map((h, i) => {
      const x = X.exec(h); if (!x) throw Error('One of the tasks was not made for full tests.'); const t = JSON.parse(x[1]), cu = []; if (t.hsg) { hsg = Object.assign(t, { full: 1, id: b.id, title: b.ten, min: +b.phut || t.min || 60 }); return t; } // bài HSG: giữ nguyên nội dung, chỉ bật chế độ thi
      t.groups = t.groups || []; t.groups.forEach(g => { (g.items || []).forEach(q => cu.push(+q.n)); String(g.html || '').replace(/\{(\d+)\}/g, (_, n) => cu.push(+n)); }); cu.sort((a, c) => a - c);
      const doi = Object.fromEntries(cu.map((n, j) => [n, so + j + 1])), chu = s => String(s || '').replace(/(Questions?\s+)(\d+)(?:(\s*[–-]\s*)(\d+))?/g, (_, q, a, g, c) => q + (doi[a] || a) + (c ? g + (doi[c] || c) : '')); so += cu.length;
      t.groups.forEach(g => { g.h = chu(g.h); g.p = chu(g.p); (g.items || []).forEach(q => q.n = doi[q.n]); if (g.html) g.html = g.html.replace(/\{(\d+)\}/g, (_, n) => '{' + doi[n] + '}'); });
      const a = A.exec(h); if (a) am += `<script type="text/plain" id="aud${i}">${a[1]}<\/script>`;
      return { title: t.title, essay: t.essay, chart: t.chart, illus: t.illus, paras: t.paras, photo: t.photo, letters: t.letters, groups: t.groups, ns: cu.map(n => doi[n]), cover: t.cover, skill: t.skill };
    });
    if (hsg) return ds[0].replace(X, () => 'window.TASK=' + JSON.stringify(hsg).replace(/</g, '\\u003c') + ';<\/script>');
    const T = { id: b.id, full: 1, skill: parts[0].skill, title: b.ten, min: +b.phut || 60, cover: parts[0].cover, parts };
    return ds[0].replace(A, '').replace(X, () => 'window.TASK=' + JSON.stringify(T).replace(/</g, '\\u003c') + ';<\/script>').replace('<div id="top">', () => am + '<div id="top">');
  }
  const duong = p => p.split('/').map(encodeURIComponent).join('/');

  /* ---- hòm thư gửi: mất mạng thì giữ lại, tự gửi sau ---- */
  const nho = new Map();
  const db = (kieu, viec) => new Promise(r => { try { const q = indexedDB.open('lqd', 1); q.onupgradeneeded = () => q.result.createObjectStore('thu'); q.onerror = () => r(null); q.onsuccess = () => { const s = q.result.transaction('thu', kieu).objectStore('thu'), x = viec(s); x.onsuccess = () => r(x.result === undefined ? true : x.result); x.onerror = () => r(null); }; } catch (e) { r(null); } });
  const Thu = {
    async cat(t) { nho.set(t.id, t); await db('readwrite', s => s.put(t, t.id)); }, async bo(id) { nho.delete(id); await db('readwrite', s => s.delete(id)); },
    async tat() { const a = await db('readonly', s => s.getAll()); return Array.isArray(a) ? a : [...nho.values()]; }, dang: null,
    // gửi mọi bài còn kẹt của học sinh đang đăng nhập
    guiHet(goi, ma, bao) { return this.dang = this.dang || (async () => { let ok = 0, ket = 0; for (const t of await this.tat()) { if (t.ma !== ma) continue; try { await goi('nop', t.goi); await this.bo(t.id); ok++; } catch (e) { if (e.may) { await this.bo(t.id); bao && bao(e.message); } else ket++; } } return { ok, ket }; })().finally(() => this.dang = null); }
  };

  /* ---- đọc điểm và ghi âm từ dữ liệu bài gửi ---- */
  const so = v => typeof v === 'number' ? v : typeof v === 'string' && v.trim() && !isNaN(+v) ? +v : null;
  function timDiem(d) {
    if (!d || typeof d !== 'object') return null; let s = null, t = null;
    for (const k in d) {
      const v = d[k], n = k.toLowerCase().replace(/[^a-z]/g, '');
      if (/^(score|diem|correct|socaudung|raw|tongdung|totalscore|rawscore)$/.test(n)) { const m = typeof v === 'string' && /^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+)/.exec(v); if (m) { s = +m[1]; t = +m[2]; } else if (so(v) !== null) s = so(v); }
      if (/^(total|max|tong|socau|tongcau|totalquestions|maxscore|outof)$/.test(n) && so(v) !== null) t = so(v);
    }
    if (s === null && Array.isArray(d.last) && d.last.some(x => so(x) !== null)) s = d.last.reduce((a, b) => a + (so(b) || 0), 0);
    return s === null ? null : { s, t: t && t >= s ? t : null };
  }
  function tachAm(d) {
    const am = [];
    const di = (o, ch) => { if (!o || typeof o !== 'object') return o; const r = Array.isArray(o) ? [] : {}; for (const k in o) { let v = o[k]; if (typeof v === 'string' && v.length > 1500 && !/\s/.test(v.slice(0, 400))) { const m = /^data:([^,]*?);base64,/.exec(v), kieu = m ? m[1] : o.mime || o.type || o.mimeType || (/audio|rec|voice|ghi/i.test(k + ch) ? 'audio/webm' : ''); if (/^audio|^video\/(webm|mp4)/.test(kieu)) { am.push({ mime: kieu.replace('video/', 'audio/'), d: m ? v.slice(m[0].length) : v }); v = '[recording ' + am.length + ']'; } else v = '[data, ' + Math.round(v.length / 1365) + ' KB]'; } else v = di(v, k); r[k] = v; } return r; };
    return { sach: di(d, ''), am };
  }

  /* ---- nhật ký rời bài: ghi mọi kiểu rời bài, giữ trong máy và trong bản làm dở, gửi kèm khi nộp ----
   * mỗi lần: [kiểu, lúc rời (giây), vắng bao lâu (giây, -1 là chưa quay lại), số chữ bài viết lúc rời]
   * tab: chuyển tab, thu nhỏ, tắt màn hình; full: thoát toàn màn hình; win: bấm sang cửa sổ khác; exit: Save and exit; close: đóng, tải lại trang, tắt máy.
   * Chỉ ghi lại cho thầy xem, không thay luật thoát 3 lần. */
  function nhatKy(khoa, saved, soChu) {
    const K = 'lqd-ra:' + khoa, gy = () => Math.round(Date.now() / 1000), doc = () => { try { return JSON.parse(localStorage.getItem(K)) || {}; } catch (e) { return {}; } }, hopLe = a => (Array.isArray(a) ? a : []).filter(x => Array.isArray(x) && x.length > 2);
    const may = doc(), gop = new Map(); [...hopLe(saved), ...hopLe(may.ds)].forEach(x => { const k = x[1], c = gop.get(k); if (!c || x[2] > c[2]) gop.set(k, x.slice()); });
    let ds = [...gop.values()].sort((a, b) => a[1] - b[1]), vang = 0, tat = false, mat = 0, sach = 0, daNop = false;
    const ghi = () => { try { localStorage.setItem(K, JSON.stringify({ ds, t: tat || daNop ? 0 : gy() })); } catch (e) { } }, mo = k => ds.findLast(x => x[0] === k && x[2] < 0), them = (k, luc) => { ds.push([k, luc || gy(), -1, soChu()]); if (ds.length > 150) ds.shift(); ghi(); }, dong = k => { const x = mo(k); if (x) { x[2] = Math.max(0, gy() - x[1]); ghi(); } return x; };
    // mở lại bài: lần rời trước còn để ngỏ thì tính giờ vắng; máy tắt ngang thì lấy lúc còn chạy cuối cùng
    { const c = ds[ds.length - 1], ngo = c && c[2] < 0 && /^(exit|close|tab)$/.test(c[0]); if (ngo) { if (c[0] === 'tab') c[0] = 'close'; } else if (may.t && gy() - may.t < 90 * 86400) ds.push(['close', may.t, -1, soChu()]); ds.forEach(x => { if (x[2] < 0) { x[2] = Math.max(0, gy() - x[1]); if (/^(exit|close)$/.test(x[0])) vang = x[2]; } }); ghi(); }
    const an = () => { if (document.hidden) { dong('win'); const f = mo('full'); if (mo('close')) return; if (f && gy() - f[1] < 3) { f[0] = 'tab'; ghi(); } else them('tab'); } else dong('tab'); };
    const toan = () => { if (document.fullscreenElement || document.webkitFullscreenElement) { dong('full'); sach = 1; } else if (sach) { sach = 0; const c = ds[ds.length - 1]; if (!(c && gy() - c[1] < 3)) them('full'); } };
    const roi = () => { const t = mo('tab'); if (t) { if (!daNop) t[0] = 'close'; ghi(); } else if (!mo('close') && !daNop) them('close'); }, lai = e => { if (e.persisted) dong('close'); };
    document.addEventListener('visibilitychange', an); document.addEventListener('fullscreenchange', toan); document.addEventListener('webkitfullscreenchange', toan); addEventListener('pagehide', roi); addEventListener('pageshow', lai);
    const nhip = setInterval(() => { if (document.hidden) return; if (document.hasFocus()) { mat = 0; dong('win'); } else if (!mat) mat = gy(); else if (gy() - mat >= 3 && !mo('win')) them('win', mat); if (gy() % 5 === 0) ghi(); }, 1000);
    return {
      vang, ds: () => ds.slice(-120), so: () => ds.length, moi: () => { ds = []; sach = 0; daNop = true; ghi(); } /* vừa nộp xong: thoát ra là bình thường, không ghi */,
      het(ai) { // ai: em tự bấm thoát; web tự đóng thì không ghi
        if (tat) return; const f = mo('full'); if (f && gy() - f[1] < 8) ds.splice(ds.indexOf(f), 1); ['full', 'win', 'tab'].forEach(dong); clearInterval(nhip); document.removeEventListener('visibilitychange', an); document.removeEventListener('fullscreenchange', toan); document.removeEventListener('webkitfullscreenchange', toan); removeEventListener('pagehide', roi); removeEventListener('pageshow', lai); tat = true; if (ai && !daNop) them('exit'); else ghi();
      }
    };
  }

  /* ---- nhịp làm bài: trong lúc bài mở trên màn hình, em có thao tác không và trả lời từng câu lúc nào ----
   * Chỉ ghi trong khung bài, không ghi em gõ chữ gì hay chuột ở đâu. Mốc giờ là số giây bài mở trên màn hình, tính từ đầu lượt làm này.
   * s: mỗi 30 giây một ký tự (cơ số 36) = số giây có thao tác; a: như vậy, số giây audio đang phát hoặc đang ghi âm
   * im: các lúc không thao tác gì từ 2 phút, cũng không nghe, không ghi âm: [bắt đầu, dài]
   * c: từng câu: [câu, trả lời lần đầu, sửa lần cuối trước khi bấm kiểm tra, số lần sửa, audio đã nghe tới giây nào, đã nghe bao nhiêu giây, đã mở tới bao nhiêu % bài đọc]
   * p: đề đảo: [câu gốc, bảng đổi chữ cái] của từng câu đang hiện; m: câu trả lời theo số câu, chữ cái em thấy, trước lần kiểm tra đầu; h: như vậy, lúc nộp
   * q: lúc mở phần câu hỏi; k: các lần bấm kiểm tra [lúc, số câu đúng, tổng]; d: độ dài audio; n: ghi âm [lúc, dài, số giây im lặng, số lần ngập ngừng] */
  function nhipLam(khoa, saved, ans0) {
    const K = 'lqd-nl:' + khoa, doc = () => { try { return JSON.parse(localStorage.getItem(K)); } catch (e) { return null; } }, moi = () => ({ v: 1, t: 0, s: '', a: '', im: [], c: {}, q: -1, k: [], d: 0, n: [], b: 0 }), dung = x => x && x.v === 1 && typeof x.s === 'string' && x.c && Array.isArray(x.im);
    const may = doc(); let D = dung(may) && !(dung(saved) && saved.t > may.t) ? may : dung(saved) ? saved : moi(), cu = Object.assign({}, ans0), co = false, lang = 0, ss = 0, aa = 0, cx = -1, cy = -1, ps = 0, ghiAm = 0, het = false; const daMoc = new WeakSet(), phat = new Set(), nghe = new Set((D.g || []).flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i))), goBo = [];
    const so36 = n => Math.min(35, n).toString(36), cat = () => { D.g = []; [...nghe].sort((a, b) => a - b).forEach(x => { const g = D.g[D.g.length - 1]; if (g && x - g[1] <= 1) g[1] = x; else D.g.push([x, x]); }); D.g = D.g.slice(0, 60); try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) { } };
    const dong = () => { co = true; };
    function moc(w) { // gắn vào cửa sổ của bài, kể cả khung con
      let d; try { d = w.document; if (!d || !d.body) return; } catch (e) { D.b = 1; return; }
      if (!daMoc.has(d)) {
        daMoc.add(d); const o = { capture: true, passive: true }, nghe1 = (k, f) => { d.addEventListener(k, f, o); goBo.push(() => d.removeEventListener(k, f, o)); };
        ['pointerdown', 'keydown', 'wheel', 'touchmove', 'scroll', 'input'].forEach(k => nghe1(k, e => { if (e.isTrusted !== false) dong(); })); nghe1('pointermove', e => { if (Math.abs(e.screenX - cx) + Math.abs(e.screenY - cy) > 3) { cx = e.screenX; cy = e.screenY; dong(); } });
        try { // audio của bài không nằm trong trang nên phải chặn ở hàm play; ghi âm cũng vậy
          const M = w.HTMLMediaElement && w.HTMLMediaElement.prototype; if (M && !M.__lqnl) { const g = M.play; M.__lqnl = 1; M.play = function () { if (!/^blob:/.test(this.src) && !(this.muted || this.volume === 0)) phat.add(this); return g.apply(this, arguments); }; }
          const R = w.MediaRecorder && w.MediaRecorder.prototype; if (R && !R.__lqnl) { const g = R.start; R.__lqnl = 1; R.start = function () { try { thuAm(this, w); } catch (e) { } return g.apply(this, arguments); }; }
        } catch (e) { }
      }
      for (let i = 0; i < w.frames.length; i++) moc(w.frames[i]);
    }
    function thuAm(r, w) { // độ dài, im lặng, số lần ngừng từ 0,7 giây giữa chừng; không giữ âm thanh
      const AC = w.AudioContext, t0 = D.t, bd = Date.now(); let ac = null, an = null, im = 0, ng = 0, run = 0, noi = 0, san = 1; if (AC) { ac = new AC(); an = ac.createAnalyser(); an.fftSize = 1024; ac.createMediaStreamSource(r.stream).connect(an); } const b = an && new Float32Array(an.fftSize); ghiAm++;
      const h = setInterval(() => { if (!an) return; an.getFloatTimeDomainData(b); let x = 0; for (const y of b) x += y * y; x = Math.sqrt(x / b.length); san = Math.min(san * 1.01, Math.max(x, .0015)); if (x < Math.max(san * 2.5, .008)) { im++; run++; if (run === 7 && noi) ng++; } else { run = 0; noi = 1; } }, 100);
      r.addEventListener('stop', () => { clearInterval(h); ghiAm = Math.max(0, ghiAm - 1); if (ac) ac.close().catch(() => { }); D.n.push([t0, Math.round((Date.now() - bd) / 1000), an ? Math.round(im / 10) : -1, an ? ng : -1]); D.n = D.n.slice(-30); cat(); }, { once: true });
    }
    const dongIm = () => { if (lang >= 120) { D.im.push([D.t - lang, lang]); D.im = D.im.slice(-60); } lang = 0; };
    return {
      nhip(w) { // gọi mỗi giây khi bài đang hiện
        if (het) return; if (w) moc(w); D.t++; let am = ghiAm > 0; phat.forEach(a => { if (a.ended) return; if (!a.paused) { if (a.duration > 30) { am = true; D.d = Math.round(a.duration); nghe.add(Math.floor(a.currentTime)); } else am = true; } });
        try { const d = w.document; if (D.q < 0 && d.querySelector('[data-q],[data-g]')) D.q = D.t; const p = d.querySelector('.ps'); if (p && p.scrollHeight) { const r = p.getBoundingClientRect(); ps = Math.max(ps, Math.min(100, Math.round((Math.min(w.innerHeight, r.bottom) - r.top + p.scrollTop) / p.scrollHeight * 100))); } } catch (e) { }
        if (co) { dongIm(); ss++; } else if (am) dongIm(); else lang++; if (am) aa++; co = false;
        if (D.t % 30 === 0) { if (D.s.length < 720) { D.s += so36(ss); D.a += so36(aa); } ss = aa = 0; } if (D.t % 5 === 0) cat();
      },
      tl(ans, hien) { // bài vừa lưu câu trả lời: xem câu nào mới
        if (!ans || typeof ans !== 'object') return; const ktra = D.k.length; Object.keys(ans).slice(0, 150).forEach(n => { const v = String(ans[n] || '').trim(); if (v === String(cu[n] || '').trim()) return; const x = D.c[n]; if (!x) { if (v) D.c[n] = [D.t, D.t, 0, nghe.size ? Math.max(...nghe) : -1, nghe.size, ps]; } else if (!ktra) { if (D.t - x[1] > 8) x[2]++; x[1] = D.t; } }); cu = Object.assign({}, ans); if (hien) { if (!ktra) D.m = hien.d; D.h = hien.d; D.p = hien.p; }
      },
      kt(k) { if (k && k.tong && D.k.length < 30) { D.k.push([D.t, k.dung, k.tong]); cat(); } },
      goi() { const o = Object.assign({}, D); o.s += so36(ss); o.a += so36(aa); o.im = lang >= 120 ? D.im.concat([[D.t - lang, lang]]) : D.im; o.c = Object.entries(D.c).map(([n, x]) => [n, ...x]); delete o.g; return o; },
      luu: () => D, moi() { D = moi(); nghe.clear(); ss = aa = lang = ps = 0; cat(); }, het() { het = true; dongIm(); cat(); goBo.forEach(f => { try { f(); } catch (e) { } }); }
    };
  }

  /* ---- đề đảo, mỗi em một bản ----
   * Chỉ chạy khi thầy chọn "Shuffled" lúc giao bài. Mỗi em một thứ tự riêng, mở lại vẫn y nguyên.
   * Đảo chữ cái phương án A, B, C, D và bảng phương án của Matching; bài đọc còn đảo thứ tự câu trong từng nhóm (trắc nghiệm, Matching, câu rời có một chỗ trống).
   * Giữ nguyên: True/False và Yes/No/Not Given, thứ tự câu của bài nghe (theo audio), đoạn tóm tắt, ghi chú, bảng có chỗ trống, SAT, HSG.
   * Chỉ màn hình của em dùng số câu và chữ cái mới. Bản lưu, chấm điểm, đáp án, trang thầy đều theo đề gốc: đổi ngay ở cửa vào, cửa ra. */
  function daoDe(hat) {
    const ve = {}, cho = {}; // ve[câu đang hiện] = [câu gốc, {chữ đang hiện: chữ gốc} hoặc 0]; cho[câu gốc] = [câu đang hiện, {chữ gốc: chữ đang hiện} hoặc 0]
    const ngau = k => { let h = 2166136261; for (const c of hat + '|' + k) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return () => { h = (h + 0x6D2B79F5) >>> 0; let t = h; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
    const xep = (n, k) => { const f = ngau(k); for (let lan = 0; lan < 300; lan++) { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a.every((x, i) => x !== i)) return a; } return [...Array(n).keys()].map(i => (i + 1) % n); };
    const DUNG = /\b(above|below)\b|\b[A-H] (and|or) [A-H]\b|\b(all|none|both|neither) of (these|them|the)\b/i;
    const ghi = (n, goc, m) => { ve[n] = [goc, m || 0]; cho[goc] = [n, m ? Object.fromEntries(Object.entries(m).map(([a, b]) => [b, a])) : 0]; };
    const chu = (m, v) => { if (!m || typeof v !== 'string') return v; const t = v.trim(); if (m[t]) return m[t]; const k = Object.keys(m).find(y => y.toLowerCase() === t.toLowerCase()); return k ? m[k] : v; };
    const doi = (b, a, giuGT) => { if (!a || typeof a !== 'object' || Array.isArray(a)) return a; const o = {}; for (const n in a) { const x = b[n]; o[x ? x[0] : n] = x && !giuGT ? chu(x[1], a[n]) : a[n]; } return o; };
    const doiS = (b, d) => { if (!d || typeof d !== 'object') return d; const o = Object.assign({}, d); if (o.ans) o.ans = doi(b, o.ans); if (o.key) o.key = doi(b, o.key); if (o.first && o.first.ans) o.first = Object.assign({}, o.first, { ans: doi(b, o.first.ans) }); ['res', 'ev'].forEach(k => { if (o[k]) o[k] = doi(b, o[k], 1); }); return o; };
    return {
      co: () => Object.keys(ve).length > 0, goc: a => doi(ve, a), hien: a => doi(cho, a), hienK: a => doi(cho, a, 1), gocS: d => doiS(ve, d), hienS: d => doiS(cho, d), chi: a => { const o = {}; for (const n in a || {}) if (ve[n] && String(a[n] || '').trim()) o[n] = a[n]; return { d: o, p: ve }; },
      dao(T) { // gọi từ trong bài, trước khi khung bài đọc window.TASK
        if (!T || T.hsg || T.sat || /^sat/.test(T.skill || '')) return; const nghe = T.skill === 'listening';
        [...(T.groups || []), ...(T.parts || []).flatMap(p => p.groups || [])].forEach((g, gi) => {
          const it = g.items || [], M = {}; let bm = null;
          it.forEach(q => { if (!Array.isArray(q.o) || q.o.length < 3 || q.o.length > 4 || q.o.some(x => DUNG.test(String(x)))) return; const p = xep(q.o.length, q.n), cu = q.o.slice(); q.o = p.map(i => cu[i]); M[q.n] = Object.fromEntries(p.map((i, j) => ['ABCD'[j], 'ABCD'[i]])); });
          const b = g.box; if (Array.isArray(b) && b.length > 2 && b.every(x => Array.isArray(x) && x.length === 2 && /^([A-Z]|[ivx]+)$/.test(x[0])) && !b.some(x => DUNG.test(String(x[1])))) { const p = xep(b.length, 'b' + gi), c = b.map(x => x[0]); g.box = p.map((i, j) => [c[j], b[i][1]]); bm = Object.fromEntries(p.map((i, j) => [c[j], c[i]])); }
          if (it.length) {
            const tf = (g.ops || g.cols || []).length > 0 && (g.ops || g.cols).every(x => /^(true|false|yes|no|not given|t|f|y|n|ng)$/i.test(String(x).trim())); // True/False, Yes/No/Not Given: thầy dặn không đảo
            const ns = it.map(q => q.n), rieng = new Set(it.map(q => q.q)).size === it.length, dc = !nghe && !tf && rieng && it.length >= (it.every(q => q.o) ? 2 : 3), p = dc ? xep(it.length, 'c' + ns[0]) : ns.map((_, i) => i);
            g.items = p.map((i, j) => Object.assign({}, it[i], { n: ns[j] })); p.forEach((i, j) => { const m = M[ns[i]] || (it[i].o ? null : bm); if (i !== j || m) ghi(ns[j], ns[i], m); });
          } else if (g.html) {
            const so = [...g.html.matchAll(/\{(\d+)\}/g)].map(m => +m[1]), P = g.html.match(/<p class="ln">[\s\S]*?<\/p>/g) || [], roi = !nghe && P.length > 2 && P.length === so.length && !/<h4|<table/.test(g.html) && P.every(x => /^<p class="ln">(?!\s*[-•–])/.test(x) && (x.match(/\{\d+\}/g) || []).length === 1);
            if (roi) { const p = xep(P.length, 'c' + so[0]); let k = 0; g.html = g.html.replace(/<p class="ln">[\s\S]*?<\/p>/g, () => { const j = k++; return P[p[j]].replace(/\{\d+\}/, '{' + so[j] + '}'); }); p.forEach((i, j) => ghi(so[j], so[i], bm)); }
            else if (bm) so.forEach(n => ghi(n, n, bm));
          }
        });
      }
    };
  }

  /* ---- một phiên làm bài ---- */
  function Phien(o) { // o: {khung, che:'lam'|'thu'|'xem', hs:{ma,ten}, luu, giay, roi, luuDo(x), nop(x)->Promise, bao(chu,kieu)}
    const S = { luu: o.luu || '', d: { 'cmi.core.lesson_status': o.luu ? 'incomplete' : 'not attempted' }, tt: '', diemMoi: false, xongMoi: false, raw: null, max: 100, min: 0, tuongTac: {}, goi: null, am: [], bay: new Set(), scorm: false, cho: false, giay: o.giay || 0, roi: o.roi || 0, ban: false, het: false };
    let hen = 0, loi = '0', nk = null, nl = null; const dd = o.dao && o.che === 'lam' && o.khoaRa ? daoDe(o.khoaRa) : null;
    // bản làm dở của khung bài web này là JSON: nhật ký rời bài đi kèm trong trường ra, bài không thấy trường này
    const laWeb = () => { try { const s = JSON.parse(S.luu); return s && typeof s === 'object' && !Array.isArray(s) ? s : null; } catch (e) { return null; } };
    if (o.che === 'lam' && o.khoaRa) {
      const c = laWeb(), cu = c && c.ra, cn = c && c.nl; if (cu || cn) { delete c.ra; delete c.nl; S.luu = JSON.stringify(c); }
      { const w = laWeb(); nl = nhipLam(o.khoaRa, cn, w && w.ans); }
      nk = nhatKy(o.khoaRa, cu, () => { const s = laWeb(); return s && s.essay ? String(s.essay).trim().split(/\s+/).filter(Boolean).length : 0; }); S.web = !!(cu || cn); if (nk.vang > 5 && !o.lan && o.veLai) o.veLai(nk.vang);
    }
    const luuKem = () => { const s = nk && S.web ? laWeb() : null; if (!s) return S.luu; if (nk.so()) s.ra = nk.ds(); const t = JSON.stringify(s); s.nl = nl.luu(); const u = JSON.stringify(s); return u.length <= 47000 ? u : t.length > 47000 ? S.luu : t; };
    const doc12 = k => ({ 'cmi.core.student_id': o.hs.ma, 'cmi.core.student_name': o.hs.ten, 'cmi.core.lesson_mode': o.che === 'xem' ? 'review' : 'normal', 'cmi.core.credit': 'credit', 'cmi.core.entry': S.luu ? 'resume' : 'ab-initio', 'cmi.suspend_data': S.luu, 'cmi.launch_data': '', 'cmi.core.total_time': '0000:00:00.00', 'cmi.core.score.raw': S.raw === null ? '' : String(S.raw), 'cmi.core.score.max': String(S.max), 'cmi.core.score.min': String(S.min), 'cmi.interactions._count': String(Object.keys(S.tuongTac).length) })[k] ?? S.d[k] ?? '';
    const ghi = (k, v) => {
      v = String(v); S.scorm = true; let m;
      if (/suspend_data$/.test(k)) { S.luu = v; S.ban = true; } else if (/score\.raw$/.test(k)) { S.raw = parseFloat(v); S.diemMoi = true; } else if (/score\.scaled$/.test(k)) { S.scaled = parseFloat(v); S.diemMoi = true; } else if (/score\.max$/.test(k)) S.max = parseFloat(v) || 100; else if (/score\.min$/.test(k)) S.min = parseFloat(v) || 0;
      else if (/lesson_status$|completion_status$|success_status$/.test(k)) { const x = /^(completed|passed|failed)$/.test(v); if (x && !S.xong) S.xongMoi = true; S.xong = x || (S.xong && /^(unknown|incomplete)$/.test(v) && /success/.test(k)); S.tt = v; } else if ((m = /^cmi\.interactions\.(\d+)\.(.+)$/.exec(k))) (S.tuongTac[m[1]] = S.tuongTac[m[1]] || {})[m[2]] = v;
      S.d[k] = v; loi = '0'; return 'true';
    };
    const cam = () => { if (o.che === 'lam') { if (S.xong && (S.diemMoi || S.xongMoi)) { S.diemMoi = S.xongMoi = false; henNop(); } S.ban = true; } return 'true'; };
    const api = { mo: () => { S.scorm = true; return 'true'; }, doc: doc12, ghi, cam, dong: () => { cam(); return 'true'; } };
    window.API = { LMSInitialize: api.mo, LMSGetValue: doc12, LMSSetValue: ghi, LMSCommit: cam, LMSFinish: api.dong, LMSGetLastError: () => loi, LMSGetErrorString: () => '', LMSGetDiagnostic: () => '' };
    window.API_1484_11 = { Initialize: api.mo, Terminate: api.dong, Commit: cam, SetValue: ghi, GetLastError: () => loi, GetErrorString: () => '', GetDiagnostic: () => '', GetValue: k => ({ 'cmi.learner_id': o.hs.ma, 'cmi.learner_name': o.hs.ten, 'cmi.mode': o.che === 'xem' ? 'review' : 'normal', 'cmi.entry': S.luu ? 'resume' : 'ab-initio', 'cmi.completion_status': S.d['cmi.completion_status'] || (o.luu ? 'incomplete' : 'not attempted'), 'cmi.success_status': S.d['cmi.success_status'] || 'unknown', 'cmi.score.raw': S.raw === null ? '' : String(S.raw) })[k] ?? doc12(k) };
    window.LQDBridge = {
      daoDe: dd ? t => dd.dao(t) : null,
      khongCanh: !!o.khongCanh,
      xemLai: () => o.che === 'xem' || o.che === 'hoc', // xem lại bài giảng: không gửi gì về Sheet
      hung(d, p) {
        if (o.che !== 'lam' || !d) return; if (p && p.finally) { S.bay.add(p); const x = () => S.bay.delete(p); p.then(x, x); }
        if (d.sum && d.action === 'save') { S.tienDo = d.sum; S.ban = true; if (!S.guiTD || Date.now() - S.guiTD > 60000) { S.guiTD = Date.now(); luu(); } return; } // khoá học tự lưu: chỉ chép tiến độ
        const v = String(d.action || d.act || d.viec || d.type || d.op || d.mode || ''), phu = /check|mark|track|log|ping|progress|save|get|load|reopen|status|exit/i.test(v), t = tachAm(d);
        if (phu) { if (!S.goi) S.phu = t.sach; } else { S.goi = t.sach; S.am = t.am; }
        if (!phu && !S.scorm) henNop(); else if (!phu && S.cho) henNop(); else if (!phu && S.vuaNop && Date.now() - S.vuaNop < 40000) henNop();
      }
    };
    const tin = async e => { if (e.source !== o.khung.contentWindow || !e.data || !e.data.lqd) return; const r = { lqdXong: e.data.lqd }; try { r.kq = await window.LQDBridge.lms(e.data.v, e.data.d); } catch (x) { r.loi = x.message; } e.source && e.source.postMessage(r, '*'); }; addEventListener('message', tin);
    // các lệnh riêng của bài làm cho web này: https://lms.local/<lệnh>
    window.LQDBridge.lms = async (v, d) => {
      if (v === 'hello') { S.web = true; let c = null; try { c = JSON.parse(S.luu); } catch (e) { } return { name: o.hs.ten, cls: o.hs.nhom || '', phut: o.phut || 0, beat: !!o.lop, saved: dd ? dd.hienS(c) : c, tra: !!o.tra, mode: { lam: 'do', thu: 'preview', hoc: 'preview', xem: 'review' }[o.che], sent: o.lan || 0 }; }
      const hienRa = d && d.ans; if (dd && d && /^(save|check|exec)$/.test(v)) d = dd.gocS(d); // từ đây trở đi chỉ còn chữ cái gốc
      if (v === 'save') { S.luu = JSON.stringify(d); S.ban = true; if (nl) nl.tl(d.ans, dd && dd.chi(hienRa)); if (o.lop && o.che === 'lam' && window.LQDFB && !S.hl) S.hl = setTimeout(() => { S.hl = 0; if (!S.het) luu(); }, 1500); if (o.doan && o.che === 'lam' && d.ans) o.doan(d.ans); return {}; }
      if (v === 'beat') { if (o.che !== 'lam') return {}; S.ban = false; return await o.luuDo({ luu: luuKem(), giay: S.giay, roi: S.roi, tienDo: S.tienDo }) || {}; }
      if (v === 'leave') { setTimeout(() => o.thoat && o.thoat(), 50); return {}; }
      if (v === 'check') { if (nl) nl.tl(d.ans, dd && dd.chi(hienRa)); const k = await o.cham(d.ans); if (nl) nl.kt(k); return { right: dd ? dd.hienK(k.kq) : k.kq, where: dd ? dd.hienK(k.cho) : k.cho, score: k.dung, total: k.tong, band: k.band, key: dd ? dd.hien(k.da) : k.da, wait: k.cho_ }; }
      if (v === 'tra') { if (!o.tra) throw Error('The dictionary is off for this task.'); return o.tra(d); }
      if (v === 'tu') return o.tu ? o.tu(d) : {};
      if (v === 'model') return { model: (await o.mau()).mau };
      if (o.che === 'xem') throw Error('Read only'); if (o.che === 'thu' || o.che === 'hoc') return { preview: true };
      const t = tachAm(d); S.goi = t.sach; S.am = t.am; clearTimeout(hen); S.cho = false; S.diemMoi = S.xongMoi = false; const r = await gui(true); o.lan = (o.lan || 0) + 1; return { n: r.lan, percent: r.phanTram, scoreText: r.diem };
    };
    function henNop() { S.cho = true; clearTimeout(hen); hen = setTimeout(xa, 2200); o.bao('Sending to Thầy Độ…', 'cho'); }
    async function xa() { if (!S.cho) return; if (S.bay.size) await Promise.race([Promise.allSettled([...S.bay]), new Promise(r => setTimeout(r, 25000))]); if (!S.cho) return; S.cho = false; clearTimeout(hen); await gui(false); }
    function goiNop() {
      const dg = timDiem(S.goi); let pt = '', diem = '';
      if (S.raw !== null && !isNaN(S.raw) && S.max > S.min) pt = (S.raw - S.min) / (S.max - S.min) * 100; else if (S.scaled !== undefined) pt = S.scaled * 100; else if (dg && dg.t) pt = dg.s / dg.t * 100;
      if (S.goi && S.goi.label) diem = S.goi.label; else if (dg) diem = dg.t ? dg.s + '/' + dg.t : dg.s + ' correct'; else if (S.raw !== null && S.max !== 100) diem = S.raw + '/' + S.max;
      const tt = Object.values(S.tuongTac), ra = nk ? nk.ds() : []; let ct = S.goi || (tt.length ? { cauHoi: tt } : null) || S.oNhap || S.phu || null; if (ra.length) ct = Object.assign({}, ct, { ra }); if (nl) ct = Object.assign({}, ct, { nl: nl.goi() });
      return { id: Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12), phanTram: pt, diem, giay: S.giay, roi: Math.max(S.roi, ra.length), luu: S.luu, luc: new Date().toISOString(), am: S.am, chiTiet: ct };
    }
    async function gui(nem) { const g = goiNop(); S.vuaNop = Date.now(); S.am = []; try { const r = await o.nop(g, nem); if (nk) nk.moi(); if (nl) nl.moi(); o.bao(r && r.cho ? 'You’re offline. Your work is saved on this computer and will be sent when you’re back online.' : 'Received by Thầy Độ at ' + new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) + (r && r.xu ? '. You earned ' + r.xu + (r.xu === 1 ? ' coin' : ' coins') : ''), r && r.cho ? 'loi' : 'duoc'); return r; } catch (e) { o.bao(e.message, 'loi'); if (nem) throw e; } }
    const dem = setInterval(() => { if (!document.hidden && o.che === 'lam') { S.giay++; if (nl) try { nl.nhip(o.khung.contentWindow); } catch (e) { } if (S.giay % 20 === 0 && S.ban) luu(); } }, 1000);
    const an = () => { if (document.hidden && o.che === 'lam') { S.roi++; S.ban = true; luu(); if (o.giu && !o.lan && o.canh) o.canh(S.roi); } }; document.addEventListener('visibilitychange', an);
    function luu() { if (o.che !== 'lam') return; S.ban = false; o.luuDo({ luu: luuKem(), giay: S.giay, roi: S.roi, tienDo: S.tienDo }); }
    return {
      async thuBai() { clearTimeout(hen); S.cho = false; S.goi = Object.assign({ collected: 1 }, S.goi || S.oNhap || S.phu || {}); S.am = []; o.lan = 1; await gui(false); },
      async nopTay() { // bài không có nút nộp: chép mọi ô trả lời
        const r = {}; try { const dc = o.khung.contentDocument; let i = 0; dc.querySelectorAll('input,textarea,select').forEach(e => { if (/^(button|submit|hidden|file|password|range)$/.test(e.type)) return; i++; const nh = (e.getAttribute('aria-label') || (e.labels && e.labels[0] && e.labels[0].textContent) || e.name || e.id || 'Box ' + i).trim().replace(/\s+/g, ' ').slice(0, 80); if (e.type === 'radio') { if (e.checked) r[e.name || nh] = ((e.labels && e.labels[0] && e.labels[0].textContent) || e.value).trim().slice(0, 200); } else if (e.type === 'checkbox') { if (e.checked) r[nh] = 'ticked'; } else if (e.value) r[r[nh] !== undefined ? nh + ' (' + i + ')' : nh] = e.value; }); } catch (e) { }
        S.oNhap = Object.keys(r).length ? { traLoi: r } : null; await gui(false);
      },
      async dong(ai) { if (S.het) return; if (nk) nk.het(ai); if (nl) nl.het(); const k = o.khung; if (o.che === 'lam') { try { k.contentWindow.dispatchEvent(new Event('pagehide')); } catch (e) { } } if (S.cho) await xa(); S.het = true; clearInterval(dem); removeEventListener('message', tin); document.removeEventListener('visibilitychange', an); luu(); k.remove(); delete window.API; delete window.API_1484_11; delete window.LQDBridge; },
      S
    };
  }
  /* đề từ vựng và ngữ pháp: ghép từ các bài có sẵn, đáp án gửi riêng về máy chủ */
  async function layBai(manh) { const h = new TextDecoder().decode(await chay(new Blob(manh.map(tuB64)), DecompressionStream, 'gzip')), x = /window\.TASK=(\{[\s\S]*?\});<\/script>/.exec(h); if (!x) throw Error('This task has no vocabulary to test.'); return { h, t: JSON.parse(x[1]) }; }
  function deTuVung(ds, o) {
    let n = 0; const cau = {}, tron = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, parts = [];
    const W = ds.flatMap(t => t.words || []).filter((w, i, a) => a.findIndex(x => x.w === w.w) === i), Gr = ds.flatMap(t => t.gram || []), khoi = (name, gs) => { gs = gs.filter(g => (g.items && g.items.length) || g.html); if (gs.length) parts.push({ name, groups: gs, ns: gs.flatMap(g => g.items ? g.items.map(q => q.n) : [...g.html.matchAll(/\{(\d+)\}/g)].map(m => +m[1])) }); };
    const chon = (q, dung, sai) => { const m = tron([dung, ...sai]); cau[++n] = { a: ['ABCD'[m.indexOf(dung)]] }; return { n, q, o: m }; }, go = a => { cau[++n] = { a }; return '{' + n + '}'; }, dau = (h, p) => { const a = n; const g = p(); return { h: n > a + 1 ? `Questions ${a + 1}–${n}` : `Question ${n}`, p: h, ...g }; };
    if (o.nghia) khoi('Meaning', [dau('Choose the correct meaning.', () => ({ items: tron(W).map(w => chon(`<b>${w.w}</b> (${w.pos})`, w.vi, [w.vx, ...tron(W.filter(x => x !== w && x.vi !== w.vi && x.vi !== w.vx)).slice(0, 2).map(x => x.vi)])) }))]);
    if (o.cau) khoi('Sentences', [dau('Complete each sentence with a word you have learned. The first letter and the number of letters are given.', () => ({ html: tron(W).map(w => { const c = w.ex[w.ex.length - 1], m = /<b>(.*?)<\/b>/.exec(c), goi = m[1].split(' ').map(x => x[0] + '…').join(' '), so = m[1].replace(/[^a-z]/gi, '').length; return `<p class="ln">${c.replace(m[0], go([m[1]]))} <span class="gy">${goi}, ${so} letters</span></p>`; }).join('') }))]);
    if (o.gram) { const k = x => Gr.filter(g => g.k === x); khoi('Grammar', [
      k('mcq').length && dau('Choose the correct answer.', () => ({ items: k('mcq').map(g => chon(g.q, g.o[g.a], g.o.filter((_, i) => i !== g.a))) })),
      k('wf').length && dau('Write the correct form of the word in brackets.', () => ({ html: k('wf').map(g => `<p class="ln">${g.q.replace(/_{3,}/, go(g.a))}</p>`).join('') })),
      k('err').length && dau('One word or phrase in each sentence is wrong. Write the correct form.', () => ({ html: k('err').map(g => `<p class="ln">${g.q} ${go(g.a)}</p>`).join('') }))].filter(Boolean)); }
    if (!n) throw Error('Choose at least one part.'); return { parts, cau, n };
  }
  async function goiTuVung(khung, T) { const h = khung.replace(/<script type="text\/plain" id="aud">[\s\S]*?<\/script>/, '').replace(/window\.TASK=(\{[\s\S]*?\});<\/script>/, () => 'window.TASK=' + JSON.stringify(T).replace(/</g, '\\u003c') + ';<\/script>'); return nenB64(h); }
  window.LQDPlayer = { layBai, deTuVung, goiTuVung, nenB64, docFile, docPdf, chuanBi, Phien, Thu, dangKy };
})();
