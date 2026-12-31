/* Sổ tay từ vựng: từ con đánh dấu trong bài đổ về đây, học lại bằng thẻ từ và ghép thẻ. app.js gọi window.LQDSoTay(cc).
 * Từ nằm ở máy (localStorage) nên mở ngay cả khi mạng chậm; thay đổi xếp hàng ở "cho" rồi gửi về Sheet, tab "Từ điển" và "Sổ từ vựng". */
window.LQDSoTay = cc => {
  'use strict';
  const { $, $$, esc, hop, chan, hoi, goi, bao, sl, thu, nho, dau, app } = cc, hai = n => String(n).padStart(2, '0');
  const iso = d => d.getFullYear() + '-' + hai(d.getMonth() + 1) + '-' + hai(d.getDate()), nay = () => iso(new Date()), sauNgay = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  // mức nhớ 0-6: mỗi lần nhớ đúng hẹn thì lên một mức và lâu gặp lại hơn
  const HEN = [0, 1, 3, 7, 14, 30, 60], cat = (t, n) => String(t ?? '').trim().slice(0, n);
  const maTu = t => { const s = cat(t.w, 120) + '|' + (cat(t.vi, 300) || cat(t.en, 400)) + '|' + cat(t.vd, 700); let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (a * 33 ^ c) >>> 0; b = (b * 31 + c) >>> 0; } return 'w' + a.toString(36) + b.toString(36); };
  let S = null, ai = '', hen = 0, dangGui = null, tam = {};
  const cua = () => cc.toi() ? cc.toi().ma : '', rong = () => ({ tu: [], cho: { them: [], bo: [], hoc: {}, ngay: {} }, ngay: {}, tai: 0 });
  function mo() { const m = cua(); if (S && ai === m) return S; ai = m; tam = {}; try { S = JSON.parse(nho.doc('so:' + m)) || rong(); } catch (e) { S = rong(); } S.ngay = S.ngay || {}; S.cho.ngay = S.cho.ngay || {}; return S; }
  const giu = () => nho.ghi('so:' + ai, JSON.stringify(S)), coCho = () => S.cho.them.length || S.cho.bo.length || Object.keys(S.cho.hoc).length || Object.keys(S.cho.ngay).length;
  const hinhCua = id => tam[id] || (tam[id] = nho.doc('hinh:' + id)), giuHinh = (id, h) => { tam[id] = h; try { nho.ghi('hinh:' + id, h); } catch (e) { } };
  const denHen = t => !t.n || t.n <= nay(), soHen = () => { if (!cua()) return 0; mo(); return S.tu.filter(denHen).length; };

  function guiSau(ms) { clearTimeout(hen); hen = setTimeout(() => dongBo().catch(() => { }), ms); }
  async function dongBo() { // gửi phần đang chờ; hỏng thì giữ lại, lần sau gửi tiếp
    if (dangGui) return dangGui; if (!cua() || !coCho()) return; mo(); const m = ai, g = S.cho; S.cho = rong().cho; S.dang = g; giu();
    dangGui = goi('luuTu', { them: g.them.map(t => ({ ...t, svg: hinhCua(maTu(t)) || '' })), bo: g.bo, hoc: Object.entries(g.hoc).map(([id, x]) => ({ id, ...x })), ngay: Object.entries(g.ngay || {}).map(([d, x]) => ({ d, ...x })) }).then(() => { if (ai === m) { delete S.dang; giu(); } }, e => { if (ai === m) { tra(); giu(); } throw e; }).finally(() => { dangGui = null; if (ai === m && coCho() && !S.dang) guiSau(4000); });
    return dangGui;
  }
  function tra() { const g = S.dang; if (!g) return; delete S.dang; const sauBo = new Set(S.cho.bo), sauThem = new Set(S.cho.them.map(maTu)); S.cho.them = g.them.filter(t => !sauBo.has(maTu(t)) && !sauThem.has(maTu(t))).concat(S.cho.them); S.cho.bo = g.bo.filter(id => !sauThem.has(id) && !sauBo.has(id)).concat(S.cho.bo); S.cho.hoc = { ...g.hoc, ...S.cho.hoc }; Object.entries(g.ngay || {}).forEach(([d, x]) => cong(S.cho.ngay, d, x.n, x.g)); }
  async function tai() { // lấy sổ từ máy chủ, để học trên máy nào cũng thấy đủ
    mo(); const m = ai; if (S.dang && !dangGui) tra(); await dongBo(); const r = await goi('soTay'); if (ai !== m) return false; if (coCho() || S.dang) return false; const cu = JSON.stringify([S.tu, S.ngay]); S.tu = r.tu.sort((a, b) => a.luc < b.luc ? 1 : -1); S.ngay = Object.fromEntries((r.ngay || []).map(x => [x.d, { n: x.n, g: x.g }])); S.tai = Date.now(); giu();
    const thieu = S.tu.filter(t => t.hinh && !hinhCua(t.id)).map(t => t.id); for (let i = 0; i < thieu.length; i += 60) { const h = await goi('hinhTu', { ids: thieu.slice(i, i + 60) }); if (ai !== m) return false; Object.entries(h.hinh).forEach(([id, x]) => giuHinh(id, x)); }
    return cu !== JSON.stringify([S.tu, S.ngay]) || thieu.length > 0;
  }
  function them(t, svg) {
    mo(); t = { w: cat(t.w, 120), ipa: cat(t.ipa, 120), pos: cat(t.pos, 40), vi: cat(t.vi, 300), en: cat(t.en, 400), vd: cat(t.vd, 700), ng: cat(t.ng, 160) }; const id = maTu(t); if (S.tu.some(x => x.id === id)) return id; if (svg) giuHinh(id, svg);
    S.tu.unshift({ ...t, id, hinh: svg ? 1 : 0, luc: new Date().toISOString(), h: 0, n: '', d: 0, s: 0 }); S.cho.bo = S.cho.bo.filter(x => x !== id); if (!S.cho.them.some(x => maTu(x) === id)) S.cho.them.push(t); giu(); guiSau(2500); return id;
  }
  function bo(id) { mo(); S.tu = S.tu.filter(x => x.id !== id); S.cho.them = S.cho.them.filter(x => maTu(x) !== id); delete S.cho.hoc[id]; if (!S.cho.bo.includes(id)) S.cho.bo.push(id); giu(); guiSau(2500); }
  // nhớ đúng hẹn: lên một mức. Ôn thêm khi chưa tới hẹn thì không lên. Quên: về đầu, mai gặp lại
  function ghiNho(id, nhoDuoc, daSai) {
    const t = S.tu.find(x => x.id === id); if (!t) return; if (nhoDuoc) { t.d++; if (!daSai && denHen(t)) { t.h = Math.min(6, t.h + 1); t.n = sauNgay(HEN[t.h]); } } else { t.s++; t.h = t.h > 3 ? 1 : 0; t.n = sauNgay(1); }
    S.cho.hoc[id] = { h: t.h, n: t.n, d: t.d, s: t.s }; ghiNgay(id); giu(); guiSau(6000);
  }
  // ngày nào có luyện thì ghi ngày đó: số từ khác nhau và số giây, mỗi lần trả lời tính nhiều nhất 60 giây
  const cong = (o, d, n, g) => { const x = o[d] = o[d] || { n: 0, g: 0 }; x.n += n; x.g += g; }; let mocLuc = 0;
  function ghiNgay(id) { const d = nay(), h = S.hn && S.hn.d === d ? S.hn : S.hn = { d, id: [] }, moi = h.id.includes(id) ? 0 : 1, l = Date.now(), g = Math.max(1, Math.min(60, Math.round((l - mocLuc) / 1000))); mocLuc = l; if (moi) h.id.push(id); cong(S.ngay, d, moi, g); cong(S.cho.ngay, d, moi, g); }
  function lichHoc() { // các ngày trong tháng này, ngày có học thì tô
    const t = nay().slice(0, 7), n = +nay().slice(8), so = new Date(+t.slice(0, 4), +t.slice(5), 0).getDate(), co = i => S.ngay[t + '-' + hai(i)], k = Array.from({ length: n }, (_, i) => co(i + 1)).filter(Boolean).length, dau1 = [...Object.keys(S.ngay), ...S.tu.map(x => iso(new Date(x.luc)))].sort()[0] || nay(); let lien = 0; const d = new Date(); if (!S.ngay[iso(d)]) d.setDate(d.getDate() - 1); while (S.ngay[iso(d)]) { lien++; d.setDate(d.getDate() - 1); }
    return `<section class="lhoc"><h2>Study days in ${new Date().toLocaleDateString('en-GB', { month: 'long' })}</h2><p class="mo">${k ? sl(k, 'day') + ' so far' + (lien > 1 ? ', ' + lien + ' days in a row' : '') : 'None yet'}. A day counts when you practise words on this page.${S.ngay[nay()] ? '' : ' You have not practised today.'}</p><ol>${Array.from({ length: so }, (_, i) => { const x = co(i + 1), v = i + 1 > n || t + '-' + hai(i + 1) < dau1; return `<li class="${x ? 'c' : v ? 'v' : ''}${i + 1 === n ? ' n' : ''}" aria-label="${i + 1}: ${x ? sl(x.n, 'word') : v ? 'nothing to show' : 'no practice'}"${x ? ` title="${sl(x.n, 'word')}"` : ''}>${i + 1}</li>`; }).join('')}</ol></section>`;
  }
  // chọn từ để ôn: tới hẹn trước, còn chỗ thì bốc thêm, từ càng thuộc càng ít gặp
  const tron = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
  function chonTu(k) {
    const hen1 = tron(S.tu.filter(denHen)).sort((a, b) => a.h - b.h || ((a.n || '0') < (b.n || '0') ? -1 : 1)).slice(0, k), con = S.tu.filter(t => !denHen(t)); while (hen1.length < k && con.length) { let x = Math.random() * con.reduce((a, t) => a + 1 / 2 ** t.h, 0), i = 0; while (i < con.length - 1 && (x -= 1 / 2 ** con[i].h) > 0) i++; hen1.push(con.splice(i, 1)[0]); } return tron(hen1);
  }

  /* ---------- hiển thị ---------- */
  const dam = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'), nghia = t => t.vi || t.en, vdHtml = (t, n = 2) => t.vd ? `<ul>${t.vd.split('\n').filter(Boolean).slice(0, n).map(x => `<li>${dam(x)}</li>`).join('')}</ul>` : '';
  const hinh = t => { const h = t.hinh && hinhCua(t.id); return h ? `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(/xmlns=/.test(h.slice(0, 400)) ? h : h.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'))}">` : ''; };
  const MUC = t => t.h >= 5 ? 'Known well' : t.h || t.d + t.s ? 'Learning' : 'New', khi = t => denHen(t) ? 'Review today' : (() => { const [y, m, d] = t.n.split('-').map(Number), k = Math.round((new Date(y, m - 1, d) - new Date(new Date().setHours(0, 0, 0, 0))) / 864e5); return k === 1 ? 'Review tomorrow' : 'Review in ' + k + ' days'; })();
  const vach = t => `<span class="mn" role="img" aria-label="Memory level ${t.h} of 6">${[1, 2, 3, 4, 5, 6].map(i => `<i${i <= t.h ? ' class="d"' : ''}></i>`).join('')}</span>`;
  const DAT = (() => { try { return { kieu: 'the', so: 10, gio: 0, ...JSON.parse(nho.doc('ontu') || '{}') }; } catch (e) { return { kieu: 'the', so: 10, gio: 0 }; } })(), giuDat = () => nho.ghi('ontu', JSON.stringify(DAT)); let loc = '', tim = '', dangOn = false;

  const trang = thu(async () => {
    if (!cc.toi()) { const r = await goi('trangHS'); cc.giuHS(r); } mo(); dangOn = false; ve(); $('#ra') || 0;
    if (Date.now() - S.tai > 15000 || coCho()) try { if (await tai() && cc.cho() === '#/tu' && !dangOn && !$('dialog')) { const y = scrollY, o = document.activeElement; if (!(o && o.id === 'timtu')) { ve(); scrollTo(0, y); } } } catch (e) { if (e.login) throw e; if (!S.tu.length) throw e; bao('You’re offline. Your notebook still works, and changes are sent later.', 1); }
  });
  const locDs = () => { const kd = cc.kd, q = kd(tim.trim()); return S.tu.filter(t => (!loc || (loc === 'hen' ? denHen(t) : loc === 'thuoc' ? t.h >= 5 : t.h < 5)) && (!q || kd(t.w + ' ' + t.vi + ' ' + t.en + ' ' + t.ng).includes(q))); };
  function ve() {
    const n = S.tu.length, hn = S.tu.filter(denHen).length, thuoc = S.tu.filter(t => t.h >= 5).length, toiDa = Math.max(1, n); DAT.so = Math.max(1, DAT.so);
    app.innerHTML = dau('tu') + `<main class="than so"><div class="hang"><h1>Word notebook</h1><button class="nut nhe day" id="tumoi">Add a word</button></div>` + (!n ? `<div class="trong">${cc.hinhSo()}<div><p><b>No words here yet.</b></p><p style="margin-top:.4rem">Open a task and choose <b>Save words</b> at the top. Pick the words you want to learn again, and they will be here with their picture, meaning and examples.</p></div></div>` : `<p class="mo" style="margin-top:.4rem">${sl(n, 'word')}, ${hn ? hn + ' to review today' : 'nothing to review today'}${thuoc ? ', ' + thuoc + ' known well' : ''}</p>
<form class="on" id="on"><fieldset><legend>Practise with</legend><div class="kieu"><label><input type="radio" name="kieu" value="the"${DAT.kieu === 'the' ? ' checked' : ''}><span>${cc.icThe}<b>Flip cards</b><small>See the word, say the meaning, then turn the card.</small></span></label><label><input type="radio" name="kieu" value="ghep"${DAT.kieu === 'ghep' ? ' checked' : ''}><span>${cc.icGhep}<b>Matching</b><small>Pair each word with its meaning until the grid is empty.</small></span></label></div></fieldset>
<div class="tuy"><fieldset><legend>Number of words</legend><div class="dem"><button type="button" data-c="-5" aria-label="Fewer words">−</button><input name="so" type="number" inputmode="numeric" min="1" max="${toiDa}" value="${Math.min(DAT.so, toiDa)}" aria-label="Number of words"><button type="button" data-c="5" aria-label="More words">+</button><button type="button" class="lk" data-het="1">All ${n}</button></div></fieldset><fieldset><legend>Time</legend><div class="cm2"><label><input type="radio" name="gio" value="0"${DAT.gio ? '' : ' checked'}><span>Untimed</span></label><label><input type="radio" name="gio" value="1"${DAT.gio ? ' checked' : ''}><span>Timed</span></label></div></fieldset><label class="giay1">Seconds for each card<select name="giay">${[5, 10, 15, 20].map(x => `<option${(DAT.giay || 10) === x ? ' selected' : ''}>${x}</option>`).join('')}</select></label><button class="nut">Start</button></div><p class="mo">Words you know come back less and less often: after 1 day, then 3, 7, 14, 30 and 60 days. Words you forget come back tomorrow.</p></form>
${lichHoc()}
<div class="hang" style="margin-top:2.6rem"><div class="tab" role="group" aria-label="Show" style="margin:0;flex-wrap:wrap">${[['', 'All', n], ['hen', 'Review today', hn], ['hoc', 'Learning', n - thuoc], ['thuoc', 'Known well', thuoc]].map(([k, t, x]) => `<button data-loc="${k}" aria-pressed="${k === loc}">${t} <b>${x}</b></button>`).join('')}</div><input id="timtu" type="search" class="day" placeholder="Find a word" aria-label="Find a word" value="${esc(tim)}"></div><div id="dstu"></div>`) + '</main>';
    $('#ra').onclick = cc.ra; cc.ganDau(); $('#tumoi').onclick = tuMoi; if (!n) return; veDs();
    $$('[data-loc]').forEach(b => b.onclick = () => { loc = b.dataset.loc; $$('[data-loc]').forEach(x => x.setAttribute('aria-pressed', x === b)); veDs(); }); $('#timtu').oninput = e => { tim = e.target.value; veDs(); };
    const f = $('#on'), giay = () => { $('.giay1', f).hidden = !(+f.gio.value && f.kieu.value === 'the'); }, kep = v => Math.max(1, Math.min(toiDa, Math.round(+v) || 1)); f.onchange = giay; giay(); $$('[data-c]', f).forEach(b => b.onclick = () => { const v = +f.so.value || 0, c = +b.dataset.c; f.so.value = kep(c > 0 ? Math.floor(v / 5) * 5 + 5 : Math.ceil(v / 5) * 5 - 5); }); $('[data-het]', f).onclick = () => { f.so.value = n; };
    f.onsubmit = e => { e.preventDefault(); DAT.kieu = f.kieu.value; DAT.gio = +f.gio.value; DAT.giay = +f.giay.value; DAT.so = kep(f.so.value); giuDat(); if (DAT.kieu === 'ghep' && n < 2) return bao('Matching needs at least 2 words.', 1); batDau(chonTu(DAT.so)); };
  }
  function veDs() {
    const ds = locDs(); $('#dstu').innerHTML = ds.length ? `<ul class="tds">${ds.map(t => `<li>${hinh(t) || '<span class="kh0"></span>'}<div><h3>${esc(t.w)}</h3><p class="ipa mo">${esc([t.ipa, t.pos].filter(Boolean).join(' '))}</p><p class="ngh"${t.vi ? ' lang="vi"' : ''}>${esc(nghia(t))}</p>${t.vi && t.en ? `<p class="mo">${esc(t.en)}</p>` : ''}${vdHtml(t)}<div class="cd">${vach(t)}<span class="mo">${MUC(t)}. ${khi(t)}</span>${cc.camb(t.w)}<button class="lk" data-bo="${t.id}" aria-label="Remove ${esc(t.w)}">Remove</button></div></div></li>`).join('')}</ul>` : `<p class="trong">${tim ? 'No word matches your search.' : loc === 'hen' ? 'Nothing to review today. You can still practise any words you like.' : 'No words here yet.'}</p>`;
    $$('[data-bo]').forEach(b => b.onclick = async () => { const t = S.tu.find(x => x.id === b.dataset.bo); if (t && await hoi(`Remove “${t.w}” from your notebook?`, 'Remove')) { bo(t.id); ve(); } });
  }
  const tuMoi = () => hop(`<h2>Add a word</h2><div class="o"><label>Word or phrase<input name="w" maxlength="120" required autocomplete="off"></label><label>Meaning in Vietnamese<input name="vi" maxlength="300" required autocomplete="off" lang="vi"></label><label>Example <span class="g">(optional)</span><textarea name="vd" rows="2" maxlength="700"></textarea></label></div>${chan('Add word')}`, f => { const w = f.w.value.trim(), vi = f.vi.value.trim(); if (!w || !vi) throw Error('Enter the word and its meaning.'); them({ w, vi, vd: f.vd.value.trim(), ng: 'Added by me' }); setTimeout(ve); });

  /* ---------- luyện tập ---------- */
  const khungOn = than => { app.innerHTML = `<main class="luyen">${than}</main>`; scrollTo(0, 0); }, phut = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + hai(s % 60); };
  let dungOn = () => { };
  function batDau(ds) { if (!ds.length) return; dungOn(); dangOn = true; mocLuc = Date.now(); DAT.kieu === 'ghep' && ds.length > 1 ? onGhep(ds) : onThe(ds); }
  const thoatOn = () => { dungOn(); dangOn = false; dongBo().catch(() => { }); ve(); };
  function onThe(ds) {
    const hang = [...ds], sai = new Set(), nhoL = new Set(), tong = ds.length, dem = DAT.gio ? DAT.giay * 1000 : 0; let t, lat = false, hg = 0, hetGio = false, bd = Date.now(); const phim = e => { if ($('dialog') || e.target.matches && e.target.matches('input,textarea')) return; if (e.key === ' ' || e.key === 'Enter') { if (e.target.closest && e.target.closest('button')) return; e.preventDefault(); if (!lat) mat2(); } else if (lat && !hetGio && e.key === 'ArrowLeft') tra1(false); else if (lat && !hetGio && e.key === 'ArrowRight') tra1(true); else if (e.key === 'Escape') thoatOn(); };
    document.addEventListener('keydown', phim); dungOn = () => { clearTimeout(hg); document.removeEventListener('keydown', phim); dungOn = () => { }; };
    const mat1 = () => {
      t = hang[0]; lat = hetGio = false; khungOn(`<div class="tl0"><button class="nut nhe" id="thoi">Stop</button><progress max="${tong}" value="${nhoL.size}" aria-label="Words finished"></progress><span class="so">${nhoL.size} of ${tong}</span></div><button class="tthe" id="lat" aria-label="${esc(t.w)}. Show the meaning"><span class="mtr"><b>${esc(t.w)}</b><i class="ipa">${esc([t.ipa, t.pos].filter(Boolean).join(' '))}</i></span></button>${dem ? '<div class="tdem"><i></i></div>' : ''}<div class="nutt"><button class="nut" id="xemn">Show the meaning</button></div>`);
      $('#thoi').onclick = thoatOn; $('#lat').onclick = $('#xemn').onclick = () => mat2(); $('#lat').focus({ preventScroll: true }); if (dem) { $('.tdem i').animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: dem, fill: 'forwards' }); hg = setTimeout(() => { hetGio = true; mat2(); }, dem); }
    }, mat2 = () => {
      if (lat) return; lat = true; clearTimeout(hg); const o = $('#lat'); o.classList.add('sau'); o.setAttribute('aria-label', t.w + ': ' + nghia(t)); o.innerHTML = `<span class="msau">${hinh(t)}<span><b>${esc(t.w)}</b><em${t.vi ? ' lang="vi"' : ''}>${esc(nghia(t))}</em>${t.vi && t.en ? `<i class="en">${esc(t.en)}</i>` : ''}${vdHtml(t)}</span></span>`; $('.tdem')?.remove();
      $('.nutt').innerHTML = hetGio ? '<p>Time is up. You will see this word again.</p><button class="nut" id="tiep">Next</button>' : '<button class="nut nhe" id="chua">Still learning</button><button class="nut" id="nhor">I knew it</button>'; if (hetGio) { ($('#tiep').onclick = () => tra1(false)); $('#tiep').focus(); } else { $('#chua').onclick = () => tra1(false); $('#nhor').onclick = () => tra1(true); }
    }, tra1 = ok => { hang.shift(); ghiNho(t.id, ok, sai.has(t.id)); if (ok) nhoL.add(t.id); else { sai.add(t.id); hang.splice(Math.min(3, hang.length), 0, t); } hang.length ? mat1() : xong(ds, sai, Date.now() - bd); };
    mat1();
  }
  function onGhep(ds) {
    const sai = new Set(), con = [...ds], bd = Date.now(); let xongT = 0, dh = 0; dungOn = () => { clearInterval(dh); document.removeEventListener('keydown', phim); dungOn = () => { }; }; const phim = e => { if (e.key === 'Escape') thoatOn(); }; document.addEventListener('keydown', phim);
    const vong = () => {
      let k = Math.min(6, con.length); if (con.length - k === 1) k = con.length > 6 ? 5 : k; const p = con.splice(0, k), the = tron(p.flatMap(t => [{ t, m: 0 }, { t, m: 1 }])); let chon = null, het = 0;
      khungOn(`<div class="tl0"><button class="nut nhe" id="thoi">Stop</button><progress max="${ds.length}" value="${xongT}" aria-label="Pairs matched"></progress><span class="so">${xongT} of ${ds.length}</span>${DAT.gio ? '<b class="so dhg" id="dhg">0:00</b>' : ''}</div><p class="gy">Choose a word and its meaning.</p><div class="luoi">${the.map((x, i) => `<button data-i="${i}" class="${x.m ? 'n' : 'w'}"${x.m && x.t.vi ? ' lang="vi"' : ''} aria-pressed="false">${esc(x.m ? nghia(x.t) : x.t.w)}</button>`).join('')}</div>`);
      $('#thoi').onclick = thoatOn; const N = $$('.luoi button'); if (DAT.gio) { const v = () => { const o = $('#dhg'); if (o) o.textContent = phut(Date.now() - bd); }; v(); clearInterval(dh); dh = setInterval(v, 500); }
      N.forEach((b, i) => b.onclick = () => {
        if (chon === null) { chon = i; b.setAttribute('aria-pressed', 'true'); return; } const a = the[chon], c = the[i], A = N[chon]; if (chon === i) { b.setAttribute('aria-pressed', 'false'); chon = null; return; } if (a.m === c.m) { A.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-pressed', 'true'); chon = i; return; }
        chon = null; A.setAttribute('aria-pressed', 'false'); const w = a.m ? c : a, g = a.m ? a : c;
        if (w.t === g.t || nghia(w.t) === nghia(g.t)) { if (w.t !== g.t) { const x = the.find(y => y.t === w.t && y.m), z = the.indexOf(x);[the[z].t, g.t] = [g.t, the[z].t]; } [A, b].forEach(x => { x.classList.add('het'); x.disabled = true; }); ghiNho(w.t.id, true, sai.has(w.t.id)); xongT++; $('progress').value = xongT; $('.tl0 .so').textContent = `${xongT} of ${ds.length}`; if (++het === p.length) setTimeout(() => { if (dangOn) con.length ? vong() : xong(ds, sai, Date.now() - bd); }, 420); }
        else { if (!sai.has(w.t.id)) ghiNho(w.t.id, false); sai.add(w.t.id);[A, b].forEach(x => { x.classList.remove('nham'); void x.offsetWidth; x.classList.add('nham'); setTimeout(() => x.classList.remove('nham'), 500); }); }
      });
    }; vong();
  }
  function xong(ds, sai, ms) { setTimeout(() => dongBo().then(() => cc.onXong && cc.onXong()).catch(() => { }), 300);
    dungOn(); dongBo().catch(() => { }); const hoc = ds.filter(t => sai.has(t.id)), k = ds.length - hoc.length; let ky = ''; if (DAT.gio && DAT.kieu === 'ghep') { const kh = 'ky' + ds.length, cu = +DAT[kh] || 0; ky = !cu ? '' : ms < cu ? ' That is your fastest time for ' + ds.length + ' words.' : ' Your fastest is ' + phut(cu) + '.'; if (!cu || ms < cu) { DAT[kh] = ms; giuDat(); } }
    khungOn(`<div class="kqo"><h1>${k === ds.length ? 'You knew every word' : `You knew ${k} of ${ds.length} words`}</h1>${DAT.gio ? `<p>Time: ${phut(ms)}.${ky}</p>` : ''}${hoc.length ? `<h2>Learn these again</h2><ul class="lai">${hoc.map(t => `<li><b>${esc(t.w)}</b> <span${t.vi ? ' lang="vi"' : ''}>${esc(nghia(t))}</span></li>`).join('')}</ul>` : ''}<div class="hang" style="margin-top:1.8rem">${hoc.length ? '<button class="nut" id="lai1">Practise these again</button>' : ''}<button class="nut ${hoc.length ? 'nhe' : ''}" id="ve1">Back to my notebook</button></div></div>`); if (hoc.length) $('#lai1').onclick = () => batDau(tron(hoc.map(t => S.tu.find(x => x.id === t.id)).filter(Boolean))); $('#ve1').onclick = thoatOn; $('.kqo button').focus();
  }
  addEventListener('pagehide', () => { if (S && !dangGui && coCho() && cua()) giu(); }); addEventListener('online', () => { if (cua()) guiSau(1000); });

  /* ---------- bài tập gọi: hỏi từ nào đã có trong sổ, thêm hoặc bỏ một từ ---------- */
  const tuBai = (d, tenBai) => { mo(); const ma = t => maTu(t), co = () => { const c = new Set(S.tu.map(x => x.id)); return (d.ds || []).map(t => c.has(ma(t))); }; if (d.them) d.them.forEach(t => them({ ...t, ng: t.tra ? 'Dictionary: ' + tenBai : tenBai }, t.svg)); if (d.bo) d.bo.forEach(t => bo(ma(t))); return { co: co(), so: S.tu.length }; };
  return { trang, tuBai, soHen, dongBo: () => { if (cua()) { mo(); if (S.dang && !dangGui) { tra(); giu(); } if (coCho()) guiSau(3000); } }, roi: () => { dungOn(); dangOn = false; }, dangOn: () => dangOn, _: { maTu, chonTu, ghiNho, S: () => mo() } };
};
