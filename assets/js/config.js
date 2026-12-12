/* =====================================================================
   星野 · 个人博客   内容配置文件
   ---------------------------------------------------------------------
   ★ 想改网页上的文字、联系方式、文章列表，只改这一个文件就够了。
   ★ 所有文案都写成 { zh: '中文', en: 'English' }，中英各一份。
   ★ 标题里想换行，直接在字符串里写 \n（例：'第一行\n第二行'）。
   ★ 文章正文放在 posts/<slug>.md，这里只登记「文章列表」信息。
   ===================================================================== */

window.SITE = {
  /* ---------- 站点信息（浏览器标签页 / 搜索结果里显示的） ---------- */
  meta: {
    title: { zh: 'Xiaoyuyua的博客', en: "Xiaoyuyua's Blog" },
    desc:  { zh: '一个写字、看星星、偶尔走神的地方。', en: 'A quiet corner for words, stargazing, and drifting off.' }
  },

  /* ---------- 左上角站名 ---------- */
  brand: { zh: 'Xiaoyuyua的博客', en: "Xiaoyuyua's Blog" },

  /* ---------- 顶部导航（id 对应首页里的区块） ---------- */
  nav: [
    { id: 'home',  label: { zh: '首页', en: 'Home'    } },
    { id: 'posts', label: { zh: '文章', en: 'Writing' } },
    { id: 'about', label: { zh: '关于', en: 'About'   } }
  ],

  /* ---------- 首屏正中：宋体大字 ---------- */
  hero: {
    eyebrow: { zh: '✦ 星空之下 ✦', en: '✦ Under the stars ✦' },
    title: {
      zh: '在星海之间\n写我未说完的话',
      en: 'Between the stars\nI write what I never said'
    },
    sub: {
      zh: '一个写字、看星星、偶尔走神的地方',
      en: 'A quiet corner for words, stargazing, and drifting off'
    }
  },

  /* ---------- 首屏下方：联系方式（原来独立的一页，现在就放在首页） ----------
     type: 'email' 时，改完文字会自动同步 mailto 链接。
     href 留空字符串，则只显示文字、不可点击。 */
  contacts: [
    { icon: 'mail',   label: { zh: '邮箱',   en: 'Email'  }, value: 'ysy15958044945@163.com', href: 'mailto:ysy15958044945@163.com', color: '202,202,202' },
    { icon: 'github', label: { zh: 'GitHub', en: 'GitHub' }, value: '@xiaoyuyuaa',            href: 'https://github.com/xiaoyuyuaa', color: '228,228,228' },
    { icon: 'wechat', label: { zh: '微信',   en: 'WeChat' }, value: 'fishermyname',           href: '',                              color: '194,194,194'  },
    { icon: 'qq',     label: { zh: 'QQ',     en: 'QQ'     }, value: '1837574546',             href: '',                              color: '186,186,186'  },
    { icon: 'x',      label: { zh: 'X',      en: 'X'      }, value: '@X1aoyuyua',            href: 'https://x.com/X1aoyuyua',       color: '232,232,232' }
  ],

  /* ---------- 各区块的标题与小字 ---------- */
  sections: {
    posts: {
      title: { zh: '文章', en: 'Writing' },
      sub:   { zh: '零散的字，慢慢写。', en: 'Scattered words, written slowly.' }
    },
    about: {
      title: { zh: '关于', en: 'About' },
      sub:   { zh: '一个在深夜写字的人。', en: 'Someone who writes late at night.' }
    }
  },

  /* ---------- 文章列表 ----------
     slug 决定正文文件：posts/<slug>.md
     首页显示前 3 篇，「更多」页显示全部。 */
  posts: [
    {
      slug:'unlucky-things',
      date:'2026.12.12',
      minutes:1,
      tag: { zh: '记录', en: 'Record'},
      title: { zh: '有点不幸运的一周。。。', en: 'A Unlucky Week...'},
      excerpt: {zh: '过完这一周手感得从侏罗纪手感开始找起', en: 'Quite unlucky...'}
    }
    /* 加文章：先在 posts/ 里放一个 <slug>.md，再在下面照抄一条并改字段。
       首页显示前 3 篇，「更多」页显示全部；数组顺序就是显示顺序（新的放前面）。
    {
      slug: 'my-first-post',
      date: '2026.11.15',
      minutes: 4,
      tag: { zh: '随笔', en: 'Notes' },
      title: { zh: '标题', en: 'Title' },
      excerpt: { zh: '卡片上的一句话简介。', en: 'One-line summary for the card.' }
    }
    */
  ],

  /* ---------- 关于 ---------- */
  about: {
    body: {
      zh: '由Deepseek v4 Flash制作',
      en: 'Producing by Deepseek v4 Flash'
    },
    chips: [
      { zh: '数学', en: 'Mathmatics' },
      { zh: 'AI', en: 'AI' },
      { zh: '游戏', en: 'Game' }
    ]
  },

  footer: {
    note: { zh: '以星为灯，以字为舟', en: 'Stars for lamps, words for boats' },
    years: '2024 — 2026'
  },

  /* ---------- 界面上的小字（一般不用改） ---------- */
  ui: {
    scroll:        { zh: '向下滚动', en: 'Scroll' },
    readMore:      { zh: '阅读全文', en: 'Read more' },
    more:          { zh: '更多文章', en: 'All writing' },
    skip:          { zh: '跳到主要内容', en: 'Skip to content' },
    navLabel:      { zh: '主导航', en: 'Main navigation' },
    pages:         { zh: '页面导航', en: 'Slide navigation' },
    menu:          { zh: '菜单', en: 'Menu' },
    copied:        { zh: '已复制', en: 'Copied' },
    copyFail:      { zh: '复制失败，请长按选择', en: 'Copy failed — long-press to select' },

    /* ---- 「更多」页 ---- */
    archiveKicker: { zh: '文章总目', en: 'The archive' },
    archiveTitle:  { zh: '全部文章', en: 'All writing' },
    archiveSub:    { zh: '一共 {n} 篇，慢慢翻。', en: '{n} pieces so far — take your time.' },
    backHome:      { zh: '返回首页', en: 'Back home' },
    noPosts:       { zh: '还没有文章。', en: 'No posts yet.' },
    emptyPosts:    {
      zh: '这里还空着。写好第一篇 .md 并在 config.js 里登记，它就会出现在这里。',
      en: 'Nothing here yet. Write a .md file and register it in config.js, and it will show up here.'
    },
    emptyTitle:    { zh: '暂无文章', en: 'No posts yet' },
    fallbackZh:    { zh: '这篇文章还没有英文版，以下是中文原文。', en: 'No English version yet — showing the Chinese text.' },
    fallbackEn:    { zh: '这篇文章还没有中文版，以下是英文原文。', en: 'No Chinese version yet — showing the English text.' },

    /* ---- 文章页 ---- */
    backArchive:   { zh: '全部文章', en: 'All writing' },
    minRead:       { zh: '约 {n} 分钟', en: '{n} min read' },
    prev:          { zh: '上一篇', en: 'Previous' },
    next:          { zh: '下一篇', en: 'Next' },
    loading:       { zh: '正在载入文章…', en: 'Loading…' },
    loadFail:      { zh: '文章没读出来', en: 'Could not load this post' },
    loadFailHint:  {
      zh: '如果你是在浏览器里直接双击打开的 index.html，浏览器会禁止读取本地 .md 文件。在本目录执行 python -m http.server 8080，再访问 http://127.0.0.1:8080 即可。',
      en: 'If you opened index.html directly from disk, the browser blocks reading local .md files. Run python -m http.server 8080 in this folder and open http://127.0.0.1:8080 instead.'
    },
    notFound:      { zh: '找不到这篇文章', en: 'Post not found' }
  }
};
