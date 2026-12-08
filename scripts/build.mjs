import { mkdirSync, readFileSync, writeFileSync, cpSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { createHash } from 'node:crypto';
import { buildFramework, frameworkSection } from './frameworks.mjs';
import { workedExampleSection } from './examples.mjs';

const root = resolve(import.meta.dirname, '..');
const out = resolve(root, 'dist');
const read = path => readFileSync(resolve(root, path), 'utf8');
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rows = JSON.parse(read('content/charging.json'));
const styleVersion = createHash('sha256').update(read('src/assets/style.css')).digest('hex').slice(0, 10);
const links = [
  ['tdgcn', 'index.html', 'T-DGCN'],
  ['parrot', 'papers/context-parroting.html', 'Context Parroting'],
  ['charging', 'charging-horizons.html', '充电负荷预测文献']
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
  tdgcn: ['Traffic Flow Prediction Model Based on Transformer and Dynamic Graph Convolutional Networks', 'T-DGCN：历史周期与实时动态的时空联合预测。'],
  parrot: ['Context parroting: A simple but tough-to-beat baseline for foundation models in scientific machine learning', '上下文复读：检索相似历史并复制后续轨迹。'],
  charging: ['充电负荷预测文献', '充电预测论文的目标量、采样间隔与预测窗口。']
};

mkdirSync(out, { recursive: true });
cpSync(resolve(root, 'src/assets'), resolve(out, 'assets'), { recursive: true });
cpSync(resolve(root, 'content/charging.json'), resolve(out, 'charging-evidence.json'));
mkdirSync(resolve(out, 'assets/diagrams'), { recursive: true });
for (const id of ['tdgcn', 'parrot']) {
  writeFileSync(resolve(out, `assets/diagrams/${id}.svg`), buildFramework(id).svg);
}
// Keep the previously published paper URL as an alias of the first page.
const outputs = [...links, ['tdgcn', 'papers/tdgcn.html']];
for (const [id, path] of outputs) {
  const prefix = path.includes('/') ? '../' : './';
  let content = read(`src/pages/${id}.html`).replaceAll('{{ROOT}}', prefix)
    .replace('{{PAPER_ROWS}}', tableRows()).replaceAll('{{PAPER_COUNT}}', String(rows.length))
    .replace('{{FRAMEWORK}}', id === 'charging' ? '' : frameworkSection(id, prefix))
    .replace('{{WORKED_EXAMPLE}}', workedExampleSection(id));
  const nav = links.map(([key, href, label]) => `<a href="${prefix}${href}"${key === id ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  const html = `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${meta[id][1]}">
  <meta name="theme-color" content="#ffffff">
  <title>${meta[id][0]} · 文献阅读</title>
  <link rel="icon" href="${prefix}assets/favicon.svg?v=${styleVersion}" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}assets/style.css?v=${styleVersion}">
  <script type="module" src="${prefix}assets/site.mjs"></script>
</head>
<body class="page-${id}">
  <a class="skip-link" href="#main">跳到正文</a>
  <header class="site-header"><div class="header-inner">
    <a class="brand" href="${prefix}index.html"><span class="brand-mark" aria-hidden="true">阅</span><span>文献阅读</span></a>
    <nav class="main-nav" aria-label="主导航">${nav}</nav>
    <a class="repo-link" href="https://github.com/yishimengjue/literature-reading" target="_blank" rel="noopener noreferrer">GitHub <span aria-hidden="true">↗</span></a>
  </div></header>
  <main id="main" class="site-main">${content}</main>
  <footer class="site-footer"><p>核验日期：2026-12-08 · 框架图为解读重绘</p><a href="https://github.com/yishimengjue/literature-reading" target="_blank" rel="noopener noreferrer">源码与研究记录 ↗</a></footer>
</body>
</html>`;
  const target = resolve(out, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, html);
}
writeFileSync(resolve(out, '.nojekyll'), '');
console.log(`Built ${links.length} reading pages and one legacy alias with ${rows.length} paper records.`);
