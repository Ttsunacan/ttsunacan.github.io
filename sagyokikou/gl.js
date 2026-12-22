// 小さな 3D の道具：形を三角形で組み立てる Geo と、行列。外部の部品は使わない。
const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), shade = (c, f) => c.map(v => Math.max(0, Math.min(255, v * f)));
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ramp = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rng = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;

class Geo {                                       // 頂点 20 バイト：位置 f32×3、向き i8×4、色 u8×3＋種類 u8
  constructor(cap = 2048) { this.n = 0; this.grow(cap); this.m = [0, 0, 0, 1, 0, 1]; }
  grow(cap) { const b = new ArrayBuffer(cap * 60); if (this.buf) new Uint8Array(b).set(new Uint8Array(this.buf)); this.buf = b; this.cap = cap; this.f = new Float32Array(b); this.i = new Int8Array(b); this.u = new Uint8Array(b); }
  at(x, y, z, ry, s, fn) { const o = this.m, p = this.pt([x, y, z]), a = Math.atan2(o[4], o[3]) + ry; this.m = [...p, Math.cos(a), Math.sin(a), o[5] * s]; fn(this); this.m = o; return this; }
  pt(p) { const [x, y, z, c, s, k] = this.m, X = p[0] * k, Z = p[2] * k; return [x + X * c + Z * s, y + p[1] * k, z - X * s + Z * c]; }
  tri(a, b, c, col, k = 0, ref = null, inside = false) {   // ref：形の中心。面を外（inside なら内）へ向ける
    a = this.pt(a); b = this.pt(b); c = this.pt(c);
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const l = Math.hypot(nx, ny, nz); if (l < 1e-9) return;
    if (ref) { const r = this.pt(ref), d = nx * ((a[0] + b[0] + c[0]) / 3 - r[0]) + ny * ((a[1] + b[1] + c[1]) / 3 - r[1]) + nz * ((a[2] + b[2] + c[2]) / 3 - r[2]); if (d < 0 !== inside) { [b, c] = [c, b]; nx = -nx; ny = -ny; nz = -nz; } }
    if (this.n === this.cap) this.grow(this.cap * 2);
    const o = this.n++ * 60, N = [nx / l * 127, ny / l * 127, nz / l * 127];
    [a, b, c].forEach((p, j) => { const q = o + j * 20; this.f.set(p, q / 4); this.i.set(N, q + 12); this.u[q + 16] = col[0]; this.u[q + 17] = col[1]; this.u[q + 18] = col[2]; this.u[q + 19] = k; });
  }
  quad(a, b, c, d, col, k, ref, inside) { this.tri(a, b, c, col, k, ref, inside); this.tri(a, c, d, col, k, ref, inside); }
  box(x, y, z, w, h, d, col, k = 0, top = col, tp = 1) {
    const X = w / 2, Z = d / 2, B = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(p => [x + p[0], y, z + p[1]]), T = [[-X, -Z], [X, -Z], [X, Z], [-X, Z]].map(p => [x + p[0] * tp, y + h, z + p[1] * tp]), r = [x, y + h / 2, z];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(B[i], B[j], T[j], T[i], col, k, r); } this.quad(...T, top, k, r); if (y > 6) this.quad(...B, shade(col, .9), k, r);
  }
  lathe(x, y, z, prof, n, col, k = 0, rot = 0) {    // prof：[半径, 高さ] を下から上へ
    const c = typeof col === 'function' ? col : () => col, P = (r, h, i) => { const a = rot + i / n * Math.PI * 2; return [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; };
    for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < n; i++) { const [r0, h0] = prof[j], [r1, h1] = prof[j + 1]; this.quad(P(r0, h0, i), P(r0, h0, i + 1), P(r1, h1, i + 1), P(r1, h1, i), c(j, i), k, [x, y + (h0 + h1) / 2 - (r1 > r0 ? -.01 : .01) * Math.abs(r1 - r0) * 60 * (Math.abs(h1 - h0) < .01 ? 1 : 0), z]); }
  }
  beam(a, b, w, col, k = 0, wy = w) {               // 2点をつなぐ細い角材
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, f = d.map(v => v / l), up = Math.abs(f[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let s = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]]; const sl = Math.hypot(...s); s = s.map(v => v / sl * w / 2);
    let t = [f[1] * s[2] - f[2] * s[1], f[2] * s[0] - f[0] * s[2], f[0] * s[1] - f[1] * s[0]].map(v => v * wy / w);
    const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p, q]) => [s[0] * p + t[0] * q, s[1] * p + t[1] * q, s[2] * p + t[2] * q]), A = c.map(o => [a[0] + o[0], a[1] + o[1], a[2] + o[2]]), B = c.map(o => [b[0] + o[0], b[1] + o[1], b[2] + o[2]]), r = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.quad(A[i], A[j], B[j], B[i], col, k, r); }
  }
  gable(x, y, z, w, h, d, rh, wall, roof, ov = .5) { // 切妻の家。棟は x の向き
    this.box(x, y, z, w, h, d, wall); const r = [x, y + h + rh * .3, z], X = w / 2 + ov, Z = d / 2 + ov, t = y + h + rh, e = y + h - ov * rh / (d / 2);
    this.quad([x - X, e, z + Z], [x + X, e, z + Z], [x + X, t, z], [x - X, t, z], roof, 0, r); this.quad([x - X, e, z - Z], [x + X, e, z - Z], [x + X, t, z], [x - X, t, z], shade(roof, .95), 0, r);
    for (const s of [-1, 1]) this.tri([x + s * w / 2, y + h, z - d / 2], [x + s * w / 2, y + h, z + d / 2], [x + s * w / 2, t - .2, z], wall, 0, r);
  }
  pine(x, y, z, s, c, r) { const a = r * 6, k = shade(c, .92 + r * .14); this.box(x, y, z, s * .14, s * .3, s * .14, [176, 158, 156]); this.lathe(x, y + s * .22, z, [[s * .36, 0], [s * .1, s * .5]], 6, k, 0, a); this.lathe(x, y + s * .55, z, [[s * .27, 0], [0, s * .6]], 6, shade(k, 1.05), 0, a + .5); }
  tree(x, y, z, s, c, r) { const a = r * 6, k = shade(c, .94 + r * .12); this.box(x, y, z, s * .14, s * .4, s * .14, [184, 166, 160]); this.lathe(x, y + s * .3, z, [[s * .16, 0], [s * .42, s * .24], [s * .34, s * .56], [0, s * .78]], 6, (j, i) => shade(k, 1 + ((i * 7 + j * 3) % 5 - 2) * .015), 0, a); }
}

const M4 = {
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
  trs(x, y, z, ry = 0, s = 1) { const c = Math.cos(ry) * s, n = Math.sin(ry) * s; return new Float32Array([c, 0, -n, 0, 0, s, 0, 0, n, 0, c, 0, x, y, z, 1]); },
  rotZ(a) { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); },
  view(e, R, U, F) { const d = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; return new Float32Array([R[0], U[0], -F[0], 0, R[1], U[1], -F[1], 0, R[2], U[2], -F[2], 0, -d(R, e), -d(U, e), d(F, e), 1]); },
  persp(tx, ty, ox, oy, n, f) { return new Float32Array([1 / tx, 0, 0, 0, 0, 1 / ty, 0, 0, -ox, -oy, -(f + n) / (f - n), -1, 0, 0, -2 * f * n / (f - n), 0]); }
};
