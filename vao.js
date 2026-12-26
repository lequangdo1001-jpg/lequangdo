/* Trang đăng nhập 4 mùa cho lequangdo.com.
   Nạp TRƯỚC app.js. File này chờ app.js vẽ khối .vao rồi khoác giao diện mới lên trên;
   form, tên ô nhập và cách gửi đăng nhập vẫn là của app.js.
   Xem thử mùa bất kỳ: thêm ?mua=xuan | ha | thu | dong và &gio=ngay | dem vào địa chỉ. */
(() => {
  'use strict';

  /* ---------- chỗ hay cần chỉnh ---------- */
  const CAU_HINH = {
    mua: ['xuan', 'ha', 'thu', 'dong'],      // tháng 1–3, 4–6, 7–9, 10–12
    toiTu: 18, sangTu: 6,                    // cảnh đêm từ 18h đến trước 6h
    ngayDau: [2026, 12, 27],                 // ngày hiện từ đầu tiên trong tuvung.js
    ten: ['Mr Do’s', 'Homework'], tenThay: ['Teacher’s', 'room'],
    phu: 'Log in to see and hand in homework.', phuThay: 'Log in with your teacher account.',
    quen: 'Forgot it? Ask Mr Do.',
    soHoa: 14                                // số bông hoa trồng được trên cỏ
  };
  const CHAO = { xuan: 'Hello, spring!', ha: 'Hello, summer!', thu: 'Hello, autumn!', dong: 'Hello, winter!' };
  const TRAI = ['One more page, then bed!', 'Did you do today’s homework?', 'Books are my superpower.'];
  const GAI = ['I love this song!', 'Shhh, listening practice.', 'I listen to English every day.'];
  const LOAI = { n: 'noun', v: 'verb', adj: 'adjective', adv: 'adverb' };

  const hoi = new URLSearchParams(location.search), dung = matchMedia('(prefers-reduced-motion: reduce)');
  const muaNay = () => CAU_HINH.mua.includes(hoi.get('mua')) ? hoi.get('mua') : CAU_HINH.mua[Math.floor(new Date().getMonth() / 3)];
  const demNay = () => { const g = hoi.get('gio'), h = new Date().getHours(); return g ? g === 'dem' : h >= CAU_HINH.toiTu || h < CAU_HINH.sangTu; };
  function tuNay() {
    const ds = window.LQD_TUVUNG || []; if (!ds.length) return null;
    const d = new Date(), [y, m, n] = CAU_HINH.ngayDau, i = Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(y, m - 1, n)) / 864e5);
    return ds[((i % ds.length) + ds.length) % ds.length];
  }
  // Lời chúc đúng dịp: Tết và Trung thu tính theo âm lịch
  function loiChao(mua) {
    const d = new Date();
    if (mua === 'dong' && d.getMonth() === 11 && d.getDate() >= 10) return 'Merry Christmas!';
    try {
      const p = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' }).formatToParts(d), lay = t => p.find(x => x.type === t).value, th = lay('month'), ng = +lay('day');
      if (mua === 'xuan' && ((th === '12' && ng >= 23) || (th === '1' && ng <= 10))) return 'Happy Lunar New Year!';
      if (mua === 'thu' && th === '8' && ng >= 8 && ng <= 16) return 'Happy Mid-Autumn Festival!';
    } catch (e) { /* trình duyệt không có âm lịch */ }
    return CHAO[mua];
  }

  /* ---------- hình ---------- */
  const HINH = {
    trai: `<svg viewBox="40 40 790 1380">
      <circle cx="166" cy="438" r="61" fill="#FFC49B"/>
      <circle cx="701" cy="438" r="61" fill="#F2A272"/>
      <path d="M655 744C700 740 807 800 807 886C807 950 750 1000 690 1030L590 800Z" fill="#E87022"/>
      <path d="M269 1230h123v130h-123z" fill="#2C3A66"/>
      <path d="M474 1230h123v130h-123z" fill="#1E2A4F"/>
      <path d="M228 1405C228 1335 265 1302 330 1302C380 1302 403 1345 403 1405Z" fill="#fff"/>
      <path d="M474 1405C474 1335 511 1302 557 1302C615 1302 649 1345 649 1405Z" fill="#fff"/>
      <path d="M177 900C177 730 270 640 433 640C600 640 690 730 690 900V1158C690 1220 660 1250 598 1250H269C207 1250 177 1220 177 1158Z" fill="#FF8E3D"/>
      <path d="M525 640C580 800 590 1000 526 1250H598C660 1250 690 1220 690 1158V900C690 760 640 660 525 640Z" fill="#E87022"/>
      <path d="M208 744C180 744 64 790 64 880C64 950 130 985 170 1003L262 842C285 800 265 744 208 744Z" fill="#E87022"/>
      <path d="M167 400C167 250 250 170 433 170C620 170 701 250 701 400V440C701 590 590 675 475 675H400C270 675 167 580 167 440Z" fill="#FFC49B"/>
      <path d="M146 377C125 190 220 88 413 89C480 48 535 50 577 99C700 135 740 240 721 377C690 295 640 250 557 243C430 262 310 264 249 233C210 258 175 305 146 377Z" fill="#2C3A66"/>
      <g class="lg-mat">
      <ellipse cx="336" cy="387" rx="78" ry="96" fill="#fff"/>
      <g class="lg-nguoi">
      <circle cx="354" cy="409" r="51" fill="#2C3A66"/>
      <circle cx="373" cy="386" r="17" fill="#fff"/>
      </g>
      <ellipse cx="531" cy="387" rx="78" ry="96" fill="#fff"/>
      <g class="lg-nguoi">
      <circle cx="549" cy="409" r="51" fill="#2C3A66"/>
      <circle cx="568" cy="386" r="17" fill="#fff"/>
      </g>
      </g>
      <ellipse cx="433" cy="490" rx="41" ry="31" fill="#F2A272"/>
      <ellipse cx="269" cy="541" rx="47" ry="31" fill="#FF9F98"/>
      <ellipse cx="598" cy="541" rx="47" ry="31" fill="#FF9F98"/>
      <path d="M346 552H520C516 630 480 664 433 664C386 664 350 630 346 552Z" fill="#8F2F45"/>
      <ellipse cx="433" cy="636" rx="47" ry="27" fill="#FF7896"/>
      <path d="M166 870Q310 810 433 880V1127Q310 1055 166 1116Z" fill="#40A4F5"/>
      <path d="M433 880Q560 810 701 870V1116Q570 1055 433 1127Z" fill="#2488DB"/>
      <circle cx="238" cy="1066" r="67" fill="#FFC49B"/>
      <circle cx="629" cy="1066" r="67" fill="#FFC49B"/>
      <g class="lg-mu"><path d="M176 160C200 20 330 -60 470 -52C610 -44 690 40 716 130L690 160Z" fill="#D9352B"/><circle cx="690" cy="122" r="40" fill="#fff"/><rect x="140" y="128" width="590" height="74" rx="37" fill="#fff"/></g>
      </svg>`,
    gai: `<svg viewBox="60 35 760 1290">
      <path d="M610 780C720 735 760 660 748 570" fill="none" stroke="#8557D0" stroke-width="116"/>
      <path d="M272 1160h111v110h-111z" fill="#2C3A66"/>
      <path d="M458 1160h111v110h-111z" fill="#1E2A4F"/>
      <path d="M235 1317C235 1255 270 1225 328 1225C375 1225 393 1265 393 1317Z" fill="#fff"/>
      <path d="M457 1317C457 1255 492 1225 530 1225C590 1225 615 1265 615 1317Z" fill="#fff"/>
      <path d="M189 900C189 720 270 620 420 620C570 620 652 720 652 860V1095C652 1150 625 1178 569 1178H272C215 1178 189 1150 189 1095Z" fill="#A375E8"/>
      <path d="M505 630C560 800 560 990 504 1178H569C625 1178 652 1150 652 1095V860C652 740 600 660 505 630Z" fill="#8557D0"/>
      <path d="M218 779C150 835 120 900 128 1000" fill="none" stroke="#8557D0" stroke-width="114" stroke-linecap="round"/>
      <circle cx="143" cy="1039" r="70" fill="#B87349"/>
      <circle cx="735" cy="539" r="70" fill="#B87349"/>
      <path d="M189 400C189 240 270 131 420 131C570 131 652 240 652 400V430C652 570 560 659 460 659H380C280 659 189 570 189 430Z" fill="#B87349"/>
      <path d="M178 340C190 190 270 131 420 131C570 131 650 190 664 355C620 295 550 268 458 252C340 268 250 310 185 380Z" fill="#1E2A4F"/>
      <path d="M146 340C160 150 260 75 420 75C580 75 680 150 695 340" fill="none" stroke="#FF7896" stroke-width="65"/>
      <rect x="78" y="317" width="120" height="222" rx="58" fill="#FF7896"/>
      <rect x="643" y="317" width="120" height="222" rx="58" fill="#E95A7C"/>
      <g class="lg-mat">
      <ellipse cx="333" cy="400" rx="71" ry="87" fill="#fff"/>
      <g class="lg-nguoi">
      <circle cx="318" cy="411" r="46" fill="#2C3A66"/>
      <circle cx="335" cy="391" r="16" fill="#fff"/>
      </g>
      <ellipse cx="509" cy="400" rx="71" ry="87" fill="#fff"/>
      <g class="lg-nguoi">
      <circle cx="494" cy="411" r="46" fill="#2C3A66"/>
      <circle cx="511" cy="391" r="16" fill="#fff"/>
      </g>
      </g>
      <ellipse cx="420" cy="492" rx="37" ry="28" fill="#965A36"/>
      <ellipse cx="272" cy="539" rx="43" ry="28" fill="#D9756C"/>
      <ellipse cx="568" cy="539" rx="43" ry="28" fill="#D9756C"/>
      <path d="M355 566Q420 632 486 566" fill="none" stroke="#2C3A66" stroke-width="27" stroke-linecap="round"/>
      <g class="lg-mu"><path d="M200 96C230 -30 330 -100 450 -92C570 -84 645 -20 668 70L640 96Z" fill="#D9352B"/><circle cx="642" cy="66" r="36" fill="#fff"/><rect x="170" y="66" width="500" height="68" rx="34" fill="#fff"/></g>
      </svg>`,
    nen: `<svg class="lg-nen" viewBox="0 0 1440 900" preserveAspectRatio="xMidYMax slice"><g class="lg-sao" fill="#FFE9A8"><circle cx="70" cy="90" r="5"/><circle cx="520" cy="60" r="5"/><circle cx="700" cy="90" r="4"/><circle cx="900" cy="50" r="6"/><circle cx="1330" cy="90" r="5"/><circle cx="1010" cy="260" r="4"/><circle cx="450" cy="300" r="5"/><circle cx="60" cy="470" r="4"/><circle cx="1390" cy="440" r="5"/></g><path d="M1000 330q4 22 26 26q-22 4-26 26q-4-22-26-26q22-4 26-26z" fill="#FFC93C"/><path d="M74 560q3 17 20 20q-17 3-20 20q-3-17-20-20q17-3 20-20z" fill="#FF8E3D"/><path class="c1" d="M0 700H1440V900H0Z"/><path class="c2" d="M0 900V752Q720 640 1440 752V900Z"/></svg>`,
    troi: tron => `<svg viewBox="0 0 118 118"><circle class="ngay" cx="59" cy="59" r="58" fill="#FFC93C"/><g class="dem">${tron ? '<circle cx="59" cy="59" r="58" fill="#FFE9A8"/><g fill="#F5D67E"><circle cx="42" cy="42" r="11"/><circle cx="78" cy="66" r="14"/><circle cx="46" cy="84" r="7"/></g>' : '<path d="M72 3A58 58 0 1 0 115 74A46 46 0 0 1 72 3Z" fill="#FFE9A8"/>'}</g></svg>`,
    may: '<svg viewBox="-40 60 196 120"><path class="hinhmay" d="M-6 176a30 30 0 0 1 4-59a44 44 0 0 1 84-14a36 36 0 0 1 50 30a22 22 0 0 1-4 43z"/></svg><svg class="lg-giot" viewBox="0 0 196 70" fill="none" stroke-width="6" stroke-linecap="round"><path d="M40 12v14"/><path d="M78 20v14"/><path d="M116 12v14"/><path d="M152 20v14"/></svg>',
    nhac: '<svg class="lg-nhac" viewBox="0 0 150 90"><g fill="#FF7896"><ellipse cx="22" cy="70" rx="13" ry="10"/><path d="M29 24h6v46h-6zM29 24l22 8v10l-22-8z"/></g><g fill="#F6BF4B"><ellipse cx="88" cy="56" rx="12" ry="9"/><ellipse cx="124" cy="50" rx="12" ry="9"/><path d="M94 14l42-7v43h-6V20l-30 5v31h-6z"/></g></svg>',
    loa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5V5.5L7.5 9.5z" fill="#fff"/><path d="M15 9.2a4 4 0 0 1 0 5.6M17.6 6.7a7.5 7.5 0 0 1 0 10.6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>',
    hoa: mau => `<svg viewBox="0 0 46 70"><path d="M23 30V70M23 58q10-2 13-11" fill="none" stroke="#256B1F" stroke-width="5" stroke-linecap="round"/><g fill="${mau}"><circle cx="23" cy="11" r="9"/><circle cx="35" cy="20" r="9"/><circle cx="30" cy="33" r="9"/><circle cx="16" cy="33" r="9"/><circle cx="11" cy="20" r="9"/></g><circle cx="23" cy="23" r="7" fill="#FFF3C9"/></svg>`,
    thong: '<svg viewBox="0 0 46 70"><path d="M20 56h7v14h-7z" fill="#7A4A2B"/><path d="M23 2L37 24H9zM23 16L41 42H5zM23 32L45 60H1z" fill="#2F6E4B"/><circle cx="23" cy="5" r="5" fill="#FFC93C"/><circle cx="17" cy="37" r="3.5" fill="#FF7896"/><circle cx="30" cy="51" r="3.5" fill="#FFC93C"/></svg>',
    canhMai() {
      const lixi = (x, y) => `<g transform="translate(${x} ${y})"><g data-dua><path d="M0 0V30" stroke="#D9352B" stroke-width="3"/><rect x="-18" y="28" width="36" height="52" rx="6" fill="#D9352B"/><path d="M-18 42L0 56L18 42V34a6 6 0 0 0-6-6H-12a6 6 0 0 0-6 6z" fill="#B3261E"/><circle cy="58" r="7" fill="#FFC93C"/></g></g>`;
      const bong = [[40, 148, 1], [92, 120, 1.15], [98, 58, .95], [142, 96, 1.2], [190, 116, .9], [206, 58, 1.1], [246, 40, .95], [284, 74, 1], [312, 20, 1.2], [70, 150, .7]].map(([x, y, k]) => `<g transform="translate(${x} ${y}) scale(${k})"><g fill="#FFC93C"><circle cy="-11" r="9"/><circle cx="10.5" cy="-3.4" r="9"/><circle cx="6.5" cy="9" r="9"/><circle cx="-6.5" cy="9" r="9"/><circle cx="-10.5" cy="-3.4" r="9"/></g><circle r="5" fill="#E87022"/></g>`).join('');
      return `<svg class="lg-canhmai" viewBox="0 0 340 230"><g class="canh"><path d="M345 8C270 34 214 40 150 92C116 120 80 122 38 150M232 46C214 70 212 92 190 120M284 26C290 60 280 80 286 112M150 92C140 70 118 62 96 58" fill="none" stroke="#7A4A2B" stroke-width="9" stroke-linecap="round"/>${lixi(190, 120)}${lixi(286, 112)}${bong}</g></svg>`;
    },
    denLong() {
      const den = (x, y, a, b) => `<g transform="translate(${x} ${y})"><g data-dua><circle data-sang cy="52" r="86" fill="url(#lgSang)"/><path d="M0 0V24M0 80V112" stroke="#F6BF4B" stroke-width="4"/><ellipse cy="52" rx="38" ry="29" fill="${a}"/><ellipse data-vet cy="52" rx="16" ry="29" fill="${b}"/><rect x="-15" y="18" width="30" height="9" rx="3" fill="#F6BF4B"/><rect x="-15" y="77" width="30" height="9" rx="3" fill="#F6BF4B"/></g></g>`;
      const day = `<svg viewBox="0 0 720 176"><path d="M-10 -4Q170 62 360 22T730 -4" fill="none" stroke="#7A4A2B" stroke-width="4"/>${den(70, 22, '#E8572F', '#F98B4A')}${den(215, 40, '#F2A93B', '#FFD36B')}${den(505, 6, '#A375E8', '#C6A5F5')}${den(650, 0, '#E8572F', '#F98B4A')}<g transform="translate(360 22)"><g data-dua><circle data-sang cy="66" r="96" fill="url(#lgSang)"/><path d="M0 0V20" stroke="#F6BF4B" stroke-width="4"/><circle cy="66" r="44" fill="none" stroke="#F6BF4B" stroke-width="6"/><path d="M0 20L10.6 51.4L43.7 51.8L17.1 71.6L27 103.2L0 84L-27 103.2L-17.1 71.6L-43.7 51.8L-10.6 51.4Z" fill="#D9352B"/><circle cy="66" r="9" fill="#FFC93C"/></g></g></svg>`;
      return `<svg width="0" height="0" style="position:absolute"><radialGradient id="lgSang"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".9"/><stop offset=".45" stop-color="#FFD98A" stop-opacity=".42"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></svg><div class="lg-day">${day}${day}</div>`;
    }
  };
  const the = (ten, lop, html) => { const e = document.createElement(ten); e.className = lop; if (html) e.innerHTML = html; if (ten === 'button') e.type = 'button'; return e; };

  /* ---------- khoác giao diện lên một khối .vao ---------- */
  function khoac(vao) {
    const khung = vao.querySelector('.khung'), form = khung && khung.querySelector('form'), mk = form && form.querySelector('input[type=password]');
    if (!mk) return null; // app.js đổi cấu trúc: để nguyên trang cũ
    const thay = form.elements[0].name === 'ten', cu = document.activeElement, $ = q => vao.querySelector(q), dong = new AbortController(), nghe = (e, t, f) => e.addEventListener(t, f, { signal: dong.signal });
    let mua = '', dem = demNay(), demTay = false, chuot = null, khungHinh = 0, dem_ = 0;
    const hen = {}, sau = (ten, ms, f) => { clearTimeout(hen[ten]); hen[ten] = setTimeout(f, ms); };
    vao.classList.add('lg');

    /* chữ trên ô đăng nhập */
    const h1 = $('h1'); h1.textContent = '';
    (thay ? CAU_HINH.tenThay : CAU_HINH.ten).forEach((c, i) => { if (i) h1.append(' '); const s = document.createElement('span'); s.textContent = c; h1.append(s); });
    const phu = the('p', 'lg-phu'); phu.textContent = thay ? CAU_HINH.phuThay : CAU_HINH.phu; $('.tenweb').append(phu);
    const doi = khung.querySelector('a[href^="#/"]');
    if (doi) { doi.parentElement.classList.add('lg-chan'); const s = document.createElement('span'); s.textContent = thay ? '' : CAU_HINH.quen; doi.before(s); }

    /* nút hiện mật khẩu */
    const boc = the('span', 'lg-mk'), hien = the('button', 'lg-b lg-hien'); mk.before(boc); boc.append(mk, hien); mk.setAttribute('aria-label', 'Password');
    const nhamMat = () => vao.classList.toggle('nham', document.activeElement === mk && mk.type === 'password');
    const chuHien = () => { const an = mk.type === 'password'; hien.textContent = an ? 'Show' : 'Hide'; hien.setAttribute('aria-label', an ? 'Show password' : 'Hide password'); };
    chuHien(); nghe(hien, 'click', () => { mk.type = mk.type === 'password' ? 'text' : 'password'; chuHien(); mk.focus({ preventScroll: true }); nhamMat(); });
    nghe(form, 'submit', () => { mk.type = 'password'; chuHien(); }); // để trình duyệt nhận ra ô mật khẩu khi hỏi lưu

    /* cảnh nền */
    const canh = the('div', 'lg-canh'); canh.setAttribute('aria-hidden', 'true');
    const roi = the('canvas', 'lg-roi'), co = the('button', 'lg-b lg-co'), vuon = the('div', 'lg-vuon'), troi = the('button', 'lg-b lg-troi'), mayT = the('button', 'lg-b lg-may trai', HINH.may), mayP = the('button', 'lg-b lg-may phai', HINH.may), treo = the('div', 'lg-treo');
    canh.innerHTML = HINH.nen; canh.append(roi, co, vuon, troi, mayT, mayP, treo);
    const hinh = vao.querySelector('.hinh'); if (hinh) hinh.replaceWith(canh); else vao.prepend(canh);

    /* hai bạn nhỏ và lời nói */
    const trai = the('div', 'lg-ban lg-trai'), gai = the('div', 'lg-ban lg-gai'), nTrai = the('button', 'lg-b lg-ban-nut', HINH.trai), nGai = the('button', 'lg-b lg-ban-nut', HINH.gai), noi = the('div', 'lg-noi trai');
    trai.append(nTrai); gai.append(nGai); gai.insertAdjacentHTML('beforeend', HINH.nhac); [trai, gai, noi].forEach(e => e.setAttribute('aria-hidden', 'true')); noi.hidden = true;
    noi.innerHTML = '<span></span><svg viewBox="0 0 24 16"><path d="M0 0L12 14L24 0" fill="#fff" stroke="#1E2A4F" stroke-width="2"/></svg>';
    [co, troi, mayT, mayP, nTrai, nGai].forEach(b => { b.tabIndex = -1; }); // đồ chơi: phím Tab đi thẳng tới ô nhập
    khung.append(trai, gai);

    /* từ vựng */
    const tu = tuNay();
    if (tu) {
      const [chu, am, loai, nghia, vd] = tu, hop = the('div', 'lg-tu', '<div class="lg-tu-hop"><button type="button" class="lg-b lg-tu-nut" aria-expanded="false"><span class="nhan">Word of the day</span><span class="tu" lang="en"></span><span class="am" hidden></span><span class="nghia" lang="vi" hidden></span><span class="vd" lang="en" hidden></span></button><button type="button" class="lg-b lg-loa" aria-label="Hear the word">' + HINH.loa + '</button></div>');
      const o = c => hop.querySelector('.' + c), nut = o('lg-tu-nut');
      o('tu').textContent = chu; o('tu').style.setProperty('--dai', chu.length); o('nghia').textContent = nghia; o('vd').textContent = vd;
      o('am').textContent = am + ' · ' + loai.split('/').map(x => LOAI[x.trim()] || x).join(', ');
      khung.append(hop);
      nghe(nut, 'click', () => { const mo = nut.getAttribute('aria-expanded') !== 'true'; nut.setAttribute('aria-expanded', mo); ['nhan', 'tu'].forEach(c => { o(c).hidden = mo; }); ['am', 'nghia', 'vd'].forEach(c => { o(c).hidden = !mo; }); dien(hop.firstChild, [{ transform: 'scaleY(.7)' }, { transform: 'none' }], 180); });
      nghe(o('lg-loa'), 'click', () => { try { const u = new SpeechSynthesisUtterance(chu), g = speechSynthesis.getVoices(); u.lang = 'en-GB'; u.rate = .85; u.voice = g.find(v => /en[-_]GB/i.test(v.lang)) || g.find(v => /^en/i.test(v.lang)) || null; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch (e) { /* máy không có giọng đọc */ } });
      if (window.ResizeObserver) { const ro = new ResizeObserver(() => vao.style.setProperty('--caotu', hop.offsetHeight + 'px')); ro.observe(hop); dong.signal.addEventListener('abort', () => ro.disconnect()); }
    }
    khung.append(noi);
    if (cu && form.contains(cu)) cu.focus({ preventScroll: true });

    /* ---------- hành động ---------- */
    function dien(e, k, ms) { if (e.animate && !dung.matches) return e.animate(k, { duration: ms, easing: 'ease-out' }); }
    const noiLoi = (ai, loi, ms = 2800) => { noi.className = 'lg-noi ' + ai; noi.firstChild.textContent = loi; noi.hidden = false; sau('noi', ms, () => { noi.hidden = true; }); };
    const lac = () => [trai, gai].forEach(e => dien(e, [0, -5, 5, -5, 5, 0].map(x => ({ transform: `translateX(${x}%)` })), 500));
    const mua_ = m => () => { m.classList.add('mua'); sau(m.className, 2200, () => m.classList.remove('mua')); };
    nghe(mayT, 'click', mua_(mayT)); nghe(mayP, 'click', mua_(mayP));
    nghe(troi, 'click', () => { dem = !dem; demTay = true; veNgay(); });
    nghe(nTrai, 'click', () => { dien(trai, [{ transform: 'none' }, { transform: 'translateY(-14%)', offset: .4 }, { transform: 'none', offset: .75 }, { transform: 'translateY(-3%)', offset: .88 }, { transform: 'none' }], 620); noiLoi('trai', TRAI[dem_++ % TRAI.length]); });
    nghe(nGai, 'click', () => {
      dien(gai, [0, -6, 6, -6, 6, 0].map(x => ({ transform: `rotate(${x}deg)` })), 1100); noiLoi('gai', GAI[dem_++ % GAI.length]);
      const n = gai.querySelector('.lg-nhac'); n.style.visibility = 'visible'; dien(n, [{ transform: 'translateY(30%) scale(.6)' }, { transform: 'translateY(-70%) rotate(12deg)' }], 1700); sau('nhac', 1650, () => { n.style.visibility = ''; });
    });
    nghe(co, 'click', e => {
      const b = canh.getBoundingClientRect(), mau = mua === 'xuan' ? ['#FFC93C'] : ['#FF7896', '#fff', '#A375E8', '#FFC93C', '#FF8E3D'], c = the('div', 'lg-bong', mua === 'dong' ? HINH.thong : HINH.hoa(mau[dem_++ % mau.length]));
      c.style.left = (e.clientX - b.left) / b.width * 100 + '%'; c.style.top = (e.clientY - b.top) / b.height * 100 + '%'; vuon.append(c); while (vuon.children.length > CAU_HINH.soHoa) vuon.firstChild.remove();
      dien(c.firstChild, [{ transform: 'scale(0)' }, { transform: 'scale(1.12)', offset: .7 }, { transform: 'none' }], 350);
    });

    /* báo lỗi của app.js: hai bạn lắc người, viền đỏ cho tới khi gõ lại */
    const loi = form.querySelector('.loi'), oNhap = [...form.querySelectorAll('input')];
    if (loi) {
      const mo = new MutationObserver(() => { const co_ = !!loi.textContent; oNhap.forEach(i => co_ ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')); if (co_) { lac(); noiLoi('trai', 'Oops! Check it again.'); } });
      mo.observe(loi, { childList: true, characterData: true, subtree: true }); dong.signal.addEventListener('abort', () => mo.disconnect());
      nghe(form, 'input', () => { if (loi.textContent) loi.textContent = ''; });
    }

    /* mắt nhìn theo chuột, nhìn sang ô đang gõ, nhắm lại khi gõ mật khẩu */
    const nhin = (x, y) => [trai, gai].forEach(e => { const b = e.getBoundingClientRect(); if (!b.width) return; const dx = x - b.left - b.width / 2, dy = y - b.top - b.height * .27, d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / (b.width * .8)); e.style.setProperty('--lx', (dx / d * k).toFixed(3)); e.style.setProperty('--ly', (dy / d * k).toFixed(3)); });
    let choNhin = 0; const diChuot = e => { chuot = { x: e.clientX, y: e.clientY }; cancelAnimationFrame(choNhin); choNhin = requestAnimationFrame(() => chuot && nhin(chuot.x, chuot.y)); };
    nghe(window, 'pointermove', diChuot); nghe(window, 'pointerdown', diChuot);
    nghe(window, 'pointerup', e => { if (e.pointerType !== 'mouse') chuot = null; }); nghe(window, 'pointercancel', () => { chuot = null; }); nghe(document.documentElement, 'pointerleave', () => { chuot = null; });
    nghe(form, 'focusin', e => { nhamMat(); if (e.target.tagName === 'INPUT') { const b = e.target.getBoundingClientRect(); nhin(b.left + b.width / 2, b.top + b.height / 2); } }); nghe(form, 'focusout', () => setTimeout(nhamMat, 0));

    /* ---------- hoa mai, tuyết rơi ---------- */
    let hat = [], rong = 0, cao = 0, net = 1;
    function veRoi(t, dt) {
      const w = roi.clientWidth, h = roi.clientHeight, tuyet = mua === 'dong'; if (!w || !h) return;
      if (w !== rong || h !== cao || !hat.length) {
        rong = w; cao = h; net = w > 1700 ? 1 : Math.min(2, devicePixelRatio || 1); roi.width = Math.round(w * net); roi.height = Math.round(h * net);
        hat = Array.from({ length: Math.round(Math.max(12, Math.min(tuyet ? 150 : 80, w * h / (tuyet ? 11000 : 24000)))) }, () => ({ x: Math.random() * w, y: Math.random() * h, s: Math.random(), p: Math.random() * 6.28, r: Math.random() * 6.28, vx: 0, vy: 0 }));
      }
      const g = roi.getContext('2d'), b = roi.getBoundingClientRect(), m = chuot && !dung.matches ? { x: chuot.x - b.left, y: chuot.y - b.top } : null, ham = Math.exp(-2.4 * dt), R = 135;
      g.setTransform(net, 0, 0, net, 0, 0); g.clearRect(0, 0, w, h);
      for (const a of hat) {
        const lac = Math.sin(t * (.55 + a.s * .4) + a.p);
        if (m) { const dx = a.x - m.x, dy = a.y - m.y, d = Math.hypot(dx, dy) || 1; if (d < R) { const f = (1 - d / R) * 1500 * dt; a.vx += dx / d * f; a.vy += dy / d * f; } }
        a.vx *= ham; a.vy *= ham; a.x += (lac * (tuyet ? 12 : 26) + a.vx) * dt; a.y += ((tuyet ? 24 + a.s * 34 : 20 + a.s * 20 + Math.abs(lac) * 10) + a.vy) * dt; a.r += (.35 + a.s * .5 + Math.hypot(a.vx, a.vy) * .012) * dt;
        if (a.y > h + 16) { a.y = -16; a.x = Math.random() * w; a.vx = a.vy = 0; } if (a.y < -40) a.y = -40; if (a.x < -20) a.x = w + 18; else if (a.x > w + 20) a.x = -18;
        if (tuyet) { g.fillStyle = '#fff'; g.beginPath(); g.arc(a.x, a.y, 2.2 + a.s * 4.6, 0, 6.2832); g.fill(); continue; }
        const q = 7 + a.s * 5; g.save(); g.translate(a.x, a.y); g.rotate(a.r + lac * .5); g.scale(1, .45 + .55 * Math.abs(Math.cos(a.r * 1.3 + a.p))); g.fillStyle = a.s > .5 ? '#FFC93C' : '#F9B924';
        g.beginPath(); g.moveTo(-q, 0); g.bezierCurveTo(-q * .5, -q, q * .8, -q * .95, q, -q * .22); g.lineTo(q * .78, 0); g.lineTo(q, q * .22); g.bezierCurveTo(q * .8, q * .95, -q * .5, q, -q, 0); g.fill(); g.restore();
      }
    }
    /* ---------- đèn lồng, bao lì xì đung đưa như quả lắc ---------- */
    let qua = [];
    function dua(t, dt) {
      for (const o of qua) {
        const c = o.e.parentNode.getScreenCTM(); if (!c) continue;
        const z = Math.hypot(c.a, c.b), L = 56 * z, bx = c.e - Math.sin(o.a) * L, by = c.f + Math.cos(o.a) * L; let g = -9 * o.a - 1.1 * o.v + .75 * Math.sin(t * .8 + o.p) + .3 * Math.sin(t * 1.35 + o.p * 2);
        if (chuot) { const dx = bx - chuot.x, d = Math.hypot(dx, by - chuot.y), R = Math.max(70, 120 * z); if (d < R) g -= (dx < 0 ? -1 : 1) * (1 - d / R) * 11; }
        o.v += g * dt; o.a = Math.max(-.75, Math.min(.75, o.a + o.v * dt)); o.e.setAttribute('transform', `rotate(${(o.a * 57.3).toFixed(2)})`);
        if (o.sang) { o.sang.style.opacity = dem ? (.68 + .32 * Math.sin(t * .7 + o.p)).toFixed(3) : 0; o.sang.setAttribute('cx', (9 * Math.sin(t * .45 + o.p)).toFixed(1)); }
        if (o.vet) { const u = Math.sin(t * .5 + o.p); o.vet.setAttribute('cx', (23 * u).toFixed(1)); o.vet.setAttribute('rx', (6 + 10 * Math.sqrt(1 - u * u)).toFixed(1)); }
      }
    }
    let truoc = 0; const coRoi = () => mua === 'xuan' || mua === 'dong';
    function nhip(ms) { const t = ms / 1000, dt = truoc ? Math.min(.05, t - truoc) : 0; truoc = t; if (coRoi()) veRoi(t, dt); if (qua.length) dua(t, dt); khungHinh = requestAnimationFrame(nhip); }
    // Máy bật "giảm chuyển động": vẽ một hình tĩnh, chỉ vẽ lại khi đổi cỡ cửa sổ
    function chay() { cancelAnimationFrame(khungHinh); truoc = 0; if (dung.matches) { if (coRoi()) veRoi(0, 0); qua.forEach(o => { if (o.sang) o.sang.style.opacity = dem ? .8 : 0; }); } else if (coRoi() || qua.length) khungHinh = requestAnimationFrame(nhip); }
    nghe(dung, 'change', chay); nghe(window, 'resize', () => { if (dung.matches) chay(); });

    /* ---------- mùa, ngày đêm ---------- */
    function veNgay() { vao.toggleAttribute('data-dem', dem); if (dung.matches) chay(); }
    function veMua() {
      mua = muaNay(); vao.dataset.mua = mua; vao.classList.toggle('mu', mua === 'dong'); troi.innerHTML = HINH.troi(mua === 'thu'); vuon.textContent = ''; hat = [];
      treo.innerHTML = mua === 'xuan' ? HINH.canhMai() : mua === 'thu' ? HINH.denLong() : '';
      qua = [...treo.querySelectorAll('[data-dua]')].map((e, i) => ({ e, a: 0, v: 0, p: i * 1.7, sang: e.querySelector('[data-sang]'), vet: e.querySelector('[data-vet]') }));
      roi.style.display = coRoi() ? '' : 'none'; chay();
    }
    veMua(); veNgay(); noiLoi('trai', loiChao(mua), 6000);
    const phut = setInterval(() => { if (muaNay() !== mua) veMua(); if (!demTay && demNay() !== dem) { dem = !dem; veNgay(); } }, 60000);

    return () => { dong.abort(); cancelAnimationFrame(khungHinh); cancelAnimationFrame(choNhin); clearInterval(phut); Object.values(hen).forEach(clearTimeout); try { speechSynthesis.cancel(); } catch (e) { /* không có giọng đọc */ } };
  }

  /* ---------- theo dõi #app: có .vao thì khoác, rời trang đăng nhập thì dọn ---------- */
  let dang = null, don = null;
  function xem() {
    const v = document.querySelector('.vao'); if (v === dang) return;
    if (don) don(); don = null; dang = v; if (!v) return;
    try { don = khoac(v); } catch (e) { console.error('vao.js', e); }
  }
  const app = document.getElementById('app'); if (!app) return;
  new MutationObserver(xem).observe(app, { childList: true }); xem();
})();
