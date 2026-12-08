const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

export function euclidean(a, b) {
  if (a.length !== b.length || !a.length) throw new Error('Vectors must have the same nonzero length');
  return Math.sqrt(a.reduce((sum, value, i) => sum + (value - b[i]) ** 2, 0));
}

function canvas(id, title, description, height) {
  const nodes = [], edges = [], elements = [];
  const text = (x, y, value, cls = 'body', anchor = 'start') => `<text x="${x}" y="${y}" class="${cls}" text-anchor="${anchor}">${escape(value)}</text>`;
  const add = markup => elements.push(markup);
  const group = (x, y, w, h, title, note = '') => {
    add(`<g class="stage"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>${text(x + 18, y + 29, title, 'stage-title')}${note ? text(x + 18, y + 52, note, 'note') : ''}</g>`);
  };
  const card = (key, x, y, w, h, title, lines, variant = '') => {
    nodes.push({ id: key, x, y, w, h });
    add(`<g data-node="${key}" class="node ${variant}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7"/>${text(x + 16, y + 30, title, 'node-title')}${lines.map((line, i) => text(x + 16, y + 59 + i * 22, line)).join('')}</g>`);
  };
  const edge = (key, points, label = '', labelAt = null, dashed = false) => {
    edges.push({ id: key, points });
    const path = points.map((point, i) => `${i ? 'L' : 'M'}${point.join(' ')}`).join(' ');
    const width = [...label].reduce((sum, char) => sum + (char.charCodeAt(0) > 255 ? 14 : 8), 0) + 16;
    add(`<g class="edge${dashed ? ' evidence-edge' : ''}" data-edge="${key}"><path d="${path}" marker-end="url(#${id}-arrow)"/>${label && labelAt ? `<rect x="${labelAt[0] - width / 2}" y="${labelAt[1] - 15}" width="${width}" height="22" rx="3"/>${text(labelAt[0], labelAt[1], label, 'edge-label', 'middle')}` : ''}</g>`);
  };
  const finish = () => ({
    nodes, edges, width: 1200, height,
    svg: `<svg xmlns="http://www.w3.org/2000/svg" class="paper-map" viewBox="0 0 1200 ${height}" role="img" aria-labelledby="${id}-title ${id}-desc" lang="zh-CN">
<title id="${id}-title">${escape(title)}</title><desc id="${id}-desc">${escape(description)}</desc>
<defs><marker id="${id}-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10z" fill="#5483c9"/></marker></defs>
<style>
.paper-map{background:#ffffff}.paper-map text{font-family:'Noto Sans SC','PingFang SC','Microsoft YaHei',sans-serif;fill:#172b4d}.paper-map .map-title{font-size:23px;font-weight:700}.paper-map .stage-title{font-size:17px;font-weight:650;fill:#1d4ed8}.paper-map .node-title{font-size:16px;font-weight:650}.paper-map .body{font-size:14px}.paper-map .note{font-size:13px;fill:#526886}.paper-map .stage>rect{fill:#f8fbff;stroke:#d7e5f8;stroke-width:1.2}.paper-map .node>rect{fill:#ffffff;stroke:#b6cef0;stroke-width:1.3}.paper-map .node.primary>rect{fill:#2563eb;stroke:#2563eb}.paper-map .node.primary text{fill:#ffffff}.paper-map .node.uncertain>rect{fill:#eff6ff;stroke:#7597c9;stroke-dasharray:5 4}.paper-map .edge>path{fill:none;stroke:#5483c9;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.paper-map .evidence-edge>path{stroke-dasharray:5 4}.paper-map .edge>rect{fill:#ffffff}.paper-map .edge-label{font-size:13px;fill:#355e97}.paper-map .blue{font-size:14px;fill:#1d4ed8;font-weight:600}.paper-map .small-title{font-size:15px;font-weight:650}.paper-map .rule{stroke:#d7e5f8;stroke-width:1}.paper-map .source{font-size:12px;fill:#526886}.paper-map .mono{font-family:ui-monospace,'SFMono-Regular',Consolas,monospace;font-size:14px}.paper-map .result{font-size:16px;fill:#1d4ed8;font-weight:650}
</style>
<rect width="1200" height="${height}" fill="#ffffff"/>
${elements.join('\n')}
</svg>`
  });
  return { text, add, group, card, edge, finish };
}

function parrot() {
  const d = canvas('parrot-map', 'Context Parroting：预测流程、匹配示例与实验验证', '从给定历史构造查询和候选片段，按欧氏距离选择最近邻，复制其后续并循环或截断，输出未来H点。下方列出基准、对比模型、指标与理论解释。', 1204);
  const { add, text, group, card, edge } = d;
  add(text(28, 39, 'Context Parroting · 检索式零样本预测', 'map-title'));
  add(text(28, 69, '给定一条历史轨迹，直接预测未来 H 点；无需预训练，也不拟合系统方程。'));
  add('<path class="rule" d="M28 94H1172"/>');

  group(28, 122, 232, 368, '01  输入历史', '每个变量独立预测');
  group(284, 122, 274, 368, '02  构造匹配对象', '查询与候选均为 D 个连续点');
  group(590, 122, 274, 368, '03  选择最近邻', '只比较给定上下文中的片段');
  group(896, 122, 276, 368, '04  生成预测', '复制真实历史，不求邻居平均');

  card('context', 44, 214, 200, 146, '历史轨迹 x₁:L', ['长度 L', '不含待预测的未来值', 'D：匹配片段长度']);
  card('query', 302, 181, 238, 108, '末尾查询片段 q', ['取 x_(L−D+1):L', '表示当前状态的近期轨迹']);
  card('candidates', 302, 350, 238, 116, '历史候选片段', ['滑动提取长度 D 的片段', '搜索截至 x_(L−D)', '排除末尾附近 D 个候选']);
  card('distance', 610, 215, 234, 105, '逐一计算欧氏距离', ['dₛ = ‖候选片段ₛ − q‖₂', '得到每个候选的匹配误差']);
  card('nearest', 610, 375, 234, 92, '选择距离最小的片段', ['s* = argmin dₛ']);
  card('copy', 918, 181, 232, 108, '读取最佳匹配的后续', ['复制 x_(s*+1):L', '匹配片段本身不作为输出']);
  card('length', 918, 350, 232, 116, '整理为 H 个预测点', ['后续不足：循环重复', '后续足够：截取前 H 点', '不新增训练步骤']);
  edge('history-to-query', [[244, 251], [272, 251], [272, 235], [302, 235]]);
  edge('history-to-candidates', [[144, 360], [144, 408], [302, 408]], '滑窗切片', [224, 408]);
  edge('query-to-distance', [[540, 235], [574, 235], [574, 249], [610, 249]]);
  edge('candidates-to-distance', [[540, 408], [574, 408], [574, 287], [610, 287]]);
  edge('distance-to-nearest', [[727, 320], [727, 375]], 'argmin', [727, 350]);
  edge('nearest-to-copy', [[844, 421], [880, 421], [880, 235], [918, 235]], 's*', [880, 327]);
  edge('copy-to-length', [[1034, 289], [1034, 350]], '后续片段', [1034, 323]);
  edge('length-to-prediction', [[1034, 466], [1034, 520]]);
  card('prediction', 28, 520, 1144, 78, '预测输出：未来 H 点的轨迹', ['主实验 H = 300，相当于 10 个 Lyapunov 时间；不是 10 天，也不保证 300 步逐点准确。'], 'primary');

  group(28, 646, 1144, 206, '05  实验验证', '主比较采用相同上下文；图2设置 L=512、H=300。');
  card('benchmark', 46, 716, 248, 119, '135 个混沌系统', ['每个系统 20 组随机初值', '按变量独立评估', '每 Lyapunov 时间采样30点']);
  card('baselines', 340, 716, 248, 119, '与基础模型比较', ['Chronos / Chronos-Bolt', 'TimesFM / Time-MoE', 'Moirai / DynaMix']);
  card('metrics', 634, 716, 248, 119, '短期误差与长期结构', ['sMAPE / MAE / MSE', '吸引子分布 KL 散度', '功率谱等统计性质']);
  card('findings', 928, 716, 226, 119, '主要结果', ['主基准优于所测模型', '扩展任务各指标前三', '短历史：Chronos可更优']);
  edge('benchmark-to-baselines', [[294, 775], [340, 775]]);
  edge('baselines-to-metrics', [[588, 775], [634, 775]]);
  edge('metrics-to-findings', [[882, 775], [928, 775]]);
  edge('prediction-to-metrics', [[1034, 598], [1034, 621], [758, 621], [758, 716]], '预测轨迹', [899, 621], true);

  group(28, 876, 1144, 176, '匹配示例', 'D=3、H=4；以下数值仅用于解释算法，不是论文实验数据。');
  add(text(48, 972, '查询 q = [2.1, 5.0, 3.1]', 'mono'));
  add(text(347, 951, '候选片段', 'small-title'));
  add(text(699, 951, '距离', 'small-title', 'end'));
  add('<rect x="330" y="960" width="412" height="26" rx="4" fill="#dbeafe"/>');
  const query = [2.1, 5, 3.1];
  const candidates = [['A', [2, 5, 3]], ['B', [1, 1, 2]], ['C', [3, 4, 2]]];
  candidates.forEach(([name, values], i) => {
    add(text(347, 979 + i * 27, `${name}  [${values.join(', ')}]`, i === 0 ? 'blue' : 'mono'));
    add(text(699, 979 + i * 27, euclidean(query, values).toFixed(3), i === 0 ? 'blue' : 'mono', 'end'));
  });
  edge('example-query-to-comparison', [[291, 976], [330, 976]]);
  edge('example-selection-to-result', [[742, 975], [800, 975]]);
  add(text(821, 974, 'A 的后续：[4, 6, 5, 7, …]', 'body'));
  add(text(821, 1005, '输出 4 点：[4, 6, 5, 7]', 'blue'));
  add(text(821, 1032, '复制后续，而非复制 [2, 5, 3]', 'note'));

  card('scaling', 28, 1074, 738, 92, '理论解释：历史越长，近邻越近，一步误差越小', ['e(L) ∝ L^(−1/d_cor)；d_cor 为吸引子相关维数。', '适用前提包括遍历性与足够采样，不是所有时序的普遍定律。']);
  card('limits', 790, 1074, 382, 92, '方法边界', ['短历史、非平稳及高维状态不利于匹配。', '长期输出周期重复，不等于学会物理方程。']);
  add(text(28, 1190, '依据：Algorithm 1、§4、§5.1–5.3、§6。实线为方法或比较流程，虚线为预测结果进入评价。', 'source'));
  return d.finish();
}

function tdgcn() {
  const d = canvas('tdgcn-map', 'T-DGCN：历史信息、时空联合建模与交通流预测验证', '以历史周期特征和实时动态变化为输入，通过Transformer捕获时间依赖，通过动态图卷积提取空间特征，预测15、30、60分钟交通流；在PeMSD4和PeMSD8上报告MAE及RMSE改善。具体网络内部连接未从全文核实。', 936);
  const { add, text, group, card, edge } = d;
  add(text(28, 39, 'T-DGCN · 历史信息与时空联合建模', 'map-title'));
  add(text(28, 69, '目标：融合历史周期规律与当前变化，预测路网上各位置的未来交通流。'));
  add('<path class="rule" d="M28 94H1172"/>');

  group(28, 122, 236, 364, '01  输入信息', '交通流，不是充电负荷');
  card('traffic-history', 46, 192, 200, 81, '历史交通流', ['包含时间与空间关系']);
  card('periodic', 46, 308, 200, 70, '历史周期特征', ['利用重复出现的规律']);
  card('recent', 46, 401, 200, 70, '实时动态变化', ['反映当前交通状态']);
  edge('history-to-periodic', [[100, 273], [100, 308]]);
  edge('history-to-recent', [[46, 232], [36, 232], [36, 437], [46, 437]]);

  group(310, 122, 564, 364, '02  T-DGCN 时空联合建模', '摘要确认两类建模能力，未确认内部计算顺序');
  card('temporal', 330, 204, 242, 127, 'Transformer', ['自注意力机制', '捕获跨时刻的依赖', '输出：时间相关特征']);
  card('spatial', 612, 204, 242, 127, '动态图卷积网络', ['图上的特征建模', '提取不同位置的空间关联', '输出：空间相关特征']);
  card('unverified', 330, 374, 524, 90, '内部结构未核实', ['模块先后与融合算子、历史窗口、动态图生成公式。', '不绘制未经全文确认的日/周分支或串并联关系。'], 'uncertain');
  edge('periodic-to-model', [[246, 343], [310, 343]]);
  edge('recent-to-model', [[246, 436], [310, 436]]);

  group(922, 122, 250, 364, '03  预测输出', '多个预测时长');
  card('traffic-forecast', 940, 205, 214, 125, '未来交通流', ['各位置的预测值', '15 / 30 / 60 分钟', '不是未来15 / 30 / 60天'], 'primary');
  add(text(942, 372, '时间依赖 + 空间关联', 'small-title'));
  add(text(942, 400, '用于生成未来交通流预测。', 'body'));
  add(text(942, 445, '采样间隔与步数未核实。', 'note'));
  edge('model-to-forecast', [[874, 267], [940, 267]]);

  group(28, 536, 1144, 235, '04  实验验证', '以下数字为作者摘要报告；具体对照模型及逐时长结果未核实。');
  card('traffic-data', 48, 612, 268, 128, '真实高速公路数据', ['PeMSD4 / PeMSD8', '来自美国加利福尼亚', '验证不同预测时长的表现']);
  card('traffic-metrics', 384, 612, 266, 128, '误差评价', ['MAE：平均绝对误差', 'RMSE：更强调较大的误差', '两个指标均为越低越好']);
  card('traffic-results', 718, 612, 432, 128, '摘要报告的平均降幅', []);
  add(text(739, 669, '数据集', 'note'));
  add(text(922, 669, 'MAE', 'note'));
  add(text(1056, 669, 'RMSE', 'note'));
  add(text(739, 698, 'PeMSD4'));
  add(text(922, 698, '↓12.9%', 'result'));
  add(text(1056, 698, '↓5.2%', 'result'));
  add(text(739, 726, 'PeMSD8'));
  add(text(922, 726, '↓8.8%', 'result'));
  add(text(1056, 726, '↓5.7%', 'result'));
  edge('data-to-metrics', [[316, 676], [384, 676]]);
  edge('metrics-to-results', [[650, 676], [718, 676]]);
  edge('forecast-to-evaluation', [[1047, 330], [1162, 330], [1162, 511], [517, 511], [517, 612]], '预测值与真实值比较', [795, 511], true);

  card('research-focus', 28, 796, 674, 91, '研究重点', ['将历史周期特征与实时变化结合。', '利用 Transformer 和动态图卷积联合建模时间与空间关系。']);
  card('evidence-scope', 726, 796, 446, 91, '证据范围：仅出版商摘要', ['未核实训练划分、超参数及消融实验。', '本图是研究关系图，不是可复现的网络结构图。'], 'uncertain');
  add(text(28, 916, '依据：DOI 10.1049/itr2.70111 的出版商摘要。实线表示研究层级关系，不规定模块内部的计算顺序。', 'source'));
  return d.finish();
}

export function buildFramework(id) {
  if (id === 'parrot') return parrot();
  if (id === 'tdgcn') return tdgcn();
  throw new Error(`Unknown paper framework: ${id}`);
}

export function frameworkSection(id, prefix) {
  const graph = buildFramework(id);
  const name = id === 'parrot' ? 'Context Parroting' : 'T-DGCN';
  const source = id === 'parrot' ? 'https://arxiv.org/html/2505.11349v3#S3' : 'https://api.crossref.org/works/10.1049/itr2.70111';
  return `<section class="paper-framework" id="framework" aria-label="${name}论文框架">
    <div class="framework-heading"><h2>论文框架</h2><a class="framework-open" href="${prefix}assets/diagrams/${id}.svg" target="_blank" rel="noopener noreferrer">打开完整图 ↗</a></div>
    <figure class="framework-figure"><div class="framework-viewport" role="region" aria-label="${name}完整框架图，可横向滚动" tabindex="0">${graph.svg}</div><figcaption><span>小屏可横向滚动，完整图支持浏览器缩放。</span><span><a href="#example">具体示例 ↓</a> · <a href="${source}" target="_blank" rel="noopener noreferrer">原文依据 ↗</a></span></figcaption></figure>
  </section>`;
}
