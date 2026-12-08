/* 共通スクリプト（下層ページ用）：トップページ（index.html）と同じ動きを、要素がある場合だけ動かす */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = window.Motion;
  const ease = [0.22, 1, 0.36, 1];
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* 提案用の帯の高さ → ヘッダー位置 */
  const note = $('.mock-note');
  const setNote = () => document.documentElement.style.setProperty('--note', (note ? note.offsetHeight : 0) + 'px');
  setNote(); addEventListener('resize', setNote);

  /* ヘッダー：スクロールで白背景 */
  const hd = $('#hd');
  if (hd) { const f = () => hd.classList.toggle('is-scrolled', scrollY > 40); addEventListener('scroll', f, { passive: true }); f(); }

  /* スマホメニュー */
  const btn = $('.menu-btn'), nav = $('#gnav');
  if (btn && nav) {
    btn.addEventListener('click', () => { const o = nav.classList.toggle('open'); btn.setAttribute('aria-expanded', o); btn.setAttribute('aria-label', o ? 'メニューを閉じる' : 'メニューを開く'); });
    $$('a', nav).forEach(a => a.addEventListener('click', () => { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }));
  }

  /* 見出し帯の幾何学（トップと同じ点と線） */
  const hero = $('.page-hero'), cv = hero && $('canvas', hero);
  if (cv) {
    const ctx = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    let W, H, pts = [], mx = -9999, my = -9999, running = true;
    const resize = () => {
      W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(48, W * H / 16000));
      pts = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * .18, vy: (Math.random() - .5) * .18, r: Math.random() * 1.5 + .7 }));
    };
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mx = my = -9999; });
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of pts) if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > H) p.vy *= -1; }
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        for (let j = i + 1; j < pts.length; j++) {
          const b = pts[j], d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < 140) { ctx.strokeStyle = `rgba(180,206,236,${(1 - d / 140) * .26})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); }
        }
        const dm = Math.hypot(a.x - mx, a.y - my);
        if (dm < 170) { ctx.strokeStyle = `rgba(255,255,255,${(1 - dm / 170) * .32})`; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mx, my); ctx.stroke(); }
        ctx.fillStyle = 'rgba(214,228,246,.7)'; ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2); ctx.fill();
      }
      if (running && !reduce) requestAnimationFrame(draw);
    };
    resize(); addEventListener('resize', resize);
    new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) requestAnimationFrame(draw); }).observe(hero);
    requestAnimationFrame(draw);
  }

  /* カーソル追従（PCのみ・Motionがなくても動く） */
  const dot = $('.cursor-dot'), ring = $('.cursor-ring');
  if (dot && ring && !reduce && matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let shown = false, tx = innerWidth / 2, ty = innerHeight / 2, rx = tx, ry = ty, dx = tx, dy = ty;
    const follow = () => {
      dx += (tx - dx) * 0.55; dy += (ty - dy) * 0.55;
      rx += (tx - rx) * 0.16; ry += (ty - ry) * 0.16;
      dot.style.transform = `translate3d(${dx}px,${dy}px,0)`;
      ring.style.transform = `translate3d(${rx}px,${ry}px,0)`;
      requestAnimationFrame(follow);
    };
    requestAnimationFrame(follow);
    addEventListener('pointermove', e => {
      tx = e.clientX; ty = e.clientY;
      if (!shown) { document.documentElement.classList.add('has-cursor'); shown = true; rx = dx = tx; ry = dy = ty; }
      const t = e.target.closest ? e.target : null;
      ring.classList.toggle('is-link', !!(t && t.closest('a,button,label,input,textarea')));
      const dark = !!(t && t.closest('.page-hero,.cta,.biz-visual,header:not(.is-scrolled)'));
      ring.classList.toggle('on-dark', dark); dot.classList.toggle('on-dark', dark);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { document.documentElement.classList.remove('has-cursor'); shown = false; });
  }

  /* ここから Motion.dev（読み込めなかった場合は、すべて表示されたまま） */
  if (!M || reduce) return;
  document.documentElement.classList.add('motion-ready');
  const { animate, inView, stagger } = M;

  animate('[data-hero-in]', { opacity: [0, 1], y: [24, 0] }, { duration: 0.8, delay: stagger(0.12, { startDelay: 0.1 }), ease });

  $$('[data-reveal]').forEach(el => {
    inView(el, () => {
      const i = el.hasAttribute('data-stagger') ? [...el.parentElement.children].indexOf(el) : 0;
      animate(el, { opacity: [0, 1], y: [28, 0] }, { duration: 0.7, delay: i * 0.1, ease });
    }, { margin: '0px 0px -10% 0px' });
  });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('[data-magnet]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        animate(el, { x: (e.clientX - r.left - r.width / 2) * 0.08, y: (e.clientY - r.top - r.height / 2) * 0.12 }, { type: 'spring', stiffness: 300, damping: 20 });
      });
      el.addEventListener('pointerleave', () => animate(el, { x: 0, y: 0 }, { type: 'spring', stiffness: 300, damping: 20 }));
    });
  }
})();
