/* =====================================================================
   首页逻辑：渲染 / 中英切换 / 整屏翻页 / 图标联系方式
   ---------------------------------------------------------------------
   文字内容全部来自 config.js；这里只负责把它们放到页面上。
   ===================================================================== */
(function () {
  'use strict';

  var SITE = window.SITE;
  if (!SITE) return;

  var LANG_KEY = 'starry.lang';

  var lang = 'zh';

  var slides = [];
  var snapOn = false;
  var activeIndex = 0;

  var wheelAcc = 0;
  var wheelTimer = null;
  var wheelLock = false;

  var scrollAnim = null;
  var ticking = false;
  var idleTimer = null;

  var slowMo = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ----------------------------- 小工具 ----------------------------- */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function pick(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'object') {
      if (v[lang] !== null && v[lang] !== undefined) return String(v[lang]);
      if (v.zh !== null && v.zh !== undefined) return String(v.zh);
      return '';
    }
    return String(v);
  }

  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, function (c) {
      return ESC_MAP[c];
    });
  }

  function storeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function setText(sel, text) {
    var n = $(sel);
    if (n) n.textContent = text === null || text === undefined ? '' : text;
  }

  /* --------------------------- 平台图标 --------------------------- */
  var ICONS = {
    /* 邮箱：描边信封，配主题金色 */
    mail:
      '<rect x="2.6" y="5" width="18.8" height="14" rx="2.4" fill="none" stroke="currentColor" stroke-width="1.6"/>' +
      '<path d="M3.4 6.4 12 13l8.6-6.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>',

    github:
      '<path fill="currentColor" d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/>',

    wechat:
      '<path fill="currentColor" d="M8.691 2.188C3.891 2.188 0 5.476 0 9.53c0 2.212 1.17 4.203 3.002 5.55a.59.59 0 0 1 .213.665l-.39 1.48c-.019.07-.048.141-.048.213 0 .163.13.295.29.295a.326.326 0 0 0 .167-.054l1.903-1.114a.864.864 0 0 1 .717-.098 10.16 10.16 0 0 0 2.837.403c.276 0 .543-.027.811-.05-.857-2.578.157-4.972 1.932-6.446 1.703-1.415 3.882-1.98 5.853-1.838-.576-3.583-4.196-6.348-8.596-6.348zM5.785 5.991c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178A1.17 1.17 0 0 1 4.623 7.17c0-.651.52-1.18 1.162-1.18zm5.813 0c.642 0 1.162.529 1.162 1.18a1.17 1.17 0 0 1-1.162 1.178 1.17 1.17 0 0 1-1.162-1.178c0-.651.52-1.18 1.162-1.18zm5.34 2.867c-1.797-.052-3.746.512-5.28 1.786-1.72 1.428-2.687 3.72-1.78 6.22.942 2.453 3.666 4.229 6.884 4.229.826 0 1.622-.12 2.361-.336a.722.722 0 0 1 .598.082l1.584.926a.272.272 0 0 0 .14.047c.134 0 .24-.111.24-.247 0-.06-.023-.12-.038-.177l-.327-1.233a.582.582 0 0 1-.023-.156.49.49 0 0 1 .201-.398C23.024 18.48 24 16.82 24 14.98c0-3.21-2.931-5.837-6.656-6.088V8.89c-.135-.01-.27-.027-.407-.03zm-2.53 3.274c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.97-.982zm4.844 0c.535 0 .969.44.969.982a.976.976 0 0 1-.969.983.976.976 0 0 1-.969-.983c0-.542.434-.982.969-.982z"/>',

    qq:
      '<path fill="currentColor" d="M21.395 15.035a40 40 0 0 0-.803-2.264l-1.079-2.695c.001-.032.014-.562.014-.836C19.526 4.632 17.351 0 12 0S4.474 4.632 4.474 9.241c0 .274.013.804.014.836l-1.08 2.695a39 39 0 0 0-.802 2.264c-1.021 3.283-.69 4.643-.438 4.673.54.065 2.103-2.472 2.103-2.472 0 1.469.756 3.387 2.394 4.771-.612.188-1.363.479-1.845.835-.434.32-.379.646-.301.778.343.578 5.883.369 7.482.189 1.6.18 7.14.389 7.483-.189.078-.132.132-.458-.301-.778-.483-.356-1.233-.646-1.846-.836 1.637-1.384 2.393-3.302 2.393-4.771 0 0 1.563 2.537 2.103 2.472.251-.03.581-1.39-.438-4.673"/>',

    x:
      '<path fill="currentColor" d="M14.234 10.162 22.977 0h-2.072l-7.591 8.824L7.251 0H.258l9.168 13.343L.258 24H2.33l8.016-9.318L16.749 24h6.993zm-2.837 3.299-.929-1.329L3.076 1.56h3.182l5.965 8.532.929 1.329 7.754 11.09h-3.182z"/>'
  };

  /* ------------------------------ 渲染 ------------------------------ */
  function renderBrand() {
    var name = pick(SITE.brand);
    $$('[data-brand]').forEach(function (n) { n.textContent = name; });

    document.title = pick(SITE.meta && SITE.meta.title) || name;
    var desc = $('meta[name="description"]');
    if (desc && SITE.meta) desc.setAttribute('content', pick(SITE.meta.desc));
  }

  function renderNav() {
    var nav = $('#navLinks');
    if (!nav) return;
    nav.innerHTML = (SITE.nav || []).map(function (n) {
      return '<a href="#' + esc(n.id) + '" data-nav="' + esc(n.id) + '">' + esc(pick(n.label)) + '</a>';
    }).join('');
  }

  function renderHero() {
    setText('#heroEyebrow', pick(SITE.hero.eyebrow));
    setText('#heroTitle', pick(SITE.hero.title));
    setText('#heroSub', pick(SITE.hero.sub));
    setText('#hintText', pick((SITE.ui || {}).scroll));
  }

  function renderContacts() {
    var ul = $('#heroContacts');
    if (!ul) return;

    ul.innerHTML = (SITE.contacts || []).map(function (c) {
      var label = pick(c.label);
      var color = c.color || '174,188,255';
      var tip = label + ' · ' + c.value;
      var icon = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[c.icon] || ICONS.mail) + '</svg>';
      var btn;

      if (c.href) {
        btn = '<a class="contact-btn" href="' + esc(c.href) + '"' +
          (/^https?:/i.test(c.href) ? ' target="_blank" rel="noopener noreferrer"' : '') +
          ' style="--c:' + color + '"' +
          ' aria-label="' + esc(tip) + '">' + icon + '</a>';
      } else {
        btn = '<button class="contact-btn" type="button"' +
          ' style="--c:' + color + '"' +
          ' data-copy="' + esc(c.value) + '"' +
          ' aria-label="' + esc(tip) + '">' + icon + '</button>';
      }

      return '<li class="contact" style="--c:' + color + '">' + btn +
        '<span class="contact-tip" aria-hidden="true">' + esc(tip) + '</span></li>';
    }).join('');
  }

  function postHref(slug) {
    return 'post.html?p=' + encodeURIComponent(slug) + '&lang=' + lang;
  }

  function renderPosts() {
    var sec = (SITE.sections && SITE.sections.posts) || {};
    setText('#postsTitle', pick(sec.title));
    setText('#postsSub', pick(sec.sub));

    var grid = $('#postGrid');
    if (!grid) return;

    var posts = SITE.posts || [];
    var moreRow = $('#moreRow');
    if (moreRow) moreRow.hidden = posts.length === 0;

    if (!posts.length) {
      var u = SITE.ui || {};
      grid.innerHTML = '<div class="post-empty">' +
        '<span class="post-empty-mark" aria-hidden="true">✦</span>' +
        '<b>' + esc(pick(u.emptyTitle)) + '</b>' +
        '<p>' + esc(pick(u.emptyPosts)) + '</p>' +
        '</div>';
      return;
    }

    grid.innerHTML = posts.slice(0, 3).map(function (p) {
      return '<a class="post-card reveal" href="' + esc(postHref(p.slug)) + '">' +
        '<div class="post-meta"><span class="post-date">' + esc(p.date || '') + '</span>' +
        '<span class="post-tag">' + esc(pick(p.tag)) + '</span></div>' +
        '<h3 class="post-title">' + esc(pick(p.title)) + '</h3>' +
        '<p class="post-exc">' + esc(pick(p.excerpt)) + '</p>' +
        '<span class="post-more">' + esc(pick(SITE.ui.readMore)) + ' <i aria-hidden="true">&rarr;</i></span>' +
        '</a>';
    }).join('');
  }

  function renderAbout() {
    var sec = (SITE.sections && SITE.sections.about) || {};
    setText('#aboutTitle', pick(sec.title));
    setText('#aboutSub', pick(sec.sub));

    var body = $('#aboutBody');
    if (body) {
      body.innerHTML = String(pick(SITE.about && SITE.about.body) || '')
        .split(/\n{2,}/)
        .filter(function (p) { return p.trim(); })
        .map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br />') + '</p>'; })
        .join('');
    }

    var chips = $('#aboutChips');
    if (chips) {
      chips.innerHTML = (SITE.about && SITE.about.chips || []).map(function (c) {
        return '<li>' + esc(pick(c)) + '</li>';
      }).join('');
    }
  }

  function renderFooter() {
    setText('#footerNote', pick(SITE.footer && SITE.footer.note));
    setText('#footerYears', (SITE.footer && SITE.footer.years) || '');
  }

  function renderUi() {
    var u = SITE.ui || {};

    setText('#skipLink', pick(u.skip));

    var navLinks = $('#navLinks');
    if (navLinks) navLinks.setAttribute('aria-label', pick(u.navLabel));

    var menuBtn = $('#menuBtn');
    if (menuBtn) menuBtn.setAttribute('aria-label', pick(u.menu));

    var dotsNav = $('#dots');
    if (dotsNav) dotsNav.setAttribute('aria-label', pick(u.pages));

    var moreLink = $('#moreLink');
    if (moreLink) {
      moreLink.href = 'posts.html?lang=' + lang;
      setText('#moreText', pick(u.more));
    }
  }

  function renderAll() {
    renderBrand();
    renderNav();
    renderHero();
    renderContacts();
    renderPosts();
    renderAbout();
    renderFooter();
    renderUi();
    observeReveals();
    renderDots();
    syncActive();
    measureSlides();
  }

  /* --------------------------- 整屏翻页 --------------------------- */
  function refreshSlides() {
    slides = $$('.slide');
  }

  function isTouchLike() {
    return !!((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
              window.innerWidth <= 860);
  }

  /* 桌面：JS 整屏翻页；手机：交给原生滚动 + 接近吸附，绝不跟手指抢 */
  function measureSlides() {
    if (!slides.length) return;

    var touch = isTouchLike();
    document.documentElement.classList.toggle('is-mobile', touch);

    var vh = window.innerHeight;
    var fits = true;
    slides.forEach(function (s) {
      if (s.scrollHeight > vh + 2) fits = false;
    });

    snapOn = fits && !slowMo && !touch;
    document.documentElement.classList.toggle('deck', snapOn);
    document.documentElement.classList.toggle('deck-touch', fits && !slowMo && touch);
  }

  /* 手指一落下，立刻中断任何进行中的滚动动画 */
  function cancelScrollAnim() {
    if (scrollAnim) {
      cancelAnimationFrame(scrollAnim);
      scrollAnim = null;
    }
  }

  /* 自己实现缓动滚动：CSS 的 smooth 会干扰逐帧 scrollTo */
  function goTo(i, instant) {
    if (!slides.length) return;
    i = Math.max(0, Math.min(slides.length - 1, i));

    var to = slides[i].offsetTop;
    var from = window.scrollY;

    cancelScrollAnim();

    if (instant || slowMo || Math.abs(to - from) < 2) {
      window.scrollTo(0, to);
      return;
    }

    var start = null;
    var dur = 620;

    /* 万一动画帧没跑起来（后台标签、省电模式），兜底直接跳过去 */
    var guard = setTimeout(function () {
      if (Math.abs(window.scrollY - to) > 4) window.scrollTo(0, to);
    }, dur + 260);

    function step(now) {
      if (start === null) start = now;
      var t = Math.min(1, (now - start) / dur);
      var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      window.scrollTo(0, from + (to - from) * e);
      if (t < 1) {
        scrollAnim = requestAnimationFrame(step);
      } else {
        scrollAnim = null;
        clearTimeout(guard);
        window.scrollTo(0, to);
      }
    }

    scrollAnim = requestAnimationFrame(step);
  }

  function nearestIndex() {
    var y = window.scrollY;
    var best = 0;
    var bestDist = Infinity;
    slides.forEach(function (s, i) {
      var d = Math.abs(s.offsetTop - y);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  }

  function renderDots() {
    var box = $('#dots');
    if (!box || !slides.length) return;

    box.innerHTML = slides.map(function (s, i) {
      var label = s.id;
      (SITE.nav || []).forEach(function (n) {
        if (n.id === s.id) label = pick(n.label);
      });
      return '<button class="dot" type="button" data-goto="' + i + '"' +
        ' title="' + esc(label) + '"' +
        ' aria-label="' + esc(label + ' (' + (i + 1) + '/' + slides.length + ')') + '"></button>';
    }).join('');
  }

  function syncActive() {
    if (!slides.length) return;

    var edge = window.scrollY + window.innerHeight * 0.4;
    var idx = 0;
    slides.forEach(function (s, i) {
      if (s.offsetTop <= edge) idx = i;
    });
    activeIndex = idx;

    slides.forEach(function (s, i) { s.classList.toggle('is-active', i === idx); });

    $$('#navLinks a').forEach(function (a) {
      var target = document.getElementById(a.getAttribute('data-nav'));
      a.classList.toggle('is-active', !!target && target === slides[idx]);
    });

    $$('#dots .dot').forEach(function (d, i) {
      var on = i === idx;
      d.classList.toggle('is-on', on);
      if (on) d.setAttribute('aria-current', 'true');
      else d.removeAttribute('aria-current');
    });

    var count = $('#slideCount');
    if (count) {
      var pad = function (n) { return (n < 10 ? '0' : '') + n; };
      count.innerHTML = '<b>' + pad(idx + 1) + '</b> / ' + pad(slides.length);
    }
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var nav = $('#nav');
      if (nav) nav.classList.toggle('is-scrolled', window.scrollY > 8);
      syncActive();
      ticking = false;
    });

    /* 手指滑动 / 拖滚动条之后，停下来了就吸到最近一页 */
    if (!snapOn) return;
    clearTimeout(idleTimer);
    idleTimer = setTimeout(function () {
      if (scrollAnim) return;
      var idx = nearestIndex();
      if (Math.abs(window.scrollY - slides[idx].offsetTop) > 4) goTo(idx);
    }, 200);
  }

  /* ---------------------------- 滚动出现 ---------------------------- */
  var revealObserver = null;

  function observeReveals() {
    var nodes = $$('.reveal:not(.is-in)');

    if (!('IntersectionObserver' in window)) {
      nodes.forEach(function (n) { n.classList.add('is-in'); });
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('is-in');
            revealObserver.unobserve(en.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    }

    nodes.forEach(function (n) { revealObserver.observe(n); });
  }

  /* ---------------------------- 复制 / 提示 ---------------------------- */
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;left:-1000px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(ta);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  var toastTimer = null;

  function toast(msg) {
    var t = $('#toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      t.setAttribute('role', 'status');
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('is-on'); }, 1700);
  }

  function onCopyClick(e) {
    var btn = e.target && e.target.closest ? e.target.closest('[data-copy]') : null;
    if (!btn) return;

    var val = btn.getAttribute('data-copy');
    copyText(val).then(function (ok) {
      toast(ok
        ? pick(SITE.ui.copied) + ' · ' + val
        : pick(SITE.ui.copyFail) + '：' + val);
    });
  }

  /* ---------------------------- 语言切换 ---------------------------- */
  function setLang(next, persist) {
    lang = next === 'en' ? 'en' : 'zh';
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.setAttribute('data-lang', lang);

    $$('.lang-btn').forEach(function (b) {
      var on = b.getAttribute('data-set-lang') === lang;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });

    renderAll();
    if (persist) storeSet(LANG_KEY, lang);
  }

  /* ------------------------------ 导航 ------------------------------ */
  function closeMenu() {
    var nav = $('#nav');
    var btn = $('#menuBtn');
    if (nav) nav.classList.remove('is-open');
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  /* ------------------------------ 事件 ------------------------------ */
  function bindEvents() {
    $$('.lang-btn').forEach(function (b) {
      b.addEventListener('click', function () {
        if (b.getAttribute('data-set-lang') === lang) return;
        setLang(b.getAttribute('data-set-lang'), true);
      });
    });

    var menuBtn = $('#menuBtn');
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var nav = $('#nav');
        var open = nav.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    // 站内锚点交给翻页动画
    document.addEventListener('click', function (e) {
      var t = e.target;
      var a = t && t.closest ? t.closest('a[href^="#"]') : null;
      if (a) {
        if (snapOn) {
          var id = (a.getAttribute('href') || '').slice(1);
          if (id) {
            for (var i = 0; i < slides.length; i++) {
              if (slides[i].id === id) {
                e.preventDefault();
                goTo(i);
                if (window.history && history.replaceState) history.replaceState(null, '', '#' + id);
                break;
              }
            }
          }
        }
        if (t.closest('#navLinks a')) closeMenu();
      }
    });

    // 触摸时中断滚动动画，避免"顶手"
    window.addEventListener('touchstart', cancelScrollAnim, { passive: true });

    // 微信 / QQ 点一下复制
    document.addEventListener('click', onCopyClick);

    // 翻页：滚轮
    window.addEventListener('wheel', function (e) {
      if (!snapOn || e.ctrlKey) return;

      var dy = e.deltaY;
      if (e.deltaMode === 1) dy *= 16;
      else if (e.deltaMode === 2) dy *= window.innerHeight;

      if (Math.abs(dy) < 1.5) return;
      e.preventDefault();

      if (wheelLock) return;

      wheelAcc += dy;
      clearTimeout(wheelTimer);
      wheelTimer = setTimeout(function () { wheelAcc = 0; }, 180);

      if (Math.abs(wheelAcc) < 48) return;

      var dir = wheelAcc > 0 ? 1 : -1;
      wheelAcc = 0;
      goTo(activeIndex + dir);

      wheelLock = true;
      setTimeout(function () { wheelLock = false; wheelAcc = 0; }, 950);
    }, { passive: false });

    // 翻页：键盘
    document.addEventListener('keydown', function (e) {
      if (!snapOn) return;

      var t = e.target;
      var k = e.key;
      var interactive = t && t.closest ? t.closest('a, button, input, textarea, select') : null;

      // 空格留给聚焦的按钮 / 链接
      if (interactive && k === ' ') return;

      var next = -1;

      if (k === 'ArrowDown' || k === 'PageDown' || k === 'ArrowRight' || (k === ' ' && !e.shiftKey)) next = activeIndex + 1;
      else if (k === 'ArrowUp' || k === 'PageUp' || k === 'ArrowLeft' || (k === ' ' && e.shiftKey)) next = activeIndex - 1;
      else if (k === 'Home') next = 0;
      else if (k === 'End') next = slides.length - 1;

      if (next < 0) return;
      e.preventDefault();
      goTo(next);
    });

    // 翻页：右侧圆点
    var dots = $('#dots');
    if (dots) {
      dots.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-goto]') : null;
        if (!b) return;
        var idx = parseInt(b.getAttribute('data-goto'), 10);
        if (snapOn) goTo(idx);
        else if (slides[idx]) slides[idx].scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    // Esc 收起菜单
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });

    window.addEventListener('scroll', onScroll, { passive: true });

    var rz = null;
    window.addEventListener('resize', function () {
      clearTimeout(rz);
      rz = setTimeout(function () {
        if (window.innerWidth > 860) closeMenu();
        measureSlides();
        syncActive();
      }, 140);
    });

    window.addEventListener('pageshow', function () { onScroll(); });
  }

  /* --------------------------- 定位到锚点 --------------------------- */
  function alignHash() {
    var id = (window.location.hash || '').replace('#', '');
    if (!id) return;
    for (var i = 0; i < slides.length; i++) {
      if (slides[i].id === id) {
        window.scrollTo(0, slides[i].offsetTop);
        syncActive();
        return;
      }
    }
  }

  /* ------------------------------ 启动 ------------------------------ */
  refreshSlides();
  bindEvents();

  var params = null;
  try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }

  setLang((params && params.get('lang')) || storeGet(LANG_KEY) || 'zh', false);
  onScroll();

  window.addEventListener('load', function () {
    measureSlides();
    alignHash();
    syncActive();
  });

  window.addEventListener('hashchange', function () {
    setTimeout(alignHash, 0);
  });
})();
