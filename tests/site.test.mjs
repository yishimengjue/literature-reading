import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const pages = ['index.html', 'papers/tdgcn.html', 'papers/context-parroting.html', 'charging-horizons.html'];

test('worked examples are labeled and show concrete input-to-output steps', async () => {
  const path = resolve(root, 'scripts/examples.mjs');
  assert.ok(existsSync(path), 'Missing worked examples');
  const { createParrotExample } = await import(path);
  const example = createParrotExample(4);
  assert.equal(example.context.length, 18);
  assert.equal(example.candidates.length, 13);
  assert.deepEqual(example.query, [2.1, 5, 3.1]);
  assert.equal(example.winner.end, 3);
  assert.deepEqual(example.forecast, [4, 6, 5, 7]);
  const extended = createParrotExample(18);
  assert.deepEqual(extended.forecast.slice(0, 15), example.context.slice(3));
  assert.deepEqual(extended.forecast.slice(15), [4, 6, 5]);
  assert.throws(() => createParrotExample(0));
  for (const page of ['index.html', 'papers/context-parroting.html']) {
    const html = readFileSync(resolve(root, 'dist', page), 'utf8');
    assert.match(html, /id="example"/);
    assert.match(html, /教学示例/);
    assert.match(html, /非论文实验数据/);
    assert.match(html, /href="#example"/);
  }
  const traffic = readFileSync(resolve(root, 'dist/index.html'), 'utf8');
  assert.match(traffic, /08:15/);
  assert.match(traffic, /08:30/);
  assert.match(traffic, /09:00/);
  assert.match(traffic, /具体数值需由训练后的模型计算/);
});

test('paper frameworks show methods, outputs, evaluation and evidence boundaries', async () => {
  const modulePath = resolve(root, 'scripts/frameworks.mjs');
  assert.ok(existsSync(modulePath), 'Missing detailed framework renderer');
  const { buildFramework, euclidean } = await import(modulePath);
  assert.ok(Math.abs(euclidean([2.1, 5, 3.1], [2, 5, 3]) - Math.sqrt(0.02)) < 1e-10);
  for (const id of ['parrot', 'tdgcn']) {
    const graph = buildFramework(id);
    assert.match(graph.svg, /role="img"/);
    assert.match(graph.svg, /<title/);
    assert.match(graph.svg, /实验验证/);
    assert.match(graph.svg, /预测输出/);
    assert.ok(graph.nodes.length >= 8);
    for (const node of graph.nodes) {
      assert.ok(node.x >= 0 && node.y >= 0);
      assert.ok(node.x + node.w <= graph.width && node.y + node.h <= graph.height, node.id);
    }
    assert.ok(existsSync(resolve(root, `dist/assets/diagrams/${id}.svg`)));
  }
  const parrot = buildFramework('parrot').svg;
  for (const term of ['候选片段', '欧氏距离', '最近邻', '循环', '300', '135', 'Chronos', '0.141', '示例']) assert.ok(parrot.includes(term), term);
  const tdgcn = buildFramework('tdgcn').svg;
  for (const term of ['Transformer', '动态图卷积', '15 / 30 / 60', 'PeMSD4', 'PeMSD8', '12.9%']) assert.ok(tdgcn.includes(term), term);
  assert.ok(!tdgcn.includes('内部结构未核实'), 'Unverified structure placeholder should be removed from T-DGCN diagram');
});

test('tdgcn page includes a bilingual comparison window highlighting contributions', () => {
  const evidence = JSON.parse(readFileSync(resolve(root, 'research/contribution-quotes.json'), 'utf8'));
  for (const page of ['index.html', 'papers/tdgcn.html']) {
    const html = readFileSync(resolve(root, 'dist', page), 'utf8');
    const bilingual = html.match(/<section class="bilingual-section" id="bilingual"[\s\S]*?<\/section>/)?.[0];
    assert.ok(bilingual, `${page}: missing bilingual section`);
    assert.ok(html.indexOf('id="bilingual"') > html.indexOf('id="sources"'), 'bilingual window should be at the bottom of the page');
    const originalPane = bilingual.match(/<div class="bilingual-pane bilingual-original"[\s\S]*?<\/div>\s*<\/div>/)?.[0] || '';
    const translationPane = bilingual.match(/<div class="bilingual-pane bilingual-translation"[\s\S]*?<\/div>\s*<\/div>/)?.[0] || '';
    const originalMarks = [...originalPane.matchAll(/<mark class="contribution-highlight">([\s\S]*?)<\/mark>/g)].map(m => m[1]);
    const translationMarks = [...translationPane.matchAll(/<mark class="contribution-highlight">([\s\S]*?)<\/mark>/g)].map(m => m[1]);
    assert.deepEqual(originalMarks, evidence.papers.tdgcn.items.map(item => item.original));
    assert.deepEqual(translationMarks, evidence.papers.tdgcn.items.map(item => item.translation));
  }
});

test('frameworks are full-width, precede detailed text and expose a standalone view', () => {
  for (const page of ['index.html', 'papers/context-parroting.html']) {
    const html = readFileSync(resolve(root, 'dist', page), 'utf8');
    assert.ok(html.includes('class="paper-framework"'));
    assert.ok(html.indexOf('id="framework"') < html.indexOf('class="article-layout"'));
    assert.match(html, /class="framework-open"[^>]*href="[^\"]+\.svg"/);
    assert.match(html, /class="framework-viewport"[^>]*tabindex="0"/);
  }
});

test('the site and diagrams use the requested blue-and-white palette', () => {
  const css = readFileSync(resolve(root, 'src/assets/style.css'), 'utf8');
  assert.ok(css.includes('--paper:#ffffff'), 'The page background must be white');
  assert.ok(css.includes('--primary:#2563eb'), 'The primary accent must be blue');
  for (const file of ['src/assets/style.css', 'src/assets/favicon.svg', 'src/pages/tdgcn.html', 'src/pages/parrot.html', 'scripts/build.mjs']) {
    const source = readFileSync(resolve(root, file), 'utf8');
    assert.doesNotMatch(source, /#(?:f4f3ec|234a3f|a34d2d|fbfaf6|e7ede4|f4e9df)\b/i, file);
  }
});

test('reduced-motion preference disables smooth anchor scrolling', () => {
  const css = readFileSync(resolve(root, 'src/assets/style.css'), 'utf8');
  assert.match(css, /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{\s*html\s*\{\s*scroll-behavior:\s*auto/);
});

test('build preserves all public entry URLs', () => {
  for (const page of pages) {
    assert.ok(existsSync(resolve(root, 'dist', page)), `Missing built page: ${page}`);
    const html = readFileSync(resolve(root, 'dist', page), 'utf8');
    assert.match(html, /<html lang="zh-CN">/);
    assert.match(html, /<meta name="viewport"/);
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1);
    assert.match(html, /<main id="main"/);
    assert.doesNotMatch(html, /\{\{[A-Z_]+\}\}|TODO|TBD/);
  }
});

test('the first paper replaces the overview and titles identify the papers', () => {
  const titles = {
    'index.html': 'Traffic Flow Prediction Model Based on Transformer and Dynamic Graph Convolutional Networks',
    'papers/tdgcn.html': 'Traffic Flow Prediction Model Based on Transformer and Dynamic Graph Convolutional Networks',
    'papers/context-parroting.html': 'Context parroting: A simple but tough-to-beat baseline for foundation models in scientific machine learning',
    'charging-horizons.html': '充电负荷预测文献'
  };
  for (const [page, title] of Object.entries(titles)) {
    const html = readFileSync(resolve(root, 'dist', page), 'utf8');
    const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]+>/g, '');
    assert.equal(heading, title);
    const nav = html.match(/<nav class="main-nav"[^>]*>([\s\S]*?)<\/nav>/)?.[1];
    assert.equal((nav.match(/<a /g) || []).length, 3);
    const text = html.replace(/<[^>]+>/g, '');
    assert.doesNotMatch(text, /概览|阅读目录|少一点术语|先别只数|[？?]/);
  }
});

test('contribution sections pair source quotations with labeled Chinese translations', () => {
  const evidence = JSON.parse(readFileSync(resolve(root, 'research/contribution-quotes.json'), 'utf8'));
  for (const name of ['tdgcn', 'parrot']) {
    const html = readFileSync(resolve(root, `src/pages/${name}.html`), 'utf8');
    const section = html.match(/<section class="reading-section" id="contribution">([\s\S]*?)<\/section>/)?.[1];
    assert.equal((section.match(/class="source-quote"/g) || []).length, 3);
    assert.equal((section.match(/class="quote-translation"/g) || []).length, 3);
    assert.doesNotMatch(section, /评价：|class="takeaway"|class="formula"/);
    assert.match(section, /本站翻译/);
    assert.match(section, /creativecommons.org/);
    const originals = [...section.matchAll(/<blockquote class="source-quote"[^>]*>([\s\S]*?)<\/blockquote>/g)].map(m => m[1]);
    assert.deepEqual(originals, evidence.papers[name].items.map(item => item.original));
    for (const item of evidence.papers[name].items) assert.ok(section.includes(item.translation));
  }
});

test('relative links and assets resolve under a project Pages prefix', () => {
  for (const page of pages) {
    const path = resolve(root, 'dist', page);
    assert.ok(existsSync(path));
    const html = readFileSync(path, 'utf8');
    for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|data:|#)/.test(target)) continue;
      assert.ok(!target.startsWith('/'), `Root-absolute link: ${target}`);
      assert.ok(existsSync(resolve(dirname(path), target.split(/[?#]/)[0])), `${page}: ${target}`);
    }
  }
});

test('charging papers have unique identities and directly quoted horizon evidence', () => {
  const path = resolve(root, 'content/charging.json');
  assert.ok(existsSync(path), 'Missing verified charging paper dataset');
  const rows = JSON.parse(readFileSync(path, 'utf8'));
  assert.ok(rows.length >= 8);
  assert.equal(new Set(rows.map(r => r.id)).size, rows.length);
  for (const row of rows) {
    for (const key of ['id', 'title', 'year', 'url', 'target', 'sampling', 'history', 'horizon', 'category', 'quote', 'locator', 'evidenceUrl']) {
      assert.ok(row[key], `${row.id}: missing ${key}`);
    }
    assert.match(row.url, /^https:\/\//);
    assert.ok(row.quote.length > 20);
    assert.ok(row.category.split(' ').every(c => ['intraday', 'dayahead', 'multiday'].includes(c)));
  }
});

test('horizon conversion and filtering use actual forecast length, not dataset duration', async () => {
  const path = resolve(root, 'src/assets/filters.mjs');
  assert.ok(existsSync(path), 'Missing filter implementation');
  const { horizonHours, matchesPaper } = await import(path);
  assert.equal(horizonHours(96, 15), 24);
  assert.equal(horizonHours(24, 60), 24);
  assert.equal(horizonHours(672, 15), 168);
  assert.equal(horizonHours(null, 15), null);
  assert.equal(horizonHours(0, 15), null);
  assert.equal(horizonHours(1.5, 15), null);
  assert.equal(matchesPaper({ category: 'dayahead', search: 'LSTM 充电 功率' }, 'dayahead', 'lstm'), true);
  assert.equal(matchesPaper({ category: 'dayahead', search: 'LSTM 充电 功率' }, 'intraday', ''), false);
  assert.equal(matchesPaper({ category: 'dayahead', search: 'LSTM 充电 功率' }, 'all', '不存在'), false);
  assert.equal(matchesPaper({ category: 'intraday dayahead', search: 'DiffPLF' }, 'dayahead', ''), true);
});
