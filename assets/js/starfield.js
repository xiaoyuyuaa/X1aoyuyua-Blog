/* =====================================================================
   星空 Canvas 背景
   - 三层视差星空 + 呼吸闪烁 + 偶发流星 + 鼠标视差
   - 自动适配高分屏、窗口缩放、页面隐藏时暂停
   - 支持「减少动态效果」系统设置
   - 手机端降级：星星更少、像素比更低、30fps、无光晕/流星、
     滚动时暂停、只在首屏可见时播放（文章页静态一帧）
   ===================================================================== */
(function () {
  'use strict';

  var canvas = document.getElementById('starfield');
  if (!canvas || !canvas.getContext) return;

  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 手机 / 窄屏走降级分支 */
  var coarse = !!((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
                  window.innerWidth <= 860);
  var hasHero = !!document.getElementById('home');

  var DPR_CAP = coarse ? 1.5 : 2;
  var DENSITY = coarse ? 8200 : 3900;
  var MAX_STARS = coarse ? 240 : 620;
  var MIN_STARS = coarse ? 100 : 170;
  var FRAME_GAP = coarse ? 33 : 0;   // 手机约 30fps

  var W = 0, H = 0, DPR = 1;
  var stars = [];
  var meteors = [];
  var raf = null;
  var lastPaint = 0;
  var nextMeteor = 1600;
  var pointer = { x: 0, y: 0, tx: 0, ty: 0 };

  /* 手机上的文章页 / 总目页：没有首屏，就只画一张静态星空 */
  var staticOnly = coarse && !hasHero;
  var heroVisible = true;
  var scrolling = false;
  var scrollTimer = null;

  function rand(a, b) { return a + Math.random() * (b - a); }

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, DPR_CAP);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    build();
  }

  function build() {
    var count = Math.round(Math.min(MAX_STARS, Math.max(MIN_STARS, (W * H) / DENSITY)));
    stars = [];
    for (var i = 0; i < count; i++) {
      var depth = Math.pow(Math.random(), 1.55); // 越靠前的星星越少、越大
      stars.push({
        x: Math.random() * W,
        y: Math.random() * H,
        r: 0.35 + depth * 1.4,
        base: 0.16 + Math.random() * 0.62,
        tw: Math.random() * Math.PI * 2,
        ts: rand(0.25, 1.15),
        depth: depth,
        warm: Math.random() < 0.14,
        drift: rand(0.8, 3.2) * (0.25 + depth)
      });
    }
  }

  function spawnMeteor() {
    var angle = rand(Math.PI * 0.13, Math.PI * 0.27); // 朝右下方划过
    var speed = rand(460, 880);
    meteors.push({
      x: rand(-0.2, 0.7) * W,
      y: rand(-0.12, 0.32) * H,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      life: 0,
      max: rand(0.75, 1.2),
      w: rand(1, 1.9)
    });
  }

  function render(now, dt) {
    var time = now / 1000;

    pointer.x += (pointer.tx - pointer.x) * 0.05;
    pointer.y += (pointer.ty - pointer.y) * 0.05;

    ctx.clearRect(0, 0, W, H);

    /* ---- 星星 ---- */
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      if (!reduce) {
        s.y += s.drift * dt * 0.32;
        if (s.y > H + 4) { s.y = -4; s.x = Math.random() * W; }
      }

      var flick = reduce ? 1 : 0.62 + 0.38 * Math.sin(time * s.ts + s.tw);
      var a = s.base * flick;
      var px = s.x + pointer.x * (5 + s.depth * 20);
      var py = s.y + pointer.y * (3 + s.depth * 13);

      /* 光晕是每帧新建渐变，手机端直接跳过 */
      if (!coarse && s.r > 1.15) {
        var g = ctx.createRadialGradient(px, py, 0, px, py, s.r * 4.5);
        g.addColorStop(0, 'rgba(' + (s.warm ? '255,238,206' : '212,224,255') + ',' + (a * 0.5) + ')');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, s.r * 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = 'rgba(' + (s.warm ? '255,242,214' : '226,232,255') + ',' + a + ')';
      ctx.beginPath();
      ctx.arc(px, py, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    /* ---- 流星（手机端不生成） ---- */
    for (var m = meteors.length - 1; m >= 0; m--) {
      var mt = meteors[m];
      mt.life += dt;
      var k = mt.life / mt.max;
      if (k >= 1) { meteors.splice(m, 1); continue; }

      mt.x += mt.vx * dt;
      mt.y += mt.vy * dt;

      var fade = Math.sin(Math.PI * k);
      var tx = mt.x - mt.vx * 0.17;
      var ty = mt.y - mt.vy * 0.17;

      var lg = ctx.createLinearGradient(mt.x, mt.y, tx, ty);
      lg.addColorStop(0, 'rgba(255,255,255,' + (0.92 * fade) + ')');
      lg.addColorStop(0.3, 'rgba(196,210,255,' + (0.38 * fade) + ')');
      lg.addColorStop(1, 'rgba(160,180,255,0)');

      ctx.strokeStyle = lg;
      ctx.lineWidth = mt.w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mt.x, mt.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255,255,255,' + (0.88 * fade) + ')';
      ctx.beginPath();
      ctx.arc(mt.x, mt.y, mt.w * 0.9, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reduce && !coarse) {
      nextMeteor -= dt * 1000;
      if (nextMeteor <= 0) {
        spawnMeteor();
        nextMeteor = rand(5400, 11500);
      }
    }
  }

  function frame(now) {
    raf = requestAnimationFrame(frame);

    if (FRAME_GAP && now - lastPaint < FRAME_GAP) return;
    if (!heroVisible || scrolling) return;

    var dt = lastPaint ? Math.min((now - lastPaint) / 1000, 0.05) : 0.016;
    lastPaint = now;
    render(now, dt);
  }

  function start() {
    if (raf || reduce || staticOnly) return;
    lastPaint = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
  }

  function paintOnce() {
    stop();
    lastPaint = 0;
    render(performance.now(), 0.016);
  }

  /* ---- 首屏是否可见 ---- */
  if (hasHero && 'IntersectionObserver' in window) {
    var hero = document.getElementById('home');
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
    }, { threshold: 0.02 }).observe(hero);
  }

  /* ---- 事件 ---- */
  var rt = null;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(function () {
      resize();
      if (reduce || staticOnly || !raf) paintOnce();
    }, 160);
  });

  if (!coarse) {
    window.addEventListener('pointermove', function (e) {
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      pointer.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    }, { passive: true });
  }

  /* 手机上滚动时暂停，停手 180ms 再继续 */
  if (coarse) {
    window.addEventListener('scroll', function () {
      scrolling = true;
      clearTimeout(scrollTimer);
      scrollTimer = setTimeout(function () { scrolling = false; }, 180);
    }, { passive: true });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (!staticOnly) start();
  });

  /* ---- 启动 ---- */
  resize();
  if (reduce || staticOnly) {
    paintOnce();
  } else {
    start();
  }
})();
