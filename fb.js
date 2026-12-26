/* Đường nhanh: đọc bản sao ở Firebase thay vì gọi Google. Trả null hoặc báo lỗi thì app.js tự đi đường cũ. */
(() => {
  const F = window.LQD_FB; if (!F || !F.key || !F.db || !window.LQD_API) return;
  const DB = F.db.replace(/\/+$/, ''), ID = F.auth || 'https://identitytoolkit.googleapis.com/v1', TK = F.token || 'https://securetoken.googleapis.com/v1';
  const kho = { doc(k) { try { return localStorage.getItem('lqd:' + k) || ''; } catch (e) { return ''; } }, ghi(k, v) { try { v ? localStorage.setItem('lqd:' + k, v) : localStorage.removeItem('lqd:' + k); } catch (e) { } } };
  const khoa = m => String(m).trim().toLowerCase().replace(/\./g, '+'), nhan = (t, o, ms = 7000) => { const a = new AbortController(), h = setTimeout(() => a.abort(), ms); return fetch(t, { ...o, signal: a.signal }).finally(() => clearTimeout(h)); };
  let toi = null, trang = null, lan0 = null; try { toi = JSON.parse(kho.doc('fb')); } catch (e) { } // {u, vai, id, het, lam}
  const giu = t => { toi = t; kho.ghi('fb', t ? JSON.stringify(t) : ''); };
  async function the() { // mã vào Firebase sống 1 giờ, hết thì xin mã mới
    if (!toi) return null; if (toi.het > Date.now() + 60000) return toi.id;
    return lan0 = lan0 || (async () => { const t0 = toi, r = await nhan(TK + '/token?key=' + F.key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(toi.lam) }), j = await r.json(); if (toi !== t0) return toi && toi.id; if (!r.ok) { if (r.status === 400) giu(null); return null; } giu({ ...toi, id: j.id_token, lam: j.refresh_token, het: Date.now() + j.expires_in * 1000 }); return toi.id; })().finally(() => { lan0 = null; });
  }
  const url = (d, t) => DB + '/' + d.split('/').map(encodeURIComponent).join('/') + '.json?auth=' + encodeURIComponent(t);
  async function lay(d) { const t = await the(); if (!t) throw Error('fb'); const r = await nhan(url(d, t)); if (!r.ok) throw Error('fb ' + r.status); return r.json(); }
  async function ghi(d) { const t = await the(); if (!t) throw Error('fb'); const r = await nhan(url('', t) + '&print=silent', { method: 'PATCH', body: JSON.stringify(d) }); if (!r.ok) throw Error('fb ' + r.status); }
  async function vao(email, mk, vai, u) {
    const r = await nhan(ID + '/accounts:signInWithPassword?key=' + F.key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'lqd-' + mk, returnSecureToken: true }) }), j = await r.json();
    if (!r.ok) return false; giu({ u, vai, id: j.idToken, lam: j.refreshToken, het: Date.now() + j.expiresIn * 1000 }); return true;
  }
  const la = vai => toi && toi.vai === vai;
  // ghép trang của em với phần đang làm dở mà em vừa ghi
  async function trangHS(moi) {
    const u = toi.u, [t, d] = await Promise.all([lay('trang/' + u), lay('dang/' + u)]); if (!t) return null; const r = JSON.parse(t); if (!moi) { let p = ''; try { p = JSON.parse(atob(kho.doc('the').split('.')[0].replace(/-/g, '+').replace(/_/g, '/'))).p; } catch (e) { } if (p !== r.toi.mkB) return null; } // mật khẩu đã đổi ở máy khác: để máy chủ bắt đăng nhập lại
    const D = d || {}, nay = Date.now();
    r.bai.forEach(b => { const x = D[b.giao]; b.dang = b.vaoRoi = !!x; b.tienDo = x && x.tienDo || ''; if (!b.cao && x && x.cao && b.kin) { Object.assign(b, b.kin); b.cao = true; } b.dong = !!b.khoa && !!b.han && nay > new Date(b.han).getTime(); });
    let a = null; try { a = JSON.parse(kho.doc('anh')); } catch (e) { } if (r.toi.anhB) { if (!a || a.b !== r.toi.anhB) { a = { b: r.toi.anhB, d: await lay('anh/' + u) || '' }; kho.ghi('anh', JSON.stringify(a)); } r.toi.anh = a.d; }
    trang = r; return r;
  }
  const loi = m => Object.assign(Error(m), { may: 1 }), N = {
    async vaoHS(o) { const u = khoa(o.ma); if (!await vao(u + '@hs.lequangdo.com', String(o.pin).trim(), 'hs', u)) return null; const [t, r] = await Promise.all([lay('the/' + u), trangHS(1)]); return t && r ? { the: t, trang: r } : null; },
    async vaoThay(o) { if (!await vao(khoa(o.ten) + '@gv.lequangdo.com', o.mk, 'thay', khoa(o.ten))) return null; const [t, r] = await Promise.all([lay('thay/the'), N.trangThay()]); return t && r ? { the: t, trang: r } : null; },
    trangHS: () => la('hs') ? trangHS() : null,
    async moBai({ giao, pin }) {
      if (!la('hs') || pin) return null; const b = ((trang || {}).bai || []).find(x => x.giao === giao); if (!b || b.lop || !b.mo) return null; const p = '/' + toi.u + '/' + giao, [t, d, l] = await Promise.all([lay('trang/' + toi.u), lay('dang' + p), lay('luu' + p)]);
      const m = JSON.parse(t).bai.find(x => x.giao === giao); if (!m) return null; if (m.thu) throw loi('This work was collected. Thầy Độ can open it again for you.'); if (m.khoa && m.han && Date.now() > new Date(m.han).getTime() && !(m.test && m.lanM)) throw loi('This task closed at the deadline. Message Thầy Độ if you need it reopened.');
      return { bai: m.mo, lop: false, luu: l || '', luc: d ? d.luc : '', giay: d ? +d.giay || 0 : 0, roi: d ? +d.roi || 0 : 0, lan: m.lanM };
    },
    async luuDo(o) {
      if (!la('hs')) return null; const b = ((trang || {}).bai || []).find(x => x.giao === o.giao); if (!b) return null; const u = toi.u, a = 'dang/' + u + '/' + o.giao + '/', d = { [a + 'ma']: trang.toi.ma, [a + 'luc']: new Date().toISOString(), [a + 'giay']: +o.giay || 0, [a + 'roi']: +o.roi || 0 }; let s = {}; try { s = JSON.parse(o.luu) || {}; } catch (e) { }
      if (o.tienDo) d[a + 'tienDo'] = JSON.stringify(o.tienDo).slice(0, 8000); if (o.luu) { if (o.luu.length > 48000) return null; d['luu/' + u + '/' + o.giao] = o.luu; } const cao = s.cao && !b.cao; if (s.cao) d[a + 'cao'] = 1;
      if (b.lop) { const x = s.ans || {}, t = 'tt/' + o.giao + '/' + u + '/'; Object.assign(d, { [t + 't1']: +s.t1 || 0, [t + 'lam']: Object.values(x).filter(v => String(v).trim()).length, [t + 'chu']: s.essay ? s.essay.trim().split(/\s+/).length : 0, [t + 'roi']: (s.xs || []).length }); }
      await ghi(d); if (cao) { b.cao = true; window.LQDFB.goiGoc('capNhat').catch(() => { }); } if (!b.lop) return {}; const p = await lay('phong/' + o.giao) || {}; return { dong: !!p.dong, phut: +p.phut || 0 };
    },
    async trangThay() { if (!la('thay')) return null; const [t, d] = await Promise.all([lay('thay/trang'), lay('dang')]); if (!t) return null; const r = JSON.parse(t); r.dang = Object.values(d || {}).flatMap(x => Object.entries(x).map(([g, y]) => ({ ma: y.ma, giao: g, luc: y.luc, trangThai: y.trangThai || 'đang làm', tienDo: y.tienDo || '' }))); return r; },
    async anhHS() { if (!la('thay')) return null; const a = await lay('anh') || {}; const K = await lay('thay/trang'); return { anh: Object.fromEntries(JSON.parse(K).hs.filter(h => a[khoa(h.ma)]).map(h => [h.ma, a[khoa(h.ma)]])) }; },
    async phongThi({ id, K }) { // phòng thi đang mở thì theo dõi thẳng; đã kết thúc thì để Google thu bài
      if (!la('thay') || !K) return null; const [p, t] = await Promise.all([lay('phong/' + id), lay('tt/' + id)]); if (!p || p.dong) return null; const g = K.giao.find(x => x.id === id), b = K.bai.find(x => x.id === (g || {}).bai); if (!g) return null; const c = g.cho.split(','), T = t || {};
      return { dong: '', pin: String(g.pin), phut: p.phutB, soCau: +(b || {}).soCau || 0, nhanh: 1, hs: K.hs.filter(h => c.includes('n:' + h.nhom) || c.includes('s:' + h.ma)).map(h => { const x = T[khoa(h.ma)] || {}; return { ma: h.ma, ten: h.ten, vao: !!x.vao, t1: +x.t1 || 0, lam: +x.lam || 0, chu: +x.chu || 0, roi: +x.roi || 0, nop: x.nop ? { ...x.nop, thu: !!x.nop.thu } : null }; }) };
    }
  };
  window.LQDFB = { N, co: () => !!toi, vaoLai: (ma, mk) => { const u = khoa(ma); return vao(u + '@hs.lequangdo.com', mk, 'hs', u).catch(() => false); }, ra() { giu(null); trang = null; kho.ghi('anh', ''); }, goiGoc: null };
})();
