/* Đồng hồ của học sinh: đếm ngược hoặc đếm xuôi, kéo đi chỗ khác được, tắt lúc nào cũng được.
 * Khi đang làm bài, đồng hồ được gắn vào ngay trong trang bài (iframe), vì lúc bài toàn màn hình thì trình duyệt khoá mọi thứ nằm ngoài iframe.
 * Nằm trong shadow DOM nên không lẫn kiểu dáng với bài; bấm vào không tính là rời bài. */
window.LQDClock = (() => {
  const { C, P, L } = window.DUO, N = '#2B3A67', nho = { doc(k) { try { return JSON.parse(localStorage.getItem('lqd:' + k)); } catch (e) { return null; } }, ghi(k, v) { try { v ? localStorage.setItem('lqd:' + k, JSON.stringify(v)) : localStorage.removeItem('lqd:' + k); } catch (e) { } } };
  const HINH = '<svg viewBox="0 0 48 48" aria-hidden="true">' + C(24, 24, 22, '#FF8B3D') + P('M31 3.200A22 22 0 0 1 24 46Q43 27 31 3.200Z', '#E86F22') + C(24, 24, 15.5, '#fff') + L('M24 15V24L30 28', N, 4) + '</svg>';
  const hai = n => String(n).padStart(2, '0'), chu = g => { g = Math.max(0, g); const h = Math.floor(g / 3600); return (h ? h + ':' + hai(Math.floor(g / 60) % 60) : Math.floor(g / 60)) + ':' + hai(g % 60); };
  const CSS = `:host{all:initial;position:fixed;z-index:2147483000;display:block}:host([hidden]){display:none}@media print{:host{display:none}}*{box-sizing:border-box}#dh{--muc:#1F2A4A;--mo:#56607C;--nhat:#F4F6FA;--la:#2F6E4B;--la2:#E3F1E8;--cam:#B9470F;--do:#B3261E;--duong:#1F64A8;--r:8px;position:relative;color:var(--muc);font:400 16px/1.45 "Bricolage Grotesque",sans-serif;width:max-content;text-align:left}#dh button{font:inherit;border:0;cursor:pointer;color:inherit}#dh p{margin:0}
.dhn{display:flex;align-items:center;gap:8px;min-width:52px;height:52px;padding:4px;border-radius:26px;background:#fff;box-shadow:0 2px 10px rgba(31,42,74,.28);touch-action:none;user-select:none;-webkit-user-select:none}.dhn svg{width:44px;height:44px;display:block;flex:none;pointer-events:none}.dhn b{font-weight:800;font-size:20px;font-variant-numeric:tabular-nums;letter-spacing:-.01em;pointer-events:none}.dhn b:empty{display:none}#dh.chay .dhn{padding-right:16px}#dh.nghi .dhn b{color:var(--mo)}#dh.het .dhn{background:var(--cam);color:#fff}
#dh button:focus-visible{outline:3px solid var(--duong);outline-offset:2px}
.dhk{position:absolute;top:calc(100% + 10px);left:0;width:296px;background:#fff;border-radius:12px;padding:17.6px;box-shadow:0 6px 26px rgba(31,42,74,.3)}#dh.duoi .dhk{top:auto;bottom:calc(100% + 10px)}#dh.phai .dhk{left:auto;right:0}.dhk[hidden]{display:none}
.dht{display:grid;grid-template-columns:1fr 1fr;gap:4px;background:var(--nhat);border-radius:var(--r);padding:4px}#dh .dht button{background:none;border-radius:6px;min-height:40px;font-weight:700}#dh .dht [aria-pressed=true]{background:var(--muc);color:#fff}
.dhg{display:flex;align-items:center;justify-content:space-between;margin:17.6px 0 14.4px}.dhg p{text-align:center;color:var(--mo);line-height:1.1}.dhg p b{display:block;font-size:51.2px;line-height:1;font-weight:800;letter-spacing:-.03em;color:var(--muc);font-variant-numeric:tabular-nums}#dh .tron{width:48px;height:48px;border-radius:50%;background:var(--la2);color:var(--la);font-size:28.8px;font-weight:700;line-height:1}
.dhp{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}#dh .dhp button{min-height:44px;border-radius:var(--r);background:var(--nhat);font-weight:700;font-variant-numeric:tabular-nums}#dh .dhp [aria-pressed=true]{background:var(--la2);color:var(--la);box-shadow:inset 0 0 0 2px var(--la)}.dhm{margin:16px 0 0!important;line-height:1.45}
.dhc{display:flex;gap:8px;margin-top:16px}#dh .dhc button{flex:1;min-height:46px;border-radius:var(--r);font-weight:700;background:var(--nhat);white-space:nowrap}#dh .dhc .chinh{background:var(--la);color:#fff;flex:1.6}
.dhl{font-weight:600;color:var(--mo);text-align:center}.dhs{font-size:57.6px;line-height:1.05;font-weight:800;letter-spacing:-.03em;text-align:center;font-variant-numeric:tabular-nums}#dh .dhx{display:block;width:100%;min-height:44px;margin:8px 0 -8px;background:none;color:var(--do);font-weight:700}
.dhd{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`;
  let ai = '', S = null, mo = false, kieu = 'xuong', phut = 20, hen = 0, o = null, H = null, cua = null; const daNghe = new WeakSet();
  const qua = () => S.tich + (S.t0 ? Date.now() - S.t0 : 0), con = () => S.m === 'xuong' ? Math.ceil((S.d * 1000 - qua()) / 1000) : Math.floor(qua() / 1000), het = () => !!S && S.m === 'xuong' && con() <= 0;
  const luu = () => nho.ghi('dh:' + ai, S);
  function dung() {
    H = document.createElement('div'); H.id = 'dhg'; H.hidden = true; const g = H.attachShadow({ mode: 'open' }); g.innerHTML = '<style>' + CSS + '</style><div id="dh"></div>'; o = g.lastChild; o.innerHTML = `<button type="button" class="dhn" aria-expanded="false">${HINH}<b></b></button><div class="dhk" role="group" aria-label="Clock" hidden></div><span class="dhd" role="status"></span>`; ['click', 'mousedown', 'mouseup', 'pointerdown', 'pointerup', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(t => H.addEventListener(t, e => e.stopPropagation()));
    o.addEventListener('mousedown', e => e.preventDefault()); // giữ con trỏ ở lại trong bài
    const n = o.firstChild; let k = null;
    n.onpointerdown = e => { if (e.button) return; const r = o.getBoundingClientRect(); k = { x: e.clientX - r.left, y: e.clientY - r.top, x0: e.clientX, y0: e.clientY, keo: false }; n.setPointerCapture(e.pointerId); };
    n.onpointermove = e => { if (!k) return; if (!k.keo && Math.hypot(e.clientX - k.x0, e.clientY - k.y0) < 7) return; k.keo = true; if (mo) dong(); dat(e.clientX - k.x, e.clientY - k.y); };
    n.onpointerup = () => { if (k && k.keo) { const r = o.getBoundingClientRect(); nho.ghi('dhvt', [r.left / Math.max(1, cua.innerWidth - r.width), r.top / Math.max(1, cua.innerHeight - r.height)]); n.dataset.keo = 1; setTimeout(() => delete n.dataset.keo); } k = null; }; n.onpointercancel = () => { k = null; };
    n.onclick = () => { if (n.dataset.keo) return; mo ? dong() : moRa(); };
    o.onkeydown = e => { if (e.key === 'Escape' && mo) { e.stopPropagation(); dong(); n.focus(); } };
  }
  function gan(d) { // đặt vào trang web hoặc trang của bài
    cua = d.defaultView; if (H.parentNode !== d.documentElement) d.documentElement.append(H); if (daNghe.has(cua)) return; daNghe.add(cua); const w = cua;
    w.addEventListener('resize', () => { if (cua === w) cho(); });
  }
  function dat(x, y) { const r = o.firstChild.getBoundingClientRect(); x = Math.max(8, Math.min(cua.innerWidth - r.width - 8, x)); y = Math.max(8, Math.min(cua.innerHeight - r.height - 8, y)); H.style.left = x + 'px'; H.style.top = y + 'px'; o.classList.toggle('phai', x + r.width / 2 > cua.innerWidth / 2); o.classList.toggle('duoi', y + r.height / 2 > cua.innerHeight / 2); }
  function cho() { if (!H || H.hidden || !cua) return; const r = o.firstChild.getBoundingClientRect(), v = nho.doc('dhvt') || [1, .86]; dat(v[0] * (cua.innerWidth - r.width), v[1] * (cua.innerHeight - r.height)); }
  const dong = () => { mo = false; ve(); }, moRa = () => { mo = true; ve(); };
  const nut = (v, t, l = '') => `<button type="button" data-v="${v}" class="${l}">${t}</button>`;
  function ve() {
    const n = o.firstChild, k = n.nextSibling; n.setAttribute('aria-expanded', mo); k.hidden = !mo;
    if (mo) {
      k.innerHTML = !S ? `<div class="dht">${[['xuong', 'Countdown'], ['len', 'Stopwatch']].map(([a, t]) => `<button type="button" data-v="k-${a}" aria-pressed="${a === kieu}">${t}</button>`).join('')}</div>` + (kieu === 'xuong' ? `<div class="dhg">${nut('bot', '<span aria-hidden="true">−</span>', 'tron')}<p><b>${phut}</b> ${phut === 1 ? 'minute' : 'minutes'}</p>${nut('them', '<span aria-hidden="true">+</span>', 'tron')}</div><div class="dhp">${[5, 10, 20, 40, 60].map(p => `<button type="button" data-v="p-${p}" aria-pressed="${p === phut}">${p}</button>`).join('')}</div>` : '<p class="dhm">Counts up from zero, so you can see how long you take.</p>') + `<div class="dhc">${nut('chay', 'Start', 'chinh')}</div>`
        : `<p class="dhl">${het() ? 'Time’s up' : S.m === 'xuong' ? 'Time left' : 'Time spent'}</p><p class="dhs"></p><div class="dhc">${het() ? nut('nam', '5 more minutes', 'chinh') : nut('dung', S.t0 ? 'Pause' : 'Continue', 'chinh')}${nut('lai', 'Reset')}</div>${nut('tat', 'Turn off', 'dhx')}`;
      const b = k.querySelector('[data-v=bot]'); if (b) { b.setAttribute('aria-label', 'One minute less'); k.querySelector('[data-v=them]').setAttribute('aria-label', 'One minute more'); }
      k.querySelectorAll('[data-v]').forEach(x => x.onclick = () => bam(x.dataset.v));
    }
    nhip(); if (mo) { k.style.translate = ''; const r = k.getBoundingClientRect(), x = Math.max(8, Math.min(cua.innerWidth - r.width - 8, r.left)); if (x !== r.left) k.style.translate = x - r.left + 'px'; } // không để khung chọn tràn ra ngoài màn hình
  }
  function bam(v) {
    if (v[1] === '-') { if (v[0] === 'k') kieu = v.slice(2); else phut = +v.slice(2); } else if (v === 'bot') phut = Math.max(1, phut - 1); else if (v === 'them') phut = Math.min(180, phut + 1);
    else if (v === 'chay') { S = { m: kieu, d: phut * 60, t0: Date.now(), tich: 0 }; mo = false; } else if (v === 'dung') { if (S.t0) { S.tich = qua(); S.t0 = 0; } else S.t0 = Date.now(); }
    else if (v === 'nam') { S = { m: 'xuong', d: 300, t0: Date.now(), tich: 0 }; mo = false; } else if (v === 'lai') { S = null; } else if (v === 'tat') { S = null; mo = false; }
    luu(); const co = !!H.shadowRoot.activeElement; ve(); if (co) (o.querySelector(`[data-v="${v}"]`) || o.firstChild).focus();
  }
  let truoc = false;
  function nhip() {
    clearTimeout(hen); if (!H || H.hidden) return; const b = o.querySelector('.dhn b'), h = het(), t = S ? h ? 'Time’s up' : chu(con()) : '', dai = b.textContent.length; b.textContent = t; o.classList.toggle('chay', !!S); o.classList.toggle('het', h); o.classList.toggle('nghi', !!S && !S.t0 && !h);
    o.firstChild.setAttribute('aria-label', S ? 'Clock, ' + (h ? 'time’s up' : t) : 'Clock: count down or time yourself'); o.firstChild.title = S ? '' : 'Clock'; const s = o.querySelector('.dhs'); if (s && S) s.textContent = chu(con());
    if (h && !truoc) { truoc = true; if (S.t0) { S.tich = S.d * 1000; S.t0 = 0; luu(); } o.querySelector('.dhd').textContent = 'Time’s up'; if (mo) return ve(); } else if (!h && truoc) { truoc = false; o.querySelector('.dhd').textContent = ''; }
    if (t.length !== dai) cho(); if (S && S.t0) hen = setTimeout(nhip, 250);
  }
  return {
    // khung: iframe của bài đang mở; chưa tải xong hoặc không vào được thì tạm ẩn
    hien(ma, khung) {
      let d = document; if (khung) { d = null; try { const x = khung.contentDocument; if (x && x.body && x.readyState !== 'loading' && x.URL !== 'about:blank') d = x; } catch (e) { } } if (!d) return this.an();
      if (!H) dung(); if (ma !== ai) { ai = ma; S = nho.doc('dh:' + ai); mo = false; truoc = false; } gan(d); H.hidden = false; ve(); cho();
    },
    an() { if (!H || H.hidden) return; mo = false; clearTimeout(hen); ve(); H.hidden = true; }
  };
})();
