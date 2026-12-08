import { euclidean } from './frameworks.mjs';

export function createParrotExample(horizon = 4) {
  if (!Number.isInteger(horizon) || horizon < 1 || horizon > 300) throw new Error('Invalid example horizon');
  const context = [2, 5, 3, 4, 6, 5, 7, 1, 1, 2, 3, 4, 2, 6, 4, 2.1, 5, 3.1];
  const dimension = 3;
  const query = context.slice(-dimension);
  const candidates = [];
  // end is exclusive in JS and equals the motif's one-based final index.
  for (let end = dimension; end <= context.length - dimension; end++) {
    const motif = context.slice(end - dimension, end);
    candidates.push({ end, motif, distance: euclidean(motif, query) });
  }
  const winner = candidates.reduce((best, candidate) => candidate.distance < best.distance ? candidate : best);
  const continuation = context.slice(winner.end);
  const forecast = Array.from({ length: horizon }, (_, i) => continuation[i % continuation.length]);
  return { context, dimension, query, candidates, winner, continuation, forecast };
}

const numbers = values => `[${values.join(', ')}]`;

function parrotExample() {
  const e = createParrotExample();
  const longer = createParrotExample(18);
  const shown = [3, 10, 13].map(end => e.candidates.find(candidate => candidate.end === end));
  const history = e.context.map((value, i) => {
    const type = i < 3 ? ' sample-match' : i < 7 ? ' sample-copy' : i >= 15 ? ' sample-query' : '';
    return `<li class="sample-point${type}" aria-label="第${i + 1}点：${value}"><span class="sample-index">${i + 1}</span><strong>${value}</strong></li>`;
  }).join('');
  const rows = shown.map((candidate, i) => `<tr${candidate === e.winner ? ' class="example-winner"' : ''}><td>${['A', 'B', 'C'][i]} · 第${candidate.end - 2}–${candidate.end}点</td><td><code>${numbers(candidate.motif)}</code></td><td>${candidate.distance.toFixed(3)}${candidate === e.winner ? ' · 最小' : ''}</td></tr>`).join('');
  return `<section class="reading-section worked-example" id="example">
    <div class="section-heading"><h2>数值示例</h2><span class="example-badge">教学示例 · 非论文实验数据</span></div>
    <p class="body-copy">给定18个历史点，每次比较3点，预测未来4点：L=18，D=3，H=4。</p>
    <ol class="sample-sequence" aria-label="18个历史数据点">${history}</ol>
    <div class="sample-legend"><span><i class="legend-match"></i>历史匹配片段</span><span><i class="legend-copy"></i>将被复制的后续</span><span><i class="legend-query"></i>末尾查询片段</span></div>
    <div class="example-step"><h3><span>1</span>取末尾3点作为查询</h3><p>第16–18点构成 <code>q = ${numbers(e.query)}</code>。候选片段仅从第1–15点中提取，不能把查询本身当作匹配结果。</p></div>
    <div class="example-step"><h3><span>2</span>比较距离，选择最近邻</h3><p>实际比较${e.candidates.length}个候选，表中展示3个。</p>
      <table class="comparison"><thead><tr><th scope="col">候选位置</th><th scope="col">片段数值</th><th scope="col">欧氏距离</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="example-calculation">A 的距离：<code>√((2−2.1)² + (5−5)² + (3−3.1)²) ≈ 0.141</code>。</p>
    </div>
    <div class="example-step"><h3><span>3</span>复制匹配片段之后的4点</h3><p>A 在第3点结束，因此从第4点开始复制，不复制 A 本身。</p><div class="example-output"><span>预测输出</span><strong><code>${numbers(e.forecast)}</code></strong><small>对应历史第4–7点，不是未来真实观测。</small></div></div>
    <details class="detail-block"><summary>预测18点时的循环复制</summary><div class="detail-body"><p>匹配后的历史后续共有15点。H=18时，先复制这15点，再重复开头3点 <code>[4, 6, 5]</code>。</p><p><code class="numeric-array">${numbers(longer.forecast)}</code></p></div></details>
  </section>`;
}

function trafficExample() {
  return `<section class="reading-section worked-example" id="example">
    <div class="section-heading"><h2>交通场景示例</h2><span class="example-badge">教学示例 · 非论文实验数据</span></div>
    <p class="body-copy">当前时刻为08:00，目标是预测路段B的交通流。示例假设A位于B上游，C为另一支路；每5分钟统计一次车流，单位为辆/5分钟。</p>
    <p class="example-scope">数值、采样间隔和道路关系均为教学假设，不代表论文的数据配置或动态图构造规则。</p>
    <table class="comparison"><caption class="example-caption">当前已观测的交通流</caption><thead><tr><th scope="col">路段</th><th scope="col">07:50</th><th scope="col">07:55</th><th scope="col">08:00</th></tr></thead><tbody><tr><td>A · 上游</td><td>80</td><td>100</td><td>120</td></tr><tr class="example-winner"><td>B · 目标</td><td>60</td><td>75</td><td>90</td></tr><tr><td>C · 支路</td><td>30</td><td>30</td><td>30</td></tr></tbody></table>
    <p class="body-copy">另有历史周期线索：往日同类早高峰中，B在08:15常接近110辆/5分钟。这是过去的记录，不是今天08:15的未来观测。</p>
    <div class="example-roles"><div><h3>时间信息</h3><strong>60 → 75 → 90</strong><p>B自身的上升过程。仅看最后的90，会丢失变化趋势。</p></div><div><h3>空间信息</h3><strong>A、B、C的关联</strong><p>不同路段的变化提供空间信息，本例不指定关联强度或权重。</p></div><div><h3>周期信息</h3><strong>往日同类时段约110</strong><p>历史规律提供参考水平，具体历史片段选取方式未核实。</p></div></div>
    <div class="example-step"><h3>预测时长与对应时刻</h3><div class="example-horizons"><div><span>未来15分钟</span><strong>08:15</strong></div><div><span>未来30分钟</span><strong>08:30</strong></div><div><span>未来60分钟</span><strong>09:00</strong></div></div><p>这里标注三个预测时长的终点。具体数值需由训练后的模型计算，本例不设置虚构的特征权重或预测结果。</p></div>
  </section>`;
}

export function workedExampleSection(id) {
  if (id === 'parrot') return parrotExample();
  if (id === 'tdgcn') return trafficExample();
  return '';
}
