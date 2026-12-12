# Xiaoyuyua's Blog · 暗黑星空个人博客

纯静态的个人博客：Canvas 星空 + 流星、宋体居中大标题、整屏翻页、中英切换、Markdown 文章、两列文章总目。
无框架、无构建、无依赖。

| 首页 | 全部文章 |
| --- | --- |
| ![中文首屏](preview/home-zh.png) | ![全部文章](preview/archive.png) |

![文章页](preview/article.png)

---

## 一、怎么打开

**首页**：双击 `index.html` 就能看。
**文章页**：必须用本地服务器打开，否则浏览器会禁止读取 `.md` 文件。

最省事的办法：双击 **`start-server.cmd`**，它会自动起服务并打开 `http://127.0.0.1:8080`。
等价的手动命令：

```powershell
# 在本目录执行
python -m http.server 8080
# 然后访问 http://127.0.0.1:8080
```

> 如果直接双击 `index.html` 再点文章，文章页会显示一段提示，告诉你需要起服务器——这是浏览器的安全限制，不是代码坏了。
> 部署到 GitHub Pages / Vercel 等线上环境后没有这个问题。

---

## 二、页面结构

| 文件 | 作用 |
| --- | --- |
| `index.html` | 首页（三屏翻页：首页 / 文章 / 关于） |
| `posts.html` | 「更多文章」页，最多两列排布所有文章简介 |
| `post.html` | 文章正文页，读取 `posts/<slug>.md` 并渲染 |
| `assets/js/config.js` | **内容配置**：站名、导航、联系方式、文章列表、界面文案 |
| `assets/js/app.js` | 首页逻辑：翻页、中英切换、图标联系方式 |
| `assets/js/subpage.js` | 子页面逻辑：文章总目、文章加载、上下篇、进度条 |
| `assets/js/markdown.js` | 自写的极简 Markdown 渲染器 |
| `assets/js/starfield.js` | 星空 Canvas |
| `posts/*.md` | 文章正文，一篇一个文件 |
| `start-server.cmd` | Windows 一键起本地服务器 |

---

## 三、改文字 / 联系方式

只改 `assets/js/config.js`，所有文案都是 `{ zh: '中文', en: 'English' }`：

| 想改什么 | 改哪里 |
| --- | --- |
| 首屏大标题 | `hero.title`，`\n` 换行 |
| 标题下的一句话 | `hero.sub` |
| 联系方式 | `contacts` 数组（图标 + 主题配色：邮箱 / GitHub / 微信 / QQ / X） |
| 站名、标签页标题 | `brand`、`meta.title` |
| 导航项 | `nav` |
| 关于正文 | `about.body`，空一行分段 |
| 页脚 | `footer` |

联系方式显示成一排图标，每个平台一种主题色：

```js
{ icon: 'wechat', label: { zh: '微信', en: 'WeChat' }, value: 'fishermyname', href: '', color: '79,208,138' }
```

- `icon`：`mail` / `github` / `wechat` / `qq` / `x`；
- `color`：图标颜色，写成 `"R,G,B"`，用在描边、悬停光晕和提示框上；
- `href` 有值 → 点击跳转（外部链接新窗口打开）；
- `href` 留空 → 变成复制按钮，点一下把 `value` 复制到剪贴板，并弹出「已复制」提示；
- 鼠标悬停（键盘 Tab 聚焦）会显示「平台 · 账号」的小提示，手机上则直接看复制提示。

---

## 四、写一篇新文章

目前 `posts/` 是空的，首页文章区显示「暂无文章」，这是正常状态。加文章一共三步。

### 第 1 步：在 `posts/` 里放一个 `.md`

文件名就是地址里用的 slug，只能用小写字母、数字和连字符，比如：

```
posts/my-first-night.md
```

正文直接写 Markdown：标题（`##`/`###`）、加粗、斜体、行内代码、代码块、引用、列表、图片、链接、分割线。
不支持表格和嵌套列表。文件第一行不用写标题——标题在 `config.js` 里配。

### 第 2 步：在 `config.js` 里登记

打开 `assets/js/config.js`，找到 `posts: [` 这一段，把注释里的模板复制出来改成你自己的：

```js
posts: [
  {
    slug: 'my-first-night',          // 必须和文件名一致（不含 .md）
    date: '2026.11.20',
    minutes: 4,                       // 预计阅读时长，可省略（会按字数估算）
    tag: { zh: '随笔', en: 'Notes' },
    title: { zh: '我的第一个夜晚', en: 'My first night' },
    excerpt: { zh: '卡片上显示的一句话简介。', en: 'One-line summary for the card.' }
  }
],
```

字段说明：

| 字段 | 作用 |
| --- | --- |
| `slug` | 对应 `posts/<slug>.md`，填错就会出现「找不到这篇文章」 |
| `date` | 显示在卡片和文章页，格式随意，建议 `2026.11.20` |
| `minutes` | 阅读时长；不写就按正文自动估算 |
| `tag` | 卡片右上角的小标签 |
| `title` | 卡片和文章页的标题 |
| `excerpt` | 「更多文章」列表里的简介，建议 1–2 句 |

### 第 3 步：发布

```bash
python tools/deploy.py
```

脚本会自动把资源版本号（`?v=`）更新成当前时间，所以你不用手动改缓存；`.md` 现在是 `no-cache`，改完刷新就能看到。

### 显示规则

- 首页「文章」区块：按数组顺序取**前 3 篇**；
- 「更多文章」页：显示**全部**，按数组顺序；
- 顺序 = 数组顺序，最新的放最前面；
- 一篇文章都没有时，首页和总目页都会显示「暂无文章」的空状态，不会留一片空白。

---

## 五、「更多文章」列表

首页「文章」区块右下角有 **更多文章 →**，点进去是 `posts.html`：

- **横向最多两列**，纵向可以一直排下去（宽屏 2 列 → 手机 1 列）；
- 每格：编号、标签、标题、简介、日期 + 阅读时长；
- 整格可点，进对应文章。

所有卡片**尺寸完全一致**（固定高度，标题最多 2 行、简介最多 3 行，超出省略），所以条目再多也是一样的方块，不会有的高有的矮。

想展示更多或更少，就是往 `config.js` 的 `posts` 里加 / 删条目，列表会自动往下排。

---

## 六、文章页有什么

- 从 `posts.html` 或首页卡片点进去，地址形如 `post.html?p=my-first-night&lang=zh`；
- 顶部有阅读进度条；
- 标题下方显示标签、日期、阅读时长；
- 正文按 Markdown 渲染，中英文混排会自动调整换行空格；
- 底部有「上一篇 / 下一篇」，按 `posts` 数组顺序；
- 文章不存在时给一个「找不到这篇文章」的提示，不会白屏。

---

## 七、中英切换

- 右上角 `中 / EN`，选择会被记住；
- 链接也可以直接带语言：`?lang=en`；
- 首页、总目页、文章页的界面文案、标题、导航都会同步切换；
- **文章正文不翻译**（一篇 md 就是一份内容），但标题、标签、简介、界面都取自 `config.js` 的双语字段。

---

## 八、整屏翻页（PPT 模式）

首页是三页的整屏翻页：

| 操作 | 效果 |
| --- | --- |
| 滚轮 / 触控板 | 一次一页 |
| `↑` `↓` `←` `→`、`PageUp` `PageDown`、空格 | 上一页 / 下一页 |
| `Home` / `End` | 第一页 / 最后一页 |
| 右侧圆点 | 点哪页去哪页；左下角 `01 / 03` 是页码 |
| 手机上下滑 | 松手后自动吸到最近一页 |

**安全阀**：页面加载时会逐页量高度，只要有一页装不下一屏（窗口太矮、浏览器放大、加了长内容），就会自动关掉翻页、退回普通滚动，不会把内容切掉。

**手机端（触屏 / 窄屏 ≤860px）走另一套**：不做 JS 整屏翻页，改成原生滚动 + `scroll-snap` 的「接近吸附」，手指怎么滑都不会被动画拽回去；桌面端的滚轮/键盘翻页不受影响。

想彻底关掉翻页：把 `app.js` 里 `document.documentElement.classList.toggle('snap', snapOn);` 这一行删掉即可。

---

## 九、想调样式

`assets/css/style.css` 顶部变量区：

```css
:root {
  --bg: #04050c;        /* 背景底色 */
  --ink: #eeecf7;       /* 正文颜色 */
  --accent: #aebcff;    /* 高亮蓝 */
  --gold: #f2d9a6;      /* 星芒金 */
  --serif: "SimSun", "宋体", "Songti SC", "STSong", ...;  /* 宋体字体栈 */
}
```

- 换字体：改 `--serif`；
- 星空密度：`assets/js/starfield.js` 里的 `/ 3900`（数值越小星星越多）；
- 文章正文排版：`.prose` 相关规则；
- 两列宽度 / 卡片高度：`.archive-grid` 的 `repeat(2, …)` 与 `.arc-card` 的 `height`。

---

## 十、部署

**当前线上地址：<https://ourcraft.xyz/>**（`www.ourcraft.xyz` 同样可用，Let's Encrypt 证书自动续期）

服务器：Nginx 静态站点，目录 `/var/www/blog`；HTTP 会自动跳转到 HTTPS。`http://154.219.117.60/` 也能打开（只走 HTTP）。

改完内容后更新线上：

```bash
python tools/deploy.py
# 密码从环境变量 BLOG_SSH_PASS 读取，没设置会提示输入
```

也可以部署到别处：

- **GitHub Pages**：推到仓库，Settings → Pages 选分支根目录；
- **Vercel / Netlify / Cloudflare Pages**：拖文件夹即可，无需构建命令；
- **自己的服务器**：把 `index.html`、`posts.html`、`post.html`、`assets/`、`posts/` 丢进站点目录。

线上通过 HTTP 提供，`.md` 能正常读取，不需要 `start-server.cmd`。

---

## 十一、已知限制

- 页面内容由 JS 渲染，禁用 JS 只看到提示；
- 文章正文必须通过 HTTP 读取（`file://` 会给出明确提示），这是浏览器安全策略；
- Markdown 渲染器是自己写的，不支持表格、嵌套列表、脚注、公式；
- 宋体是 Windows 自带字体，macOS / Linux 会回退到 Songti SC / Noto Serif SC；
- 翻页模式下滚轮是一滚一页；某页装不下一屏时自动退回普通滚动；
- 手机端会自动降级：星星约 1/3、像素比上限 1.5、约 30fps、无流星/光晕、滚动时暂停，文章页与总目页只画一张静态星空；同时关闭 `backdrop-filter`、噪点层和多重文字光晕。
- 静态资源带 `?v=` 版本号；改了 CSS/JS 后要同步改版本号（现在是 `20261115a`），否则手机可能还在用旧缓存。
