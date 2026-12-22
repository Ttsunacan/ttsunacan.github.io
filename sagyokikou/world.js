// scenery.js を、奥行きごとの3枚（遠く・町と山・地面）に分けたもの。動かすときに速さを変える。もとは App Store 画像の、8枚つづきの景色（1枚 1320px、全体 10560px）。色は Theme とアプリの「景色」の4色を薄めたもの。
(() => {
  const W = 1320, N = 8, T = W * N, H = 2868, HZ = 1330;           // HZ：地面のはじまり
  const C = { far: '#DCDDEA', mid: '#CFD6E6', town: '#D2CFE1', town2: '#C4C0D8', farm: '#D3E6D6', farm2: '#C3DDC9', hill: '#B9D4C4', water: '#C9DDF5', water2: '#B4D0F0', snow: '#F7F7FB', line: '#2F64C0', red: '#E2A79B' };
  let o = '', seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const path = (pts, fill, base = H) => {                           // なめらかな稜線
    let d = `M${pts[0][0]} ${base} L${pts[0][0]} ${pts[0][1]}`;
    for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], m = (x0 + x1) / 2; d += ` C${m} ${y0} ${m} ${y1} ${x1} ${y1}`; }
    o += `<path d="${d} L${pts.at(-1)[0]} ${base}Z" fill="${fill}"/>`;
  };
  const rect = (x, y, w, h, f, r = 0) => o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"/>`;
  const poly = (p, f) => o += `<polygon points="${p}" fill="${f}"/>`;
  const town = (x0, x1, base, lo, hi, f) => { for (let x = x0; x < x1;) { const w = 46 + rnd() * 70, h = lo + rnd() * (hi - lo); rect(x, base - h, w, h + 60, f); if (rnd() > .55) rect(x + w * .3, base - h - 26, w * .22, 30, f); x += w + rnd() * 10; } };
  const trees = (x0, x1, base, f, s = 1) => { for (let x = x0; x < x1; x += (44 + rnd() * 50) * s) { const h = (90 + rnd() * 70) * s; poly(`${x},${base} ${x + 26 * s},${base - h} ${x + 52 * s},${base}`, f); } };

  // 遠くの山なみ
  const far = []; for (let x = -100; x <= T + 200; x += 330) far.push([x, 1120 + Math.sin(x / 410) * 60 + rnd() * 70]);
  for (let i = 1; i < 9; i++) far.unshift([-100 - 330 * i, 1130 + Math.sin(i * 1.9) * 55]);   // 出発の前にも山なみを続ける
  path(far, C.far);

  const L = {}; L.far = o; o = '';
  // 1 日本橋：東京の街と塔
  town(-20, 1400, HZ, 170, 420, C.town); town(-20, 1330, HZ, 70, 220, C.town2);
  poly(`1068,${HZ} 1114,880 1126,880 1172,${HZ}`, C.red); rect(1113, 810, 14, 90, C.red); rect(1094, 1050, 52, 20, C.red);
  // 2 草薙：富士山と茶畑
  poly(`1560,${HZ} 2010,890 2100,890 2560,${HZ}`, C.mid);
  poly(`1926,972 2010,890 2100,890 2184,970 2140,1002 2098,960 2054,1012 2010,964 1968,1004`, C.snow);
  path([[1380, 1330], [1600, 1240], [1900, 1290], [2300, 1215], [2640, 1320], [2760, 1330]], C.farm);
  for (let i = 0; i < 6; i++) o += `<path d="M${1420 + i * 40} ${1330 + i * 44} C1750 ${1235 + i * 44} 2250 ${1235 + i * 44} 2700 ${1330 + i * 44}" stroke="${C.farm2}" stroke-width="20" fill="none" stroke-linecap="round"/>`;
  // 3 新居町：浜名湖
  path([[2560, 1330], [2800, 1262], [3150, 1290], [3500, 1250], [3900, 1325], [4020, 1330]], C.hill);
  // 4 春田：名古屋の城と街
  town(4000, 5300, HZ, 110, 300, C.town); town(3990, 5290, HZ, 50, 150, C.town2);
  const cx = 5105, st = '#AEB7CC', wall = '#F1F0F6';
  poly(`${cx - 130},${HZ} ${cx - 96},1170 ${cx + 96},1170 ${cx + 130},${HZ}`, C.town2);
  [[150, 1170, 62], [116, 1088, 56], [82, 1014, 50]].forEach(([w, y, h]) => { rect(cx - w * .74, y - h, w * 1.48, h, wall); poly(`${cx - w},${y - h + 6} ${cx - w * .56},${y - h - 34} ${cx + w * .56},${y - h - 34} ${cx + w},${y - h + 6}`, st); });
  poly(`${cx - 46},932 ${cx},884 ${cx + 46},932`, st);
  // 5 大河原：山と森と川
  path([[5180, 1330], [5460, 1010], [5740, 1150], [6080, 930], [6420, 1120], [6700, 1330]], C.hill);
  path([[5220, 1340], [5500, 1190], [5850, 1250], [6250, 1160], [6640, 1340]], '#A9C9B6');
  trees(5290, 6560, 1345, '#9DC0AB', 1.1);
  // 6 神戸：六甲の山と港
  path([[6560, 1330], [6900, 1010], [7250, 1050], [7620, 1000], [7960, 1330]], C.hill);
  town(6660, 7880, HZ, 70, 230, C.town2);
  o += `<path d="M7660 ${HZ} Q7700 1090 7672 880 H7768 Q7740 1090 7780 ${HZ}Z" fill="${C.red}"/>`; rect(7660, 862, 120, 26, C.red, 8);
  // 7 日生：瀬戸内の島
  path([[8010, 1350], [8260, 1180], [8520, 1350]], C.hill); path([[8400, 1350], [8640, 1235], [8860, 1350]], '#A9C9B6'); path([[8740, 1350], [9040, 1140], [9330, 1350]], C.hill);
  // 8 高松：瀬戸大橋と、屋島の平らな山
  const tw = [9440, 9760]; const deck = 1262;
  tw.forEach(x => { rect(x - 11, 920, 12, 420, st); rect(x + 15, 920, 12, 420, st); rect(x - 11, 980, 38, 12, st); rect(x - 11, 1120, 38, 12, st); });
  o += `<path d="M9210 ${deck} Q9350 1200 9448 926 Q9604 1330 9768 926 Q9860 1200 10000 ${deck}" fill="none" stroke="${st}" stroke-width="7"/>`;
  for (let x = 9480; x < 9750; x += 26) { const t = (x - 9448) / 320, y = (1 - t) ** 2 * 926 + 2 * t * (1 - t) * 1330 + t * t * 926; rect(x, y, 3, deck - y, st); }
  rect(9190, deck, 830, 14, st);
  path([[9930, 1350], [10060, 1080], [10140, 1052], [10440, 1052], [10500, 1080], [10700, 1350]], C.hill);

  L.land = o; o = '';
  // 地面と水面：田畑 → 湖 → 田畑 → 川 → 海
  rect(-2400, HZ, T + 2400, H - HZ, C.farm);
  rect(2640, HZ, 1320, H - HZ, C.water);
  path([[6560, HZ], [6640, HZ]], C.farm); rect(6640, HZ, T - 6640 + 6000, H - HZ, C.water);
  o += `<path d="M2640 ${HZ} C2560 1700 2740 2100 2600 ${H} L2760 ${H} L2760 ${HZ}Z" fill="${C.water}"/><path d="M3960 ${HZ} C4040 1700 3880 2200 4010 ${H} L3900 ${H} L3900 ${HZ}Z" fill="${C.water}"/>`;
  o += `<path d="M6640 ${HZ} C6540 1800 6700 2200 6560 ${H} L6760 ${H} L6760 ${HZ}Z" fill="${C.water}"/>`;
  const stripes = (x0, x1, f) => { for (let y = HZ + 150; y < H; y += 210) o += `<path d="M${x0} ${y} C${x0 + (x1 - x0) * .3} ${y - 44} ${x0 + (x1 - x0) * .7} ${y + 44} ${x1} ${y}" stroke="${f}" stroke-width="58" fill="none" opacity=".75"/>`; };
  stripes(-40, 1400, C.farm2); stripes(1400, 2610, C.farm2); stripes(4010, 5290, C.farm2); stripes(5290, 6590, '#B4D3BF');
  const waves = (x0, x1) => { for (let y = HZ + 70; y < H; y += 92) for (let x = x0 + rnd() * 120; x < x1 - 90; x += 150 + rnd() * 210) rect(x, y + rnd() * 34, 56 + rnd() * 70, 8, y % 184 < 92 ? '#EAF2FC' : C.water2, 4); };
  waves(2660, 3930); waves(6680, T + 3600);
  // 弁天島の鳥居（浜名湖）
  o += `<g transform="translate(3838 0)"><rect x="-58" y="1130" width="17" height="300" fill="${C.red}"/><rect x="41" y="1130" width="17" height="300" fill="${C.red}"/><rect x="-72" y="1190" width="144" height="14" fill="${C.red}"/><path d="M-100 1112 Q0 1142 100 1112 L94 1142 Q0 1166 -94 1142Z" fill="${C.red}"/></g>`;
  // 船
  [[7800, 1500], [7815, 2050], [8030, 1900], [9340, 1960], [10470, 2080]].forEach(([x, y]) => { poly(`${x - 60},${y} ${x + 70},${y} ${x + 46},${y + 32} ${x - 40},${y + 32}`, '#F7F7FB'); rect(x - 20, y - 34, 46, 36, '#F7F7FB', 5); rect(x - 60, y + 2, 126, 7, st); });

  L.ground = o;
  const svg = (body, y, h, x = 0, w = T) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}" width="${w}" height="${h}" preserveAspectRatio="none">${body}</svg>`;
  window.WORLD = { C, far: svg(L.far, 780, 640, -100, T + 300), land: svg(L.land, 780, 580), ground: svg(L.ground, HZ - 220, 1200), HZ };
})();
