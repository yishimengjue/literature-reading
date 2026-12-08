import { mkdirSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'dist');
const read = path => readFileSync(resolve(root, path), 'utf8');
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rows = JSON.parse(read('content/charging.json'));
const styleVersion = createHash('sha256').update(read('src/assets/style.css')).digest('hex').slice(0, 10);
const links = [
  ['home', 'index.html', '概览'],
  ['tdgcn', 'papers/tdgcn.html', '01 / 交通流预测'],
  ['parrot', 'papers/context-parroting.html', '02 / 上下文复读'],
  ['charging', 'charging-horizons.html', '03 / 充电负荷文献']
];

function tableRows() {
  return rows.map((r, i) => `<tr data-category="${escape(r.category)}" data-search="${escape([r.title, r.year, r.target, r.method || '', r.horizon].join(' '))}">
    <td class="paper-cell"><span class="row-number">${String(i + 1).padStart(2, '0')} / ${r.year}</span><a class="paper-title" href="${escape(r.url)}" target="_blank" rel="noopener noreferrer">${escape(r.title)} <span aria-hidden="true">↗</span></a><span class="paper-method">${escape(r.method || '')}</span></td>
    <td><strong class="horizon-value">${escape(r.horizon)}</strong><span class="cell-note">${escape(r.steps || '原文未明确步数')}</span></td>
    <td>${escape(r.sampling)}<span class="cell-note">历史：${escape(r.history)}</span></td>
    <td>${escape(r.target)}${r.note ? `<span class="cell-note">${escape(r.note)}</span>` : ''}</td>
    <td class="evidence-cell"><details><summary>查看依据</summary><p class="evidence-level">${escape(r.level || '原文核验')}</p><blockquote lang="en">${escape(r.quote)}</blockquote><p>${escape(r.locator)}</p><a href="${escape(r.evidenceUrl)}" target="_blank" rel="noopener noreferrer">打开证据来源 ↗</a></details></td>
  </tr>`).join('\n');
}

const meta = {
  home: ['文献阅读', '从方法到证据，读懂预测论文。'],
  tdgcn: ['T-DGCN：交通流预测', '周期历史、时间依赖与动态空间关系如何共同预测交通流。'],
  parrot: ['Context Parroting：上下文复读', '为什么复制一段历史，能成为基础模型难以击败的预测基线。'],
  charging: ['充电负荷预测：预测多久？', '逐篇核对电动汽车充电预测论文的采样间隔、预测窗口与原文证据。']
};

mkdirSync(out, { recursive: true });
cpSync(resolve(root, 'src/assets'), resolve(out, 'assets'), { recursive: true });
cpSync(resolve(root, 'content/charging.json'), resolve(out, 'charging-evidence.json'));
for (const [id, path] of links) {
  const prefix = path.includes('/') ? '../' : './';
  let content = read(`src/pages/${id}.html`).replaceAll('{{ROOT}}', prefix)
    .replace('{{PAPER_ROWS}}', tableRows()).replaceAll('{{PAPER_COUNT}}', String(rows.length));
  const nav = links.map(([key, href, label]) => `<a href="${prefix}${href}"${key === id ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${meta[id][1]}">
  <meta name="theme-color" content="#ffffff">
  <title>${meta[id][0]}${id === 'home' ? '' : ' · 文献阅读'}</title>
  <link rel="icon" href="${prefix}assets/favicon.svg?v=${styleVersion}" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}assets/style.css?v=${styleVersion}">
  <script type="module" src="${prefix}assets/site.mjs"></script>
</head>
<body class="page-${id}">
  <a class="skip-link" href="#main">跳到正文</a>
  <header class="site-header"><div class="header-inner">
    <a class="brand" href="${prefix}index.html"><span class="brand-mark" aria-hidden="true">阅</span><span>文献阅读<small>READING NOTES</small></span></a>
    <nav class="main-nav" aria-label="主导航">${nav}</nav>
    <a class="repo-link" href="https://github.com/yishimengjue/literature-reading" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
  </div></header>
  <main id="main" class="site-main">${content}</main>
  <footer class="site-footer"><div><a href="${prefix}index.html">文献阅读</a><span>少一点术语，多一点理解。</span></div><p>核验于 2026.12.08 · 独立阅读笔记，非作者官方网站<br>框架图为解读重绘；事实、解读与证据范围分开标注。</p><a href="https://github.com/yishimengjue/literature-reading" target="_blank" rel="noopener noreferrer">源码与研究记录 ↗</a></footer>
</body>
</html>`;
  const target = resolve(out, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
}
writeFileSync(resolve(out, '.nojekyll'), '');
console.log(`Built ${links.length} pages with ${rows.length} verified paper records into dist/.`);
