/* Thú cưng và nông trại của học sinh. app.js gọi window.LQDNongTrai(cc). Cần nongtrai.css và phần máy chủ NongTrai.gs; chưa cài máy chủ thì web tự ẩn mọi thứ ở đây.
 * Ba phần: lõi luật chơi (giống hệt trong NongTrai.gs), hình vẽ, giao diện. */
window.LQDNongTrai = cc => {
'use strict';
/* LÕI LUẬT CHƠI. Đoạn này nằm y hệt ở nongtrai.js (trình duyệt) và NongTrai.gs (máy chủ): em bấm thì máy em tính ngay, máy chủ tính lại từ đầu rồi mới ghi. Sửa thì sửa cả hai nơi.
 * Mỗi em là một s: sp loài, m màu, nm tên, g điểm lớn, h sức khoẻ, c sạch, tong xu học được, them xu cộng trừ trong trò chơi (ví = tong + them),
 * dat số hàng đất, o 36 ô [{k cây, a ngày đã tưới, r ngày khô, w hôm nay tưới rồi, s có sâu, c ngày chín}], hat hạt giống, kho cây đã hái [{k, d}], co đồ đã mua, mac đồ đang mặc, nuoc giọt nước. */
var NTL = (function () {
  // [giá hạt, số ngày tưới, là hoa, hiếm, không bán hạt]
  var CAY = { sun: [16, 7, 1], tulip: [20, 8, 1], peach: [80, 21, 1], carrot: [12, 6], tomato: [24, 9], straw: [28, 10], pump: [40, 14], blue: [120, 12, 1, 1], orchid: [160, 15, 1, 1], rain: [120, 12, 1, 1, 1], gold: [200, 20, 0, 1, 1] };
  var AN = { bowl: [5, 8], milk: [8, 12], fish: [12, 18], pho: [20, 30] }; // [giá, sức khoẻ]
  var DO = { scarf: ['neck', 60], beanie: ['hat', 80], round: ['face', 90], tee: ['top', 100], nonla: ['hat', 120], sun: ['face', 120], fleece: ['top', 140], hoodie: ['top', 150], rain: ['top', 150], phones: ['hat', 180], tet: ['top', 250], grad: ['hat', 300], crown: ['hat', 400] };
  var VUON = { ball: 40, crow: 120, lamp: 150, pond: 200 }, SPA = [[15, 0, 0], [25, 6, 0], [40, 12, 3]], DAT = [0, 0, 0, 80, 120, 160], MOC = [0, 100, 300, 700], LUOT = 5;
  var MAU = { dog: 5, cat: 5, dino: 5 };
  function ngayMs(d) { return Date.parse(d + 'T00:00:00Z'); }
  function sau(d, n) { return new Date(ngayMs(d) + n * 864e5).toISOString().slice(0, 10); }
  function cach(a, b) { return Math.round((ngayMs(b) - ngayMs(a)) / 864e5); }
  function ban(k) { return Math.round(CAY[k][0] * (CAY[k][3] ? 1.5 : 1.25)); }
  function chin(p) { return p.a >= CAY[p.k][1]; }
  function heo(p) { return (p.r || 0) >= 2; }
  function hai1(p) { return chin(p) && !heo(p) && !p.s; }
  function vi(s) { return (s.tong || 0) + (s.them || 0); }
  function co(g) { var i = 0; while (i < 3 && g >= MOC[i + 1]) i++; return i; }
  function khoe(s, n) { var t = s.no ? 45 : 100; if (s.h < t) s.h = Math.min(t, s.h + n); }
  function gia(b, ng) { return cach(b.d, ng) <= 3 ? ban(b.k) : Math.floor(CAY[b.k][0] / 2); }
  function bam(t) { var a = 5381; for (var i = 0; i < t.length; i++) a = (a * 33 ^ t.charCodeAt(i)) >>> 0; return a; }
  function them(o, k, n) { o[k] = (o[k] || 0) + n; if (!o[k]) delete o[k]; }
  function moi(ng) { var o = []; for (var i = 0; i < 36; i++) o.push(0); return { v: 1, sp: '', m: 0, nm: '', g: 0, h: 80, c: 90, tong: 0, them: 0, ngay: ng, tao: ng, dat: 3, o: o, hat: { carrot: 4, sun: 2, tulip: 2 }, kho: [], co: ['ball'], mac: {}, nuoc: 20, lo: 0, gd: ng, gn: LUOT, yeu: 0, bong: 0, hop: [], tin: [], no: 0, hut: 0, b: [], q: [], tu: [] }; }
  // qua ngày: f.hoc {ngày: 1} các ngày có ôn từ, f.so số từ trong sổ, f.nghi đang tạm dừng
  function qua(s, ng, f) {
    var n = 0; if (s.ngay < sau(ng, -60)) s.ngay = sau(ng, -60);
    while (s.ngay < ng) {
      var d = s.ngay, m = sau(d, 1), sau4 = 0, bat = -1; s.ngay = m; n++; if (f.nghi) continue;
      s.h = Math.max(8, s.h - 4 - (f.so && !f.hoc[d] ? 3 : 0)); if (s.bong > 0) s.bong--; else s.c = Math.max(0, s.c - 14);
      s.o.forEach(function (p) { if (!p) return; if (p.w) { if (!p.s && !chin(p)) { p.a++; if (chin(p)) p.c = m; } p.r = 0; } else p.r = (p.r || 0) + 1; p.w = 0; if (p.s) sau4++; });
      // mỗi ngày thêm nhiều nhất một con sâu, cả vườn nhiều nhất bốn; có bù nhìn thì năm ngày mới có một con
      if (sau4 < 4 && (s.co.indexOf('crow') < 0 || bam(d) % 5 === 0)) { var ds = []; s.o.forEach(function (p, i) { if (p && !p.s) ds.push(i); }); if (ds.length) { bat = ds[bam(m + s.nm + s.tao) % ds.length]; s.o[bat].s = 1; } }
    }
    if (s.gd !== ng) { s.gd = ng; s.gn = LUOT; } return n;
  }
  function tra(s, n) { if (vi(s) < n) return false; s.them -= n; return true; }
  // một việc của em trong vườn nhà mình. Trả '' là được, có chữ là không làm được
  function lam(s, a, ng) {
    var v = a[0], x = a[1], p = s.o[x], c, i;
    if (v === 'gieo') { if (!CAY[a[2]] || !(x >= 0 && x < s.dat * 6) || p || !(s.hat[a[2]] > 0)) return 'gieo'; them(s.hat, a[2], -1); s.o[x] = { k: a[2], a: 0 }; return ''; }
    if (v === 'tuoi') { if (!p || p.w || s.nuoc < 1) return 'nuoc'; s.nuoc--; p.w = 1; p.r = 0; return ''; }
    if (v === 'sau') { if (!p || !p.s) return 'sau'; p.s = 0; return ''; }
    if (v === 'hai') { if (!p || !hai1(p)) return 'hai'; s.kho.push({ k: p.k, d: ng }); s.o[x] = 0; return ''; }
    if (v === 'ban') { if (!s.kho.length) return 'ban'; s.kho.forEach(function (b) { s.them += gia(b, ng); }); s.kho = []; return ''; }
    if (v === 'lo' || v === 'anrau') { for (i = 0; i < s.kho.length && s.kho[i].k !== x; i++); if (i >= s.kho.length || !CAY[x] || !!CAY[x][2] !== (v === 'lo')) return 'kho'; if (v === 'anrau') { if (s.h >= (s.no ? 45 : 100)) return 'no'; khoe(s, 15); } else s.lo = Math.min(9, s.lo + 1); s.kho.splice(i, 1); return ''; }
    if (v === 'hat') { c = CAY[x]; if (!c || c[4]) return 'mua'; if (!tra(s, c[0])) return 'xu'; them(s.hat, x, 1); return ''; }
    if (v === 'an') { c = AN[x]; if (!c) return 'mua'; if (s.h >= (s.no ? 45 : 100)) return 'no'; if (!tra(s, c[0])) return 'xu'; khoe(s, c[1]); return ''; }
    if (v === 'mua') { c = DO[x] ? DO[x][1] : VUON[x]; if (!c || s.co.indexOf(x) >= 0) return 'mua'; if (!tra(s, c)) return 'xu'; s.co.push(x); if (DO[x]) s.mac[DO[x][0]] = x; return ''; }
    if (v === 'mac') { c = DO[x]; if (!c || s.co.indexOf(x) < 0) return 'mac'; if (s.mac[c[0]] === x) delete s.mac[c[0]]; else s.mac[c[0]] = x; return ''; }
    if (v === 'dat') { if (s.dat >= 6) return 'dat'; if (!tra(s, DAT[s.dat])) return 'xu'; s.dat++; return ''; }
    if (v === 'spa') { c = SPA[x]; if (!c || s.tam) return 'spa'; if (!tra(s, c[0])) return 'xu'; s.tam = 1; khoe(s, c[1]); s.bong = c[2]; return ''; }
    if (v === 'sach') { if (!s.tam) return 'spa'; s.tam = 0; s.c = 100; return ''; }
    if (v === 'mo') { c = s.hop[0]; if (!c || c.l === 'mn') return 'mo'; s.hop.shift(); if (c.l === 'xu') s.them += c.n; else if (c.l === 'hat') them(s.hat, c.k, c.n); else if (c.l === 'nuoc') s.nuoc += c.n; else if (c.l === 'do') { if (s.co.indexOf(c.k) < 0) s.co.push(c.k); else s.them += 30; } return ''; }
    if (v === 'mn') { c = s.hop[0]; if (!c || c.l !== 'mn') return 'mo'; s.hop.shift(); if (x) s.trom = 1; else s.them += 20; return ''; }
    if (v === 've') { if (!s.trom) return 'trom'; s.trom = 0; return ''; }
    if (v === 'tin') { s.tin = s.tin.filter(function (t) { return t.l === 'trom'; }); return ''; }
    if (v === 'duoi') { for (i = 0; i < s.tin.length && s.tin[i].l !== 'trom'; i++); c = s.tin[i]; if (!c) return 'tin'; s.tin.splice(i, 1); if (x) s.kho.push({ k: c.k, d: ng }); else s.them += CAY[c.k][0]; return ''; }
    return '?';
  }
  function tinGiup(o, ai, n) { var t = null; o.tin.forEach(function (x) { if (x.l === 'giup' && x.ai === ai) t = x; }); if (t) t.n += n; else o.tin.push({ l: 'giup', ai: ai, n: n }); if (o.tin.length > 20) o.tin.splice(0, o.tin.length - 20); }
  // việc ở vườn hàng xóm o. ai: tên gọi của em s, để báo cho chủ vườn
  function giup(s, o, i, ng, ai) {
    var p = o.o[i], k, c; if (!p) return { loi: 'trong' }; k = p.s ? 'sau' : !p.w ? 'tuoi' : chin(p) && !heo(p) ? 'hai' : ''; if (!k) return { loi: 'lon' };
    if (s.gn < 1) return { loi: 'luot' }; if (k === 'hai' && !(p.c && p.c < ng)) return { loi: 'cho' }; s.gn--;
    if (k === 'hai') { var g = ban(p.k); c = Math.max(1, Math.round(g * .1)); s.them += c; o.them += g - c; o.o[i] = 0; if (o.tin) { o.tin.push({ l: 'hai', ai: ai, k: p.k, xu: g - c }); if (o.tin.length > 20) o.tin.shift(); } return { k: k, xu: c, chu: g - c, cay: p.k }; }
    if (k === 'sau') p.s = 0; else { p.w = 1; p.r = 0; } if (o.tin) tinGiup(o, ai, 1); var du = 0; if (++s.yeu >= 10) { s.yeu = 0; them(s.hat, 'tulip', 1); du = 1; } return { k: k, du: du };
  }
  // trộm vui: cây thường lấy cả cây, cây hiếm chỉ được 20% giá bán và cây vẫn còn. thu: tên con thú đi trộm
  function trom(s, o, i, ng, thu) {
    var p = o.o[i]; if (!s.trom) return { loi: 'trom' }; if (!p || !chin(p) || heo(p)) return { loi: 'chin' }; s.trom = 0; o.mt = ng;
    if (CAY[p.k][3]) { var c = Math.round(ban(p.k) * .2); s.them += c; if (o.tin) o.tin.push({ l: 'hiem', ai: thu, k: p.k }); return { xu: c, cay: p.k }; }
    s.kho.push({ k: p.k, d: ng }); o.o[i] = 0; if (o.tin) o.tin.push({ l: 'trom', ai: thu, k: p.k }); return { cay: p.k };
  }
  function tromAn(s, o, ng, thu) { if (!s.trom) return { loi: 'trom' }; s.trom = 0; o.mt = ng; khoe(s, 8); if (o.tin) o.tin.push({ l: 'an', ai: thu }); return {}; }
  function duocTrom(o, ng) { return !o.no && o.h >= 35 && (!o.mt || cach(o.mt, ng) >= 14); }
  return { CAY: CAY, AN: AN, DO: DO, VUON: VUON, SPA: SPA, DAT: DAT, MOC: MOC, MAU: MAU, LUOT: LUOT, sau: sau, cach: cach, ban: ban, chin: chin, heo: heo, hai1: hai1, vi: vi, co: co, khoe: khoe, gia: gia, them: them, moi: moi, qua: qua, lam: lam, giup: giup, trom: trom, tromAn: tromAn, duocTrom: duocTrom };
})();
const N='#2B3A67',WH='#FFFFFF',Y='#FFC93C',YD='#F0AE17',B='#3DA5F4',BD='#2388DA',K='#FF7896',KD='#E8587A',V='#A274E8',VD='#8557D0',G='#5BC24C',GD='#43A336',O='#FF8B3D',OD='#E86F22',BR='#A9683C',BRD='#88502B';
const C=(x,y,r,f,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`,
R=(x,y,w,h,r,f,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${a}/>`,
E=(x,y,a,b,f,t='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${t}/>`,
P=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`,
L=(d,s,w,a='')=>`<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,'0')).join('');
// màu lông cho em chọn lúc nhận thú. Mèo màu thứ hai theo ảnh mèo của thầy: kem, mặt và chân trắng, mắt hổ phách
const MAU={
 dog:[['Brown',BR,BRD,'#E3B58C'],['Cream','#EBCB9B','#D6AF78','#FFF4DF'],['Apricot','#DE8C4B','#C27235','#F9DCBC'],['Black','#525A76','#3D445E','#A4ACC6'],['White','#F8F3EA','#DDD5C6','#FFE6D8']],
 cat:[['Orange',O,OD,'#FFE0C2'],['Cream and white','#DBBD97','#C2A07A','#FFFFFF',1,'#C98A2E'],['Grey','#9BA8BD','#7F8DA5','#EEF2F8',0,'#E0A92E'],['Black','#525A76','#3D445E','#A4ACC6',0,'#5BC24C'],['White','#F8F3EA','#DDD5C6','#FFE6D8',0,'#3DA5F4']],
 dino:[['Green',G,GD,'#D9F3B8'],['Blue',B,BD,'#D3EBFF'],['Purple',V,VD,'#E9DDFF'],['Pink',K,KD,'#FFE0E7'],['Yellow',Y,YD,'#FFF3C9']]};
const TENTHU={dog:'Nâu',cat:'Mochi',dino:'Sấu'},LTHU={dog:'Dog',cat:'Cat',dino:'Dino'};
const ST=[{n:'Baby',v:'Bé con',s:.66,hs:1.14,bh:34,leg:9},{n:'Junior',v:'Nhí',s:.8,hs:1.05,bh:46,leg:14},{n:'Teen',v:'Choai choai',s:.91,hs:.98,bh:62,leg:20},{n:'Champion',v:'Trưởng thành',s:1,hs:.93,bh:78,leg:26}];
let id=0;
const HAT={
beanie:()=>P('M-35 -16 Q-35 -50 0 -50 Q35 -50 35 -16Z',B)+P('M12 -48 Q35 -44 35 -16 H18 Q22 -34 12 -48Z',BD)+R(-39,-27,78,13,6.5,WH)+C(0,-52,9,WH),
grad:()=>P('M-27 -40 H27 V-20 Q0 -28 -27 -20Z','#1E2A4F')+P('M-48 -42 L0 -58 L48 -42 L0 -26Z',N)+L('M0 -42 L36 -36 V-18',Y,3.5)+C(36,-15,5,Y),
nonla:()=>P('M0 -76 L58 -26 Q0 -10 -58 -26Z','#F6DDA2')+P('M0 -76 L58 -26 Q38 -20 18 -18Z','#E3BF72')+L('M-37 -44 Q0 -34 37 -44 M-19 -60 Q0 -54 19 -60','#D2A957',2.5),
crown:()=>P('M-27 -26 V-56 L-13 -44 L0 -64 L13 -44 L27 -56 V-26Z',Y)+P('M12 -45 L13 -44 L27 -56 V-26 H12Z',YD)+C(0,-36,5,K),
phones:()=>L('M-40 -4 Q-42 -48 0 -48 Q42 -48 40 -4',V,8)+R(-50,-14,16,28,8,VD)+R(34,-14,16,28,8,VD)};
const FACE={round:()=>[-15,15].map(x=>C(x,-3,13,'none',`stroke="${N}" stroke-width="4"`)).join('')+L('M-3 -5 H3',N,4),
sun:()=>P('M-31 -14 H-2 Q-2 11 -16 11 Q-31 11 -31 -14Z M2 -14 H31 Q31 11 16 11 Q2 11 2 -14Z',N)+L('M-30 -13 H30',N,5)+L('M-25 -7 L-19 -1 M9 -7 L15 -1','#7F93CF',4)};
FACE.mask=()=>P('M-38 -14 Q-18 -20 0 -10 Q18 -20 38 -14 Q38 8 18 10 Q6 9 0 1 Q-6 9 -18 10 Q-38 8 -38 -14Z','#1E2A4F')+[-15,15].map(x=>E(x,-3,8.5,8,WH)+C(x+2,-3,5,N)+C(x+3.6,-5,1.7,WH)).join('');
const TOP={hoodie:[V,VD],tee:[WH,'#E3EAF4'],rain:[Y,YD],tet:['#E5484D','#C2323A'],fleece:['#FFC2CB','#F5A3B0']};
function pet(o){
 const q0=(MAU[o.sp]||MAU.dog)[o.m||0]||MAU.dog[0],sp={c:q0[1],d:q0[2],l:q0[3]},bi=q0[4],ir=q0[5],s=ST[o.st??1],h=o.h??80,w=o.w||{},thin=h<35,sad=h<60,k=h<60?(60-h)/60*.45:0,c=mix(sp.c,'#B5AFA8',k),d=mix(sp.d,'#96908A',k),l=mix(sp.l,'#DEDAD4',k);
 const f=Math.min(h,100)/100,bw=15+21*f,hw=31+10*f,ty=-s.leg-s.bh,by=-s.leg,q='p'+(++id),hy=ty-31*s.hs,n=o.sp||'dog';let g='';
 // đuôi
 const tl=n=='dino'?P(`M${bw-14} ${by-26} Q${bw+18} ${by-16} ${bw+34} ${by+(thin?s.leg-4:-16)} Q${bw+16} ${by+6} ${bw-14} ${by+2}Z`,d)
 :thin?L(`M${bw-6} ${by-10} Q${bw+14} ${by-6} ${bw+18} ${by+s.leg-7}`,d,8)
 :n=='cat'?L(`M${bw-6} ${by-10} Q${bw+28} ${by-6} ${bw+20} ${by-32} Q${bw+16} ${by-46} ${bw+26} ${by-52}`,d,9):L(`M${bw-6} ${by-12} L${bw+16} ${by-26}`,d,8)+C(bw+19,by-30,11,c)+C(bw+24,by-26,7,d);
 g+=`<g ${thin?'':`class="nt-wag" style="transform-origin:${bw-6}px ${by-10}px"`}>${tl}</g>`;
 // chân, thân
 [-1,1].forEach(i=>{const x=i*bw*.52;g+=`<g class="lg${i<0?0:1}" style="transform-origin:${x}px ${by-6}px">`+L(`M${x} ${by-6} V-7`,i<0?c:d,thin?8:12)+E(x+i*2,-5,thin?9:11,6,bi?(i<0?l:'#E6DFD5'):i<0?c:d)+'</g>'});
 const hh=s.bh+6,rx=Math.min(bw,28);
 let b=R(-bw,ty-6,bw*2,hh,0,d)+R(-bw*1.4,ty-6,bw*2,hh,rx,c)+E(-2,by-s.bh*.4,bw*.62,s.bh*.42,l);
 if(thin)b+=[.62,.48,.34].map(a=>L(`M${-bw*.55} ${by-s.bh*a} q${bw*.25} 4 ${bw*.4} 0 M${bw*.12} ${by-s.bh*a} q${bw*.2} 4 ${bw*.38} 0`,d,2.4)).join('');
 const t=TOP[w.top];
 if(t){const e=by-(w.top=='tet'?2:s.bh*.2),H=e-ty+6;b+=R(-bw,ty-6,bw*2,H,0,t[1])+R(-bw*1.4,ty-6,bw*2,H,6,t[0]);
  if(w.top=='tee')b+=[.2,.45,.7].map(a=>R(-bw,ty+H*a,bw*2,H*.12,0,K)).join('');
  if(w.top=='fleece')b+=[...Array(5)].map((_,r)=>[...Array(5)].map((_,q)=>C(-bw+bw*2*(q+(r%2?.5:.1))/4.4,ty+H*(r+.5)/5,bw*.17,r%2?'#FFD3DA':'#FFB3BF')).join('')).join('')+R(-bw,e-5,bw*2,5,2,'#F08FA0');
  if(w.top=='hoodie')b+=R(-bw*.55,e-H*.36,bw*1.1,H*.26,6,t[1])+L(`M-5 ${ty+6} v9 M5 ${ty+6} v9`,WH,3);
  if(w.top=='rain')b+=L(`M0 ${ty} V${e}`,YD,3)+[.35,.6,.85].map(a=>C(6,ty+H*a*.9,2.6,WH)).join('');
  if(w.top=='tet')b+=[[-.45,.3],[.4,.45],[-.2,.62],[.45,.82],[-.55,.88]].map(a=>[0,72,144,216,288].map(z=>C(a[0]*bw+4*Math.cos(z/57.3),ty+H*a[1]+4*Math.sin(z/57.3),2.7,Y)).join('')+C(a[0]*bw,ty+H*a[1],2,OD)).join('')}
 const MD='#4E3A28',mk=o.mud||0;if(mk)b+=[[-.5,.75,8,5],[.45,.35,7,6],[.1,.92,11,5],[-.35,.25,5,4],[.6,.8,6,5]].slice(0,Math.ceil(mk*5)).map(a=>E(a[0]*bw,ty+s.bh*a[1],a[2],a[3],MD)).join('');
 g+=`<clipPath id="${q}b">${R(-bw,ty-6,bw*2,hh,rx,'#000')}</clipPath><g clip-path="url(#${q}b)">${b}</g>`;
 const ay=ty+s.bh*(thin?.78:.58),aw=thin?7:10.5;
 [-1,1].forEach(i=>{const up=o.up&&i<0;g+=up?L(`M${-bw+3} ${ty+12} Q${-bw-16} ${ty+10} ${-bw-22} ${ty-6}`,t?t[0]:c,aw)+C(-bw-22,ty-8,aw*.62,bi?l:c):L(`M${i*(bw-3)} ${ty+11} Q${i*(bw+7)} ${ty+14} ${i*(bw+(thin?3:8))} ${ay}`,t?t[1]:d,aw)+C(i*(bw+(thin?3:8)),ay+1,aw*.62,bi?(i<0?l:'#E6DFD5'):i<0?c:d)});
 // đầu
 let e='';
 const dr=thin?30:h<60?14:0;
 if(n=='cat')e+=[-1,1].map(i=>`<g transform="rotate(${i*dr} ${i*20} -20)">`+P(`M${i*(hw-5)} -14 L${i*(hw-5)} -48 L${i*8} -31Z`,i<0?c:d,`stroke="${i<0?c:d}" stroke-width="7" stroke-linejoin="round"`)+P(`M${i*(hw-9)} -20 L${i*(hw-8)} -40 L${i*16} -30Z`,bi?'#F9C4C4':K)+'</g>').join('');
 if(n=='dino')e+=[[-17,-33,-24],[0,-38,0],[17,-33,24]].map(a=>P('M-9 6 L0 -15 L9 6Z',mix(O,'#B5AFA8',k),`transform="translate(${a[0]} ${a[1]}) rotate(${a[2]})" stroke="${mix(O,'#B5AFA8',k)}" stroke-width="5" stroke-linejoin="round"`)).join('');
 if(n=='dog'&&!w.hat)e+=C(-14,-33,13,c)+C(15,-32,12.5,d)+C(1,-39,14.5,c);
 e+=`<clipPath id="${q}h">${E(0,0,hw,36,'#000')}</clipPath><g clip-path="url(#${q}h)">${R(-50,-40,100,80,0,d)+E(-7,-1,hw,38,c)+(bi?P('M-4 -40 H5 Q7 -14 17 -1 Q36 8 34 40 H-34 Q-36 8 -17 -1 Q-6 -14 -4 -40Z',l):'')}</g>`;
 if(n=='cat')e+=L(bi?'M-14 -28 V-22 M15 -28 V-22':'M0 -31 V-23 M-10 -29 V-24 M10 -29 V-24',d,4);
 e+=n=='dino'?E(0,17,24,14,l)+C(-6,11,2,d)+C(6,11,2,d):E(0,16,17,12.5,l)+E(0,9,5.5,4,n=='cat'?(bi?'#F29A9A':KD):N);
 if(n=='cat')e+=L(`M${-hw+6} 12 l-15 -3 M${-hw+6} 18 l-14 3 M${hw-6} 12 l15 -3 M${hw-6} 18 l14 3`,d,2.4);
 if(!thin)e+=E(-hw+9,10,5,3.4,K,'opacity=".55"')+E(hw-9,10,5,3.4,K,'opacity=".55"');
 const ly=sad?1.6:0;
 if(o.joy&&!sad)e+=L('M-23 -3 Q-15 -13 -7 -3 M7 -3 Q15 -13 23 -3',N,4.5);
 else e+=`<g class="nt-bl" style="animation-delay:-${id*1.7%6}s">`+[-15,15].map(x=>E(x,-4,8.6,10.4,WH)+'<g class="pu">'+(ir?C(x,-3+ly,6.8,ir)+C(x,-3+ly,4.4,N):C(x,-3+ly,5.8,N))+C(x+2,-5+ly,2,WH)+'</g>'+(sad?P(`M${x-10} -16 H${x+10} V${(x<0?-11:-5)+(thin?2:0)} L${x-10} ${(x<0?-5:-11)+(thin?2:0)}Z`,x<0?c:mix(c,d,.35)):'')).join('')+'</g>';
 const my=n=='dino'?21:19;
 e+=thin?L(`M-7 ${my+3} Q0 ${my-5} 7 ${my+3}`,N,3):sad?L(`M-6 ${my} H6`,N,3):P(`M-8 ${my-3} H8 Q8 ${my+7} 0 ${my+7} Q-8 ${my+7} -8 ${my-3}Z`,'#8E2F45')+E(0,my+4.6,4.4,2.4,K);
 if(n=='dog')e+=[-1,1].map(i=>{const z=i<0?c:d,u=thin?6:0;return C(i*(hw-1),-6+u,10,d)+C(i*(hw+4),6+u,11,z)+C(i*(hw+2),19+u,10.5,z)}).join('');
 if(mk)e+=[[-20,-20,8,5],[22,14,7,5],[-24,16,6,4],[12,-26,6,4]].slice(0,Math.ceil(mk*4)).map(a=>E(a[0],a[1],a[2],a[3],MD)).join('')+(mk>.45?`<g class="nt-flies">${C(-34,-52,3,N)}${C(30,-58,3,N)}${C(44,-40,2.6,N)}</g>`:'');
 if(w.hat)e+=`<g transform="scale(${hw/39} 1)">${HAT[w.hat]()}</g>`;if(w.face)e+=FACE[w.face]();
 g+=`<g transform="translate(0 ${hy+(thin?5:0)}) scale(${s.hs}) rotate(${thin?-7:0})">${e}</g>`;
 if(w.neck=='scarf')g+=R(bw*.15,ty+4,11,30,5,KD)+R(-bw-2,ty-3,bw*2+4,14,7,K);
 if(w.neck=='medal')g+=L(`M${-bw*.5} ${ty+4} L0 ${ty+24} L${bw*.5} ${ty+4}`,B,5)+C(0,ty+30,10,YD)+C(-1.5,ty+29,7.5,Y);
 return `<g transform="scale(${s.s})"><g class="nt-idle">${g}</g></g>`}
const card=(o,bg)=>`<svg viewBox="-90 -222 180 240" aria-hidden="true">${bg?R(-90,-222,180,240,0,bg):''}${E(0,0,48*ST[o.st].s,6,'#000','opacity=".1"')}${pet(o)}</svg>`;

// đồ trong tiệm
const cn=C(24,24,20,YD)+C(22,24,17,Y)+R(20,14,6,20,3,YD);
const FOOD=[
{k:'bowl',n:'Kibble',p:5,h:8,s:E(24,22,15,7,BR)+C(17,18,4,BRD)+C(25,16,4,BR)+C(31,19,4,BRD)+P('M5 22 H43 L38 40 Q37 42 34 42 H14 Q11 42 10 40Z',B)+P('M33 22 H43 L38 40 Q37 42 34 42 H28 Q33 34 33 22Z',BD)},
{k:'milk',n:'Milk',p:8,h:12,s:P('M12 18 L18 7 H30 L36 18 V43 H12Z',WH,'stroke="#fff"')+P('M12 18 L18 7 H30 L36 18Z',B)+R(12,25,24,10,0,K)+R(29,18,7,25,0,'#000','opacity=".1"')},
{k:'fish',n:'Fish',p:12,h:18,s:P('M4 13 L16 24 L4 35Z',OD)+E(27,24,17,11,O)+P('M27 35 Q44 34 44 24 Q36 33 18 32Z',OD)+C(35,21,2.4,N)},
{k:'pho',n:'Phở',p:20,h:30,s:L('M17 13 q-4 -4 0 -8 M29 13 q-4 -4 0 -8','#C8D2DE',3)+E(24,21,20,6,'#F3C77A')+L('M12 21 q5 -4 10 0 t12 0',WH,3)+C(31,19,3,G)+P('M4 21 H44 Q42 41 24 41 Q6 41 4 21Z',WH)+P('M4 21 Q24 30 44 21 L43 27 Q24 36 5 27Z',K)+R(16,40,16,4,2,'#D3DCE8')}];
const WEAR=[
{k:'scarf',t:'neck',n:'Scarf',p:60},{k:'beanie',t:'hat',n:'Beanie',p:80},{k:'round',t:'face',n:'Glasses',p:90},{k:'tee',t:'top',n:'Striped tee',p:100},
{k:'nonla',t:'hat',n:'Nón lá',p:120},{k:'sun',t:'face',n:'Sunglasses',p:120},{k:'fleece',t:'top',n:'Fluffy vest',p:140},{k:'hoodie',t:'top',n:'Hoodie',p:150},{k:'rain',t:'top',n:'Raincoat',p:150},
{k:'phones',t:'hat',n:'Headphones',p:180},{k:'tet',t:'top',n:'Áo dài Tết',p:250},{k:'grad',t:'hat',n:'Grad cap',p:300},{k:'crown',t:'hat',n:'Crown',p:400}];
const shirt=k=>{const[a,b]=TOP[k];return P('M15 8 H33 L45 17 L39 26 L35 23 V42 H13 V23 L9 26 L3 17Z',a,k=='tee'?'stroke="#D3DCE8" stroke-width="2"':'')+P('M33 8 L45 17 L39 26 L35 23 V42 H28 Q33 26 33 8Z',b)+(k=='tee'?R(13,20,22,4,0,K)+R(13,30,22,4,0,K):k=='tet'?C(20,20,3,Y)+C(27,30,3,Y)+C(19,36,2.5,Y):k=='fleece'?[[18,16],[27,15],[35,17],[18,25],[27,24],[31,31],[19,34],[26,38]].map(a=>C(a[0],a[1],4,'#FFB3BF')).join(''):k=='rain'?C(24,20,2,WH)+C(24,28,2,WH)+C(24,36,2,WH):R(17,29,14,8,3,b))};
const ico=w=>w.t=='top'?shirt(w.k):w.t=='hat'?`<g transform="translate(24 ${w.k=='phones'?34:w.k=='nonla'?41:44}) scale(${w.k=='nonla'?.4:.5})">${HAT[w.k]()}</g>`:w.t=='face'?`<g transform="translate(24 26) scale(.66)">${FACE[w.k]()}</g>`:R(27,22,10,20,4,KD)+R(6,13,36,14,7,K);

// ---------- cây trong vườn ----------
const PL={sun:['Sunflower','hướng dương'],tulip:['Tulip','tulip'],peach:['Peach blossom','hoa đào'],carrot:['Carrot'],tomato:['Tomato'],straw:['Strawberry'],pump:['Pumpkin'],blue:['Blue rose'],orchid:['Moon orchid'],rain:['Rainbow flower'],gold:['Golden apple']};
const stg=p=>{const r=p.a/NTL.CAY[p.k][1];return r>=1?3:r>=.4?2:r>.1?1:0};
function plant(k,st,o={}){
 const z=o.wilt?.6:0,m=c=>mix(c,'#B2935A',z),g=m(G),gd=m(GD);let s='';
 const leaf=(x,y,a,r=1,c=g)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${r})">${P('M0 0 Q8 -11 24 0 Q8 11 0 0Z',c)}</g>`;
 const bl=(x,y,r)=>[0,72,144,216,288].map(a=>C(+(x+r*.8*Math.cos(a/57.3)).toFixed(1),+(y+r*.8*Math.sin(a/57.3)).toFixed(1),r*.62,m(K))).join('')+C(x,y,r*.42,m(Y));
 if(st==0)s=E(60,104,7,5,'#F0D9A0')+L('M60 101 q2 -6 7 -7',g,3.5);
 if(st==1)s=L('M60 106 V88',gd,5)+leaf(60,90,-35,.9)+leaf(60,90,-145,.9,gd);
 if(st==2)s=k=='peach'||k=='gold'?L('M60 106 V66 M60 84 L44 66 M60 78 L76 62',m(BR),7)+leaf(44,66,-120,.8)+leaf(76,62,-50,.8)+leaf(60,66,-90,.9,gd):k=='carrot'?[-125,-105,-90,-72,-52].map((a,i)=>leaf(60,104,a,1.5,i%2?gd:g)).join(''):k=='pump'?L('M20 104 Q40 84 60 102 Q82 84 102 102',gd,5)+leaf(38,94,-110,1.3)+leaf(80,94,-70,1.3,gd)+C(60,94,7,m(Y)):L('M60 106 V58',gd,5.5)+leaf(60,92,-25,1.1)+leaf(60,86,-155,1.1,gd)+leaf(60,72,-35,.9)+leaf(60,70,-145,.9,gd)+C(60,54,8,k=='sun'?m(Y):k=='tulip'?m(K):g);
 if(st==3)s={
 blue:()=>[[36,56],[84,58],[60,34]].map(a=>L(`M60 106 Q${a[0]} 88 ${a[0]} ${a[1]}`,gd,5)+C(a[0],a[1],15,m(BD))+C(a[0]-2,a[1]-2,11.5,m(B))+C(a[0]+1,a[1]-3,7,m(BD))+C(a[0],a[1]-4,3.6,m('#8CCBFA'))).join('')+leaf(60,98,-30,1.2)+leaf(60,98,-150,1.2,gd)+[[24,30,Y],[98,46,WH],[90,16,Y]].map(a=>P(`M${a[0]} ${a[1]-9} Q${a[0]} ${a[1]} ${a[0]+9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]+9} Q${a[0]} ${a[1]} ${a[0]-9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]-9}Z`,a[2])).join(''),
 orchid:()=>leaf(60,104,-20,1.6)+leaf(60,104,-160,1.6,gd)+L('M60 106 Q50 40 74 26 Q92 18 100 32',gd,4.5)+[[54,72],[58,48],[76,30],[98,36]].map(a=>[0,72,144,216,288].map(t=>C(+(a[0]+7*Math.sin(t/57.3)).toFixed(1),+(a[1]-7*Math.cos(t/57.3)).toFixed(1),6,m('#E3D3FB'))).join('')+C(a[0],a[1],4.5,m(VD))).join('')+[[24,30,Y],[98,46,WH],[90,16,Y]].map(a=>P(`M${a[0]} ${a[1]-9} Q${a[0]} ${a[1]} ${a[0]+9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]+9} Q${a[0]} ${a[1]} ${a[0]-9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]-9}Z`,a[2])).join(''),
 rain:()=>L('M60 106 V44',gd,6.5)+leaf(60,92,-25,1.3)+leaf(60,84,-155,1.3,gd)+['#E5484D',O,Y,G,B,V].map((c,i)=>`<g transform="rotate(${i*60} 60 36)">${E(60,14,11,15,m(c))}</g>`).join('')+C(60,36,11,m(WH))+C(60,36,7,m(Y))+[[24,30,Y],[98,46,WH],[90,16,Y]].map(a=>P(`M${a[0]} ${a[1]-9} Q${a[0]} ${a[1]} ${a[0]+9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]+9} Q${a[0]} ${a[1]} ${a[0]-9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]-9}Z`,a[2])).join(''),
 gold:()=>L('M60 106 V66',m(BR),11)+C(38,56,20,gd)+C(82,56,20,gd)+C(60,38,25,g)+C(60,60,18,g)+[[40,50],[62,32],[80,52],[58,62]].map(a=>C(a[0],a[1],8.5,m(YD))+C(a[0]-1.5,a[1]-1,6.5,m(Y))+L(`M${a[0]} ${a[1]-8} v-4`,m(BR),2.5)).join('')+[[24,30,Y],[98,46,WH],[90,16,Y]].map(a=>P(`M${a[0]} ${a[1]-9} Q${a[0]} ${a[1]} ${a[0]+9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]+9} Q${a[0]} ${a[1]} ${a[0]-9} ${a[1]} Q${a[0]} ${a[1]} ${a[0]} ${a[1]-9}Z`,a[2])).join(''),
 sun:()=>L('M60 106 V44',gd,6.5)+leaf(60,92,-25,1.3)+leaf(60,84,-155,1.3,gd)+[...Array(12)].map((_,i)=>`<g transform="rotate(${i*30} 60 34)">${E(60,13,7,12,i%2?m(Y):m(YD))}</g>`).join('')+C(60,34,14,m(BR))+C(57,32,9.5,m(BRD)),
 tulip:()=>[[36,58,K,KD],[84,56,V,VD],[60,40,Y,YD]].map(a=>L(`M60 106 Q${a[0]} 90 ${a[0]} ${a[1]}`,gd,5)+P(`M${a[0]-14} ${a[1]-24} L${a[0]-6} ${a[1]-14} L${a[0]} ${a[1]-27} L${a[0]+6} ${a[1]-14} L${a[0]+14} ${a[1]-24} V${a[1]-6} Q${a[0]+12} ${a[1]+6} ${a[0]} ${a[1]+6} Q${a[0]-12} ${a[1]+6} ${a[0]-14} ${a[1]-6}Z`,m(a[2]))+P(`M${a[0]+14} ${a[1]-24} V${a[1]-6} Q${a[0]+12} ${a[1]+6} ${a[0]+2} ${a[1]+6} Q${a[0]+10} ${a[1]-6} ${a[0]+6} ${a[1]-14}Z`,m(a[3]))).join('')+leaf(60,104,-55,1.4)+leaf(60,104,-125,1.4,gd),
 peach:()=>L('M60 106 Q56 80 60 62 M60 84 L36 58 M60 74 L86 50 M60 62 L56 34',m(BR),8)+[[34,54,11],[86,46,12],[56,28,13],[46,74,8],[74,68,9],[70,30,9],[28,36,8],[96,64,7]].map(a=>bl(...a)).join(''),
 carrot:()=>P('M44 86 Q60 74 76 86 Q76 108 60 116 Q44 108 44 86Z',m(O))+P('M66 80 Q76 82 76 86 Q76 108 60 116 Q70 100 66 80Z',m(OD))+[-130,-110,-90,-70,-50].map((a,i)=>leaf(60,84,a,1.7,i%2?gd:g)).join('')+L('M50 92 h7 M56 100 h7',m(OD),2.6),
 tomato:()=>L('M60 106 V20',m(BR),4.5)+C(42,62,17,gd)+C(78,60,18,gd)+C(60,44,19,g)+C(60,76,19,g)+[[44,56],[74,46],[80,72],[54,82],[60,34]].map(a=>C(a[0],a[1],9,m('#E5484D'))+L(`M${a[0]-3} ${a[1]-8} h6`,g,3)).join(''),
 straw:()=>[-160,-135,-110,-90,-70,-45,-20].map((a,i)=>leaf(60,100,a,1.6,i%2?gd:g)).join('')+[[34,90],[86,92],[60,76]].map(a=>P(`M${a[0]-11} ${a[1]-6} Q${a[0]} ${a[1]-15} ${a[0]+11} ${a[1]-6} Q${a[0]+9} ${a[1]+9} ${a[0]} ${a[1]+14} Q${a[0]-9} ${a[1]+9} ${a[0]-11} ${a[1]-6}Z`,m('#E5484D'))+[[-4,-3],[4,-3],[0,4]].map(b=>C(a[0]+b[0],a[1]+b[1],1.5,Y)).join('')+L(`M${a[0]-6} ${a[1]-10} h12`,g,4)).join(''),
 pump:()=>L('M14 104 Q30 80 60 88 Q92 78 106 102',gd,5)+leaf(24,92,-130,1.4)+leaf(96,90,-50,1.4,gd)+E(42,92,17,20,m(OD))+E(78,92,17,20,m(OD))+E(60,91,20,23,m(O))+L('M60 70 q0 -9 7 -11',gd,7)}[k]();
 return E(60,113,50,14,o.dry?'#C49A6C':BRD)+E(60,110,46,11,o.dry?'#D8B287':BR)+`<g class="pl" ${o.wilt?'transform="translate(0 16) rotate(16 60 108) scale(1 .86)"':''}><g class="sw">${s}</g></g>`+(o.bug?`<g class="nt-idle">${L('M70 97 h0',GD,0)}${C(96,96,7,VD)}${C(87,92,7.5,V)}${C(78,94,7.5,VD)}${C(68,89,10,V)}${C(64,87,3.2,WH)+C(72,87,3.2,WH)+C(63.4,87.6,1.8,N)+C(71.4,87.6,1.8,N)}${L('M65 93 q3 2 6 0',N,2)}</g>`:'')}
const psvg=(k,st,o)=>`<svg viewBox="0 0 120 130" aria-hidden="true">${plant(k,st,o)}</svg>`;
const DECO=[{k:'crow',n:'Scarecrow',p:120,s:L('M24 14 V44 M8 22 H40',BR,5)+R(14,18,20,18,4,B)+C(24,12,8,'#F6DDA2')+P('M12 9 H36 L30 7 L26 0 H22 L18 7Z',O)},{k:'lamp',n:'Fairy lights',p:150,s:L('M4 12 Q24 28 44 12',N,3)+C(12,20,5,Y)+C(24,24,5,K)+C(36,20,5,B)},{k:'pond',n:'Lily pond',p:200,s:E(24,30,21,11,B)+E(16,29,7,4,G)+E(32,33,7,4,GD)+C(16,26,3.5,K)},{k:'ball',n:'Ball',p:40,s:C(24,24,17,K)+P('M24 7 A17 17 0 0 1 24 41 Q36 24 24 7Z',KD)+L('M8 20 Q24 28 40 20',WH,4)}];
const DROP=`<svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">${P('M12 1 Q23 14 23 18 A11 9.500 0 0 1 1 18 Q1 14 12 1Z',B)+P('M12 1 Q23 14 23 18 A11 9.500 0 0 1 12 27.500 Q18 16 12 1Z',BD)}</svg>`,COIN=`<svg width="26" height="26" viewBox="0 0 48 48" aria-hidden="true">${cn}</svg>`;
/* ---------- khung xương bốn chân: thú đi, chạy, ngồi, ngủ... ở trang chủ và trong vườn ----------
 * Điểm trong không gian: X về phía trước, Y sang bên, Z lên trên. goc: hướng nhìn trên màn hình (0 sang phải, PI/2 về phía người xem).
 * dangThu(tên, giây, hình dáng) cho tư thế đích; khung hình là tư thế đang trượt dần về đích nên chuyển động nào nối vào nhau cũng mượt. */
const CO4=[[34,13,32],[42,18,33.5],[50,23,35],[57,28,36]];
function hinhDang(o){const s=CO4[o.st??1],f=Math.min(100,o.h??80)/100;return{L:s[0],leg:s[1],R:s[2],rb:(11+10*f)*(.82+.06*(o.st??1)),s:ST[o.st??1].s}}
function dangThu(t,g,v){const{L:l,leg:n,rb:r,R}=g,h=n+r*.75,y=r*.55,S=Math.sin,C0=Math.cos,p={hz:h,cz:h,hx:-l/2,cx:l/2,f:[l/2,y,0,l/2,-y,0,-l/2,y,0,-l/2,-y,0],dx:R*.38,dz:R*.72+r*.2,pi:0,ta:1.15,tc:.7,tw:S(v*2)*.18,lift:0,rot:0,mat:1,mo:0,dau:0};
 const chan=(i,x,z,yy)=>{p.f[i*3]=x;p.f[i*3+2]=z||0;if(yy!=null)p.f[i*3+1]=yy};
 if(t=='dung'){const b=S(v*2.6)*.9;p.cz+=b;p.hz+=b*.6;p.dz+=b*.5}
 else if(t=='di'||t=='met'){const w=v*(t=='met'?5.5:9.5),d=l*(t=='met'?.2:.3);[0,3,1,2].forEach((i,j)=>{const a=w+(j>1?Math.PI:0);chan(i,(i<2?l/2:-l/2)+C0(a)*d,Math.max(0,S(a))*n*.55)});const b=Math.abs(S(w))*2.2;p.cz+=b;p.hz+=b*.8;p.dz+=S(w*2)*1.2;p.tw=S(w*.5)*.4;if(t=='met'){p.ta=-.35;p.tc=.2;p.pi=-.18;p.dz-=6}}
 else if(t=='chay'){const w=v*15,d=l*.55;[0,1,2,3].forEach(i=>{const a=w+(i<2?0:2.5)+(i%2?.5:0);chan(i,(i<2?l/2:-l/2)+C0(a)*d,Math.max(0,S(a))*n*.9)});p.lift=Math.max(0,S(w+1))*9;p.cz+=S(w)*4;p.hz-=S(w)*4;p.cx+=3+S(w)*3;p.hx-=3-S(w)*3;p.ta=.35;p.tc=.25;p.tw=S(w)*.25;p.dz-=3;p.dx+=4}
 else if(t=='ngoi'){p.hz=r*.82;p.hx=-l*.26;p.cx=l*.2;p.cz=h+r*.5;chan(0,l*.3,0);chan(1,l*.3,0);chan(2,l*.12,0,y*1.5);chan(3,l*.12,0,-y*1.5);p.dx=R*.12;p.dz=R*.78+r*.15+S(v*2.2)*.8;p.ta=-.12;p.tc=.12;p.tw=S(v*2.4)*.75}
 else if(t=='nam'||t=='ngu'){const b=S(v*(t=='ngu'?1.7:2.4))*1.2;p.hz=r*.86+b;p.cz=r*.86+b;p.hx=-l*.4;p.cx=l*.4;chan(0,l*.72,1);chan(1,l*.72,1);chan(2,-l*.05,1,y*1.5);chan(3,-l*.05,1,-y*1.5);p.dz=R*.55;p.ta=-.1;p.tc=.05;p.tw=1.05+S(v*1.2)*.12;if(t=='ngu'){p.dz=R*.16;p.dx=R*.62;p.mat=0;p.pi=-.12}}
 else if(t=='vuon'){p.cz=r*.95;p.hz=h+4;p.hx=-l*.5;p.cx=l*.35;chan(0,l*1.02,0);chan(1,l*1.02,0);p.dx=R*.42;p.dz=R*.5;p.pi=.12;p.mat=2;p.ta=1.5;p.tc=.35;p.tw=S(v*7)*.12}
 else if(t=='khieu'){const a=S(v*11);p.hz-=3;chan(0,l/2+R*.75+a*5,n*.55+Math.max(0,a)*n*1.1,y*.4);p.dx-=2;p.dau=.12*a;p.tw=S(v*8)*.35;p.ta=1.35}
 else if(t=='ngui'){p.cz-=n*.45;p.dz=R*.12+S(v*9)*1.5;p.dx=R*.72;p.pi=-.3;p.ta=1.35;p.tw=S(v*6)*.4}
 else if(t=='keu'){p.mo=1;p.mat=2;p.pi=.2;p.dz+=2+Math.abs(S(v*7))*2}
 else if(t=='vui'){const b=Math.abs(S(v*7.5));p.lift=b*20;p.mat=2;p.mo=.8;p.tw=S(v*16)*.7;p.ta=1.4;[0,1,2,3].forEach(i=>chan(i,(i<2?l/2+b*5:-l/2-b*5),0))}
 else if(t=='rung'){p.mat=2;p.dau=S(v*30)*.09;p.tw=S(v*13)*.6;p.ta=1.4;p.cz+=S(v*30)*.6}
 else if(t=='treo'){p.cz=h+22;p.hz=h-2;p.hx=-l*.22;p.cx=l*.12;[0,1,2,3].forEach(i=>chan(i,(i<2?l*.42:-l*.12)+S(v*6+i)*3.5,i<2?n+12:-8));p.ta=-.9;p.tc=.35;p.tw=S(v*5)*.35;p.dz=R*.6;p.dx=R*.35}
 else if(t=='roi'){[0,1,2,3].forEach(i=>chan(i,(i<2?l*.9:-l*.9),8+S(v*30+i)*3));p.mo=1;p.ta=1.6;p.tc=.1}
 else if(t=='lan'){p.hz=p.cz=r+3;p.hx=-l*.24;p.cx=l*.24;[0,1,2,3].forEach(i=>chan(i,(i<2?l*.42:-l*.1),r*.5));p.dz=R*.12;p.dx=R*.12;p.mat=2;p.ta=-.2;p.tc=-.5}
 else if(t=='nga'){p.hz=p.cz=r*.8;p.hx=-l*.45;p.cx=l*.4;chan(0,l*.8,2,y*2.6);chan(1,l*.8,2,-y*2.6);chan(2,-l*.8,2,y*2.6);chan(3,-l*.8,2,-y*2.6);p.dz=R*.3;p.dx=R*.6;p.mat=3;p.ta=.1;p.tc=.1;p.dau=S(v*4)*.12}
 return p}
function truot(a,b,k){if(!a)return b;const o={};for(const i in b)o[i]=i=='f'?b.f.map((x,j)=>a.f[j]+(x-a.f[j])*Math.min(1,k*1.7)):i=='mat'?b.mat:a[i]+(b[i]-a[i])*k;return o}
// o như pet(); p tư thế; goc hướng thân; nhin hướng đầu; chu: chữ trong bong bóng; v: giây
function thu4(o,p,goc,nhin,v,chu){
 const q0=(MAU[o.sp]||MAU.dog)[o.m||0]||MAU.dog[0],bi=q0[4],ir=q0[5],g=hinhDang(o),h=o.h??80,w=o.w||{},n=o.sp,k=h<60?(60-h)/60*.45:0,c=mix(q0[1],'#B5AFA8',k),d=mix(q0[2],'#96908A',k),l=mix(q0[3],'#DEDAD4',k),{rb,R:Rd}=g,mk=o.mud||0,MD='#4E3A28',T=TOP[w.top];
 const cs=Math.cos(goc),sn=Math.sin(goc),F=x=>+x.toFixed(1),pr=(x,y,z)=>[F(x*cs-y*sn),F((x*sn+y*cs)*.42-z-p.lift)],sau=(x,y)=>x*sn+y*cs,lop=[];
 const hip=pr(p.hx,0,p.hz),nguc=pr(p.cx,0,p.cz),ay=rb*.55;
 // chân
 for(let i=0;i<4;i++){const tr=i<2,X=tr?p.cx-2:p.hx+2,Y1=(i%2?-1:1)*ay,Z=(tr?p.cz:p.hz)-rb*.25,fx=p.f[i*3],fy=p.f[i*3+1],fz=p.f[i*3+2],dai=g.leg+rb*.5,kc=Math.hypot(fx-X,Z-fz),co=Math.sqrt(Math.max(0,dai*dai-kc*kc))*.55,a=pr(X,Y1,Z),b=pr((X+fx)/2+(tr?-co:co),(Y1+fy)/2,(Z+fz)/2),e=pr(fx,fy,fz+4),dd=sau((X+fx)/2,fy),m=dd<-1?d:c,wd=h<35?8:11;
  lop.push([dd,L(`M${a} Q${b} ${e}`,m,wd)+(bi?L(`M${F((b[0]+e[0])/2)} ${F((b[1]+e[1])/2)} L${e}`,dd<-1?'#E6DFD5':l,wd):'')+E(F(e[0]+cs*2.5),F(e[1]+.5),7.5,5,bi?(dd<-1?'#E6DFD5':l):m)])}
 // đuôi
 {let a=p.ta,x=p.hx-rb*.62,y=0,z=p.hz+rb*(n=='dino'?.1:.3),pt=[pr(x,y,z)],N1=n=='dog'?4:8,b=n=='dog'?6.5:n=='dino'?6.5:7;if(n=='dino')a=Math.min(.25,a*.12);for(let i=0;i<N1;i++){const u=i/N1,sw=p.tw*(u+.25);x-=Math.cos(a)*Math.cos(sw)*b;y+=Math.sin(sw)*b*Math.max(.35,Math.cos(a));z=Math.max(4,z+Math.sin(a)*b);a+=n=='dino'?.03:p.tc*(i<N1/2?.28:-.42);pt.push(pr(x,y,z))}
  const s=n=='dino'?pt.map((q,i)=>C(q[0],q[1],F(Math.max(2.5,rb*.78*(1-i/(N1+.6)))),d)).join('')+pt.filter((_,i)=>i%2&&i<N1).map(q=>P(`M${q[0]-5} ${F(q[1]-rb*.35)} l5 -9 l5 9Z`,mix(O,'#B5AFA8',k))).join(''):L('M'+pt.map(q=>q.join(' ')).join(' L'),d,n=='dog'?8:9)+(n=='dog'?C(pt[4][0],pt[4][1],9.5,c)+C(pt[4][0]+3,pt[4][1]+3,6,d):'');
  lop.push([sau(p.hx-rb,0)-.5,s])}
 // thân
 {const A=(t,dy=0,dx=0)=>[F(hip[0]+(nguc[0]-hip[0])*t+dx),F(hip[1]+(nguc[1]-hip[1])*t+dy)],mi=(m1,m2,a,b,r)=>L(`M${A(a)} L${A(b)}`,m2,F(r*2))+L(`M${A(a,-r*.15,-r*.12)} L${A(b,-r*.15,-r*.12)}`,m1,F(r*1.72));let s='';
  if(n=='dog')s+=[0,.33,.66,1].map((t,i)=>C(A(t)[0],F(A(t)[1]-rb*.55),F(rb*.55),i%2?c:d)).join('');if(n=='dino')s+=[.1,.45,.8].map(t=>{const q=A(t);return P(`M${q[0]-7} ${F(q[1]-rb*.8)} l7 -11 l7 11Z`,mix(O,'#B5AFA8',k))}).join('');
  s+=mi(c,d,0,1,rb);if(sn>.1)s+=E(nguc[0],F(nguc[1]+rb*.22),F(rb*.62*Math.min(1,sn*1.3)),F(rb*.66),l);else if(bi)s+=E(A(.5)[0],F(A(.5)[1]+rb*.62),F((g.L*.5)*Math.abs(cs)+4),F(rb*.36),l);
  if(h<35&&Math.abs(cs)>.4)s+=[.3,.48,.66].map(t=>{const q=A(t);return L(`M${q[0]} ${F(q[1]-rb*.35)} q3 ${F(rb*.4)} 0 ${F(rb*.8)}`,d,2.2)}).join('');
  if(T){s+=mi(T[0],T[1],.3,1,rb+1.6);const ch=(a,m)=>a.map((t,i)=>C(A(t)[0],F(A(t)[1]+(i%2?.35:-.3)*rb),3,m)).join('');if(w.top=='tee')s+=[.42,.64,.86].map(t=>{const q=A(t),z=rb*.95;return Math.abs(cs)>.5?L(`M${q[0]} ${F(q[1]-z)} V${F(q[1]+z)}`,K,3.5):L(`M${F(q[0]-z)} ${F(q[1]-6+t*10)} H${F(q[0]+z)}`,K,3)}).join('');if(w.top=='tet')s+=ch([.35,.5,.68,.85,1],Y);if(w.top=='fleece')s+=ch([.32,.42,.52,.62,.74,.84,.94,1.04],'#FFDDE2');if(w.top=='rain')s+=ch([.45,.7,.95],WH);if(w.top=='hoodie')s+=C(F(nguc[0]-cs*4),F(nguc[1]-rb*.9),F(rb*.45),T[1])}
  if(mk)s+=[[.15,.3],[.7,-.35],[.45,.55],[.95,.2],[.3,-.5]].slice(0,Math.ceil(mk*5)).map(a=>{const q=A(a[0]);return E(q[0],F(q[1]+a[1]*rb),6.5,4.5,MD)}).join('');lop.push([0,s])}
 lop.sort((a,b)=>a[0]-b[0]);
 // đầu: các nét mặt nằm trên một quả cầu, xoay theo hướng nhìn
 const hd=pr(p.cx+p.dx,0,p.cz+p.dz),ph=nhin,cp1=Math.cos(ph),sp1=Math.sin(ph),bx=Rd*1.04,by=Rd*.95,cau=(a,e)=>[F(bx*Math.cos(e)*Math.cos(ph+a)),F(-by*Math.sin(e+p.pi*.8)+by*Math.cos(e)*Math.sin(ph+a)*.12),Math.cos(e)*Math.sin(ph+a)];let e='',tr='',id4='q'+(++id);
 const cup=h<35?26:h<60?12:0;
 if(n=='cat')[-1,1].forEach(i=>{const a=ph+i*1.5708,x=Rd*.56*Math.cos(a),z=Math.sin(a),r=Rd*(.36-.07*Math.abs(cp1)),m=x<-2?c:x>2?d:c,ng=(Math.abs(x)<4?0:Math.sign(x))*(8+cup),s=`<g transform="translate(${F(x)} ${F(-by*.62-z*2)}) rotate(${F(ng)})">`+P(`M${F(-r)} 4 L${F(x*.12)} ${F(-Rd*.68)} L${F(r)} 4Z`,m,`stroke="${m}" stroke-width="6" stroke-linejoin="round"`)+(sp1>-.15?P(`M${F(-r*.5)} 2 L${F(x*.12)} ${F(-Rd*.46)} L${F(r*.5)} 2Z`,bi?'#F9C4C4':K):'')+'</g>';z<-.2?tr=s+tr:tr+=s});
 if(n=='dino')e+=[[.5,1.15],[0,1.57],[-.5,2]].map(([_,t])=>{const x=F(Rd*Math.cos(t)*cp1),y=F(-by*Math.sin(t)+Rd*Math.cos(t)*sp1*.35);return P('M-8 7 L0 -13 L8 7Z',mix(O,'#B5AFA8',k),`transform="translate(${x} ${y}) rotate(${F(x*.9)})" stroke="${mix(O,'#B5AFA8',k)}" stroke-width="4" stroke-linejoin="round"`)}).join('');
 if(n=='dog'&&!w.hat)e+=C(F(-12-cp1*4),-31,12,c)+C(F(13-cp1*4),-30,11.5,d)+C(F(-cp1*3),-36,13,c);
 const tai=n=='dog'?[-1,1].map(i=>{const a=ph+i*1.65,x=Rd*.98*Math.cos(a),z=Math.sin(a),m=x<0?c:d;return[z,C(F(x),-4,9,d)+C(F(x*1.08),7,10,m)+C(F(x*1.04),18,9.5,m)]}):[];tai.filter(t=>t[0]<-.25).forEach(t=>tr+=t[1]);
 e=tr+e;e+=`<clipPath id="${id4}">${E(0,0,F(bx),F(by),'#000')}</clipPath><g clip-path="url(#${id4})">${R(-50,-45,100,90,0,d)+E(-6,-1.5,F(bx),F(by+1.5),c)}`;
 const mz=cau(0,-.34),th=sp1>-.55;if(bi&&th){const z=cau(0,-.42),b=cau(0,.55);e+=E(z[0],z[1],F(Rd*(.55+.3*Math.max(0,sp1))),F(Rd*.62),l)+E(b[0],b[1],F(5+3*Math.max(0,sp1)),F(Rd*.6),l)}
 if(th)e+=E(mz[0],F(mz[1]+3),F((n=='dino'?21:15)*(.72+.28*Math.max(0,sp1))),n=='dino'?13:11.5,l);e+='</g>';
 if(n=='dog'||n=='cat'){const z=cau(0,1.05);if(n=='cat'&&!bi&&z[2]>-.4)e+=L(`M${z[0]} ${F(z[1]-1)} v7 M${F(z[0]-9)} ${F(z[1]+2)} v5 M${F(z[0]+9)} ${F(z[1]+2)} v5`,d,3.6)}
 if(th&&sp1<.75)e+=E(F(mz[0]+cp1*5),F(mz[1]+2),9,8,l);
 if(th){const nx=F(mz[0]+cp1*(sp1<.75?9:0)),ny=F(mz[1]-3);if(n=='dino')e+=C(F(nx-5*Math.max(.3,sp1)),ny,1.9,d)+(sp1>.35?C(F(nx+5*sp1),ny,1.9,d):'');else e+=E(nx,ny,n=='dog'?5:4.2,3.6,n=='cat'?(bi?'#F29A9A':KD):N);
  const mx=F(mz[0]+cp1*4),my=F(mz[1]+6.5);e+=p.mo>.35?P(`M${mx-7} ${my-2} H${mx+7} Q${mx+7} ${F(my+9*p.mo)} ${mx} ${F(my+9*p.mo)} Q${mx-7} ${F(my+9*p.mo)} ${mx-7} ${my-2}Z`,'#8E2F45')+E(mx,F(my+6*p.mo),3.8,2.2,K):h<35?L(`M${mx-5} ${my+3} q5 -6 10 0`,N,2.6):L(`M${mx-5.5} ${my-1} q5.5 6 11 0`,N,2.6);
  if(n=='cat')[-1,1].forEach(i=>{const z=cau(i*.75,-.28);if(z[2]>.1)e+=L(`M${z[0]} ${z[1]} l${i*-1*F(13*sp1)||F(cp1*12)} -3 M${z[0]} ${F(z[1]+5)} l${i*-1*F(12*sp1)||F(cp1*11)} 2`,d,2)})}
 const cay=w.face;let nk=[];
 [-1,1].forEach(i=>{const z=cau(i*.44,.1);if(z[2]<.33)return;const hp=Math.min(1,.45+z[2]*.65),x=F(z[0]*.92),y=z[1];nk.push([x,y,hp]);
  if(cay=='mask')e+=E(x,y,F(15*hp),12,'#1E2A4F');
  if(p.mat==0)e+=L(`M${F(x-7*hp)} ${y} q${F(7*hp)} 5.5 ${F(14*hp)} 0`,cay=='mask'?WH:N,3.4);else if(p.mat==2)e+=L(`M${F(x-7*hp)} ${y+2} q${F(7*hp)} -9 ${F(14*hp)} 0`,cay=='mask'?WH:N,3.8);else if(p.mat==3)e+=L(`M${F(x-5*hp)} ${y-5} l${F(10*hp)} 10 M${F(x+5*hp)} ${y-5} l${F(-10*hp)} 10`,N,3.4);
  else{const cm=(v+.4)%4.6<.13;if(cm)e+=L(`M${F(x-7*hp)} ${y} h${F(14*hp)}`,N,3);else{e+=E(x,y,F(8.4*hp),10,WH)+(ir?C(F(x+cp1*1.6),y+1,F(6.6*hp),ir)+C(F(x+cp1*2),y+1,F(4.3*hp),N):C(F(x+cp1*2),y+1,F(5.8*hp),N))+C(F(x+cp1*2+1.8),y-1.4,1.9,WH);if(h<60)e+=P(`M${F(x-9*hp)} ${F(y-(h<35?1:4))} Q${F(x-9*hp)} ${y-12} ${x} ${y-12} Q${F(x+9*hp)} ${y-12} ${F(x+9*hp)} ${F(y-(h<35?1:4))}Z`,bi?mix(c,l,.3):mix(c,d,.35))}}
  if(h>=35){const m=cau(i*.82,-.2);if(m[2]>.2)e+=E(m[0],m[1],4.6,3,K,'opacity=".5"')}});
 if(cay=='round')nk.forEach(z=>e+=C(z[0],z[1],F(12.5*z[2]),'none',`stroke="${N}" stroke-width="3.6"`));if(cay=='sun')nk.forEach(z=>e+=E(z[0],z[1],F(14*z[2]),11.5,N)+L(`M${F(z[0]-5)} ${z[1]-4} l5 5`,'#7F93CF',3));if(cay&&nk.length>1)e+=L(`M${F(nk[0][0])} ${nk[0][1]-3} L${F(nk[1][0])} ${nk[1][1]-3}`,cay=='mask'?'#1E2A4F':N,cay=='mask'?9:4);
 tai.filter(t=>t[0]>=-.25).forEach(t=>e+=t[1]);
 if(mk)e+=[[-18,-20,7,4.5],[20,12,6,4.5],[-22,14,5,4]].slice(0,Math.ceil(mk*3)).map(a=>E(...a,MD)).join('')+(mk>.45?`<g transform="translate(${F(Math.sin(v*5)*5)} ${F(Math.cos(v*7)*4)})">${C(-32,-50,2.8,N)+C(28,-56,2.8,N)+C(42,-38,2.4,N)}</g>`:'');
 if(w.hat)e+=`<g transform="translate(${F(-cp1*2)} 1) scale(${F(bx/39*10)/10} 1)">${HAT[w.hat]()}</g>`;
 if(p.mat==3)e+=[0,1,2].map(i=>{const a=v*4+i*2.09;return C(F(Math.cos(a)*26),F(-by-12+Math.sin(a)*6),4,Y)}).join('');
 const co=[F((hd[0]+nguc[0])/2),F((hd[1]+by*.8+nguc[1]-rb*.7)/2)],cl=w.neck=='scarf'?L(`M${F(co[0]-rb*.95)} ${co[1]} q${F(rb*.95)} 9 ${F(rb*1.9)} 0`,K,10)+L(`M${F(co[0]+(cs<0?-6:6))} ${co[1]+6} v17`,KD,9):w.neck=='medal'&&sn>-.4?L(`M${F(co[0]-rb*.7)} ${co[1]-2} L${co[0]} ${co[1]+14} L${F(co[0]+rb*.7)} ${co[1]-2}`,B,4)+C(co[0],co[1]+18,8,YD)+C(co[0]-1,co[1]+17,6,Y):'';
 const DAU=`<g transform="translate(${hd}) rotate(${F(p.dau*57)})">${e}</g>`,THAN=lop.map(x=>x[1]).join('');
 let s=sn<-.3?DAU+cl+THAN:THAN+cl+DAU;const cy=-(rb+6);if(Math.abs(p.rot)>.5)s=`<g transform="rotate(${F(p.rot)} 0 ${F(cy*1.6)})">${s}</g>`;
 let tx='';if(chu){const dm=chu.length*9.5+22,x=F(hd[0]*g.s),y=F((hd[1]-by-(w.hat?34:22))*g.s-16);tx=chu=='z'?[0,1,2].map(i=>{const u=((v*.5+i/3)%1);return `<text x="${F(x+16+u*24)}" y="${F(y+34-u*42)}" font-size="${F(11+u*11)}" font-weight="800" fill="${N}" opacity="${F(Math.sin(u*3.14)*10)/10}">z</text>`}).join(''):R(F(x-dm/2),y-24,dm,27,13.5,WH)+P(`M${x-6} ${y+1} l5 9 l7 -9Z`,WH)+`<text x="${x}" y="${y-5}" text-anchor="middle" font-size="16" font-weight="800" fill="${N}">${chu}</text>`}
 return E(0,2,F((g.L*.55*Math.abs(cs)+rb+9)*g.s*(1-Math.min(.4,p.lift/70))),F((g.L*.24*Math.abs(sn)+7)*g.s),'#000','opacity=".13"')+`<g transform="scale(${g.s})">${s}</g>`+tx}
/* ---------- trạng thái ----------
 * G: trả lời gần nhất của máy chủ {co, s, xom, ngay, nghi}; CHO: việc đã bấm mà máy chủ chưa ghi. Màn hình luôn là G cộng CHO. */
let GG=null,CHO=[],GUI=null,ai='',joy=false,M=null,qi=0,henG=0,dangHoi1=null,lucHoi=0,tab='food',tiem='seed',hatChon='',chonT=null,vua='';
const {$,$$,esc,goi,bao,sl,nho,XU}=cc,cp=o=>JSON.parse(JSON.stringify(o)),ma=()=>cc.toi()?String(cc.toi().ma):'';
const S=()=>GG&&GG.s,ng=()=>GG.ngay,viXu=()=>NTL.vi(S()),giu=()=>{if(ai)nho.ghi('nt:'+ai,JSON.stringify({G:G0,CHO:GUI?GUI.ds.concat(CHO):CHO}))};
let G0=null; // bản máy chủ, chưa cộng việc đang chờ
function mo(){const m=ma();if(!m)return false;if(ai!==m){ai=m;GG=G0=null;CHO=[];GUI=null;M=null;chonT=null;lucHoi=0;try{const x=JSON.parse(nho.doc('nt:'+m));if(x&&x.G){G0=x.G;CHO=x.CHO||[];GG=ghep()}}catch(e){}}return true}
function apDung(g,a){const v=a[0],s=g.s;if(v=='g'||v=='t'||v=='tan'){const x=(g.xom||[]).find(y=>y.id==a[1]);if(!x)return{loi:'xom'};const o={o:x.o,them:0,h:80};return v=='g'?NTL.giup(s,o,a[2],g.ngay,''):v=='t'?NTL.trom(s,o,a[2],g.ngay,''):NTL.tromAn(s,o,g.ngay,'')}const l=NTL.lam(s,a,g.ngay);return l?{loi:l}:{}}
function ghep(){const g=cp(G0);if(g.s)[...(GUI?GUI.ds:[]),...CHO].forEach(a=>apDung(g,a));return g}
// một việc: làm ngay trên màn hình, xếp hàng gửi máy chủ
function lam(a){const r=apDung(GG,a);if(r.loi)return r;CHO.push(a);giu();clearTimeout(henG);henG=setTimeout(gui,CHO.length>60?200:1500);return r}
async function gui(){
 if(GUI||!CHO.length||!S())return;const m=ai;GUI={lo:Date.now().toString(36)+Math.random().toString(36).slice(2,8),ds:CHO};CHO=[];let lan=0;
 for(;;)try{const r=await goi('ntLam',GUI);if(ai!==m)return;GUI=null;if(r.ngay!==G0.ngay){giu();return hoi1(1)}G0={...G0,s:r.s};if(GUIxom)G0.xom=cp(GG.xom);nhan();break}
 catch(e){if(ai!==m)return;if(e.may||e.login){GUI=null;CHO=[];giu();if(!e.login){bao(e.message,1);hoi1(1)}return}if(++lan>2){CHO=GUI.ds.concat(CHO);GUI=null;giu();clearTimeout(henG);henG=setTimeout(gui,30000);return}await new Promise(r=>setTimeout(r,2500*lan))}
 if(CHO.length)gui()}
const GUIxom=true; // vườn hàng xóm: giữ phần mình vừa giúp cho tới lần hỏi sau
function nhan(){const cu=JSON.stringify(GG),g=ghep();giu();if(JSON.stringify(g)!==cu){GG=g;veLai()}}
// hỏi máy chủ: qua ngày mới, bài vừa nộp, ngày vừa ôn từ, vườn hàng xóm
function hoi1(ep){if(!mo())return Promise.resolve();if(!ep&&Date.now()-lucHoi<45000)return Promise.resolve();if(dangHoi1)return dangHoi1;lucHoi=Date.now();const m=ai;
 return dangHoi1=(async()=>{for(let i=0;i<20&&GUI;i++)await new Promise(r=>setTimeout(r,500));if(CHO.length)await gui();const r=await goi('ntVao');if(ai!==m)return;G0={co:r.co,s:r.s||null,xom:r.xom||[],ngay:r.ngay,nghi:r.nghi};nhan()})().catch(e=>{lucHoi=0;if(/Unknown request/.test(e.message)){GG=G0={co:0};giu()}}).finally(()=>{dangHoi1=null})}
const coNT=()=>{mo();return !!(GG&&GG.co)},coThu=()=>coNT()&&S()&&S().sp&&!S().chon;

// ---------- lời nhắc, lấy theo bài thật của em ----------
const TB={xu:'You don’t have enough coins yet.',nuoc:'No water left. Finish a task or review words to get more.',no:'I’m full, thank you! No coins used.',luot:'No helps left today.',cho:'Give them a day to pick it first.',lon:'This plant is still growing.',trong:'Nothing here.',chin:'Choose a ripe plant.'};
const bai=()=>cc.bai().filter(b=>!b.lan&&!b.thu&&!b.dong&&!b.het&&!b.lop&&b.loai!='course'),qh=()=>bai().filter(b=>b.han&&new Date(b.han)<Date.now()).sort((a,b)=>a.han<b.han?-1:1),hn=()=>{const d=new Date().toDateString();return bai().filter(b=>b.han&&new Date(b.han)>=Date.now()&&new Date(b.han).toDateString()==d)};
const mud=()=>S().c<80?(80-S().c)/80:0,thirsty=()=>S().o.filter(p=>p&&!p.w).length,bugs=()=>S().o.filter(p=>p&&p.s).length,ready=()=>S().o.filter(p=>p&&NTL.hai1(p)).length;
function word(){const s=S(),q=qh()[0],h=hn()[0];
 if(q)return[s.h<35?`I feel weak… “${q.ten}” is overdue. Can we finish it together?`:`“${q.ten}” is overdue. Let’s catch up!`,'Do it now','bai:'+q.giao];
 if(h)return[`“${h.ten}” is due today. Shall we start?`,'Start','bai:'+h.giao];
 const n=cc.soHen();if(n&&cc.daOn()<5)return[`We haven’t reviewed our words today. ${sl(n,'word')} ${n==1?'is':'are'} waiting!`,'Review words','#/tu'];
 if(bugs())return['Help! There is a bug in our garden.','Go to the garden','#/farm'];
 if(thirsty()&&s.nuoc)return[`We still have ${sl(thirsty(),'plant')} to water today.`,'Go to the garden','#/farm'];
 if(s.c<45)return['I’m covered in mud. Can we go to the spa?','Go to the spa','#/farm/spa'];
 if(s.h<60)return['My tummy is rumbling. Do we have any food?','Feed me','#/farm/pet'];
 if(!s.o.some(Boolean)&&Object.keys(s.hat).length)return['Our garden is empty. Shall we plant some seeds?','Go to the garden','#/farm'];
 return[bai().length?'Nothing is due today. I’m proud of you!':'All done for today. I’m proud of you!','','']}
const nutW=([t,b,a])=>b?a[0]=='#'?`<a class="nut" href="${a}">${b}</a>`:btn(a,b,''):'';
const btn=(a,t,c='nhe',x='')=>`<button type="button" data-nt="${a}" class="nut ${c}" ${x}>${t}</button>`;
const me=(x={})=>{const s=S();return{sp:s.sp,m:s.m,st:NTL.co(s.g),h:s.h,w:s.trom?{...s.mac,face:'mask'}:s.mac,mud:mud(),...x}};
const cua=()=>cc.cho().replace(/^#\//,'').split('/'),trangNao=()=>{const[t,x]=cua();return t!='farm'?'':!coThu()?'pick':/^x-/.test(x||'')?'garden':['pet','shop','spa'].includes(x)?x:'garden'},khach=()=>{const[t,x]=cua();return t=='farm'&&/^x-/.test(x||'')?(GG.xom||[]).find(y=>'x-'+y.id==x)||null:null};
const TX=x=>esc(x.ten);

// ---------- nông trại nhìn chéo ----------
const pos=i=>{const r=Math.floor(i/6),c=i%6;return[500+(c-r)*62,196+(c+r)*32]},dia=(x,y,a,b)=>`M${x} ${y-b} L${x+a} ${y} L${x} ${y+b} L${x-a} ${y}Z`;
const tree=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${E(0,2,34,8,'#7CBF5B')+R(-7,-34,14,36,5,BR)+C(-20,-52,22,GD)+C(20,-54,22,GD)+C(0,-72,28,G)+C(-8,-52,20,G)}</g>`;
const barnHouse=`<g transform="translate(64 40)">${E(84,128,112,17,'#7CBF5B')+R(150,20,40,106,12,'#D3DCE8')+R(174,20,16,106,8,'#B4C1D3')+P('M146 30 Q170 -6 194 30Z','#8FA0B8')+R(14,56,136,72,4,'#E5484D')+R(110,56,40,72,4,'#C2323A')+P('M2 60 L30 22 L82 4 L134 22 L162 60Z','#7A4A2E')+P('M82 4 L134 22 L162 60 H112Z','#61391F')+R(56,78,52,50,3,WH)+L('M58 80 L106 126 M106 80 L58 126','#E5484D',5)+R(68,30,28,20,4,Y)}</g>`;
const boVo=s=>s.replace(/^<svg[^>]*>|<\/svg>$/g,''),noSoil=s=>s.replace(/^<ellipse[^>]*><ellipse[^>]*>/,'');
const fence=(a,b,n)=>{let s='';for(let i=0;i<=n;i++){const x=a[0]+(b[0]-a[0])*i/n,y=a[1]+(b[1]-a[1])*i/n;s+=P(`M${x-6} ${y} V${y-36} L${x} ${y-44} L${x+6} ${y-36} V${y}Z`,i%2?WH:'#F1E6D4')}return L(`M${a[0]} ${a[1]-28} L${b[0]} ${b[1]-28} M${a[0]} ${a[1]-13} L${b[0]} ${b[1]-13}`,'#E3D3BA',6)+s};
const vuon=()=>khach()||S();
function crops(){const v=vuon(),pl=v.o,land=v.dat,nha=!khach();let g='';
 [...Array(36).keys()].sort((a,b)=>pos(a)[1]-pos(b)[1]).forEach(i=>{const[x,y]=pos(i),p=pl[i];
  if(i>=land*6){g+=P(dia(x,y,60,30),'#8CCB69')+(i==land*6&&nha?R(x-4,y-34,8,34,3,BRD)+R(x-34,y-62,68,34,7,BR)+R(x-29,y-57,58,24,4,'#F6DDA2')+`<text x="${x}" y="${y-39}" text-anchor="middle" font-size="17" font-weight="800" fill="${N}">${NTL.DAT[land]}</text>`:'');return}
  const w=p&&p.w;g+=P(dia(x,y,60,30),w?'#8A5632':'#C4935F')+L(`M${x-38} ${y-3} L${x+3} ${y+18} M${x-18} ${y-13} L${x+22} ${y+8} M${x+1} ${y-22} L${x+41} ${y-2}`,w?'#74441F':'#AF7E4C',4);
  if(p){if(NTL.chin(p)&&!NTL.heo(p))g+=E(x,y,35,17,'#FFE08A','opacity=".85"');g+=`<g transform="translate(${x-48} ${y-85}) scale(.8)">${noSoil(plant(p.k,stg(p),{wilt:NTL.heo(p),bug:p.s}))}</g>`;
   if(!p.w)g+=`<g transform="translate(${x+24} ${y-10}) scale(.75)">${P('M10 0 Q20 12 20 17 A10 9 0 0 1 0 17 Q0 12 10 0Z',WH)+P('M10 4 Q17 13 17 17 A7 6.500 0 0 1 3 17 Q3 13 10 4Z',B)}</g>`}});return g}
function lab(i){const v=vuon(),p=v.o[i];if(i>=v.dat*6)return khach()?'Grass':'Land for sale';if(!p)return'Empty plot';const n=NTL.CAY[p.k][1];return PL[p.k][0]+': '+(p.s?'has a bug':NTL.heo(p)?'wilting, needs water':!p.w?'needs water':NTL.chin(p)?'ready to pick':`day ${p.a} of ${n}`)}
function farm(){const n=khach(),co=(n||S()).co;return `<div class="nt-fx" id="nt-fx"><svg id="nt-farm" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Farm">${R(-300,-60,1600,760,0,'#A5DB7E')+E(180,560,330,110,'#98D26F')+E(860,300,300,120,'#B2E28D')+P('M150 168 Q170 260 60 330 L-300 420 V480 L90 372 Q240 300 214 168Z','#EBCF9A')+tree(330,86,.8)+tree(400,66,.6)+tree(640,72,.7)+tree(955,250,.95)+tree(60,590,1)+barnHouse}
<g transform="translate(742 -4) scale(.6)">${boVo(kennel())}</g>${co.includes('pond')?E(880,552,96,36,'#2F93DE')+E(880,547,88,30,B)+E(850,545,18,8,GD)+E(912,556,15,7,G)+C(846,540,6,K):tree(905,560,.8)}${fence([66,352],[468,144],11)+fence([532,144],[934,352],11)}${R(30,428,46,52,8,BR)+R(58,428,18,52,7,BRD)+E(53,428,23,9,'#6B4226')+E(53,428,17,6,B)}${P('M500 154 L890 356 L500 558 L110 356Z','#6B3F1F')+P('M500 140 L890 342 L500 544 L110 342Z','#9C6A3E')}
${co.includes('crow')?`<g transform="translate(452 48) scale(2.1)">${DECO[0].s}</g>`:''}${co.includes('lamp')?[...Array(12)].map((_,i)=>{const t=i/11,l=t<.5,u=l?t*2:(t-.5)*2;return C(l?66+402*u:532+402*u,(l?352-208*u:144+208*u)-52,8,[Y,K,B,O][i%4])}).join(''):''}
<g id="nt-crops" pointer-events="none">${crops()}</g>${n&&S().trom?`<g transform="translate(905 190) scale(.62)" pointer-events="none">${pet({sp:n.sp,m:n.m,st:NTL.co(n.g),h:90,w:n.mac})}</g>`:''}
<g>${[...Array(36).keys()].map(i=>`<path d="${dia(...pos(i),60,30)}" data-i="${i}" class="nt-hit" tabindex="0" role="button" aria-label="${lab(i)}"/>`).join('')}</g>${S().trom?R(-300,-60,1600,760,0,'#1E2A4F','opacity=".5" pointer-events="none"')+C(930,60,34,'#FFF1C2','pointer-events="none"'):''}</svg>
<div id="nt-tip" hidden></div><div id="nt-walker" class="sm" role="button" tabindex="0" aria-label="Stroke ${esc(S().nm)}"><div id="nt-wk"></div></div>${banHTML(n,'sm')}</div>`}
function hud(){const s=S(),n=khach();if(s.trom)return n?`<span class="nt-hud"><b>Shh!</b> ${n.trom?`Take one ripe plant from ${TX(n)}.`:`${TX(n)}’s garden is guarded tonight. Try another one.`}</span>${n.trom?btn('tan:'+n.id,`Take ${esc(n.nm)}’s snack instead`):''}${btn('ve','Go home, take nothing')}`:`<span class="nt-hud"><b>Shh!</b> Choose a neighbour’s garden above.</span>${btn('ve','Stay home, take nothing')}`;
 return n?`<span class="nt-hud"><b>${s.gd==ng()?s.gn:NTL.LUOT}</b> helps left today</span><span class="nt-hud"><b>${s.yeu}</b> of 10 thank-yous</span><a class="nut nhe" href="#/farm">Back to my garden</a>`:`<span class="nt-hud">${DROP}<b>${s.nuoc}</b> drops</span>${btn('all','Water all','nt-xanh',s.nuoc&&thirsty()?'':'disabled')}${btn('pick','Pick all'+(ready()?' '+ready():''),'',ready()?'':'disabled')}${s.dat<6?btn('dat',`Buy a row of land, ${NTL.DAT[s.dat]}`,'nhe',viXu()<NTL.DAT[s.dat]?'disabled':''):''}`}

// ---------- hình ----------
const ava=(o,t=78)=>`<svg viewBox="-60 -70 120 112" aria-hidden="true"><g transform="translate(0 ${t})">${pet({...o,st:1})}</g></svg>`;
const cloud=(x,y,s)=>`<g transform="translate(${x} ${y}) scale(${s})">${C(-26,0,18,WH)+C(0,-12,24,WH)+C(26,-2,18,WH)+R(-44,-2,88,20,10,WH)}</g>`;
const kennel=()=>`<svg viewBox="0 0 300 220" aria-hidden="true">${E(150,206,130,12,'#000','opacity=".1"')+R(52,92,196,112,10,'#FFC27A')+R(196,92,52,112,10,'#F0A654')+[118,144,170].map(y=>L(`M58 ${y} H242`,'#F0A654',3)).join('')+P('M150 14 L278 98 Q284 108 272 110 H28 Q16 108 22 98Z','#E5484D')+P('M150 14 L278 98 Q284 108 272 110 H206 Q196 60 150 14Z','#C2323A')+P('M104 204 V150 Q104 112 150 112 Q196 112 196 150 V204Z','#5A3A22')+E(150,204,42,9,'#FF7896')+R(112,78,76,24,12,WH)+C(134,90,5,BR)+C(166,90,5,BR)+R(134,86,32,8,4,BR)+E(258,200,24,8,BR)+P('M232 200 H284 L279 214 H237Z',B)}</svg>`;
const patch=()=>{const f=(S()?S().o:[]).filter(p=>p).sort((a,b)=>stg(b)-stg(a));return `<svg viewBox="0 0 300 220" aria-hidden="true">${E(150,206,140,12,'#000','opacity=".1"')+[...Array(8)].map((_,i)=>P(`M${14+i*35} 190 V96 L${28+i*35} 80 L${42+i*35} 96 V190Z`,i%2?'#F1E6D4':WH)).join('')+R(10,112,280,12,6,'#E3D3BA')+R(10,160,280,12,6,'#E3D3BA')+P('M12 172 H288 L278 212 H22Z',BRD)+P('M12 172 H288 L284 186 H16Z',BR)}${[0,1,2].map(i=>f[i]?`<g transform="translate(${-2+i*82} 62) scale(.95)">${noSoil(plant(f[i].k,stg(f[i]),{wilt:NTL.heo(f[i])}))}</g>`:'').join('')}<g transform="translate(248 160)">${L('M30 14 L46 -4',BD,7)+E(47,-6,6,4,B)+L('M-2 6 Q-16 22 -2 34',BD,6)+R(-4,0,38,42,8,B)+R(20,0,14,42,7,BD)}</g></svg>`};
const troi=`<svg class="nt-sky" viewBox="0 0 1200 460" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${R(0,-200,1200,660,0,'#BFE6FF')+C(985,66,34,Y)+cloud(600,150,.7)+cloud(180,60,.6)+E(250,370,420,130,'#8EDB82')+E(950,380,460,140,'#7BD06F')+R(0,340,1200,130,0,G)+R(0,408,1200,60,0,'#52B544')}</svg>`;

// cảnh ở trang chủ, dưới lời chào
function canh(){if(!coNT())return'<div id="nt-canh"></div>';
 if(!coThu())return `<div id="nt-canh"><section class="bmoi nt-moi"><div><p>New</p><h2>Choose a pet to raise</h2><a href="#/farm">It grows when you study, and it has its own garden.</a></div><div class="nt-ba">${['dog','cat','dino'].map((k,i)=>ava({sp:k,m:i==1?1:0,h:90})).join('')}</div><a class="nut" href="#/farm">Choose my pet</a></section></div>`;
 const s=S(),w=word();return `<div id="nt-canh"><div class="nt-scene" id="nt-scene">${troi}<div class="nt-rem"><b>${esc(w[0])}</b>${nutW(w)}</div>
<div class="nt-doors"><a href="#/farm/pet">${kennel()}<span>${esc(s.nm)}’s house<small>${s.h<35?'Very thin':s.c<45?'Needs a bath':s.h<60?'Hungry':'Happy and healthy'}</small></span></a><a href="#/farm">${patch()}<span>My garden<small>${bugs()?sl(bugs(),'bug')+' to catch':ready()?sl(ready(),'plant')+' to pick':thirsty()?sl(thirsty(),'plant')+' to water':s.o.some(Boolean)?'All watered':'Ready for seeds'}</small></span></a></div><div id="nt-ball" hidden><svg viewBox="0 0 48 48" width="38" height="38" aria-hidden="true">${DECO[3].s}</svg></div><div id="nt-walker" role="button" tabindex="0" aria-label="Stroke ${esc(s.nm)}"><div id="nt-wk"></div></div>${banHTML((GG.xom||[]).find(x=>x.nha),'')}</div></div>`}

// ---------- các trang #/farm ----------
const sub=t=>{const n=khach(),T=trangNao();return `<div class="chao nt-top"><h1>${t}</h1><a class="oxu" href="#/xep">${XU}<span><b>${viXu()}</b> ${viXu()==1?'coin':'coins'}<small>Leaderboard</small></span></a></div><div class="tab nt-tab">${[['','Garden','garden'],['/pet',esc(S().nm)+'’s house','pet'],['/shop','Shop','shop'],['/spa','Spa','spa']].map(a=>`<a href="#/farm${a[0]}" ${T==a[2]&&!n?'aria-current="page"':''}>${a[1]}</a>`).join('')}</div>`};
const V_={
pick(){const t=chonT=chonT||{sp:'cat',m:1,nm:TENTHU.cat};return `<h1>Choose your pet</h1><p class="mo">You will raise this one pet all year, so choose carefully.</p><div class="nt-p3">${Object.keys(MAU).map(k=>`<button type="button" data-nt="sp:${k}" aria-pressed="${t.sp==k}" aria-label="${LTHU[k]}">${card({sp:k,m:t.sp==k?t.m:k=='cat'?1:0,st:1,h:92,joy:t.sp==k,up:t.sp==k})}<b>${LTHU[k]}</b></button>`).join('')}</div>
<fieldset class="nt-mau"><legend>Colour</legend>${MAU[t.sp].map((c,i)=>`<button type="button" data-nt="mau:${i}" aria-pressed="${t.m==i}">${ava({sp:t.sp,m:i,h:90})}<span>${c[0]}</span></button>`).join('')}</fieldset>
<div class="nt-nm"><label for="nt-ten">Its name<input id="nt-ten" maxlength="12" autocomplete="off" value="${esc(t.nm)}"></label>${btn('nuoi','Take it home','')}</div>`},
garden(){const s=S(),n=khach(),sd=Object.keys(NTL.CAY).filter(k=>s.hat[k]>0),b=s.kho,tot=b.reduce((a,x)=>a+NTL.gia(x,ng()),0);if(!s.hat[hatChon])hatChon=sd[0]||'';
 return `${sub(n?TX(n)+'’s garden':'My garden')}${GG.nghi?'<p class="nt-nghi">Your farm is on holiday. Nothing gets thirsty or hungry until Thầy Độ starts it again.</p>':''}${(GG.xom||[]).length?`<div class="nt-nbs" role="group" aria-label="Gardens to visit"><a href="#/farm" ${n?'':'aria-current="page"'}>${ava(me())}Mine</a>${GG.xom.map(x=>`<a href="#/farm/x-${x.id}" ${n==x?'aria-current="page"':''}>${ava({sp:x.sp,m:x.m,h:90,w:x.mac})}${TX(x)}</a>`).join('')}</div>`:''}
<div class="nt-frame">${farm()}<div class="nt-bar" id="nt-bar">${hud()}</div></div>
${n?`<p class="mo nt-hint">${s.trom?'The owner is paid back and can chase you.':`Water a dry plant or catch a bug to earn a thank-you. Ten thank-yous make a free seed. If a ripe plant has waited a day, pick it for ${TX(n)} and keep 10% of the money.`}</p>`:`<p class="mo nt-hint">Click a plot, or hold and sweep across many plots to plant, water or pick them. A finished task gives 12 drops of water, and a day of word review gives 8.</p><div class="nt-duo"><section><h2>My seeds</h2><div class="nt-shop">${sd.map(k=>`<button type="button" data-nt="cur:${k}" aria-pressed="${hatChon==k}">${psvg(k,3)}${PL[k][0]}<b>× ${s.hat[k]}</b></button>`).join('')}<a href="#/farm/shop" data-nt="tiem:seed"><svg viewBox="0 0 48 48" aria-hidden="true">${L('M24 12 V36 M12 24 H36',GD,7)}</svg>Buy seeds</a></div></section>
<section><h2>My barn</h2>${b.length?`<div class="nt-shop">${[...new Set(b.map(x=>x.k))].map(k=>`<button type="button" data-nt="${NTL.CAY[k][2]?'lo':'anrau'}:${k}">${psvg(k,3)}${b.filter(x=>x.k==k).length} × ${PL[k][0]}<b>${NTL.CAY[k][2]?'Put in vase':'Feed '+esc(s.nm)}</b></button>`).join('')}</div><p class="nt-sell">${btn('ban',`Sell all for ${sl(tot,'coin')}`,'')}<span class="mo">${b.some(x=>NTL.cach(x.d,ng())>3)?'Some are no longer fresh and sell for less.':'Everything is fresh.'}</span></p>`:'<p class="mo">Ripe plants you pick are kept here. They stay fresh for 3 days.</p>'}</section></div>`}`},
pet(){const s=S(),st=NTL.co(s.g),w=word(),nx=NTL.MOC[st+1],wet=s.h<60,mt=(n,v,c,x)=>`<div class="nt-mt"><span>${n}</span><i><u style="width:${v}%;background:${c}"></u></i><em>${x}</em></div>`;return `${sub(esc(s.nm)+'’s house')}<div class="nt-duo3"><div class="nt-room"><svg viewBox="0 0 640 540" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${R(-600,-300,1840,840,0,'#FFEFC2')+R(-600,424,1840,116,0,'#E2A66B')+R(-600,424,1840,10,0,'#C98B50')+`<clipPath id="nt-win">${R(400,60,180,190,14,'#000')}</clipPath>`+R(388,48,204,214,20,WH)+`<g clip-path="url(#nt-win)">${R(400,60,180,190,0,wet?'#A9BDD3':'#BFE6FF')+(wet?'<g class="nt-rain">'+[...Array(18)].map((_,i)=>L(`M${405+i*37%175} ${-40+i*53%300} l-4 15`,'#E4EEF8',4)).join('')+'</g>':C(540,100,20,Y))+E(440,262,90,46,wet?'#7FA889':G)+E(560,266,80,36,wet?'#6C9576':GD)}</g>`+R(485,60,10,190,0,WH)+R(400,150,180,10,0,WH)+R(40,300,130,12,6,BRD)+[[50,B,58],[66,K,48],[82,Y,64]].map(a=>R(a[0],300-a[2],14,a[2],3,a[1])).join('')+[...Array(Math.min(s.lo,5))].map((_,i)=>{const x=138+(i-Math.min(s.lo-1,4)/2)*11,y=236-(i%2)*10;return L(`M140 272 L${x} ${y}`,GD,3)+C(x,y,8,[Y,K,V,O,Y][i])+C(x,y,3,WH)}).join('')+R(126,268,28,32,7,O)+E(320,484,210,34,'#F59FB2')+E(320,482,160,24,'#FFC4D0')+(s.h>60?E(107,452,22,8,BR):'')+R(78,452,58,12,6,BD)+R(70,458,74,28,10,B)+E(320,486,62*ST[st].s*1.3,9,'#000','opacity=".14"')}<g id="nt-pet" transform="translate(320 484) scale(1.38)"><g class="${joy&&s.h>=35?'nt-hop':''}">${pet(me({joy,up:joy&&s.h>=60}))}</g></g></svg><div class="nt-bub"><b>${esc(w[0])}</b>${w[2]!='#/farm/pet'?nutW(w):''}</div></div>
<div><p class="mo">${ST[st].n}, ${sl(NTL.cach(s.tao,ng())+1,'day')} together</p>${mt('Health',s.h,s.h<35?KD:s.h<60?O:G,s.h<35?'Very thin':s.h<60?'Tired':'Healthy')+mt('Clean',s.c,s.c<45?BR:B,s.c<45?'Muddy':s.c<80?'A bit dusty':'Clean')+mt('Growth',nx?(s.g-NTL.MOC[st])/(nx-NTL.MOC[st])*100:100,Y,nx?s.g+'/'+nx:'Fully grown')}${s.no?`<p class="nt-hint">${esc(s.nm)} can’t get fully healthy until the overdue work is done.</p>`:''}${s.c<80?'<p style="margin-top:12px"><a class="nut nhe" href="#/farm/spa">Go to the spa</a></p>':''}
<div class="tab" role="group" aria-label="Shop">${[['food','Food'],['wear','Clothes']].map(x=>`<button type="button" data-nt="tab:${x[0]}" aria-pressed="${tab==x[0]}">${x[1]}</button>`).join('')}</div><div class="nt-shop">${goods(tab)}</div></div></div>`},
shop(){return `${sub('Shop')}<div class="tab nt-tab" role="group" aria-label="Shelves">${[['seed','Seeds'],['rare','Rare seeds'],['food','Pet food'],['wear','Clothes'],['deco','Garden and toys']].map(a=>`<button type="button" data-nt="tiem:${a[0]}" aria-pressed="${tiem==a[0]}">${a[1]}</button>`).join('')}</div><svg class="nt-awn" viewBox="0 0 1200 50" preserveAspectRatio="none" aria-hidden="true">${[...Array(16)].map((_,i)=>P(`M${i*75} 0 h75 v26 a37.500 22 0 0 1 -75 0Z`,i%2?'#F4F6FA':'#E5484D')).join('')}</svg><div class="nt-shop nt-big">${goods(tiem)}</div><p class="mo nt-hint">${{seed:'Fresh plants sell for 25% more than the seed.',rare:'Rare plants sell for 50% more. Two of them are never for sale: you can only win them by handing in homework on time.',deco:'A scarecrow keeps most bugs away.'}[tiem]||''}</p>`},
spa(){const s=S();return `${sub('Pet spa')}<div class="nt-duo3"><div class="nt-room"><svg id="nt-tub" viewBox="0 0 640 540" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${R(-600,-300,1840,840,0,'#D9EDFF')+[...Array(16)].map((_,i)=>L(`M${-280+i*80} -200 V420`,'#C6E2F8',3)).join('')+[...Array(8)].map((_,i)=>L(`M-600 ${-120+i*70} H1240`,'#C6E2F8',3)).join('')+R(-600,430,1840,110,0,'#9CCBEF')+R(60,150,120,12,6,BRD)+R(74,100,22,50,6,K)+R(104,112,26,38,6,G)+R(140,96,20,54,6,Y)+L('M560 430 V130 Q560 96 526 96 H480','#B4C1D3',12)+P('M452 96 H508 L518 116 H442Z','#8FA0B8')}${s.tam?[0,1,2,3,4].map(i=>L(`M${456+i*12} 126 v26 m0 24 v30`,'#8CCBFA',5)).join(''):''}<g transform="translate(320 432) scale(1.6)" id="nt-tubpet">${pet(me({joy:!s.tam&&s.c>=100}))}</g>${P('M120 372 H520 L494 482 Q488 500 466 500 H174 Q152 500 146 482Z',WH)+P('M440 372 H520 L494 482 Q488 500 466 500 H420 Q446 440 440 372Z','#E3EAF4')+R(104,356,432,28,14,WH)+R(440,356,96,28,14,'#E3EAF4')+R(180,498,28,18,6,Y)+R(432,498,28,18,6,YD)}${s.tam?[[142,22],[176,28],[214,20],[262,14],[320,13],[378,14],[428,20],[464,28],[498,22]].map((a,i)=>C(a[0],356-i%2*6,a[1],i%2?WH:'#F1F8FF')).join(''):''}</svg>${s.tam?'<div class="nt-bub nt-b9"><b>Rub me clean!</b></div>':''}</div>
<div><div class="nt-mt"><span>Clean</span><i><u id="nt-cb" style="width:${s.tam?Math.max(s.c,ki):s.c}%;background:${B}"></u></i><em id="nt-ct">${Math.round(s.tam?Math.max(s.c,ki):s.c)}/100</em></div>${s.tam?`<p class="nt-hint">Move the mouse or your finger over ${esc(s.nm)} until all the mud is gone.</p><p style="margin-top:14px">${btn('ki','Scrub','')}</p>`:s.c>=80?`<p class="nt-hint">${esc(s.nm)} is clean. Come back in a few days.</p>`:`<div class="nt-spl">${[['Quick bath','Washes off all the mud'],['Bubble bath','Clean, and health +6'],['Full spa day','Clean, health +12, stays clean 3 days longer']].map((x,i)=>`<button type="button" data-nt="spa:${i}" ${viXu()<NTL.SPA[i][0]?'disabled':''}><span><b>${x[0]}</b><small>${x[1]}</small></span><strong>${XU}${NTL.SPA[i][0]}</strong></button>`).join('')}</div>`}</div></div>`}};
function goods(t){const s=S(),v=viXu();
 if(t=='seed'||t=='rare')return Object.keys(PL).filter(k=>!!NTL.CAY[k][3]==(t=='rare')).map(k=>{const c=NTL.CAY[k];return c[4]?`<div class="nt-lock">${psvg(k,3)}${PL[k][0]}<b>Not for sale</b><small>sells for ${NTL.ban(k)}</small></div>`:`<button type="button" data-nt="hat:${k}" ${v<c[0]?'disabled':''}>${psvg(k,3)}${PL[k][0]}<b>${c[0]}</b><small>sells for ${NTL.ban(k)}${s.hat[k]?`, you have ${s.hat[k]}`:''}</small></button>`}).join('');
 return({food:FOOD,wear:WEAR,deco:DECO}[t]||[]).map(x=>{const own=s.co.includes(x.k),on=own&&(t=='deco'||s.mac[x.t]==x.k);return `<button type="button" data-nt="${t=='food'?'an':own?t=='wear'?'mac':'co':'mua'}:${x.k}" ${t=='food'?'':`aria-pressed="${on}"`} ${!own&&v<x.p?'disabled':''}><svg viewBox="0 0 48 48" aria-hidden="true">${x.s||ico(x)}</svg>${x.n}<b>${t=='deco'&&own?'Yours':on?'Wearing':own?'Wear':x.p}</b></button>`}).join('')}

// ---------- hộp thoại: quà, câu hỏi, tin nhắn ----------
const BUG=()=>`<svg viewBox="50 70 60 36" width="150" aria-hidden="true">${plant('sun',0,{bug:1}).split('</g></g>').pop()}</svg>`,mat=(o)=>ava(o).replace('<svg ','<svg width="190" '),HOP=o=>`<svg viewBox="0 0 160 130" width="180" aria-hidden="true"><g class="${o?'':'nt-idle'}">${R(26,56,108,68,8,V)+R(100,56,34,68,8,VD)+R(70,56,20,68,0,Y)+(o?'':R(18,38,124,26,8,VD)+R(70,38,20,26,0,YD)+L('M80 36 Q52 4 46 26 Q46 38 80 36 Q108 4 114 26 Q114 38 80 36',Y,8))}</g></svg>`;
const tenQua=c=>c.l=='xu'?`+${c.n} coins`:c.l=='nuoc'?`${c.n} water drops`:c.l=='hat'?(c.n>1?c.n+' ':'')+PL[c.k][0]+' seed'+(c.n>1?'s':''):(WEAR.find(x=>x.k==c.k)||{}).n||'';
// câu hỏi lấy từ sổ tay của em; chưa đủ từ thì lấy từ vựng mỗi ngày của trang đăng nhập
function hoiTu(){let a=cc.tu();if(new Set(a.map(x=>x[1])).size<4)a=(window.LQD_TUVUNG||[]).map(x=>[x[0],x[3]]);a=a.filter(x=>x[0]&&x[1]&&x[1].length<90);const q=a[Math.floor(Math.random()*a.length)]||['garden','khu vườn'],kh=[...new Set(a.map(x=>x[1]).filter(v=>v!=q[1]))].map(v=>[Math.abs(v.length-q[1].length)+Math.random()*6,v]).sort((x,y)=>x[0]-y[0]).slice(0,2).map(x=>x[1]),d=[q[1],...kh];for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}return{w:q[0],d,a:q[1]}}
function modal(){const w=(l,x)=>`<div aria-label="${l}">${x}</div>`;
 if(M.t=='hop'){const c=M.c;return w('Gift',`${M.o&&c.l=='hat'?`<svg viewBox="0 0 120 130" width="150" aria-hidden="true">${plant(c.k,3)}</svg>`:HOP(M.o)}<h2>${M.o?tenQua(c):c.vi=='bai'?'A rare seed!':'A surprise gift!'}</h2><p>${M.o?c.vi=='bai'?`The plant sells for ${NTL.ban(c.k)} coins.`:'It is yours now.':c.vi=='bai'?'You handed in your homework on time, and a rare seed fell out.':'You reviewed your words, and something was waiting.'}</p>${btn('mo',M.o?'Great':'Open it','')}`)}
 if(M.t=='mn')return w('Mask',`${mat(me({w:{...S().mac,face:'mask'}}))}<h2>A sneaky mask!</h2><p>${esc(S().nm)} may sneak into one garden and take one plant. Or keep it friendly and take 20 coins.</p><div class="nt-opt">${btn('mn:1','Go sneaking','')+btn('mn:0','Take 20 coins')}</div>`);
 if(M.t=='trom')return w('News',`${mat({...M.thu,w:{...(M.thu.w||{}),face:'mask'}})}<h2>${esc(M.x.ai)} took your ${PL[M.x.k][0].toLowerCase()}!</h2><p>Answer one word question to chase ${esc(M.x.ai)} and get it back.</p>${btn('duoi','Chase!','')}`);
 if(M.t=='tin')return w('News',`${mat(me({joy:1}))}<h2>While you were away</h2><ul class="nt-tin">${M.ds.map(t=>`<li>${t.l=='giup'?`${esc(t.ai)} helped in your garden${t.n>1?` ${t.n} times`:''}.`:t.l=='hai'?`${esc(t.ai)} picked your ${PL[t.k][0].toLowerCase()} for you. You got ${sl(t.xu,'coin')}.`:t.l=='hiem'?`${esc(t.ai)} sneaked a piece of your ${PL[t.k][0].toLowerCase()}. The plant is still yours.`:`${esc(t.ai)} sneaked a snack from ${esc(S().nm)}’s bowl.`}</li>`).join('')}</ul>${btn('tin','OK','')}`);
 const q=M.q;return w('Question',`${M.k=='sau'||M.k=='gsau'?BUG():''}<h2>${esc(q.w)}</h2><p>${M.sai?'Not that one. Try again.':M.k=='sau'||M.k=='gsau'?'Choose the right meaning to catch the bug.':M.k=='canh'?'A scarecrow is on guard. Choose the right meaning to get past it.':'Choose the right meaning. You have one try.'}</p><div class="nt-opt" lang="vi">${q.d.map((x,i)=>btn('tl:'+i,esc(x))).join('')}</div>`)}
function veM(){let d=$('#nt-hop');if(!M){if(d)d.remove();return}if(!d){d=document.createElement('dialog');d.id='nt-hop';document.body.append(d);d.addEventListener('close',()=>{if(d.isConnected){d.remove();M=null}})}d.innerHTML=modal();if(!d.open)d.showModal();$('button',d)?.focus()}
// có quà hoặc tin chưa xem thì mở, chỉ ở trang chủ, trang Farm và lúc vừa ôn từ xong
function moTin(){if(M||!coThu()||$('dialog')||cc.phien()||!(cc.cho().replace(/^#\/?$/,'')===''||trangNao()||vua))return;const s=S(),h=s.hop[0],t=s.tin.find(x=>x.l=='trom'),k=s.tin.filter(x=>x.l!='trom');vua='';
 if(h)M=h.l=='mn'?{t:'mn'}:{t:'hop',c:h};else if(t){const x=(GG.xom||[]).find(y=>y.nm==t.ai)||{sp:'dino',m:0};M={t:'trom',x:t,thu:{sp:x.sp,m:x.m,h:90,w:x.mac}}}else if(k.length)M={t:'tin',ds:k};if(M)veM()}

// ---------- vẽ ----------
function veTrang(){if(cua()[0]!=='farm')return;const t=trangNao(),o=document.activeElement,f=o&&(o.dataset?.nt||o.getAttribute?.('href')),y=scrollY;
 if(!GG){cc.app.innerHTML=cc.dau('farm')+'<main class="than"><p class="mo">Opening your farm…</p></main>';return}if(!GG.co)return cc.di('#/');
 cc.app.innerHTML=cc.dau('farm')+`<main class="than nt">${V_[t]()}</main>`;cc.ganDau();if(f){const e=$$('main [data-nt],main a').find(b=>b.dataset.nt==f||b.getAttribute('href')==f);if(e)e.focus({preventScroll:true})}scrollTo(0,y);if($('#nt-walker'))wdraw()}
function veCanh(){const e=$('#nt-canh');if(!e)return;const d=document.createElement('div');d.innerHTML=canh();e.replaceWith(d.firstElementChild);if($('#nt-walker'))wdraw();const o=$('.oxu b');if(o&&coThu())o.textContent=viXu()}
function veLai(){if(paint||dg)return;if(cua()[0]==='farm')veTrang();else veCanh();const n=$('#nt-nav');if(n)n.hidden=!coNT();moTin()}
function soft(){$('#nt-crops').innerHTML=crops();$('#nt-bar').innerHTML=hud();$$('.nt-hit').forEach(h=>h.setAttribute('aria-label',lab(+h.dataset.i)));const o=$('.oxu b');if(o)o.textContent=viXu()}
let henV=0;function cheer(){joy=true;veTrang();clearTimeout(henV);henV=setTimeout(()=>{joy=false;if(trangNao()&&!M&&!paint&&!dg)veTrang()},1800)}
function burst(x,y,cs,h){if(tinh)return;const cha=$('#nt-hop')||document.body;for(let i=0;i<8;i++){const e=document.createElement('i');e.className='nt-bit';const t=i*45/57.3,d=40+i%3*18;e.style.cssText=`left:${x}px;top:${y}px;--x:${Math.cos(t)*d}px;--y:${Math.sin(t)*d-26}px`;e.innerHTML=h?`<svg width="20" height="18" viewBox="0 0 20 18"><path d="M10 17 Q-4 7 2 2 Q7 -2 10 4 Q13 -2 18 2 Q24 7 10 17Z" fill="${cs[i%cs.length]}"/></svg>`:`<svg width="14" height="14"><circle cx="7" cy="7" r="${4+i%3}" fill="${cs[i%cs.length]}"/></svg>`;cha.append(e);setTimeout(()=>e.remove(),1100)}}
const at=e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height*.4]},hitAt=i=>at($(`.nt-hit[data-i="${i}"]`)),XANH=[B,'#8CCBFA'];

// một chạm vào ô đất; only: khi quét chỉ làm tiếp đúng việc của ô đầu
function tap(i,only){const n=khach(),s=S(),v=vuon(),p=v.o[i];
 if(n){if(!p)return'';
  if(s.trom){if(only)return'';if(!n.trom)return bao('This garden is guarded tonight. Try another one.'),'';if(!NTL.chin(p)||NTL.heo(p))return bao(TB.chin),'';if(n.co.includes('crow')){M={t:'q',k:'canh',i,id:n.id,q:hoiTu()};veM();return''}troc(n,i);return''}
  const act=p.s?'sau':!p.w?'tuoi':NTL.chin(p)&&!NTL.heo(p)?'hai':'';if(only&&act!=only)return'';if(!act){if(!only)bao(TB.lon);return''}
  if(act=='sau'){if(!only){if(s.gd==ng()&&s.gn<1)bao(TB.luot);else{M={t:'q',k:'gsau',i,id:n.id,q:hoiTu()};veM()}}return''}
  const r=lam(['g',n.id,i]);if(r.loi){if(!only)bao(TB[r.loi]||TB.lon);return''}burst(...hitAt(i),act=='hai'?[Y,YD]:XANH);if(act=='hai')bao(`You picked it for ${n.ten}: +${sl(r.xu,'coin')} for you, ${r.chu} for ${n.ten}.`);else if(r.du)bao('Ten thank-yous! You got a tulip seed.');W.sap=[i,act=='hai'?'vui':'ngui'];soft();return act}
 if(i>=s.dat*6){if(!only)bao(`This row of land costs ${NTL.DAT[s.dat]} coins. Use the button below the garden.`);return''}
 const act=!p?'gieo':p.s?'sau':!p.w?'tuoi':NTL.chin(p)?'hai':'';if(only&&act!=only)return'';
 if(act=='gieo'){if(!s.hat[hatChon]){if(!only)bao(Object.keys(s.hat).length?'Choose another seed below.':'You have no seeds left. Buy some in the shop.');return''}lam(['gieo',i,hatChon])}
 else if(act=='sau'){if(!only){M={t:'q',k:'sau',i,q:hoiTu()};veM()}return''}
 else if(act=='tuoi'){if(lam(['tuoi',i]).loi){if(!only)bao(TB.nuoc);return''}burst(...hitAt(i),XANH)}
 else if(act=='hai'){const k=p.k;if(lam(['hai',i]).loi)return'';burst(...hitAt(i),NTL.CAY[k][2]?[K,V,Y]:[G,O])}
 else{if(!only)bao(`${PL[p.k][0]}: day ${p.a} of ${NTL.CAY[p.k][1]}.`);return''}
 W.sap=[i,act=='hai'?'vui':act=='gieo'?'ngui':'khieu'];soft();return act}
function troc(n,i){const r=lam(['t',n.id,i]);if(r.loi)return bao(TB[r.loi]||TB.lon);bao(r.xu?`A rare plant! You could only take a piece: +${r.xu} coins.`:`You got a ${PL[r.cay][0].toLowerCase()}. It is in your barn.`);cc.di('#/farm')}
let ki=0;function ky(n){if(!S().tam)return;ki=Math.min(100,Math.max(ki,S().c)+n);$('#nt-tubpet').innerHTML=pet(me({mud:ki<80?(80-ki)/80:0,joy:ki>=100}));$('#nt-cb').style.width=ki+'%';$('#nt-ct').textContent=Math.round(ki)+'/100';if(ki>=100){ki=0;lam(['sach']);burst(...at($('#nt-tubpet')),[B,WH,'#8CCBFA']);bao(`${S().nm} is sparkling clean.`);setTimeout(()=>{if(trangNao()=='spa')veTrang()},900)}}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-nt]');if(!b||b.disabled)return;const[a,x]=[b.dataset.nt.split(':')[0],b.dataset.nt.split(':').slice(1).join(':')],pt=at(b);
 if(a=='bai')return cc.lamBai(x);
 if(a=='sp'){const cu=chonT;chonT={sp:x,m:x=='cat'?1:0,nm:Object.values(TENTHU).includes(cu.nm)||!cu.nm?TENTHU[x]:cu.nm};return veTrang()}
 if(a=='mau'){chonT.m=+x;return veTrang()}
 if(a=='nuoi'){const nm=chonT.nm.trim();if(!nm)return bao('Give your pet a name.',1);b.disabled=true;b.textContent='Saving…';const m=ai;try{const r=await goi('ntTao',{sp:chonT.sp,m:chonT.m,nm});if(ai!==m)return;G0={co:r.co,s:r.s,xom:r.xom||[],ngay:r.ngay,nghi:r.nghi};CHO=[];GG=ghep();giu();chonT=null;bao(`${r.s.nm} is home!`);cc.di('#/')}catch(err){bao(err.message,1);b.disabled=false;b.textContent='Take it home'}return}
 if(!GG||!S())return;const s=S();
 if(a=='tab')tab=x;else if(a=='tiem')tiem=x;else if(a=='cur')hatChon=x;
 else if(a=='hat'){const r=lam(['hat',x]);if(r.loi)return bao(TB[r.loi]);hatChon=x;bao(`${PL[x][0]} seed: ${S().hat[x]} in your bag.`)}
 else if(a=='an'){const r=lam(['an',x]);if(r.loi)return bao(r.loi=='no'&&s.no?`${s.nm} can’t get stronger until the overdue work is done. No coins used.`:TB[r.loi]);if(trangNao()=='pet')return cheer()}
 else if(a=='mua'){const r=lam(['mua',x]);if(r.loi)return bao(TB[r.loi]||'');burst(...pt,[Y,K,B]);if(trangNao()=='pet')return cheer()}
 else if(a=='mac')lam(['mac',x]);else if(a=='co')return;
 else if(a=='dat'){const r=lam(['dat']);if(r.loi)return bao(TB[r.loi]);bao('A new row of land: six more plots.')}
 else if(a=='all'){let n=0;s.o.forEach((p,i)=>{if(p&&!p.w&&!lam(['tuoi',i]).loi)n++});burst(...pt,XANH);bao(`${sl(n,'plant')} watered.`)}
 else if(a=='pick'){let n=0;s.o.forEach((p,i)=>{if(p&&NTL.hai1(p)&&!lam(['hai',i]).loi)n++});burst(...pt,[Y,G,K]);bao(`${sl(n,'plant')} in your barn.`)}
 else if(a=='ban'){const v=viXu();lam(['ban']);burst(...pt,[Y,YD]);bao(`Sold: +${sl(viXu()-v,'coin')}.`)}
 else if(a=='lo'){lam(['lo',x]);bao(`The flower is in the vase in ${s.nm}’s house.`)}
 else if(a=='anrau'){const r=lam(['anrau',x]);if(r.loi)return bao(r.loi=='no'&&s.no?`${s.nm} can’t get stronger until the overdue work is done.`:TB.no);bao(`${s.nm} loved it. Health +15.`)}
 else if(a=='spa'){const r=lam(['spa',+x]);if(r.loi)return bao(TB[r.loi]||'');ki=S().c}
 else if(a=='ki')return ky(25);
 else if(a=='ve'){lam(['ve']);cc.di('#/farm');return veTrang()}
 else if(a=='tan'){const n=khach();lam(['tan',x]);bao(`${s.nm} had a bite of ${n?n.nm:'the neighbour'}’s snack.`);return cc.di('#/farm')}
 else if(a=='mo'){if(M.o){M=null;veM();veLai();return}const r=lam(['mo']);if(r.loi){M=null;return veM()}M.o=1;veM();burst(...at($('#nt-hop h2')),[Y,K,B,G]);return}
 else if(a=='mn'){lam(['mn',+x]);M=null;veM();if(+x){if(!cc.cho().startsWith('#/farm'))return cc.di('#/farm');return veTrang()}bao('+20 coins.');return veLai()}
 else if(a=='tin'){lam(['tin']);M=null;veM();return veLai()}
 else if(a=='duoi'){M={t:'q',k:'duoi',q:hoiTu(),x:M.x};return veM()}
 else if(a=='tl'){const m=M,dung=m.q.d[+x]==m.q.a;if(!dung&&(m.k=='sau'||m.k=='gsau')){m.sai=1;m.q=hoiTu();return veM()}M=null;const c=at(b);veM();
  if(m.k=='sau'){lam(['sau',m.i]);bao('You caught the bug.')}
  else if(m.k=='gsau'){const r=lam(['g',m.id,m.i]);bao(r.loi?TB[r.loi]||TB.lon:r.du?'Ten thank-yous! You got a tulip seed.':'You caught the bug. Thank you!')}
  else if(m.k=='canh'){const n=khach();if(dung&&n)return troc(n,m.i);lam(['ve']);bao('The scarecrow saw you! You ran home.');return cc.di('#/farm')}
  else{lam(['duoi',dung?1:0]);bao(dung?'You got it back! It is in your barn.':`They got away, but you were paid back ${NTL.CAY[m.x.k][0]} coins.`)}
  if(dung)burst(...c,[V,G,Y])}
 veLai()});
document.addEventListener('input',e=>{if(e.target.id=='nt-ten'&&chonT)chonT.nm=e.target.value});

// ---------- quét chuột, kì cọ, thú đi lại ----------
let rp=[0,0],paint=null,dg=null,lp=null;const tinh=matchMedia('(prefers-reduced-motion:reduce)').matches;
const W={x:.5,y:.86,b:14,t:.5,u:.86,h:0,vy:0,m:'idle',a:'dung',cho:1,goc:.5,gd:.5,nhin:1,v:0,p:null,chu:'',da:0,lac:0,xoay:0,noi:null,sap:null,nguoi:0},inFarm=()=>!!$('#nt-walker.sm');
const KEU={cat:'Meow!',dog:'Woof!',dino:'Rawr!'},SPOT=[[.09,.86],[.2,.95],[.36,.97],[.62,.97],[.76,.93],[.95,.72],[.95,.5],[.74,.36],[.3,.36],[.07,.6],[.5,.6],[.4,.72],[.6,.78]],goc1=a=>Math.atan2(Math.sin(a),Math.cos(a)),ngau=(a,b)=>a+Math.random()*(b-a);
let chuot={x:-9e3,y:-9e3,luc:-9e9},last=0,chay=0,ve4=0;
// diễn một động tác trong ngần ấy giây; noi: việc làm tiếp khi xong
function dien(a,giay,noi,goc){W.m='act';W.a=a;W.cho=giay;W.noi=noi||null;W.chu=a=='keu'?KEU[S().sp]:a=='ngu'?'z':'';W.xoay=0;if(goc!=null)W.gd=goc;else if(a!='lan')W.gd=ngau(.3,Math.PI-.3)}
const nghi=x=>{W.m='idle';W.a='dung';W.cho=x??ngau(.6,2.2);W.noi=null;W.chu='';W.xoay=0},di4=(x,y,nhanh,noi)=>{W.m=nhanh?'run':'walk';W.t=kep(x);W.u=y;W.noi=noi||null;W.chu='';W.xoay=0};
const dao=()=>{if(inFarm()){const[a,b]=SPOT[Math.floor(Math.random()*SPOT.length)];di4(a,b)}else di4(ngau(.08,.92),ngau(10,40))};
// ---------- bạn của thú: ở vườn hàng xóm là thú của chủ vườn; ở trang chủ là thú của anh chị em sang chơi ----------
const BN={k:'',x:.3,y:.8,b:22,t:.3,u:.8,m:'idle',a:'dung',cho:1.5,goc:2,gd:2,nhin:1.5,v:3,p:null,chu:'',noi:null,vui:0},kep=x=>{const e=$('#nt-walker'),m=e&&e.parentNode.clientWidth?Math.min(.3,e.offsetWidth*.4/e.parentNode.clientWidth):.05;return Math.min(1-m,Math.max(m,x))},banLa=()=>khach()||(GG.xom||[]).find(x=>x.nha)||null;
const banHTML=(n,c)=>n&&!S().trom?`<div id="nt-ban" class="${c}" role="button" tabindex="0" aria-label="Stroke ${esc(n.nm)}"><svg viewBox="-110 -165 220 185" aria-hidden="true"><g></g></svg><span>${esc(n.nm)}, ${esc(n.ten)}’s pet</span></div>`:'';
const bDien=(a,giay,noi,goc)=>{const n=banLa();BN.m='act';BN.a=a;BN.cho=giay;BN.noi=noi||null;BN.chu=a=='keu'&&n?KEU[n.sp]:a=='ngu'?'z':'';if(goc!=null)BN.gd=goc},bDi=(x,y,nhanh,noi)=>{BN.m=nhanh?'run':'walk';BN.t=kep(x);BN.u=y;BN.noi=noi||null;BN.chu=''};
function banVe(){const e=$('#nt-ban'),n=banLa();if(!e||!n)return;if(BN.k!=n.id+e.className){BN.k=n.id+e.className;BN.p=null;BN.m='idle';BN.cho=1.5;BN.x=e.className?.72:.2;BN.y=.93;BN.vui=0}
 const o={sp:n.sp,m:n.m,st:NTL.co(n.g),h:90,w:n.mac},a=BN.m=='walk'?'di':BN.m=='run'?'chay':BN.a;BN.p=truot(BN.p,dangThu(tinh?'ngoi':a,hinhDang(o),BN.v),W.dt?1-Math.exp(-W.dt*11):1);BN.p.rot=0;$('svg>g',e).innerHTML=thu4(o,BN.p,BN.goc,BN.nhin,BN.v,BN.chu);
 const p=e.parentNode,w=p.clientWidth,H=$('svg',e).clientHeight,f=inFarm();e.style.transform=f?`translate(${BN.x*w-e.offsetWidth/2}px,${BN.y*p.clientHeight-H*.89}px)`:`translate(${BN.x*w-e.offsetWidth/2}px,${p.clientHeight-H*.89-BN.b}px)`;const nh=$('span',e),nr=nh.offsetWidth/2+6,cx=BN.x*w;nh.style.transform=`translate(${Math.min(w-nr,Math.max(nr,cx))-cx-nr+6}px,${12+H*.11*(4-o.st)}px)`;e.style.zIndex=(f?BN.y>W.y:BN.b<W.b)?5:3}
function banDi(dt,w,H,f){if(!$('#nt-ban')||!banLa())return;BN.v+=dt;
 if(BN.m=='walk'||BN.m=='run'){const v=(BN.m=='run'?w*.19+105:55)*dt,dx=(BN.t-BN.x)*w,dy=f?(BN.u-BN.y)*H:BN.b-BN.u,n=Math.hypot(dx,dy);if(n<=v){BN.x=BN.t;if(f)BN.y=BN.u;else BN.b=BN.u;const t=BN.noi;bDien('dung',1.2);if(t)t()}else{BN.gd=Math.atan2(dy/.42,dx);BN.x+=dx/n*v/w;if(f)BN.y+=dy/n*v/H;else BN.b-=dy/n*v}}
 else if((BN.cho-=dt)<0){const t=BN.noi;BN.noi=null;if(t)t();else{const r=Math.random();if(r<.45)f?bDi(...SPOT[Math.floor(Math.random()*SPOT.length)]):bDi(ngau(.08,.92),ngau(10,40));else bDien(r<.65?'ngoi':r<.78?'ngui':r<.9?'vuon':'nam',ngau(1.7,3.4),null,ngau(.3,Math.PI-.3))}}
 BN.goc+=goc1(BN.gd-BN.goc)*(1-Math.exp(-dt*9));BN.nhin+=goc1(BN.goc+goc1(Math.PI/2-BN.goc)*(Math.sin(BN.goc)<-.35?0:.36)-BN.nhin)*(1-Math.exp(-dt*8));banVe();
 // hai bạn chưa chơi với nhau một lúc rồi thì rủ nhau
 if((BN.vui-=dt)<-9&&W.m=='idle'&&!W.da&&!M&&S().h>=35)choi()}
// thú chạy lại chỗ bạn, đứng đối mặt, chào nhau rồi chơi một trò
function choi(){const e=$('#nt-ban');if(!e||tinh)return;const w=e.parentNode.clientWidth,k=e.offsetWidth*.72/w,canh0=W.canh;let c=W.x<BN.x?-1:1;if(kep(BN.x+c*k)!=BN.x+c*k)c=-c;BN.vui=14;bDien('ngoi',7,null,c<0?Math.PI-.3:.3);
 const doi=(a,b,g,noi)=>{dien(a,g,noi,c<0?.25:Math.PI-.25);bDien(b,g+.1,null,c<0?Math.PI-.25:.25)},f=inFarm(),nghiNoi=()=>{tim();banTim();doi('vui','vui',1.3)};
 const duoiBat=(n,sau)=>{if(!n)return sau();const x=BN.x<.5?ngau(.66,.88):ngau(.12,.34),y=f?ngau(.84,.95):ngau(10,40);bDi(x,y,1,()=>bDien('vui',1.2));setTimeout(()=>{if(W.canh==canh0&&W.m!='drag'&&W.m!='fall'&&$('#nt-ban'))di4(x-Math.sign(x-W.x||1)*k,y,1,()=>{c=W.x<BN.x?-1:1;doi('khieu','khieu',1,()=>duoiBat(n-1,sau))})},330)};
 di4(BN.x+c*k,f?BN.y:BN.b,Math.abs(BN.x-W.x)*w>220,()=>doi('ngui','ngui',1.4,()=>doi('keu','dung',1,()=>doi('dung','keu',1,()=>{const t=Math.random();
  if(t<.5)duoiBat(2,nghiNoi);else if(t<.78)doi('khieu','khieu',2.2,nghiNoi);else{tim();doi('nam','nam',1.6,()=>doi('ngu','ngu',7,()=>doi('vuon','vuon',1.7)))}}))))}
const banTim=()=>{const e=$('#nt-ban');if(!e)return;const q=e.getBoundingClientRect();burst(q.left+q.width/2,q.top+q.height*.4,[K,KD],1)},banVuot=()=>{banTim();if(!tinh){if(BN.a=='ngu')bDien('vuon',1.5);else bDien(Math.random()<.5?'keu':'vui',1.3,null,1.2)}};
// đứng yên một lúc thì tự nghĩ ra việc để làm. Lâu không ai rê chuột thì nằm ngủ
function nghiViec(){const s=S(),yeu=s.h<35,r=Math.random(),im=(performance.now()-chuot.luc)/1000;
 if(im>25&&r<.4)return dien('nam',1.6,()=>dien('ngu',ngau(9,15),()=>dien('vuon',1.7),W.gd));
 if(yeu)return r<.5?dao():r<.75?dien('ngoi',4):dien('nam',5);
 if(inFarm()&&r<.3){const i=s.o.findIndex(p=>p&&p.s);if(!khach()&&i>=0)return den(i,'khieu',0)}
 if(r<.5)dao();else if(r<.64)dien('ngoi',ngau(3,5));else if(r<.72)dien('ngui',1.8);else if(r<.79)dien('keu',1.3);else if(r<.86)dien('vuon',1.7);else if(r<.93)lan();else if(s.h>=60)dien('khieu',1.1);else dien('nam',4)}
const lan=()=>{const g=Math.cos(W.goc)>=0?.15:Math.PI-.15;dien('lan',1.15,()=>nghi(.7),g);W.xoay=Math.cos(g)>=0?1:-1};
// trong vườn: chạy tới cạnh ô đất i rồi làm động tác a
function den(i,a,nhanh=1){const f=$('#nt-farm'),e=$('#nt-walker');if(!f||!e||tinh)return;const m=f.getScreenCTM(),k=e.parentNode.getBoundingClientRect(),[x,y]=pos(i),trai=W.x<(m.a*x+m.e-k.left)/k.width?-1:1,X=(m.a*(x+trai*58)+m.e-k.left)/k.width,Y1=(m.d*(y+10)+m.f-k.top)/k.height;di4(X,Math.min(.97,Y1),nhanh,()=>dien(a,a=='vui'?1.3:1.1,null,trai<0?.2:Math.PI-.2))}
function wdraw(){const e=$('#nt-wk');if(!e||!S())return;if(!$('g',e))e.innerHTML='<svg viewBox="-110 -165 220 185" aria-hidden="true"><g></g></svg>';const cn=inFarm()?trangNao()+(khach()?.id||''):'nha';if(W.canh!=cn){if(W.canh){nghi(.8);W.y=.86;W.b=22;W.h=0;W.da=0}W.canh=cn;BN.k=''}ve1();place();banVe();if(!chay&&!tinh){chay=1;last=0;requestAnimationFrame(loop)}}
function ve1(){const g=$('#nt-wk svg>g');if(!g)return;const o=me(),q=hinhDang(o),yeu=o.h<35,a=W.m=='walk'?(yeu?'met':'di'):W.m=='run'?(yeu?'met':'chay'):W.m=='drag'?'treo':W.m=='fall'?'roi':W.a,p=dangThu(tinh?'ngoi':a,q,W.v);if(yeu&&p.mat==1&&a!='met'){p.ta=Math.min(p.ta,-.2);p.pi-=.12}
 W.p=truot(W.p,p,W.dt?1-Math.exp(-W.dt*(a=='treo'||a=='roi'?16:11)):1);W.p.rot=W.xoay?360*Math.min(1,Math.max(0,1-Math.max(0,W.cho-.15)))*W.xoay:0;
 g.innerHTML=thu4(o,{...W.p,pi:W.p.pi+(W.ngua||0)},W.goc,W.nhin,W.v,W.chu)}
function place(){const e=$('#nt-walker');if(!e)return;const p=e.parentNode,w=p.clientWidth,H=e.offsetHeight;e.style.transform=inFarm()?`translate(${W.x*w-e.offsetWidth/2}px,${W.y*p.clientHeight-H*.89}px)`:`translate(${W.x*w-e.offsetWidth/2}px,${H*.11-W.h-W.b}px)`;e.classList.toggle('drag',W.m=='drag')}
function loop(ts){const e=$('#nt-walker');if(!e||!S()){chay=0;return}requestAnimationFrame(loop);if(ts-ve4<30)return;ve4=ts;const dt=Math.min(.08,(ts-(last||ts))/1000);last=ts;const K1=e.parentNode.getBoundingClientRect(),w=K1.width||1,H=K1.height||1,f=inFarm(),yeu=S().h<35;if(K1.bottom<0||K1.top>innerHeight)return;W.dt=dt;W.v+=dt;
 const px=K1.left+W.x*w,py=f?K1.top+W.y*H-H*.06:K1.bottom-W.b-W.h-50,mx=chuot.x-px,my=chuot.y-py,gan=Math.hypot(mx,my);
 if(W.m=='walk'||W.m=='run'){const v=(yeu?24:W.m=='run'?w*.2+110:f?52:62)*dt,dx=(W.t-W.x)*w,dy=f?(W.u-W.y)*H:W.b-W.u,n=Math.hypot(dx,dy);if(n<=v){W.x=W.t;if(f)W.y=W.u;else W.b=W.u;const t=W.noi;nghi();if(t)t()}else{W.gd=Math.atan2(dy/.42,dx);W.x+=dx/n*v/w;if(f)W.y+=dy/n*v/H;else W.b-=dy/n*v}}
 else if(W.m=='act'){if(W.xoay&&W.cho<1&&W.cho>.1)W.x=Math.min(.95,Math.max(.05,W.x+W.xoay*95*dt/w));if((W.cho-=dt)<0){const t=W.noi;nghi();if(t)t()}}
 else if(W.m=='idle'){if((W.cho-=dt)<0)nghiViec()}
 else if(W.m=='fall'){W.vy+=1500*dt;W.h-=W.vy*dt;if(W.h<=0){W.h=0;if(W.lac>7){W.b=Math.max(W.b,26);W.x=Math.min(.86,Math.max(.14,W.x));dien('nga',2.4,()=>dien('rung',.7),Math.cos(W.goc)>=0?.3:Math.PI-.3)}else if(W.vy>420)dien('nam',.35,()=>nghi(.6),W.goc);else nghi(.8);W.lac=0}}
 // ở trang chủ: rê chuột trên bãi cỏ thì thú đi theo, tới gần thì giơ chân khều
 if(!f&&!M&&ts-chuot.luc<2500&&chuot.y>K1.top+H*.6&&chuot.y<K1.bottom&&chuot.x>K1.left&&chuot.x<K1.right&&!W.da&&(W.m=='idle'||W.m=='walk'||W.m=='run'&&W.theo)){if(Math.abs(mx)>105){const dich=(chuot.x-K1.left-Math.sign(mx)*62)/w;W.theo=1;if(W.m=='idle'||Math.abs(W.t-dich)>.02)di4(dich,Math.min(40,Math.max(10,K1.bottom-chuot.y-20)),Math.abs(mx)>300)}else if(W.m=='idle'&&ts>W.nguoi&&gan<150){W.nguoi=ts+3800;dien('khieu',1,null,mx>0?.2:Math.PI-.2)}}else if(W.m!='run')W.theo=0;
 // quay người, quay đầu nhìn theo chuột
 W.goc+=goc1(W.gd-W.goc)*(1-Math.exp(-dt*9));let nh=W.goc+goc1(Math.PI/2-W.goc)*(Math.sin(W.goc)<-.35?0:.36),ng1=0;if(gan<380&&W.a!='ngu'&&W.m!='run'&&ts-chuot.luc<6000){nh=Math.PI/2-Math.max(-1,Math.min(1,mx/170))*1.25;ng1=Math.max(-.16,Math.min(.3,-my/420))}
 nh=W.goc+Math.max(-1.4,Math.min(1.4,goc1(nh-W.goc)));W.nhin+=goc1(nh-W.nhin)*(1-Math.exp(-dt*8));W.ngua=ng1;ve1();place();banDi(dt,w,H,f)}
// bắt bóng: chạy tới, khều cho bóng lăn đi hai lần rồi nhảy mừng
const nhat=()=>{const b=$('#nt-ball');if(!b||b.hidden)return;const nay=b.dataset.x;if(W.da++<2)dien('khieu',.55,()=>{const c=+b.dataset.x,x=Math.min(.94,Math.max(.06,c+(Math.cos(W.goc)>=0?1:-1)*ngau(.1,.2)*(c>.85||c<.15?-1:1)));b.dataset.x=x;b.style.left=x*100+'%';setTimeout(()=>duoi(b),220)},W.goc);else{dien('vui',1.4);tim();setTimeout(()=>{if(b.dataset.x==nay){b.hidden=true;W.da=0}},1500)}};
const duoi=b=>{if(b.hidden||!b.isConnected){W.da=0;return}const x=+b.dataset.x;di4(x-Math.sign(x-W.x||1)*46/b.parentNode.clientWidth,12,1,nhat)};
const tim=()=>{const e=$('#nt-walker');if(!e)return;const r=e.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.5,[K,KD],1)};
let lanV=0;function pat(){if(!S())return;tim();if(tinh)return;W.da=0;if(W.a=='ngu'||W.a=='nam')return dien('vuon',1.5,()=>dien('keu',1.1));if(S().h<35)return dien('ngoi',2.4,null,Math.PI/2);[()=>dien('vui',1.5,null,1.2),()=>dien('rung',1.6,null,1.1),()=>dien('keu',1.3,null,.8),lan][lanV++%4]()}
document.addEventListener('pointerdown',e=>{const t=e.target;if(!t.closest||e.button)return;const h=t.closest('.nt-hit');if(h){paint=tap(+h.dataset.i)||null;lp=h.dataset.i;if(t.hasPointerCapture&&t.hasPointerCapture(e.pointerId))t.releasePointerCapture(e.pointerId);return}
 if(t.closest('#nt-ban'))return banVuot();if(t.closest('#nt-walker')){dg={x:e.clientX,y:e.clientY,px:W.x,py:W.y,ph:W.h};$('#nt-walker').setPointerCapture(e.pointerId)}
 else if(t.closest('#nt-scene')&&!t.closest('a,button,.nt-rem')&&S()&&S().co.includes('ball')){const s=$('#nt-scene').getBoundingClientRect(),x=Math.min(.95,Math.max(.05,(e.clientX-s.left)/s.width)),b=$('#nt-ball');b.hidden=false;b.dataset.x=x;b.style.left=x*100+'%';b.style.animation='none';b.offsetWidth;b.style.animation='';W.da=0;W.theo=0;if(tinh){W.x=x;b.hidden=true;wdraw();tim()}else duoi(b)}});
document.addEventListener('pointermove',e=>{if(e.pointerType=='mouse')chuot={x:e.clientX,y:e.clientY,luc:performance.now()};if(!$('#nt-walker,#nt-tub,#nt-pet'))return;const h=inFarm()&&!M&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.nt-hit'),tip=$('#nt-tip');
 if(tip){if(h&&e.pointerType=='mouse'){const r=$('#nt-fx').getBoundingClientRect();tip.hidden=false;tip.textContent=lab(+h.dataset.i);tip.style.left=Math.min(r.width-190,e.clientX-r.left+16)+'px';tip.style.top=e.clientY-r.top+18+'px'}else tip.hidden=true}
 if(h&&paint&&h.dataset.i!=lp){lp=h.dataset.i;tap(+lp,paint)}
 const tb=$('#nt-tub');if(tb&&S().tam){const r=tb.getBoundingClientRect();if(Math.abs(e.clientX-r.left-r.width/2)<100&&e.clientY>r.top+r.height*.3&&e.clientY<r.top+r.height*.8){ky(Math.min(3,Math.hypot(e.clientX-rp[0],e.clientY-rp[1])*.12));if(Math.random()<.12)burst(e.clientX,e.clientY,[WH,'#BFE6FF'])}rp=[e.clientX,e.clientY]}
 if(dg&&$('#nt-walker')){const s=$('#nt-walker').parentNode.getBoundingClientRect();if(W.m=='drag'||Math.hypot(e.clientX-dg.x,e.clientY-dg.y)>6){if(W.m=='drag'){const c=Math.sign(e.clientX-W.cx||0);if(c&&c!=W.ch){W.lac++;W.ch=c}}else W.lac=0;W.cx=e.clientX;W.m='drag';W.a='treo';W.chu='';W.xoay=0;W.da=0;W.gd=e.clientX<dg.x?Math.PI-.7:.7;W.x=Math.min(.95,Math.max(.05,dg.px+(e.clientX-dg.x)/s.width));if(inFarm())W.y=Math.min(.98,Math.max(.25,dg.py+(e.clientY-dg.y)/s.height));else W.h=Math.max(0,Math.min(s.height-150,dg.ph-(e.clientY-dg.y)));place()}}
 $$('#nt-pet').forEach(v=>{const r=v.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height*.35,n=Math.max(90,Math.hypot(dx,dy)),f=1;$$('.pu',v).forEach(p=>p.setAttribute('transform',`translate(${dx/n*3*f} ${dy/n*4})`))})});
const up=()=>{if(paint){paint=null;if(!M)veTrang()}lp=null;if(W.sap){const[i,a]=W.sap;W.sap=null;den(i,a)}if(!dg)return;dg=null;if(W.m=='drag'){W.vy=0;if(tinh||inFarm()){W.h=0;if(W.lac>7)dien('nga',2.4,()=>dien('rung',.7));else nghi(1)}else W.m='fall';if(!tinh&&$('#nt-ban')&&W.lac<=7&&Math.abs(W.x-BN.x)<.16&&(!inFarm()||Math.abs(W.y-BN.y)<.2)){W.h=0;W.lac=0;choi()}place()}else pat()};document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
document.addEventListener('keydown',e=>{if(e.key!='Enter'&&e.key!=' ')return;if(e.target.id=='nt-walker'){e.preventDefault();pat()}if(e.target.id=='nt-ban'){e.preventDefault();banVuot()}if(e.target.classList?.contains('nt-hit')){e.preventDefault();const i=e.target.dataset.i;if(tap(+i)&&!M){veTrang();$(`.nt-hit[data-i="${i}"]`)?.focus()}}});
document.addEventListener('click',e=>{if(e.target.closest('#nt-pet')){const[x,y]=at($('#nt-pet'));cheer();burst(x,y,[K,KD],1)}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden'){if(CHO.length)gui()}else if(($('#nt-scene')||cua()[0]=='farm')&&!cc.phien())hoi1()});addEventListener('online',()=>{if(ai&&CHO.length)gui()});

// ---------- trang Farm của thầy ----------
async function thay(){const K=cc.K();cc.vo('nongtrai','<h1>Farm</h1><p class="mo">Opening…</p>');let r;try{r=await goi('ntThay')}catch(e){if(cua()[0]==='nongtrai')cc.vo('nongtrai',`<h1>Farm</h1><p class="loi" style="margin-top:1rem">${/Unknown request/.test(e.message)?'The server part (NongTrai.gs) is not installed yet.':esc(e.message)}</p>`);return}
 const ve=()=>{if(cua()[0]!=='nongtrai')return;const D=r.dat,o=(k,id,t,on)=>`<label class="chon"><input type="checkbox" data-ntd="${k}|${id}" ${on?'checked':''}> ${t}</label>`;
  cc.vo('nongtrai',`<h1>Farm</h1><p class="mo" style="max-width:44rem">Pets and gardens. Students earn water, coins and gifts by handing in tasks and reviewing words. The leaderboard only counts coins from studying.</p>${K.nhom.map(n=>{const hs=K.hs.filter(h=>h.nhom===n.id);return `<section class="nhomk"><div class="hang"><h2>${esc(n.ten)}</h2></div><div class="nt-ct">${o('tat',n.id,'Farm on',!D.tat[n.id])+o('trom',n.id,'Sneaking gifts',D.trom[n.id])+o('nghi','n:'+n.id,'Holiday: pause everyone',D.nghi['n:'+n.id])}</div><div class="cuon"><table class="nt-tb"><thead><tr><th>Student</th><th>Pet</th><th>Health</th><th>Clean</th><th>Wallet</th><th>Garden</th><th>Overdue</th><th></th></tr></thead><tbody>${hs.map(h=>{const s=r.ds.find(x=>x.ma===h.ma)||{};return `<tr><td><b>${esc(h.ten)}</b></td>${s.sp?`<td><span class="nt-t">${ava({sp:s.sp,m:s.m,h:s.h,w:s.mac,mud:s.c<80?(80-s.c)/80:0})}<span>${esc(s.nm)}<small>${ST[NTL.co(s.g)].n}</small></span></span></td><td>${s.h}/100</td><td>${s.c}/100</td><td>${sl(s.vi,'coin')}</td><td>${sl(s.cay,'plant')} on ${s.dat*6} plots</td><td>${s.no||'None'}</td><td>${o('nghi','s:'+h.ma,'Pause',D.nghi['s:'+h.ma])}${s.chon?'<span class="mo">Choosing a new pet</span>':`<button class="lk" data-ntd="chon|${esc(h.ma)}">Let them choose again</button>`}</td>`:'<td colspan="7" class="mo">No pet yet</td>'}</tr>`}).join('')||'<tr><td class="mo" colspan="8">No students</td></tr>'}</tbody></table></div></section>`}).join('')}`);
  $$('[data-ntd]').forEach(e=>e.onclick=async()=>{const[k,id]=e.dataset.ntd.split('|');if(k==='chon'){if(!await cc.hoi('Let this student choose a new pet? The garden, coins and clothes stay the same.','Let them choose'))return}const v=k==='tat'?!e.checked:e.checked;try{r=await goi('ntDat',{k,id,v});bao('Saved.')}catch(x){bao(x.message,1)}const y=scrollY;ve();scrollTo(0,y)})};ve()}

return{
 co:coNT,vi:()=>coThu()?viXu():null,canh,ganCanh(){if($('#nt-walker'))wdraw();moTin();hoi1()},
 async trang(){mo();veTrang();moTin();await hoi1(!GG);if(!GG&&cua()[0]==='farm')cc.app.innerHTML=cc.dau('farm')+'<main class="than"><h1>Your farm could not be opened</h1><p class="mo">Check your internet connection and try again.</p></main>'},
 hinhXep:t=>t?`<span class="nt-xh">${ava({sp:t.sp,m:t.m,h:90,w:t.mac})}</span>`:'',
 nopXong(){lucHoi=0},onXong(){vua='tu';lucHoi=0;hoi1(1).then(()=>{moTin();vua=''})},thay,
 nav:()=>`<a href="#/farm" id="nt-nav"${coNT()?'':' hidden'}${cua()[0]==='farm'?' aria-current="page"':''}>My farm</a>`,_:{G:()=>GG,gui,hoi1,lam,CHO:()=>CHO,NTL}};
};
