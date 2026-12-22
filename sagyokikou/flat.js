(() => {
  const $ = s => document.querySelector(s), ride = $('.ride'), stage = $('.stage'), texts = [...document.querySelectorAll('.stop')], calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const NAMES = [['日本橋', 'home'], ['草薙', 'guide'], ['新居町', 'run-train'], ['春田', 'break'], ['大河原', 'sound'], ['神戸', 'walk'], ['日生', 'souv'], ['高松', 'result']];
  const topFor = () => innerHeight < 740 ? .45 : .392;                                // 背の低いスマホでは、ボタンの下に電話が来るようにする
  const TALL = [0, 1, 2, 3, 4, 5, 6, 7], WIDE = [0, 1.13, 2.02, 3.16, 4.2, 5.12, 5.98, 6.66], TOD = [.4, 1, 1, 2, 3, 4.2, 5, 5];   // 横長では、文字のうしろに塔や橋が来ない所で停める
  const stops = NAMES.map(([name, img], i) => ({ at: i, name, img: [img] })), opt = { base: '', ext: 'webp', lazy: true, tallTop: topFor(), signFade: true };
  const sc = new Scene($('#scene'), stops, opt), N = stops.length, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = x => x * x * x * (x * (x * 6 - 15) + 10);
  const at = () => { (sc.v ? TALL : WIDE).forEach((a, i) => stops[i].at = a); }; at();
  let top = 0, len = 1, cur = null, raf = 0, w = innerWidth, h = innerHeight;
  const measure = () => { top = ride.offsetTop; len = ride.offsetHeight - stage.offsetHeight; };
  const target = () => clamp((scrollY - top) / len) * (N - .45);                       // 最後の駅でも少し停まる
  const draw = p => {                                                                  // p の小数部の、はじめの45%は停車、のこりで次の駅へ
    const i = Math.min(N - 1, Math.floor(p)), f = i === N - 1 ? 0 : calm ? (p - i > .72 ? 1 : 0) : ease(clamp((p - i - .45) / .55)), j = Math.min(N - 1, i + 1);
    sc.render(stops[i].at + (stops[j].at - stops[i].at) * f, { tod: TOD[i] + (TOD[j] - TOD[i]) * f });
    stage.style.setProperty('--tx', Scene.mix('#23263A', '#FFFFFF', clamp(sc.night * 2.2 - .9))); stage.style.setProperty('--num', Scene.mix('#2F64C0', '#9DC2FF', clamp(sc.night * 2.2 - .9)));
    texts.forEach((t, k) => { const d = k === i ? f : k === j ? f - 1 : 9, o = d === 9 ? 0 : clamp(1 - Math.abs(d) * 3.4); t.style.opacity = o; t.style.visibility = o > .01 ? 'visible' : 'hidden'; t.style.transform = calm ? 'none' : `translate3d(0,${(-d * 90).toFixed(1)}px,0)`; });
  };
  const tick = () => { const g = target(); cur = cur === null || calm ? g : cur + (g - cur) * .14; if (Math.abs(g - cur) < .0004) cur = g; draw(cur); raf = cur === g ? 0 : requestAnimationFrame(tick); };
  const kick = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', kick, { passive: true });
  // 終わりの景色：電車が海の上を走る
  const end = new Scene($('#scene2'), [], opt);
  const drawEnd = () => { const r = $('.pic').getBoundingClientRect(), q = clamp((innerHeight - r.top) / (innerHeight + r.height)); end.render(5.95 + (calm ? .3 : q * .6), { tod: 5, trainX: calm ? 0 : (q - .5) * end.W * .3 }); };
  let e = 0; new IntersectionObserver(([x]) => { e = x.isIntersecting; if (e) drawEnd(); }).observe($('.pic')); addEventListener('scroll', () => e && requestAnimationFrame(drawEnd), { passive: true });
  // 縦長の画面では、縦の動画にする
  const film = () => { const tall = innerWidth < 640, k = tall ? 'tate' : 'yoko', v = $('.film video'); if (v.dataset.k === k || (v.dataset.k && !v.paused)) return; v.dataset.k = k; $('.film').classList.toggle('tate', tall); v.poster = `img/poster-${k}.jpg`; v.firstElementChild.src = `cm-${k}.mp4`; v.load(); }; film();
  const relay = () => { if (innerWidth === w && Math.abs(innerHeight - h) < 120 && cur !== null) return; w = innerWidth; h = innerHeight; opt.tallTop = topFor(); sc.layout(); end.layout(); at(); measure(); film(); cur = null; tick(); drawEnd(); };
  addEventListener('resize', relay); addEventListener('load', () => { measure(); kick(); }); measure(); tick(); drawEnd();
})();
