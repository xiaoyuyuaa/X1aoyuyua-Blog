/* =====================================================================
   极简 Markdown 渲染器（零依赖，够写博客用）
   ---------------------------------------------------------------------
   支持：标题 #~######、段落、**粗体**、*斜体*、~~删除线~~、
        行内 `代码`、```代码块```、[链接](url)、![图片](src)、
        > 引用、- / 1. 列表、--- 分割线
   不支持：表格、嵌套列表、脚注、数学公式
   ===================================================================== */
(function () {
  'use strict';

  var ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return ESC_MAP[c]; });
  }

  function isCJK(ch) {
    return /[\u2e80-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch);
  }

  /* 把多行合成一段：中文之间不插空格，英文之间插空格 */
  function joinProse(lines) {
    var out = '';
    for (var i = 0; i < lines.length; i++) {
      var line = lines[i].trim();
      if (!line) continue;
      if (!out) { out = line; continue; }
      var a = out.slice(-1);
      var b = line.charAt(0);
      out += (isCJK(a) || isCJK(b)) ? '' : ' ';
      out += line;
    }
    return out;
  }

  /* 图片地址：相对路径按文章目录 posts/ 解析 */
  function assetSrc(src) {
    var v = String(src || '').trim();
    if (!v) return '';
    if (/^(?:https?:)?\/\//i.test(v)) return v;
    if (/^data:/i.test(v) || v.charAt(0) === '/') return v;
    v = v.replace(/^\.\//, '');
    if (/^posts\//.test(v) || /^\.\.\//.test(v)) return v;
    return 'posts/' + v;
  }

  function getAttr(attrs, name) {
    var m = String(attrs).match(new RegExp(name + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i'));
    if (!m) return '';
    if (m[1] !== undefined) return m[1];
    if (m[2] !== undefined) return m[2];
    return m[3] || '';
  }

  /* 只还原 <img>，并且只保留 src / alt / width / height */
  function rawImg(attrs) {
    var src = assetSrc(getAttr(attrs, 'src'));
    if (!src) return '';
    var out = '<img src="' + esc(src) + '" alt="' + esc(getAttr(attrs, 'alt')) + '"';
    var w = getAttr(attrs, 'width').replace(/[^0-9]/g, '');
    var h = getAttr(attrs, 'height').replace(/[^0-9]/g, '');
    if (w) out += ' width="' + w + '"';
    if (h) out += ' height="' + h + '"';
    return out + ' loading="lazy" />';
  }

  function inline(text) {
    var s = String(text);
    var codes = [];
    var raws = [];

    /* 先抽出行内代码，免得里面的 * 被当成强调 */
    s = s.replace(/`([^`]+)`/g, function (_, code) {
      codes.push(code);
      return '\u0000' + (codes.length - 1) + '\u0000';
    });

    /* 原生 <img> 也先挖出来，转义之后再按白名单还原 */
    s = s.replace(/<img\s+([^>]*?)\/?>/gi, function (_, attrs) {
      raws.push(attrs);
      return '\u0001' + (raws.length - 1) + '\u0001';
    });

    s = esc(s);

    /* 图片（Markdown 语法，相对路径同样按 posts/ 解析） */
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, function (_, alt, src) {
      return '<img src="' + assetSrc(src) + '" alt="' + alt + '" loading="lazy" />';
    });

    /* 链接 */
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, label, href) {
      var ext = /^https?:/i.test(href);
      return '<a href="' + href + '"' +
        (ext ? ' target="_blank" rel="noopener noreferrer"' : '') +
        '>' + label + '</a>';
    });

    /* 粗体 / 斜体 / 删除线 */
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');

    /* 放回原生 <img> */
    s = s.replace(/\u0001(\d+)\u0001/g, function (_, n) {
      return rawImg(raws[Number(n)] || '');
    });

    /* 放回行内代码 */
    s = s.replace(/\u0000(\d+)\u0000/g, function (_, n) {
      return '<code>' + esc(codes[Number(n)] || '') + '</code>';
    });

    return s;
  }

  function render(src) {
    var lines = String(src || '').replace(/\r\n?/g, '\n').split('\n');
    var out = [];
    var i = 0;
    var para = [];

    function flush() {
      if (!para.length) return;
      var text = joinProse(para);
      para = [];
      if (text) out.push('<p>' + inline(text) + '</p>');
    }

    while (i < lines.length) {
      var line = lines[i];

      /* 空行 */
      if (!line.trim()) { flush(); i++; continue; }

      /* 代码块 */
      var fence = line.match(/^```([\w-]*)\s*$/);
      if (fence) {
        flush();
        var lang = fence[1] || '';
        var buf = [];
        i++;
        while (i < lines.length && !/^```\s*$/.test(lines[i])) {
          buf.push(lines[i]);
          i++;
        }
        i++; // 跳过收尾的 ```
        out.push('<pre><code' +
          (lang ? ' class="language-' + esc(lang) + '"' : '') +
          '>' + esc(buf.join('\n')) + '</code></pre>');
        continue;
      }

      /* 标题 */
      var heading = line.match(/^(#{1,6})\s+(.*)$/);
      if (heading) {
        flush();
        var level = heading[1].length;
        out.push('<h' + level + '>' + inline(heading[2].trim()) + '</h' + level + '>');
        i++;
        continue;
      }

      /* 分割线 */
      if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
        flush();
        out.push('<hr />');
        i++;
        continue;
      }

      /* 引用 */
      if (/^\s*>\s?/.test(line)) {
        flush();
        var quote = [];
        while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
          quote.push(lines[i].replace(/^\s*>\s?/, ''));
          i++;
        }
        out.push('<blockquote><p>' + inline(joinProse(quote)) + '</p></blockquote>');
        continue;
      }

      /* 列表（支持一层） */
      var item = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
      if (item) {
        flush();
        var ordered = /\d+\./.test(item[2]);
        var items = [];
        while (i < lines.length) {
          var m = lines[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
          if (!m) break;
          items.push(inline(m[3].trim()));
          i++;
        }
        var tag = ordered ? 'ol' : 'ul';
        out.push('<' + tag + '>' + items.map(function (t) {
          return '<li>' + t + '</li>';
        }).join('') + '</' + tag + '>');
        continue;
      }

      para.push(line);
      i++;
    }

    flush();
    return out.join('\n');
  }

  /* 粗略估算阅读时长：中文按 350 字/分钟，英文按 200 词/分钟 */
  function readingMinutes(src) {
    var text = String(src || '');
    var cjk = (text.match(/[\u3400-\u9fff]/g) || []).length;
    var words = (text.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9'’-]+/g) || []).length;
    return Math.max(1, Math.round(cjk / 350 + words / 200));
  }

  window.MD = { render: render, readingMinutes: readingMinutes };
})();
