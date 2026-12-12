/* =====================================================================
   子页面脚本：文章总目（posts.html）与文章正文（post.html）
   ---------------------------------------------------------------------
   和首页的 app.js 分开，互不影响。
   ===================================================================== */
(function () {
  'use strict';

  var SITE = window.SITE;
  if (!SITE) return;

  var LANG_KEY = 'starry.lang';
  var page = document.body.getAttribute('data-page') || '';
  var lang = 'zh';

  var post = null;
  var postIndex = -1;
  var postBody = '';
  var postState = 'idle';   // idle | ok | error
  var loadFileFlag = false;

  var params = null;
  try { params = new URLSearchParams(window.location.search); } catch (e) { params = null; }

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

  function fmt(str, n) { return String(str || '').replace('{n}', n); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  /* 手机 / 窄屏：和首页共用同一套降级开关 */
  function isTouchLike() {
    return !!((window.matchMedia && window.matchMedia('(pointer: coarse)').matches) ||
              window.innerWidth <= 860);
  }

  function applyMobileClass() {
    document.documentElement.classList.toggle('is-mobile', isTouchLike());
  }

  function storeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function storeSet(k, v) { try { window.localStorage.setItem(k, v); } catch (e) {} }

  function fill(sel, text) {
    var n = $(sel);
    if (n) n.textContent = text === null || text === undefined ? '' : text;
    return n;
  }

  function postUrl(p) {
    return 'post.html?p=' + encodeURIComponent(p.slug) + '&lang=' + lang;
  }

  /* ----------------------------- 通用界面 ----------------------------- */
  function renderBrand() {
    var name = pick(SITE.brand);
    $$('[data-brand]').forEach(function (n) { n.textContent = name; });
  }

  function renderNav() {
    var nav = $('#navLinks');
    if (!nav) return;
    nav.innerHTML = (SITE.nav || []).map(function (n) {
      return '<a href="index.html?' + (lang === 'en' ? 'lang=en#' : '#') + esc(n.id) + '" data-nav="' + esc(n.id) + '">' +
        esc(pick(n.label)) + '</a>';
    }).join('');
  }

  function renderFooter() {
    fill('#footerNote', pick(SITE.footer && SITE.footer.note));
    fill('#footerYears', (SITE.footer && SITE.footer.years) || '');
  }

  function renderUi() {
    var u = SITE.ui || {};
    fill('#skipLink', pick(u.skip));

    var navLinks = $('#navLinks');
    if (navLinks) navLinks.setAttribute('aria-label', pick(u.navLabel));

    var menuBtn = $('#menuBtn');
    if (menuBtn) menuBtn.setAttribute('aria-label', pick(u.menu));

    var back = $('#backHome');
    if (back) {
      back.href = 'index.html?lang=' + lang + '#posts';
      back.textContent = pick(u.backHome) + ' →';
    }
  }

  function renderLangButtons() {
    $$('.lang-btn').forEach(function (b) {
      var on = b.getAttribute('data-set-lang') === lang;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }

  /* ----------------------------- 文章总目 ----------------------------- */
  function renderArchive() {
    var grid = $('#archiveGrid');
    if (!grid) return;

    var posts = SITE.posts || [];
    var u = SITE.ui || {};

    fill('#archiveKicker', pick(u.archiveKicker));
    fill('#archiveTitle', pick(u.archiveTitle));
    fill('#archiveSub', posts.length ? fmt(pick(u.archiveSub), posts.length) : pick(u.noPosts));
    document.title = pick(u.archiveTitle) + ' · ' + pick(SITE.brand);

    if (!posts.length) {
      grid.innerHTML = '<div class="arc-empty">' +
        '<span class="post-empty-mark" aria-hidden="true">✦</span>' +
        '<b>' + esc(pick(u.emptyTitle)) + '</b>' +
        '<p>' + esc(pick(u.emptyPosts)) + '</p>' +
        '</div>';
      observeReveals();
      return;
    }

    grid.innerHTML = posts.map(function (p, i) {
      return '<a class="arc-card reveal" href="' + esc(postUrl(p)) + '">' +
        '<div class="arc-top">' +
          '<span class="arc-no">' + pad(i + 1) + '</span>' +
          '<span class="post-tag">' + esc(pick(p.tag)) + '</span>' +
        '</div>' +
        '<h2 class="arc-title">' + esc(pick(p.title)) + '</h2>' +
        '<p class="arc-exc">' + esc(pick(p.excerpt)) + '</p>' +
        '<div class="arc-foot">' +
          '<span>' + esc(p.date || '') + ' · ' + esc(fmt(pick(u.minRead), p.minutes || 3)) + '</span>' +
          '<span class="arc-arrow" aria-hidden="true">→</span>' +
        '</div>' +
        '</a>';
    }).join('');

    observeReveals();
  }

  /* ----------------------------- 文章正文 ----------------------------- */
  function findPost() {
    var slug = params ? params.get('p') : '';
    var list = SITE.posts || [];
    for (var i = 0; i < list.length; i++) {
      if (list[i].slug === slug) { postIndex = i; return list[i]; }
    }
    return null;
  }

  function renderPostChrome() {
    if (!post) {
      showNotFound();
      return;
    }

    var u = SITE.ui || {};
    fill('#postTag', pick(post.tag));
    fill('#postTitle', pick(post.title));
    fill('#postDate', post.date || '');
    fill('#postMinutes', fmt(pick(u.minRead), post.minutes || 3));

    if (postState !== 'ok') fill('#postMinutes', fmt(pick(u.minRead), post.minutes || 3));

    var back = $('#backArchive');
    if (back) {
      back.href = 'posts.html?lang=' + lang;
      back.textContent = '← ' + pick(u.backArchive);
    }

    renderSiblings();
    document.title = pick(post.title) + ' · ' + pick(SITE.brand);
  }

  function renderSiblings() {
    var list = SITE.posts || [];
    var u = SITE.ui || {};

    var prev = postIndex > 0 ? list[postIndex - 1] : null;
    var next = postIndex >= 0 && postIndex < list.length - 1 ? list[postIndex + 1] : null;

    setSibling('#prevLink', prev, pick(u.prev));
    setSibling('#nextLink', next, pick(u.next));

    var nav = $('#articleNav');
    if (nav) nav.hidden = postState !== 'ok' || !(prev || next);
  }

  function setSibling(sel, p, label) {
    var el = $(sel);
    if (!el) return;
    if (!p) {
      el.hidden = true;
      el.removeAttribute('href');
      return;
    }
    el.hidden = false;
    el.href = postUrl(p);
    el.innerHTML = '<span class="sib-label">' + esc(label) + '</span>' +
      '<span class="sib-title">' + esc(pick(p.title)) + '</span>';
  }

  function showNotFound() {
    var u = SITE.ui || {};
    var head = $('#articleHead');
    if (head) head.hidden = true;

    var prose = $('#prose');
    if (prose) prose.innerHTML = '';

    var status = $('#articleStatus');
    if (status) {
      status.hidden = false;
      status.className = 'article-status is-error';
      status.innerHTML = '<h2>' + esc(pick(u.notFound)) + '</h2>' +
        '<p><a class="more-link" href="posts.html?lang=' + lang + '">' + esc(pick(u.backArchive)) + ' →</a></p>';
    }

    var nav = $('#articleNav');
    if (nav) nav.hidden = true;

    document.title = pick(u.notFound) + ' · ' + pick(SITE.brand);
  }

  var loadSeq = 0;

  /* 优先读 <slug>.<lang>.md，再退回 <slug>.md，最后退回另一语言 */
  function postSources() {
    var slug = encodeURIComponent(post.slug);
    var other = lang === 'zh' ? 'en' : 'zh';
    return [
      'posts/' + slug + '.' + lang + '.md',
      'posts/' + slug + '.md',
      'posts/' + slug + '.' + other + '.md'
    ];
  }

  function fetchFirst(urls, i) {
    if (i >= urls.length) return Promise.reject(new Error('no source'));
    return fetch(urls[i], { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text().then(function (text) {
          return { text: text, url: urls[i] };
        });
      })
      .catch(function () { return fetchFirst(urls, i + 1); });
  }

  function loadPost() {
    if (!post) return;

    /* file:// 下浏览器不允许读本地 .md，直接给出可操作的提示 */
    if (window.location.protocol === 'file:') {
      loadFileFlag = true;
      showLoadError();
      return;
    }

    var seq = ++loadSeq;
    postState = 'loading';

    fetchFirst(postSources(), 0)
      .then(function (res) {
        if (seq !== loadSeq) return;
        postBody = res.text;
        renderBody(res.url);
      })
      .catch(function () {
        if (seq !== loadSeq) return;
        loadFileFlag = false;
        showLoadError();
      });
  }

  function renderBody(sourceUrl) {
    var prose = $('#prose');
    if (!prose) return;

    if (window.MD) prose.innerHTML = window.MD.render(postBody);

    var status = $('#articleStatus');
    if (status) status.hidden = true;

    var nav = $('#articleNav');
    if (nav) nav.hidden = false;

    /* 拿到的不是当前语言的版本时，顶部给一行提示 */
    var note = $('#postNote');
    if (note) {
      var u = SITE.ui || {};
      var other = lang === 'zh' ? 'en' : 'zh';
      var isOther = new RegExp('\\.' + other + '\\.md$').test(String(sourceUrl || ''));
      note.hidden = !isOther;
      if (isOther) note.textContent = pick(lang === 'zh' ? u.fallbackEn : u.fallbackZh);
    }

    postState = 'ok';

    var mins = post.minutes || (window.MD ? window.MD.readingMinutes(postBody) : 3);
    fill('#postMinutes', fmt(pick((SITE.ui || {}).minRead), mins));

    updateProgress();
  }

  function showLoadError() {
    var u = SITE.ui || {};
    postState = 'error';

    var status = $('#articleStatus');
    if (!status) return;

    status.hidden = false;
    status.className = 'article-status is-error';
    var nav = $('#articleNav');
    if (nav) nav.hidden = true;

    status.innerHTML =
      '<h2>' + esc(pick(u.loadFail)) + '</h2>' +
      '<p>' + esc(pick(u.loadFailHint)) + '</p>' +
      (loadFileFlag ? '<pre class="status-cmd"><code>python -m http.server 8080</code></pre>' : '');
  }

  /* ------------------------------ 进度条 ------------------------------ */
  var progressTick = false;

  function updateProgress() {
    var bar = $('#progress');
    if (!bar) return;
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    bar.style.width = (p * 100).toFixed(2) + '%';
  }

  function onScroll() {
    if (progressTick) return;
    progressTick = true;
    window.requestAnimationFrame(function () {
      updateProgress();
      progressTick = false;
    });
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

  /* ---------------------------- 语言切换 ---------------------------- */
  function setLang(next, persist) {
    lang = next === 'en' ? 'en' : 'zh';
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.documentElement.setAttribute('data-lang', lang);
    renderLangButtons();

    renderBrand();
    renderNav();
    renderFooter();
    renderUi();

    if (page === 'archive') renderArchive();
    if (page === 'post') {
      renderPostChrome();
      if (postState === 'error') showLoadError();
      if (booted && post) loadPost();
    }

    if (persist) storeSet(LANG_KEY, lang);

    if (params && params.get('lang') !== lang) {
      try {
        params.set('lang', lang);
        history.replaceState(null, '', location.pathname + '?' + params.toString());
      } catch (e) {}
    }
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
    var nav = $('#nav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('is-open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    document.addEventListener('click', function (e) {
      var t = e.target;
      if (nav && t && t.closest && t.closest('#navLinks a')) {
        nav.classList.remove('is-open');
        if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
      }
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      applyMobileClass();
      onScroll();
    });
    window.addEventListener('load', updateProgress);
  }

  /* ------------------------------ 启动 ------------------------------ */
  var booted = false;

  function boot() {
    applyMobileClass();

    var initial = (params && params.get('lang')) || storeGet(LANG_KEY) || 'zh';

    if (page === 'post') post = findPost();

    setLang(initial, false);
    bindEvents();

    if (page === 'post' && post) loadPost();
    booted = true;

    if (postState === 'idle' && post) {
      var status = $('#articleStatus');
      if (status) status.textContent = pick((SITE.ui || {}).loading);
    }

    onScroll();
  }

  boot();
})();
