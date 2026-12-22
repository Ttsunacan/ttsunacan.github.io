// 日本橋から高松までの、つながった1つの土地。x が線路の向き（1駅 = S）、z の手前（＋）側にカメラがいる。水面は y=0。
const S = 420, DECK = 4.2, T0 = 1414, T1 = 1540;    // T0〜T1：トンネル
const Land = (() => {
  const P = Object.fromEntries(Object.entries({ grass: '#C2E3C6', field: '#B2DABB', tea: '#8CC7A0', hill: '#A5D1B2', wood: '#86BD9D', pine: '#76B093', pine2: '#93C7A6', city: '#E4E1EF', road: '#D3D1E3', sand: '#F3E8D9', rock: '#C6C5D9', b1: '#D5CFEA', b2: '#C1BADF', b3: '#E6DFF1', b4: '#F2ECF6', b5: '#AFB9E2', win: '#8DB4F5', white: '#FCFBFF', red: '#EE8F80', red2: '#E27B6D', line: '#2F64C0', wall: '#F6F3F9', slate: '#8E9CC2', steel: '#A9B7D8', ballast: '#D2D0E0', dark: '#5A6080', wood2: '#C9AFA4', lamp: '#FFE9B8', snow: '#FDFDFF', fuji: '#A9BBE2', far: '#B9C6E6', blossom: '#F7C9D2' }).map(([k, v]) => [k, hex(v)]));
  const h2 = (i, j) => { const n = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return n - Math.floor(n); };
  const noise = (x, z) => { const i = Math.floor(x), j = Math.floor(z), u = ramp(0, 1, x - i), v = ramp(0, 1, z - j); return lerp(lerp(h2(i, j), h2(i + 1, j), u), lerp(h2(i, j + 1), h2(i + 1, j + 1), u), v); };
  const band = (u, a, b, s = .08) => ramp(a - s, a + s, u) * (1 - ramp(b - s, b + s, u));
  const isles = [[935, -210, 95, 34], [800, -330, 130, 46], [1010, 190, 70, 9], [2230, -330, 90, 40], [2330, -170, 62, 30], [2415, -260, 96, 52], [2480, -120, 34, 15], [2560, -300, 120, 62], [2660, -190, 58, 24], [2700, 150, 60, 11], [2800, -330, 130, 58], [3180, -240, 100, 44], [3290, -150, 46, 20], [3380, -330, 150, 66], [3520, -210, 70, 30], [3640, -300, 110, 50]];
  function H(x, z, inside) {
    const u = x / S, a = Math.abs(z), n = noise(x * .012 + 9, z * .012 + 3), n2 = noise(x * .035, z * .035); let h = 1.6;
    h += ramp(150, 420, -z) * (18 + 44 * n) * (1 - band(u, 1.62, 2.4) * .2);
    h += band(u, .52, 1.6, .12) * (ramp(20, 130, -z) * (12 + 20 * n) + ramp(40, 130, z) * 5 * n);                // 茶畑の丘
    const m = band(u, 3.4, 4.62, .06); if (m) h += m * (ramp(22, 120, -z) * (34 + 62 * n) + ramp(120, 330, -z) * 40 + ramp(30, 110, z) * 7 * n2);   // 山
    const t = ramp(T0 - 46, T0 + 6, x) * (1 - ramp(T1 - 6, T1 + 40, x)); if (t) h += t * (34 + 26 * n) * (1 - ramp(70, 190, z)) * (inside ? 1 : ramp(11, 34, a));
    h += band(u, 4.72, 5.45, .06) * (ramp(105, 260, -z) * (46 + 50 * n));                                                // 六甲
    const lake = band(u, 1.66, 2.42, .035); if (lake) h = lerp(h, -7, lake * (1 - ramp(330, 470, -z) * .8));              // 浜名湖
    const riv = band(u, 3.74, 4.56, .03); if (riv) h = lerp(h, -4, riv * ramp(15, 21, -z) * (1 - ramp(38, 48, -z)));     // 川
    const sea = ramp(4.6, 4.7, u); if (sea) h = lerp(h, -8, sea * ramp(16, 26, z));                                     // 手前の海
    const seto = band(u, 5.5, 6.9, .035) + band(u, 7.62, 12, .04); if (seto) h = lerp(h, -9, Math.min(1, seto));
    const mesa = band(u, 7.12, 7.46, .05) * ramp(96, 132, -z) * (1 - ramp(230, 280, -z)); if (mesa > .02) h = Math.max(h, mesa * (54 + n2 * 3));   // 屋島
    for (const [ix, iz, r, t2] of isles) { const d = Math.hypot(x - ix, (z - iz) * 1.15) / r; if (d < 1.25) h = Math.max(h, -7 + (t2 + 7) * (1 - ramp(0, 1.2, d)) + n2 * 3 * (1 - ramp(.4, 1, d))); }
    if (!inside && a < 34 && h > 1.6) h = lerp(1.6, h, ramp(11, 34, a)); return h;
  }
  const wet = x => H(x, 0) < .4;
  const city = u => band(u, -2, .5) + band(u, 2.52, 3.3, .04) + band(u, 4.72, 5.44, .04) + band(u, 6.98, 7.5, .03);

  function build() {
    const g = new Geo(140000), F = new Geo(3000), R = rng(7), r = (a, b) => a + R() * (b - a), pick = a => a[Math.floor(R() * a.length)];
    // ── 地形
    const Z = [330, 250, 190, 150, 120, 96, 76, 60, 46, 34, 25, 18, 11, 0, -11, -18, -25, -34, -45, -58, -74, -92, -114, -140, -172, -210, -256, -312, -380, -470, -600], X0 = -560, X1 = 3920, st = 14;
    const node = (x, z, ins) => { const j = Math.abs(z) > 30 && x !== T0 && x !== T1 ? 1 : 0, w = Math.min(9, Math.abs(z) * .07), X = x + j * (h2(x, z) - .5) * 9, V = z + j * (h2(z, x) - .5) * w; return [X, H(X, V, ins), V]; };
    const tone = (x, y, z, sl) => { const u = x / S; let c = P.grass; if (y < 1.1) c = P.sand; else if (city(u) > .5 && y < 5) c = P.city; else if (sl < .62 && y > 6) c = u > 3.3 && u < 4.7 ? P.hill : P.rock; else if (y > 7 || (u > 3.3 && u < 4.62 && Math.abs(z) > 24)) c = u > 3.3 && u < 4.7 ? P.wood : P.hill; else if (h2(Math.floor(x / 42), Math.floor(z / 26)) > .5) c = P.field; return shade(c, .975 + h2(x, z * 1.7) * .05); };
    for (let x = X0; x < X1; x += st) { const ins = x >= T0 && x < T1; for (let i = 0; i < Z.length - 1; i++) { const a = node(x, Z[i], ins), b = node(x + st, Z[i], ins), c = node(x + st, Z[i + 1], ins), d = node(x, Z[i + 1], ins); if (Math.max(a[1], b[1], c[1], d[1]) < -5) continue;
      const T = (p, q, s) => { const cx = (p[0] + q[0] + s[0]) / 3, cy = (p[1] + q[1] + s[1]) / 3, cz = (p[2] + q[2] + s[2]) / 3, e = Math.hypot(...[0, 1, 2].map(k => 0)) || 1; let nx = (q[1] - p[1]) * (s[2] - p[2]) - (q[2] - p[2]) * (s[1] - p[1]), ny = (q[2] - p[2]) * (s[0] - p[0]) - (q[0] - p[0]) * (s[2] - p[2]), nz = (q[0] - p[0]) * (s[1] - p[1]) - (q[1] - p[1]) * (s[0] - p[0]); g.tri(p, q, s, tone(cx, cy, cz, Math.abs(ny) / Math.hypot(nx, ny, nz)), 0, [cx, cy - 50, cz]); };
      if ((x / st + i) % 2) { T(a, b, c); T(a, c, d); } else { T(a, b, d); T(b, c, d); } } }
    // ── トンネル
    const RR = 11.5, arch = z => 3 + Math.sqrt(Math.max(0, RR * RR - z * z)) * 1.12;
    for (const [x, s] of [[T0, -1], [T1, 1]]) {
      const top = z => { for (let i = 0; i < Z.length - 1; i++) if (z <= Z[i] && z >= Z[i + 1]) return lerp(H(x, Z[i], true), H(x, Z[i + 1], true), (Z[i] - z) / (Z[i] - Z[i + 1])); }, zs = []; for (let z = -45; z <= 45; z += 1.5) zs.push(z);
      for (let i = 0; i < zs.length - 1; i++) { const lo = z => Math.abs(z) < RR ? arch(z) : H(x + s * .1, z), a = zs[i], b = zs[i + 1], y = [lo(a), lo(b), top(b), top(a)]; if (y[2] > y[1] || y[3] > y[0]) g.quad([x, y[0], a], [x, y[1], b], [x, Math.max(y[1], y[2]), b], [x, Math.max(y[0], y[3]), a], P.wood, 0, [x - s * 50, 10, 0]); }
      for (let i = 0; i < 16; i++) { const q = (k, rr, d) => { const a = (i + k) / 16 * Math.PI; return [x + s * d, 3 + Math.sin(a) * rr * 1.12, Math.cos(a) * rr]; }, o = RR + 2.6, c = [x + s * 2.5, 3, 0]; g.quad(q(0, RR, 5), q(1, RR, 5), q(1, o, 5), q(0, o, 5), P.b4, 0, [x - s * 50, 10, 0]); g.quad(q(0, o, 0), q(1, o, 0), q(1, o, 5), q(0, o, 5), P.b3, 0, c); g.quad(q(0, RR, 0), q(1, RR, 0), q(1, RR, 5), q(0, RR, 5), P.b2, 0, c, true); }   // 入口の輪には厚みがある
    }
    for (let x = T0; x < T1; x += 7) for (let i = 0; i < 12; i++) { const q = (k, X) => { const a = (i + k) / 12 * Math.PI; return [X, 3 + Math.sin(a) * RR * 1.12, Math.cos(a) * RR]; }; g.quad(q(0, x), q(1, x), q(1, x + 7), q(0, x + 7), shade(P.b2, x % 14 ? .92 : 1), 0, [x + 3.5, 3, 0], true); }
    for (let x = T0 + 7; x < T1; x += 10.5) for (const s of [-1, 1]) g.box(x, 9.5, s * 9.6, 3, .7, .7, P.lamp, 3);

    // ── 線路。横から見える帯は、アプリの路線の青
    for (let x = X0; x < X1; x += 14) {
      const w = wet(x + 7) || (x > 6.05 * S && x < 6.96 * S), c = x + 7;
      if (w) { g.box(c, DECK - 2.6, 0, 14, 2.2, 10, P.b4); if ((x / 14) % 2 === 0) { g.box(c, -8, 0, 3.4, 9.6, 7, P.steel, 0, P.steel, .8); g.box(c, 1, 0, 4.2, 1, 8.6, P.b3); } }
      else { const y = 1.2, t = DECK - .5; for (const s of [-1, 1]) g.quad([x, y, s * 9], [x + 14, y, s * 9], [x + 14, t, s * 5], [x, t, s * 5], P.ballast, 0, [c, 0, 0]); g.quad([x, t, 5], [x + 14, t, 5], [x + 14, t, -5], [x, t, -5], P.ballast, 0, [c, 0, 0]); }
      for (const s of [-1, 1]) { g.box(c, DECK - 1.7, s * 5.05, 14, 1.5, .3, P.white); g.box(c, DECK - 1.35, s * 5.22, 14, .8, .2, P.line); g.box(c, DECK - .3, s * 1.25, 14, .3, .28, P.dark); }
      for (let k = 0; k < 6; k++) g.box(x + 1.2 + k * 2.33, DECK - .5, 0, .8, .22, 3.8, P.wood2);
      if ((x / 14) % 2 === 0 && !(x > T0 - 14 && x < T1)) { g.box(x, DECK - .5, -6.2, .45, 11.4, .45, P.steel); g.beam([x, DECK + 9.4, -6.2], [x, DECK + 10.2, .6], .28, P.steel); g.beam([x, DECK + 7.6, -6.2], [x, DECK + 8.6, .4], .2, P.steel); }
      g.beam([x, DECK + 8.2, 0], [x + 14, DECK + 8.2, 0], .1, P.dark); const q = k => { const v = ((x / 14 + k) % 2 + 2) % 2; return DECK + 10 - (v ? .9 : 0); }; if (!(x >= T0 - 28 && x < T1 + 14)) g.beam([x, q(0), 0], [x + 14, q(1), 0], .1, P.dark);
    }
    // ── 駅
    for (let i = 0; i < 8; i++) { const x = i * S; g.box(x, DECK - 2.8, -8.6, 62, 3.6, 5, P.b3, 0, P.white); g.box(x, DECK + .8, -6.5, 62, .1, .5, hex('#F6C65B')); for (let k = -2; k <= 2; k++) { g.box(x + k * 13, DECK + .8, -9.4, .5, 6.4, .5, P.steel); g.box(x + k * 13 + 5, DECK + .8, -9.8, 5, 1.1, 1, P.line); } g.box(x, DECK + 7.2, -8.8, 60, .5, 5.6, P.line, 0, P.b5); for (let k = -3; k <= 3; k++) g.box(x + k * 8, DECK + 6.8, -8.4, 3.4, .4, .7, P.lamp, 3); }

    // ── 建物
    const wins = (x, y, z, w, h, d, fine) => { const fl = fine ? 3.1 : 4.6, rows = Math.floor((h - 2) / fl), cols = Math.max(1, Math.floor(w / (fine ? 2.7 : 4.4))), cd = Math.max(1, Math.floor(d / (fine ? 3.2 : 5))); for (let i = 0; i < rows; i++) { const Y = y + 1.8 + i * fl, H1 = fl * .52; for (let c = 0; c < cols; c++) { const a = x - w / 2 + w * (c + .18) / cols, b = x - w / 2 + w * (c + .82) / cols; g.quad([a, Y, z + d / 2 + .06], [b, Y, z + d / 2 + .06], [b, Y + H1, z + d / 2 + .06], [a, Y + H1, z + d / 2 + .06], P.win, R() > .35 ? 1 : 0, [x, Y, z - d]); }
      for (const s of [-1, 1]) for (let c = 0; c < cd; c++) { const a = z - d / 2 + d * (c + .18) / cd, b = z - d / 2 + d * (c + .82) / cd, X = x + s * (w / 2 + .06); g.quad([X, Y, a], [X, Y, b], [X, Y + H1, b], [X, Y + H1, a], P.win, R() > .35 ? 1 : 0, [x, Y, (a + b) / 2]); } } };
    const tower = (x, z, w, h, d, fine) => { const y = H(x, z) - 1.5, c = pick([P.b1, P.b1, P.b2, P.b3, P.b4, P.b5]); g.box(x, y, z, w, h, d, c, 0, shade(c, 1.05)); wins(x, y + 1.5, z, w, h - 2, d, fine); const q = R(); if (q > .5) g.box(x + w * .15, y + h, z, w * .35, r(1.5, 3.5), d * .4, shade(c, .95)); if (q > .84) g.box(x - w * .2, y + h, z, .4, r(5, 9), .4, P.red); if (q < .2) { g.box(x, y + h, z, w * .7, r(4, 8), d * .7, shade(c, 1.03)); } };
    const town = (x0, x1, lo, hi, skip = () => false) => { for (const [z, w0, w1, k, fine] of [[-23, 7, 12, .5, true], [-38, 8, 14, .8, true], [-56, 10, 16, 1, false], [-78, 11, 19, 1.25, false], [-106, 13, 22, 1.45, false], [-142, 15, 26, 1.5, false]]) for (let x = x0 + r(0, 8); x < x1;) { const w = r(w0, w1), h = r(lo, hi) * k; if (!skip(x + w / 2, z) && H(x + w / 2, z) > 1) tower(x + w / 2, z + r(-3, 3), w, h, r(w0, w1) * .85, fine); x += w + r(1.5, z > -40 ? 9 : 6); } };
    const front = (x, z) => z > 10 && z < 72 && Math.abs(x + 4 - Math.round(x / S) * S) < 21;
    const houses = (x0, x1, z0, z1, n) => { for (let i = 0; i < n; i++) { const x = r(x0, x1), z = r(z0, z1), y = H(x, z); if (y < 1.3 || y > 40 || front(x, z)) continue; const w = r(5, 8), h = r(2.4, 3.6); g.at(x, y - .6, z, pick([0, 0, Math.PI / 2, .3, -.2]), 1, q => { q.gable(0, 0, 0, w, h, r(4.4, 6), r(1.6, 2.4), pick([P.wall, P.b3, P.sand]), pick([P.slate, P.b5, P.red, P.b2])); q.quad([-1.4, 1.2, 3.2], [1.4, 1.2, 3.2], [1.4, 2.4, 3.2], [-1.4, 2.4, 3.2], P.win, 1, [0, 1, 0]); }); } };
    const grove = (x0, x1, z0, z1, n, s0, s1, kind, cols, maxY = 200) => { for (let i = 0; i < n; i++) { const x = r(x0, x1), z = z0 + (z1 - z0) * R() ** 1.25, y = H(x, z); if (y < 1.2 || y > maxY || Math.abs(z) < 13 || front(x, z)) continue; const s = r(s0, s1); g[kind](x, y - .4, z, s, pick(cols), R()); } };
    town(-420, 190, 13, 34, (x, z) => (Math.abs(x + 11) < 26 && z < -70) || x > -36 && x < 84 && z > -32); houses(-300, 260, 24, 70, 46); grove(-300, 260, 17, 90, 90, 3.4, 5.4, 'tree', [P.tea, P.pine2, P.hill]); grove(-300, 200, -16, -20, 60, 4, 6, 'tree', [P.tea, P.pine2]);
    // 東京の塔
    g.at(-11, H(-11, -96) - 1, -96, .5, 1, q => { const W = y => 15 * Math.pow(1 - y / 92, 1.7) + .7, lv = [0, 12, 23, 33, 42, 50, 57, 63, 69, 75]; for (let i = 0; i < lv.length - 1; i++) { const a = lv[i], b = lv[i + 1], A = W(a), B = W(b), c = i % 3 === 2 ? P.white : P.red, C = [[1, 1], [-1, 1], [-1, -1], [1, -1]]; for (let k = 0; k < 4; k++) { const [p, s] = C[k], [p2, s2] = C[(k + 1) % 4]; q.beam([p * A, a, s * A], [p * B, b, s * B], 1.5 - i * .1, c); q.beam([p * A, a, s * A], [p2 * B, b, s2 * B], .5, c); q.beam([p2 * A, a, s2 * A], [p * B, b, s * B], .5, c); q.beam([p * B, b, s * B], [p2 * B, b, s2 * B], .6, c); } } q.box(0, 40, 0, 13, 4.6, 13, P.white); q.box(0, 41.4, 0, 13.3, 1.8, 13.3, P.win, 1); q.box(0, 66, 0, 5.4, 3, 5.4, P.white); q.box(0, 75, 0, 1, 19, 1, P.red, 0, P.white, .3); });

    // ── 草薙：富士山と茶畑
    { const FX = 610, n = 30, peak = 235, prof = [[1.06, -.12], [.86, .1], [.62, .28], [.44, .47], [.3, .66], [.2, .82], [.125, .97], [.1, 1]], V = (j, i) => { const a = i / n * Math.PI * 2, [pr, ph] = prof[j], w = 1 + (h2(i % n, j) - .5) * .09; return [FX + Math.cos(a) * pr * 400 * w, ph * peak + (h2(j, i % n) - .5) * (j > 1 && j < 7 ? 7 : 2), -680 + Math.sin(a) * pr * 330 * w]; };
      for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const a = V(j, i), b = V(j, i + 1), c = V(j + 1, i + 1), d = V(j + 1, i), ref = [FX, -200, -680], col = (p, q, s) => { const y = (p[1] + q[1] + s[1]) / 3 / peak; return shade(y > .62 + ((i * 5) % 7) * .022 ? P.snow : P.fuji, .97 + h2(i, j) * .06); }; F.tri(a, b, c, col(a, b, c), 4, ref); F.tri(a, c, d, col(a, c, d), 4, ref); } F.lathe(FX, peak - 3, -680, [[42, 0], [0, 0]], n, P.fuji, 4); }
    for (let k = 0; k < 9; k++) for (let x = 262; x < 660; x += 7) { const z = -24 - k * 8 + Math.sin(x * .018 + k * .25) * 6, z2 = -24 - k * 8 + Math.sin((x + 7) * .018 + k * .25) * 6, y = H(x, z), y2 = H(x + 7, z2); if (Math.abs(x - 420) < 32 && k < 1 || (x % 98) < 7) continue; const c = shade(P.tea, .96 + h2(x, k) * .08), ref = [x + 3.5, (y + y2) / 2 + .6, (z + z2) / 2], pr = [[2.1, -.4], [1.9, 1.5], [.8, 2.5], [-.8, 2.5], [-1.9, 1.5], [-2.1, -.4]]; for (let i = 0; i < 5; i++) g.quad([x, y + pr[i][1], z + pr[i][0]], [x + 7, y2 + pr[i][1], z2 + pr[i][0]], [x + 7, y2 + pr[i + 1][1], z2 + pr[i + 1][0]], [x, y + pr[i + 1][1], z + pr[i + 1][0]], i === 2 ? shade(c, 1.07) : c, 0, ref); }
    houses(300, 640, -100, -170, 16); houses(270, 640, 26, 80, 20); grove(230, 690, -96, -330, 260, 6, 10, 'pine', [P.pine, P.pine2]); grove(230, 690, 17, 110, 110, 3, 5, 'tree', [P.tea, P.hill, P.pine2, P.blossom]);
    for (let x = 268; x < 660; x += 14) for (const z of [20, 34, 50]) { if (R() > .55) continue; g.box(x + 7, H(x + 7, z) - .5, z, 13, .8, 11, pick([P.field, P.grass, hex('#DDEBB8'), hex('#CFE3FA')])); }

    // ── 新居町：湖の鳥居
    g.at(2 * S + 2, -2, -46, .16, 1, q => { for (const s of [-1, 1]) { q.lathe(s * 8.6, 0, 0, [[1.5, 0], [1.1, 25]], 8, P.red); q.lathe(s * 8.6, 0, 0, [[2.4, 0], [2.2, 3.4], [0, 3.4]], 8, P.b4); } q.box(0, 19, 0, 20, 1.7, 1.4, P.red); q.box(0, 24.6, 0, 25, 1.7, 2.2, P.red); q.quad([-15, 27.6, 1.8], [15, 27.6, 1.8], [13, 26.2, 1.5], [-13, 26.2, 1.5], P.slate, 0, [0, 27, 0]); q.box(0, 26.2, 0, 28.5, 1.3, 3, P.slate, 0, P.slate, 1.06); q.box(0, 20.6, 0, 1.6, 4, 1, P.red2); });
    grove(700, 1000, -150, -420, 170, 7, 11, 'pine', [P.pine, P.pine2]); houses(960, 1010, -30, -90, 4); grove(950, 1070, 130, 230, 40, 4, 6, 'tree', [P.tea]);

    // ── 春田：城と町
    const CX = 3 * S + 46, CZ = -100; town(1050, 1392, 9, 21, (x, z) => Math.hypot(x - CX, z - CZ) < 54 || x > 3 * S - 36 && x < 3 * S + 84 && z > -32); houses(1060, 1390, 24, 72, 40); grove(1050, 1390, 17, 95, 80, 3.4, 5.4, 'tree', [P.tea, P.pine2, P.hill, P.blossom]);
    g.at(CX, H(CX, CZ) - 1, CZ, .35, 1.12, q => { q.box(0, 0, 0, 50, 15, 44, P.rock, 0, P.grass, .76); let w = 29, y = 15; const roof = (w, y, d, h, t) => { const o = 3.4, A = [[-1, -1], [1, -1], [1, 1], [-1, 1]], lo = A.map(([a, b]) => [a * (w / 2 + o), y, b * (d / 2 + o)]), hi = A.map(([a, b]) => [a * w / 2 * t, y + h, b * d / 2 * t]); for (let i = 0; i < 4; i++) q.quad(lo[i], lo[(i + 1) % 4], hi[(i + 1) % 4], hi[i], P.slate, 0, [0, y + h * .3, 0]); q.quad(...lo, shade(P.slate, .8), 0, [0, y + 5, 0]); };
      [[29, 8], [23, 7], [17.5, 6.4], [12.5, 5.6]].forEach(([w, h], i) => { const d = w * .84; q.box(0, y, 0, w, h, d, P.wall); for (let k = -2; k <= 2; k++) { const a = k * w / 5.6; q.quad([a - .9, y + h * .35, d / 2 + .08], [a + .9, y + h * .35, d / 2 + .08], [a + .9, y + h * .72, d / 2 + .08], [a - .9, y + h * .72, d / 2 + .08], P.win, 1, [0, y, 0]); for (const s of [-1, 1]) q.quad([s * (w / 2 + .08), y + h * .35, a * .8 - .8], [s * (w / 2 + .08), y + h * .35, a * .8 + .8], [s * (w / 2 + .08), y + h * .72, a * .8 + .8], [s * (w / 2 + .08), y + h * .72, a * .8 - .8], P.win, 1, [0, y, 0]); } y += h; if (i < 3) { roof(w, y - .6, d, 3.4, .78); y += 1.4; } else { roof(w, y - .5, d, 3, .72); q.gable(0, y + 2, 0, w * .8, .2, d * .72, 4.6, P.wall, P.slate, .8); q.box(-w * .42, y + 6.6, 0, .7, 2, .7, hex('#F2C764')); q.box(w * .42, y + 6.6, 0, .7, 2, .7, hex('#F2C764')); } }); });
    for (let i = 0; i < 46; i++) { const a = i * 2.4, d = r(31, 48), x = CX + Math.cos(a) * d, z = CZ + Math.sin(a) * d * .9; g.tree(x, H(x, z) - .4, z, r(5, 8), pick([P.blossom, P.blossom, P.pine2, P.tea]), R()); }

    // ── 大河原：山と森と川
    grove(1372, 1950, -46, -330, 1050, 8, 14, 'pine', [P.pine, P.pine, P.wood, P.pine2]); grove(1372, 1556, 24, 130, 230, 7, 12, 'pine', [P.pine, P.wood]); grove(1590, 1950, 20, 140, 170, 3, 5.4, 'pine', [P.pine, P.pine2]); houses(1600, 1900, -50, -78, 14); houses(1590, 1900, 24, 74, 16);
    for (let i = 0; i < 40; i++) { const x = T0 + r(8, T1 - T0 - 8), z = r(-40, 40); g.pine(x, H(x, z, true) - .8, z, r(8, 13), pick([P.pine, P.wood]), R()); }
    g.box(1754, 1.2, -29, 3.4, 1.2, 26, P.red); for (const s of [-1, 1]) g.box(1754 + s * 1.7, 2.4, -29, .3, 1.4, 26, P.red2);

    // ── 神戸：港の塔と町
    const KX = 5 * S; town(1984, 2296, 9, 22, (x, z) => Math.abs(x - KX) < 78 && z > -74); grove(1980, 2300, -118, -330, 230, 7, 12, 'pine', [P.pine, P.pine2, P.wood]); houses(1990, 2280, -150, -200, 18); grove(1990, 2290, -15, -22, 34, 3.4, 5, 'tree', [P.tea, P.pine2]);
    g.at(KX + 13, 0, -48, 0, 1, q => { const pr = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pr.push([3.1 + 4.6 * Math.pow(Math.abs(t - .56) / .56, 1.8), t * 50]); } q.lathe(0, 0, 0, pr.map(([a, b]) => [a * .55, b]), 10, P.b4); for (let i = 0; i < 16; i++) for (const s of [-1, 1]) for (let j = 0; j < 12; j++) { const a = i / 16 * Math.PI * 2 + s * j * .13, b = a + s * .13; q.beam([Math.cos(a) * pr[j][0], pr[j][1], Math.sin(a) * pr[j][0]], [Math.cos(b) * pr[j + 1][0], pr[j + 1][1], Math.sin(b) * pr[j + 1][0]], .55, P.red); } q.lathe(0, 50, 0, [[0, 0], [8, 0], [8.6, 1.4], [8.6, 5], [7.6, 6.4], [0, 6.4]], 14, j => j === 2 ? P.win : P.white, 0); q.lathe(0, 51.7, 0, [[8.75, 0], [8.75, 3]], 14, P.win, 1); q.lathe(0, 56.4, 0, [[4.6, 0], [4.2, 3], [0, 3]], 10, P.red); q.box(0, 59, 0, .5, 9, .5, P.white); });
    g.box(KX + 13, 0, -48, 30, 3.4, 18, P.b3, 0, P.white); g.box(KX - 46, 0, -58, 34, 3.2, 20, P.b3, 0, P.white);
    for (let i = 0; i < 9; i++) g.box(KX - 74 + i * 6.4, 1.2, -34 - (i % 3) * 5, 5.6, 2.6 + (i % 2) * 2.6, 3, pick([P.line, P.red, P.b5, hex('#F6C65B')]));

    // ── 日生：島と、かき筏
    for (const [ix, iz, q] of isles) if (ix > 2200) for (let i = 0; i < q * 1.1; i++) { const a = r(0, 6.3), d = Math.sqrt(R()) * q * .7, x = ix + Math.cos(a) * d, z = iz + Math.sin(a) * d * .85, y = H(x, z); if (y > 2 && Math.abs(z) > 14) g.pine(x, y - .6, z, r(6, 10), pick([P.pine, P.pine2, P.wood]), R()); }
    for (const [x, z] of [[2458, -44], [2490, -62], [2540, -40], [2580, -74], [2430, 46], [2550, 58]]) g.at(x, .25, z, .1, 1, q => { for (let k = 0; k < 7; k++) q.box(-9 + k * 3, 0, 0, .5, .5, 12, P.wood2); for (let k = 0; k < 4; k++) q.box(0, .4, -5 + k * 3.3, 20, .4, .5, P.sand); for (let k = 0; k < 5; k++) q.box(-8 + k * 4, .7, (k % 2) * 4 - 2, 1, 1, 1, P.line); });
    houses(2290, 2360, -130, -170, 12);

    // ── 瀬戸の大橋
    const B0 = 2606, B1 = 2886, TW = [2676, 2816], TH = 86, zc = 9.4, cy = x => { const a = TW[0], b = TW[1]; if (x < a) return lerp(TH, 11, Math.pow((a - x) / (a - B0), .8)); if (x > b) return lerp(TH, 11, Math.pow((x - b) / (B1 - b), .8)); const t = (x - a) / (b - a) * 2 - 1; return 17 + (TH - 17) * t * t; };
    for (const x of TW) for (const s of [-1, 1]) { g.box(x, -9, s * zc, 7, 13, 7, P.b3); g.beam([x, 4, s * zc], [x, TH + 2, s * (zc - 1.4)], 3, P.steel, 0, 3.6); } for (const x of TW) for (const y of [22, 44, 66, 83]) { g.beam([x, y, -zc], [x, y, zc], 2.4, P.steel); if (y < 80 && y > 30) { g.beam([x, y, -zc + 1], [x, y + 21, zc - 1], 1, P.steel); g.beam([x, y, zc - 1], [x, y + 21, -zc + 1], 1, P.steel); } }
    for (const s of [-1, 1]) for (let x = B0; x < B1; x += 7) { g.beam([x, cy(x), s * zc], [x + 7, cy(x + 7), s * zc], .8, P.steel); if (cy(x) > 13) g.beam([x, DECK + 1, s * zc], [x, cy(x), s * zc], .22, P.steel); g.beam([x, DECK - 1, s * zc], [x + 7, DECK - 1, s * zc], .8, P.steel); g.beam([x, DECK - 6, s * zc], [x + 7, DECK - 6, s * zc], .7, P.steel); g.beam([x, (x / 7) % 2 ? DECK - 1 : DECK - 6, s * zc], [x + 7, (x / 7) % 2 ? DECK - 6 : DECK - 1, s * zc], .5, P.steel); }
    for (let x = B0; x < B1; x += 14) g.box(x + 7, DECK - 6.4, 0, 14, .7, 18, P.b4);

    // ── 高松
    town(2934, 3140, 7, 17, (x, z) => x > 7 * S - 36 && x < 7 * S + 84 && z > -32 || z < -90); houses(2934, 3140, -86, -108, 10); grove(2990, 3150, -96, -280, 190, 6, 10, 'pine', [P.pine, P.pine2, P.wood]); grove(2934, 3140, -15, -21, 20, 3, 5, 'tree', [P.tea, P.blossom]);
    // 赤い灯台
    for (const [x, z] of [[2908, -52], [3290, -60]]) { g.box(x, -8, z, 9, 11, 9, P.b3); g.lathe(x, 3, z, [[2.4, 0], [1.6, 11], [2.3, 11], [2.3, 12]], 8, P.red); g.lathe(x, 15, z, [[1.2, 0], [1.2, 2.4]], 8, P.lamp, 3); g.lathe(x, 17.4, z, [[1.9, 0], [0, 1.8]], 8, P.white); }
    return { near: g, far: F };
  }

  // 動くもの
  function train(kind) {                           // 0 中間車 / 1 先頭車（右向き）。長さ 15.4
    const g = new Geo(600), L = 7.7, pr = [[2.35, .55], [2.75, 1.25], [2.8, 2.05], [2.8, 2.75], [2.72, 4.35], [2.35, 5.3], [1.35, 5.85], [0, 6]], col = [P.white, P.white, P.line, P.white, P.white, P.white, P.b4];
    const sec = kind ? [[-L, 1, 1], [L - 6.6, 1, 1], [L - 4.4, .93, .97], [L - 2, .72, .88], [L - .5, .5, .7], [L, .4, .5]] : [[-L, 1, 1], [L, 1, 1]], V = (s, j, z) => { const [x, h, w] = s, y = pr[j][1]; return [x, y < 2.1 ? y : 2.05 + (y - 2.05) * h, z * pr[j][0] * w]; };
    for (let i = 0; i < sec.length - 1; i++) for (let j = 0; j < pr.length - 1; j++) for (const z of [-1, 1]) { const glass = kind && (i === 2 || i === 1) && j >= 4, c = glass ? P.win : col[j]; g.quad(V(sec[i], j, z), V(sec[i + 1], j, z), V(sec[i + 1], j + 1, z), V(sec[i], j + 1, z), shade(c, glass ? .92 : 1), glass ? 1 : 0, [sec[i][0] * .5 + sec[i + 1][0] * .5, 2.2, 0]); }
    for (const s of [sec[0], sec.at(-1)]) for (let j = 0; j < pr.length - 1; j++) { const a = V(s, j, 1), b = V(s, j + 1, 1); g.quad(a, b, [b[0], b[1], -b[2]], [a[0], a[1], -a[2]], s[0] < 0 ? P.b2 : col[j], 0, [0, 2, 0]); }
    const n = kind ? 3 : 5; for (let k = 0; k < n; k++) for (const z of [-1, 1]) { const a = -L + 1.1 + k * 2.75, b = a + 2; g.quad([a, 2.95, z * 2.86], [b, 2.95, z * 2.86], [b, 4.15, z * 2.8], [a, 4.15, z * 2.8], P.win, 1, [a, 3, 0]); }
    for (const x of [-4.8, 4.2]) for (const d of [-1.1, 1.1]) for (const z of [-1.35, 1.35]) g.at(x + d, .62, z, 0, 1, q => { for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832, b = (i + 1) / 8 * 6.2832, p = (t, s) => [Math.cos(t) * .62, Math.sin(t) * .62, s * .2]; q.quad(p(a, 1), p(b, 1), p(b, -1), p(a, -1), P.dark, 0, [0, 0, 0]); q.tri([0, 0, .2], p(a, 1), p(b, 1), P.dark, 0, [0, 0, 0]); q.tri([0, 0, -.2], p(a, -1), p(b, -1), P.dark, 0, [0, 0, 0]); } });
    g.box(0, .5, 0, 13, .7, 2.6, P.dark); g.box(kind ? -3 : 0, 5.9, 0, 5, .6, 2.6, P.b2); if (!kind) { g.beam([-2, 6.4, 0], [.4, 7.6, 0], .16, P.dark); g.beam([.4, 7.6, 0], [-1, 8.1, 0], .16, P.dark); g.beam([-1, 8.1, -1.4], [-1, 8.1, 1.4], .2, P.dark); }
    if (kind) for (const z of [-1, 1]) g.box(L - .55, 1.75, z * 1.3, .5, .45, .6, P.lamp, 3);
    return g;
  }
  function boat(c) { const g = new Geo(80), ref = [0, 1, 0], b = [[-6, 2.1], [4, 2.1], [7.6, 0], [4, -2.1], [-6, -2.1]]; for (let i = 0; i < 5; i++) { const p = b[i], q = b[(i + 1) % 5]; g.quad([p[0] * .86, -.6, p[1] * .7], [q[0] * .86, -.6, q[1] * .7], [q[0], 1.7, q[1]], [p[0], 1.7, p[1]], i % 5 === 9 ? c : P.white, 0, ref); g.tri([0, 1.5, 0], [p[0], 1.5, p[1]], [q[0], 1.5, q[1]], c, 0, [0, 0, 0]); } g.box(-2.4, 1.5, 0, 4, 2.5, 2.6, P.white); g.box(-2.4, 2.4, 0, 4.1, .9, 2.7, P.win, 1); g.box(-2.4, 4, 0, 4.6, .3, 3, c); g.box(-3, 4.2, 0, .2, 3, .2, P.dark); return g; }
  function wheel() { const g = new Geo(700), n = 16, R0 = 19; for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; for (const z of [-1.6, 1.6]) { g.beam([Math.cos(a) * R0, Math.sin(a) * R0, z], [Math.cos(b) * R0, Math.sin(b) * R0, z], .55, P.white); g.beam([0, 0, z * .5], [Math.cos(a) * R0, Math.sin(a) * R0, z], .2, P.steel); } } return g; }
  function gondola(i) { const g = new Geo(20), c = [P.red, P.line, hex('#F6C65B'), P.tea][i]; g.box(0, -2.6, 0, 2.4, 2.4, 2.2, c); g.box(0, -1.8, 0, 2.5, 1, 2.3, P.win, 1); return g; }
  function cloud(seed) { const g = new Geo(300), r = rng(seed * 97 + 5); for (let i = 0; i < 5; i++) { const s = 9 + r() * 12 - Math.abs(i - 2) * 2.6; g.lathe((i - 2) * 13 + r() * 5, 0, r() * 10 - 5, [[0, -s * .2], [s, 0], [s * .92, s * .32], [s * .55, s * .66], [0, s * .78]], 7, P.snow, 4, r() * 6); } return g; }
  function phone(asp = 1912 / 880) {               // 高さ1、下端が原点、画面は +z
    const g = new Geo(260), w = 1 / asp * 1.0, W = w / 2 + .009, H1 = 1.0, R0 = .074, D = .017, pts = (q, rr) => { const o = []; for (const [cx, cy, a0] of [[W - R0, H1 - R0, 0], [-W + R0, H1 - R0, 1], [-W + R0, R0, 2], [W - R0, R0, 3]]) for (let k = 0; k <= 7; k++) { const a = (a0 + k / 7) * Math.PI / 2; o.push([cx + Math.cos(a) * (R0 - q), cy + Math.sin(a) * (R0 - q)]); } return o; }, ink = hex('#2B2F4A'), rim = hex('#8E97B8'), A = pts(0), B = pts(.004), n = A.length, ref = [0, .5, 0];
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad([...A[i], D * .7], [...A[j], D * .7], [...A[j], -D * .7], [...A[i], -D * .7], rim, 0, ref); g.quad([...A[i], D * .7], [...A[j], D * .7], [...B[j], D], [...B[i], D], rim, 0, ref); g.quad([...A[i], -D * .7], [...A[j], -D * .7], [...B[j], -D], [...B[i], -D], rim, 0, ref); g.tri([0, .5, D], [...B[i], D], [...B[j], D], ink, 0, ref); g.tri([0, .5, -D], [...B[i], -D], [...B[j], -D], shade(ink, 1.6), 0, ref); }
    g.box(W, .62, 0, .008, .1, .014, rim); g.box(-W, .7, 0, .008, .05, .014, rim); g.box(-W, .63, 0, .008, .05, .014, rim);
    const v = [], q = .0085, S2 = pts(q); const uv = ([x, y]) => [(x + W - q) / (2 * (W - q)), 1 - (y - q) / (H1 - 2 * q)]; for (let i = 0; i < n; i++) for (const p of [[0, .5], S2[i], S2[(i + 1) % n]]) v.push(p[0], p[1], D + .0012, ...uv(p)); return { body: g, screen: new Float32Array(v) };
  }
  return { P, H, wet, band, build, train, boat, wheel, gondola, cloud, phone, noise };
})();
