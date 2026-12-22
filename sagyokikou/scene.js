// 動く景色。サイト（スクロール）と CM（時刻）の両方から render(pos) を呼ぶ。
// pos は駅の番号（0=日本橋 … 7=高松）。電車は画面の同じ所にいて、世界のほうが流れる。
class Scene {
  constructor(root, stops, opt = {}) {
    this.root = root; this.stops = stops; this.opt = opt;
    const C = WORLD.C, el = (c, h = '') => { const d = document.createElement('div'); d.className = c; d.innerHTML = h; root.append(d); return d; };
    root.classList.add('scene'); root.setAttribute('aria-hidden', 'true');
    this.sky = el('sky');
    this.stars = el('stars', '<svg width="100%" height="100%">' + Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 61.8) % 100}%" cy="${(i * 37.7) % 52}%" r="${1 + (i * 7 % 5) / 3}" fill="#fff" opacity="${.35 + (i * 13 % 10) / 18}"/>`).join('') + '</svg>');
    this.far = el('l far', WORLD.far); this.land = el('l land', WORLD.land); this.ground = el('l ground', WORLD.ground);
    this.tint = el('tint');
    this.phones = stops.map(s => { const p = el('phone', s.img.map((n, i) => `<img src="${opt.base || ''}img/${n}.${opt.ext || 'jpg'}" alt=""${i ? ' style="opacity:0"' : ''}${opt.lazy && s.at ? ' loading="lazy"' : ''} width="880" height="1912">`).join('')); return p; });
    this.fore = el('l fore', this.foreSVG(C));
    this.signs = stops.map(s => el('sign', [...s.name].map(c => `<span>${c}</span>`).join('')));
    this.train = el('train', this.trainSVG());
    this.tint2 = el('tint tint2');
    this.glow = el('train glow', this.trainSVG(true));
    this.layout();
  }
  foreSVG(C) {                                     // 線路と、その手前。1駅ぶんが 1650
    const U = 1650, N = 10, water = i => i === 2 || i >= 5; let o = '', seed = 11; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = -1; i < N; i++) {
      const x = i * U - U / 2, w = water(i);
      o += `<rect x="${x}" y="0" width="${U + 2}" height="700" fill="${w ? C.water : C.farm}"/>`;
      if (w) { for (let y = 90; y < 700; y += 74) for (let q = x + r() * 160; q < x + U - 130; q += 210 + r() * 260) o += `<rect x="${q}" y="${y + r() * 26}" width="${70 + r() * 90}" height="10" rx="5" fill="${y % 148 < 74 ? '#EAF2FC' : C.water2}"/>`; for (let k = 0; k < 15; k++) o += `<rect x="${x + 110 * k}" y="20" width="22" height="150" fill="#BFC6D8"/>`; }
      else for (let y = 130; y < 700; y += 170) o += `<path d="M${x} ${y} C${x + U * .3} ${y - 40} ${x + U * .7} ${y + 40} ${x + U} ${y}" stroke="${C.farm2}" stroke-width="64" fill="none"/>`;
    }
    o += `<rect x="${-U * 2}" y="0" width="${U * 13}" height="44" fill="#fff"/><rect x="${-U * 2}" y="10" width="${U * 13}" height="22" fill="${C.line}"/>`;
    for (let x = -U; x < U * N; x += 165) o += `<rect x="${x}" y="44" width="70" height="7" rx="3" fill="#AEB7CC" opacity=".7"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${U * 11}" height="700" viewBox="${-U} 0 ${U * 11} 700" preserveAspectRatio="none">${o}</svg>`;
  }
  trainSVG(glow) {                                 // 白い3両。App Store 画像の電車と同じ形
    const car = (x, f) => glow
      ? `<g transform="translate(${x})" fill="#FFE3A3">${[18, 54, 90].map((a, i) => f && i == 2 ? '<path d="M92 18 H112 Q122 22 126 40 H92Z"/>' : `<rect x="${a}" y="18" width="26" height="22" rx="4"/>`).join('')}${f ? '<circle cx="143" cy="56" r="5"/>' : ''}</g>`
      : `<g transform="translate(${x})"><circle cx="34" cy="80" r="9" fill="#4A4E63"/><circle cx="114" cy="80" r="9" fill="#4A4E63"/><path d="M4 12 Q4 4 12 4 H${f ? 108 : 138} ${f ? 'Q140 8 147 60' : 'Q146 4 146 12 V60'} V68 Q147 76 138 76 H12 Q4 76 4 68Z" fill="#fff" stroke="#8F9AB5" stroke-width="3"/><path d="M5.500 52 H${f ? 145 : 144.5} ${f ? 'L146 64' : 'V64'} H5.500Z" fill="#2F64C0"/><rect x="18" y="18" width="26" height="22" rx="4" fill="#7EB0FF"/><rect x="54" y="18" width="26" height="22" rx="4" fill="#7EB0FF"/>${f ? '<path d="M92 18 H112 Q122 22 126 40 H92Z" fill="#7EB0FF"/>' : '<rect x="90" y="18" width="26" height="22" rx="4" fill="#7EB0FF"/>'}</g>`;
    return `<svg viewBox="0 0 446 92" width="100%">${car(0)}${car(147)}${car(294, true)}</svg>`;
  }
  layout() {
    const W = this.W = this.root.clientWidth, H = this.H = this.root.clientHeight, v = this.v = W / H < .85, m = this.m = {};
    if (v) { const u = m.u = Math.min(W / 1080, H / 1920 * 1.12); m.P = Math.max(W * 1.12, 1188 * u); m.hz = H * .555; m.rail = H * .835; m.pw = Math.min(570 * u, W * .56); m.pcx = W * .655; m.ptop = H * (this.opt.tallTop || .345); m.tw = W * .60; m.tx = W * .02; }
    else { const u = m.u = Math.min(H / 1080, W / 1500); m.P = Math.max(1320 * H / 1080, W * .72); m.hz = H * .68; m.rail = H * .845; m.pw = 420 * H / 1080; m.pcx = W * .755; m.ptop = H * .085; m.tw = 590 * u; m.tx = W * .5 - m.tw * .93; }
    const k = m.k = m.P / 1320, z = (e, w, h, y) => Object.assign(e.style, { width: w + 'px', height: h + 'px', top: y + 'px' });
    z(this.far, 10860 * k, 640 * k, m.hz - 550 * k); z(this.land, 10560 * k, 580 * k, m.hz - 550 * k); z(this.ground, 10560 * k, 1200 * k, m.hz - 220 * k);
    const f = m.f = k * (v ? .95 : 1.06); m.F = 1650 * f; z(this.fore, 1650 * 11 * f, 700 * f, m.rail);
    for (const e of [this.far, this.land, this.ground, this.fore]) { const s = e.firstElementChild; s.setAttribute('width', '100%'); s.setAttribute('height', '100%'); }
    this.phones.forEach(p => { p.style.width = m.pw + 'px'; p.style.setProperty('--pw', m.pw + 'px'); });
    for (const t of [this.train, this.glow]) { t.style.width = m.tw + 'px'; t.style.top = m.rail - m.tw * 92 / 446 + m.tw * .008 + 'px'; }
    this.signs.forEach(s => { s.style.setProperty('--s', (v ? 58 : 40) * m.u + 'px'); });
    this.tint2.style.top = m.rail + 'px';
  }
  // tod：0 朝 1 昼 2 夕方 3 夜 4 夜明け 5 次の朝
  static TOD = [['#F6F1EE', '#DDE6F5', '#ffffff', 0], ['#EEEDF3', '#D9E6F7', '#ffffff', 0], ['#FFF1E6', '#FFDCCB', '#F6D3C6', .12], ['#454E80', '#7C8AC2', '#5A65A0', 1], ['#F3DCE4', '#FFE3CF', '#D9CBE6', .35], ['#FDF3E7', '#D3E4F8', '#ffffff', 0]];
  static mix(a, b, t) { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((x, i) => Math.round(x + (B[i] - x) * t)).join()})`; }
  render(pos, { tod = 1, trainX = 0, img = [], sink = 0, bob = 0 } = {}) {
    const { W, m } = this, T = Scene.TOD, i = Math.min(4, Math.floor(tod)), q = tod - i, mx = j => Scene.mix(T[i][j], T[i + 1][j], q);
    this.sky.style.background = `linear-gradient(${mx(0)} 8%, ${mx(1)} ${m.hz / this.H * 100}%)`;
    this.tint.style.backgroundColor = this.tint2.style.backgroundColor = mx(2);
    const night = this.night = T[i][3] + (T[i + 1][3] - T[i][3]) * q; this.stars.style.opacity = Math.max(0, night * 1.6 - .6); this.glow.style.opacity = night; this.train.style.filter = night > .02 ? `brightness(${1 - .36 * night})` : 'none';
    const tx = (e, x, y = 0) => e.style.transform = `translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0)`, x0 = (W - m.P) / 2;
    tx(this.far, x0 - 100 * m.k - pos * m.P * .4); tx(this.land, x0 - pos * m.P); tx(this.ground, x0 - pos * m.P);
    const fx = p => W / 2 + (p - pos) * m.F; tx(this.fore, fx(-1));
    this.stops.forEach((s, n) => {
      const d = s.at - pos, a = Math.abs(d), up = Math.min(1, Math.max(0, (.62 - a) / .42)), e = 1 - (1 - up) ** 3, p = this.phones[n], h = m.pw * 2.17, y = m.ptop + (1 - e * (1 - sink)) * (this.H - m.ptop), on = a < .62;
      p.style.visibility = on ? 'visible' : 'hidden'; if (on) { tx(p, m.pcx - m.pw / 2 + d * m.P * .8, y); const k = img[n] || 0; [...p.children].forEach((c, j) => c.style.opacity = j === 0 ? 1 : Math.min(1, Math.max(0, k - j + 1))); }
      const g = this.signs[n], gx = fx(s.at) + (this.v ? -W * .5 + 34 * m.u : m.tx - W / 2 - 96 * m.u); g.style.visibility = gx > -200 && gx < W + 50 ? 'visible' : 'hidden'; g.style.top = m.rail - (g._h ||= g.offsetHeight) - m.tw * .235 + 'px'; tx(g, gx); if (this.opt.signFade && !this.v) g.style.opacity = Math.min(1, Math.max(0, (.62 - d) / .1));
    });
    tx(this.train, m.tx + trainX, bob); tx(this.glow, m.tx + trainX, bob);
  }
}
