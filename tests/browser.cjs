const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { createServer } = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../dist');
const screenshotDir = path.resolve(__dirname, '../test-results');
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.mjs': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json' };

(async () => {
  fs.mkdirSync(screenshotDir, { recursive: true });
  const server = createServer((req, res) => {
    const relative = decodeURIComponent(req.url.split('?')[0]).replace(/^\/literature-reading\//, '').replace(/^\//, '') || 'index.html';
    const file = path.resolve(root, relative);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) { res.writeHead(404); res.end('Not found'); return; }
    res.setHeader('Content-Type', types[path.extname(file)] || 'application/octet-stream');
    res.end(fs.readFileSync(file));
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const base = process.env.SITE_URL || `http://127.0.0.1:${server.address().port}/literature-reading/`;
  const browser = await chromium.launch({ headless: true, ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}) });
  try {
    for (const [name, viewport] of [['desktop', { width: 1440, height: 1000 }], ['mobile', { width: 390, height: 844 }]]) {
      const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      for (const target of ['index.html', 'papers/tdgcn.html', 'papers/context-parroting.html', 'charging-horizons.html']) {
        const response = await page.goto(base + target, { waitUntil: 'networkidle' });
        assert.equal(response.status(), 200, target);
        assert.equal(await page.locator('h1').count(), 1);
        assert.equal(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), 'auto');
        assert.equal(await page.evaluate(() => getComputedStyle(document.body).backgroundColor), 'rgb(255, 255, 255)');
        assert.equal(await page.locator('h1').evaluate(el => getComputedStyle(el).color), 'rgb(37, 99, 235)');
        assert.equal(await page.locator('nav.main-nav a').count(), 3);
        assert.doesNotMatch(await page.locator('main').innerText(), /[？?]|阅读目录|概览/);
        assert.equal(await page.locator('nav.main-nav [aria-current="page"]').count(), 1);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name} overflow: ${target}`);
        assert.equal(await page.locator('main').innerText().then(t => t.includes('{{')), false);
        await page.screenshot({ path: path.join(screenshotDir, `${name}-${path.basename(target, '.html')}.png`), fullPage: true });
        if (!target.includes('charging-horizons')) {
          assert.equal(await page.locator('#example').count(), 1);
          assert.match(await page.locator('#example').innerText(), /教学示例 · 非论文实验数据/);
          await page.locator('.framework-figure a[href="#example"]').click();
          const anchorBounds = await page.evaluate(() => ({
            headingTop: document.querySelector('#example h2').getBoundingClientRect().top,
            headerBottom: document.querySelector('.site-header').getBoundingClientRect().bottom,
          }));
          assert.ok(anchorBounds.headingTop >= anchorBounds.headerBottom, `${name} example heading hidden by header: ${target}`);
          await page.locator('#example').screenshot({
            path: path.join(screenshotDir, `${name}-${path.basename(target, '.html')}-example.png`),
            style: '.site-header { visibility: hidden !important; }',
          });
          if (target.includes('parroting')) {
            assert.equal(await page.locator('.sample-point').count(), 18);
            assert.equal(await page.locator('.sample-match').count(), 3);
            assert.equal(await page.locator('.sample-copy').count(), 4);
            assert.equal(await page.locator('.sample-query').count(), 3);
            assert.equal(await page.locator('.example-output strong').innerText(), '[4, 6, 5, 7]');
            await page.getByText('预测18点时的循环复制', { exact: true }).click();
            assert.ok(await page.locator('.numeric-array').isVisible());
            assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          }
          assert.equal(await page.locator('#contribution .source-quote').count(), 3);
          assert.equal(await page.locator('#contribution .quote-translation').count(), 3);
          assert.equal(await page.locator('.paper-framework .paper-map').count(), 1);
          const overflow = await page.locator('.paper-map').evaluate(svg => {
            const bounds = svg.viewBox.baseVal;
            return [...svg.querySelectorAll('text')].flatMap(text => {
              const box = text.getBBox();
              if (box.x < 0 || box.y < 0 || box.x + box.width > bounds.width || box.y + box.height > bounds.height) return [text.textContent];
              const node = text.closest('.node');
              if (!node) return [];
              const card = node.querySelector('rect');
              const right = +card.getAttribute('x') + +card.getAttribute('width');
              const bottom = +card.getAttribute('y') + +card.getAttribute('height');
              return box.x + box.width > right - 6 || box.y + box.height > bottom - 4 ? [text.textContent] : [];
            });
          });
          assert.deepEqual(overflow, [], `${name} diagram text overflow: ${target}`);
          await page.locator('.framework-figure').screenshot({ path: path.join(screenshotDir, `${name}-${path.basename(target, '.html')}-framework.png`) });
          const source = await page.locator('.framework-open').getAttribute('href');
          const svgResponse = await context.request.get(new URL(source, page.url()).href);
          assert.equal(svgResponse.status(), 200);
          assert.match(await svgResponse.text(), /<svg[^>]*class="paper-map"/);
          if (target === 'index.html' || target === 'papers/tdgcn.html') {
            assert.equal(await page.locator('#bilingual .bilingual-original mark.contribution-highlight').count(), 3);
            assert.equal(await page.locator('#bilingual .bilingual-translation mark.contribution-highlight').count(), 3);
            await page.locator('#bilingual').screenshot({
              path: path.join(screenshotDir, `${name}-${path.basename(target, '.html')}-bilingual.png`),
              style: '.site-header { visibility: hidden !important; }',
            });
          }
        }
      }
      const records = JSON.parse(fs.readFileSync(path.join(root, 'charging-evidence.json'), 'utf8'));
      assert.equal(await page.locator('tbody tr:visible').count(), records.length);
      await page.locator('[data-filter="multiday"]').click();
      const count = records.filter(r => r.category.split(' ').includes('multiday')).length;
      assert.equal(await page.locator('tbody tr:visible').count(), count);
      await page.locator('[data-filter="all"]').click();
      await page.locator('#paper-search').fill('diffplf');
      assert.equal(await page.locator('tbody tr:visible').count(), 1);
      await page.locator('tbody tr:visible summary').click();
      assert.ok(await page.locator('tbody tr:visible blockquote').isVisible());
      await page.locator('#paper-search').fill('no-such-paper-abcdef');
      assert.ok(await page.locator('#empty-state').isVisible());
      await page.locator('#clear-filters').click();
      assert.equal(await page.locator('tbody tr:visible').count(), records.length);
      assert.equal(errors.length, 0, errors.join('\n'));
      await context.close();
      console.log(`${name}: 4 pages, navigation, overflow, details, search and filter verified.`);
    }
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto(base + 'charging-horizons.html');
    assert.equal(await page.locator('tbody tr').count(), JSON.parse(fs.readFileSync(path.join(root, 'charging-evidence.json'))).length);
    await context.close();
    console.log('No-JavaScript reading verified.');
  } finally {
    await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
