import fs from 'node:fs';
import path from 'node:path';

const MD_19_PATH = 'c:/Users/USERR/Desktop/12月3日的MD/12月2日的节点测试图/推荐机场资料库_19家_2026-12-03.md';
const MD_DALAO_PATH = 'c:/Users/USERR/Desktop/12月3日的MD/05_大佬云.md';
const RAW_DIR = path.resolve('content/airports/raw');
const DATA_DIR = path.resolve('data');

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

// Brand mapping: exact name/prefix in 2026-12-03 MD -> id, output filename, existing filename (if any), nodeTestImage
const BRAND_MAP = [
  { match: '灵动云', id: 'lingdongyun', outFile: '灵动云_机场品牌资料_2026-11-23.md', nodeTestImg: '/images/node-tests/lingdongyun.png' },
  { match: '暮光加速', id: 'muguang', outFile: '暮光加速_2026-11-23.md', nodeTestImg: '/images/node-tests/muguang.png' },
  { match: '微风网络', id: 'weifeng', outFile: '微风网络_2026-11-23.md', nodeTestImg: null },
  { match: '飞猫云', id: 'feimaoyun', outFile: '飞猫云_2026-11-23.md', nodeTestImg: '/images/node-tests/feimaoyun.png' },
  { match: '大佬云', id: 'dalaoyun', outFile: '大佬云_2026-11-23.md', nodeTestImg: null },
  { match: '飞V', id: 'flyv', outFile: '飞V_2026-11-23.md', nodeTestImg: '/images/node-tests/flyv.png' },
  { match: '浪网', id: 'langwang', outFile: '浪网_2026-11-23.md', nodeTestImg: null },
  { match: '隐形人', id: 'yinxingren', outFile: '隐形人_2026-11-23.md', nodeTestImg: '/images/node-tests/yinxingren.png' },
  { match: '梯子云', id: 'tiziyun', outFile: '梯子云_2026-11-23.md', nodeTestImg: '/images/node-tests/tiziyun.png' },
  { match: '无忧连接', id: 'wuyoulianjie', outFile: '无忧连接_2026-11-23.md', nodeTestImg: null },
  { match: 'Firefly', id: 'firefly', outFile: 'Firefly_2026-11-23.md', nodeTestImg: null },
  { match: '全球云', id: 'quanqiuyun', outFile: '全球云_2026-11-23.md', nodeTestImg: null },
  { match: '灵猫网络', id: 'lingmaoyun', outFile: '灵猫网络_2026-11-23.md', nodeTestImg: null },
  { match: '闪跃', id: 'shanyue', outFile: '闪跃_FlashLeap_2026-11-23.md', nodeTestImg: null },
  { match: '跨界云', id: 'kuajieyun', outFile: '跨界云_2026-11-23.md', nodeTestImg: null },
  { match: 'Sogo云', id: 'sogoyun', outFile: 'Sogo云_2026-11-23.md', nodeTestImg: null },
  { match: '唯兔云', id: 'weituyun', outFile: '唯兔云_V2云_2026-11-23.md', nodeTestImg: null },
  { match: 'U1S1', id: 'u1s1', outFile: 'U1S1_有一说一_2026-11-23.md', nodeTestImg: null },
  { match: '光速云', id: 'guangsuyun', outFile: '光速云_LightSpeed_2026-12-03.md', nodeTestImg: null },
  { match: '星岛梦', id: 'xingdaomeng', outFile: '星岛梦_StarDream_2026-12-03.md', nodeTestImg: null }
];

function parseSections(blockText) {
  const lines = blockText.split(/\r?\n/);
  const titleLine = lines[0].trim();
  const sections = { intro: [] };
  let currentKey = 'intro';

  for (let i = 2; i < lines.length; i++) {
    const line = lines[i];
    const secMatch = line.match(/^([一二三四五六七八九十]+)、(.+)$/);
    if (secMatch && lines[i + 1] && lines[i + 1].startsWith('---')) {
      currentKey = secMatch[1] + '、' + secMatch[2].trim();
      sections[currentKey] = [];
      i++; // skip ---
      continue;
    }
    if (!sections[currentKey]) sections[currentKey] = [];
    sections[currentKey].push(line);
  }
  return { titleLine, sections };
}

function getField(lines, key) {
  for (const line of lines) {
    const m = line.match(new RegExp(`^\\s*${key}[：:]\\s*(.+)$`));
    if (m) return m[1].trim();
  }
  return '';
}

function extractPlansTable(lines) {
  const rows = [];
  let currentGroup = '';
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.endsWith('：') || line.endsWith(':')) {
      currentGroup = line.replace(/[：:]$/, '');
      continue;
    }
    // Match "拂风：100 GB/月，月付 ¥20｜季付 ¥57..." or "闲云：150 GB，¥199"
    const m = line.match(/^([^：:]+)[：:]\s*(.+)$/);
    if (m) {
      const name = m[1].trim();
      const rest = m[2].trim();
      if (name === '长周期' || name === '说明' || name === '备注') continue;

      const parts = rest.split(/[，,]/).map(s => s.trim());
      let traffic = parts[0] || '详见套餐';
      let priceStr = parts.slice(1).join(' / ') || rest;
      let cycle = '按月/多周期';
      if (currentGroup.includes('不限时') || currentGroup.includes('一次性')) {
        cycle = '一次性（不限时）';
      } else if (currentGroup.includes('年付小包') || rest.includes('/年')) {
        cycle = '年付';
      } else if (rest.includes('月付') && rest.includes('年付')) {
        cycle = '月付 / 季付 / 半年付 / 年付';
      } else if (rest.includes('月付')) {
        cycle = '月付';
      }
      // Clean price display
      const priceMatches = rest.match(/¥[\d,.]+/g);
      const minPrice = priceMatches ? priceMatches[0] : (rest.match(/[\d,.]+元/)?.[0] || '见详情');
      if (rest.includes('｜')) {
        priceStr = rest.split(/[，,]/).slice(1).join('，') || rest;
      }

      rows.push({
        name,
        price: priceStr || minPrice,
        minPrice,
        cycle,
        traffic,
        devices: '详见规则',
        speedLimit: '不限速（以实测为准）'
      });
    }
  }
  return rows;
}

function extractTestMetrics(testLines, nodeTestImg) {
  const text = testLines.join('\n');
  let testTime = '';
  let timeWindow = '';
  let testSource = '';
  let responseRate = null;
  let avgLatencyMs = null;
  let minLatencyMs = null;
  let maxLatencyMs = null;
  let medianSpeedMbps = null;
  let totalNodes = null;
  let okNodes = null;
  let hasNodeTest = false;
  let hasSpeedTest = false;

  const timeMatch = text.match(/【宽带节点实测图】([^\r\n]+)/);
  if (timeMatch) {
    if (!text.includes('实测数据：待补充')) {
      hasNodeTest = true;
    }
    testTime = timeMatch[1].trim();
    const winM = testTime.match(/(\d{2}:\d{2}[–-]\d{2}:\d{2})/);
    if (winM) timeWindow = winM[1].replace('–', '-');
  }
  const speedTimeMatch = text.match(/【品牌方提供测速】([^\r\n]+)/);
  if (speedTimeMatch) {
    hasSpeedTest = true;
    if (!testTime) testTime = speedTimeMatch[1].trim();
  }

  const netPeriod = getField(testLines, '网络时段');
  const srcLine = getField(testLines, '数据来源');
  if (srcLine) testSource = srcLine;

  // Node summary: match both "响应率 94.7%" and "(100%)"
  const rateDirect = text.match(/响应率\s*([\d.]+)%/);
  if (rateDirect) {
    responseRate = parseFloat(rateDirect[1]);
  }
  const nodeLine = text.match(/节点[：:][^\n]*?(\d+)\s*个(?:[^｜\n]*?响应\s*(\d+)\s*个)?(?:[^｜\n]*?[（(]([\d.]+%)[）)])?/);
  if (nodeLine) {
    totalNodes = parseInt(nodeLine[1], 10);
    if (nodeLine[2]) okNodes = parseInt(nodeLine[2], 10);
    else if (nodeLine[3] === '100%') okNodes = totalNodes;
    if (responseRate === null && nodeLine[3]) responseRate = parseFloat(nodeLine[3]);
  }
  const avgM = text.match(/平均延迟\s*([\d.]+)\s*ms/);
  if (avgM) avgLatencyMs = parseFloat(avgM[1]);
  const minM = text.match(/最低\s*([\d.]+)\s*ms/);
  if (minM) minLatencyMs = parseFloat(minM[1]);
  const maxM = text.match(/最高\s*([\d.]+)\s*ms/);
  if (maxM) maxLatencyMs = parseFloat(maxM[1]);

  // Speed test median (e.g. MiaoKo or IPCheck.ing)
  const mbpsMatches = [...text.matchAll(/(?:约|下载)\s*([\d.]+)\s*Mbps/g)].map(m => parseFloat(m[1]));
  if (mbpsMatches.length > 0) {
    hasSpeedTest = true;
    const sorted = [...mbpsMatches].sort((a, b) => a - b);
    medianSpeedMbps = sorted[Math.floor(sorted.length / 2)];
  }
  // Also check TLS latency median from MiaoKo or IPCheck.ing latency if avgLatencyMs is null
  if (avgLatencyMs === null) {
    const tlsMatches = [...text.matchAll(/(?:TLS 延迟中位数|延迟)\s*([\d.]+)\s*ms/g)].map(m => parseFloat(m[1]));
    if (tlsMatches.length > 0) {
      avgLatencyMs = Math.round((tlsMatches.reduce((a, b) => a + b, 0) / tlsMatches.length) * 10) / 10;
    }
  }

  return {
    hasNodeTest,
    hasSpeedTest,
    nodeTestImg: nodeTestImg || null,
    testTime: testTime || '2026-12-03',
    timeWindow,
    networkPeriod: netPeriod,
    testSource: testSource || (hasSpeedTest ? '品牌方提供 MiaoKo 测速' : '站长提供原套餐测试整理'),
    totalNodes,
    okNodes,
    responseRate,
    avgLatencyMs,
    minLatencyMs,
    maxLatencyMs,
    medianSpeedMbps,
    recommendedPeriod: getField(testLines, '推荐主力时段'),
    suitableAudience: getField(testLines, '适合人群'),
    usageAdvice: getField(testLines, '使用建议')
  };
}

function main() {
  const raw19 = fs.readFileSync(MD_19_PATH, 'utf8');
  const rawDalao = fs.readFileSync(MD_DALAO_PATH, 'utf8');

  const blocks19 = raw19.split(/\n(?=\S+.*品牌资料\r?\n==============================)/).slice(1);
  const allBlocks = [...blocks19, rawDalao];

  const metricsMap = {};

  for (const cfg of BRAND_MAP) {
    const block = allBlocks.find(b => b.trimStart().startsWith(cfg.match));
    if (!block) {
      console.warn(`[WARN] Could not find block for ${cfg.match}`);
      continue;
    }

    const { titleLine, sections } = parseSections(block);
    const s1 = sections['一、基本信息'] || [];
    const s2 = sections['二、线路与节点'] || [];
    const s3 = sections['三、套餐与价格'] || [];
    const s4 = sections['四、流量规则'] || [];
    const s5 = sections['五、设备与客户端'] || [];
    const s6 = sections['六、流媒体与 AI'] || [];
    const s7 = sections['七、优惠码'] || [];
    const s8 = sections['八、客服与防骗'] || [];
    const s9 = sections['九、购买流程'] || [];
    const s10 = sections['十、节点测速与实测'] || [];

    const cnName = getField(s1, '中文名') || cfg.match;
    const enName = getField(s1, '英文名') || getField(s1, '英文品牌') || '';
    const affUrl = getField(s1, '推广链接') || '';
    const positioning = getField(s1, '品牌定位') || '';
    const bestAdv = getField(s1, '最大优势') || s1.filter(l => /^\d+\./.test(l.trim())).join('；') || '';
    const targetUsers = getField(s1, '适合人群') || '';

    const introLines = sections.intro.filter(l => l.trim() && !l.includes('品牌资料') && !l.startsWith('==='));
    const introSummary = introLines.slice(0, 4).join(' ').replace(/【[^】]+】/g, '').trim();

    const regions = getField(s2, '节点地区');
    const nodeCount = getField(s2, '节点数量') || (regions.match(/(\d+\s*个节点)/)?.[1] || '');
    const lineTypes = getField(s2, '线路类型');
    const protocols = getField(s2, '协议');
    const ratio = getField(s2, '倍率');

    const plans = extractPlansTable(s3);
    const devices = getField(s5, '设备数') || '详见套餐';
    const systems = getField(s5, '支持系统');
    const usageWay = getField(s5, '使用方式');
    const subUrlRule = getField(s5, '订阅链接');
    const thirdParty = getField(s5, '第三方客户端');
    const downloadCh = getField(s5, '下载渠道');

    const streaming = getField(s6, '流媒体');
    const aiTools = getField(s6, 'AI 工具');
    const serviceNote = getField(s6, '说明');

    const promoCode = getField(s7, '优惠码');
    const promoDiscount = getField(s7, '折扣');
    const promoScope = getField(s7, '适用套餐');

    const csChannel = getField(s8, '客服渠道') || getField(s8, '客服时间');
    const refund = getField(s8, '退款');
    const trial = getField(s8, '试用');
    const payment = getField(s8, '付款方式');

    // Read existing file to preserve website URL if any
    const outPath = path.join(RAW_DIR, cfg.outFile);
    let existingWebsite = '';
    if (fs.existsSync(outPath)) {
      const oldContent = fs.readFileSync(outPath, 'utf8');
      const wm = oldContent.match(/-\s*官方网站：\s*([^\r\n]+)/);
      if (wm && !wm[1].includes('待补充')) existingWebsite = wm[1].trim();
    }

    // Build standardized markdown for brand-parser.ts
    const planTableRows = plans.map(p =>
      `| ${p.name} | ${p.price} | ${p.cycle} | ${p.traffic} | ${devices} | ${p.speedLimit} |`
    ).join('\n');

    const testMetrics = extractTestMetrics(s10, cfg.nodeTestImg);
    const minPriceNum = (() => {
      const allNums = [];
      for (const p of plans) {
        const ms = p.price.match(/月付\s*¥([\d.]+)/) || p.price.match(/¥([\d.]+)/);
        if (ms) allNums.push(parseFloat(ms[1]));
      }
      return allNums.length > 0 ? Math.min(...allNums) : null;
    })();

    metricsMap[cfg.id] = {
      id: cfg.id,
      name: cnName,
      englishName: enName,
      affUrl,
      positioning,
      regions,
      nodeCount,
      lineTypes,
      protocols,
      devices,
      promoCode,
      promoDiscount,
      minMonthlyPrice: minPriceNum,
      plansCount: plans.length,
      minPlanTraffic: plans[0]?.traffic || '',
      streaming,
      aiTools,
      ...testMetrics,
      updatedAt: '2026-12-03'
    };

    const mdOut = `# 机场品牌资料

## 1. 基本资料
- 品牌名称：${cnName}
- 英文名称：${enName || cnName}
- 品牌别名：${cnName}机场${enName ? `、${enName}` : ''}
- 官方网站：${existingWebsite || affUrl}
- 注册地址：${affUrl}
- 品牌介绍：${introSummary.slice(0, 320)}
- 品牌定位：${positioning}
- 适合用户：${targetUsers || '日常网页浏览、流媒体观看、AI 工具与跨境办公用户'}

## 2. 套餐价格
| 套餐名称 | 价格 | 付款周期 | 流量 | 设备数量 | 速率限制 |
|---|---|---|---|---|---|
${planTableRows || '| 基础套餐 | 详见官网 | 月付 | 详见官网 | 不限或见规则 | 不限速 |'}

- 价格币种：人民币 CNY；资料更新日期：2026-12-03。
${promoCode ? `- 优惠码及活动：优惠码 \`${promoCode}\`（${promoDiscount || '专属折扣'}，适用：${promoScope || '指定套餐'}），结算页填写生效。` : '- 优惠活动：以官网结算页实时显示为准。'}
- 流量规则：${s4.filter(l => l.trim()).join('；') || '周期套餐每月重置，不限速。'}

## 3. 节点与线路
- 支持地区：${regions}
- 节点数量：${nodeCount || '见地区分布'}
- 线路类型：${lineTypes}
- 支持协议：${protocols}
- 是否有限速：${ratio ? `${ratio}；` : ''}不限速（实际速率受本地宽带与时段负载影响）

## 4. 客户端与设备
- Windows：${systems.includes('Windows') ? `支持（${usageWay || '官方客户端或通用订阅'}）` : '详见官网说明'}
- macOS：${systems.includes('macOS') ? `支持（${usageWay || '官方客户端或通用订阅'}）` : '详见官网说明'}
- Android：${systems.includes('Android') ? `支持（${usageWay || '官方客户端或通用订阅'}）` : '详见官网说明'}
- iOS：${systems.includes('iOS') ? `支持（${usageWay || '官方推荐客户端'}）` : '详见官网说明'}
- 是否支持第三方客户端：${thirdParty || subUrlRule || '以官方最新客户端政策为准'}
- 订阅导入方式：${usageWay}；${downloadCh || '请仅通过官网下载客户端'}

## 5. 服务功能
- Netflix：${streaming.includes('Netflix') ? '支持（以节点实际解锁为准）' : '视具体节点而定'}
- Disney+：${streaming.includes('Disney') ? '支持（以节点实际解锁为准）' : '视具体节点而定'}
- YouTube：支持高清及 4K 流媒体播放
- ChatGPT：${aiTools.includes('ChatGPT') ? '支持访问（以节点实际可用为准）' : '视出口地区而定'}
- 其他 AI 服务：${aiTools || '视出口节点而定'}
- 其他特色：${bestAdv || positioning}；${serviceNote}

## 6. 服务与支持
- 客服联系方式：${csChannel || '官网工单/在线客服'}（${affUrl}）
- 退款政策：${refund || '以官方售后政策为准'}
- 试用政策：${trial || '无免费试用，建议先选小额月付体验'}
- 付款方式：${payment || '支付宝等官网支持方式'}
- 常见问题：① 购买建议：首次购买建议选择月付或最小档位体验晚高峰表现；② 客户端：请仅从官网下载安装，避免第三方来源风险；${promoCode ? `③ 优惠码：结算时输入 \`${promoCode}\` 享受 ${promoDiscount}。` : ''}

## 7. 图片与链接
- 官网链接：${existingWebsite || affUrl}
- 购买链接：${affUrl}
${cfg.nodeTestImg ? `- 宽带节点实测图：${cfg.nodeTestImg}` : ''}

## 9. 节点测速与实测
${s10.filter(l => l.trim()).map(l => `- ${l.trim()}`).join('\n') || '- 暂未收录独立节点测速记录，持续观察中。'}
`;

    fs.writeFileSync(outPath, mdOut, 'utf8');
    console.log(`[SYNC] Updated ${cfg.id} -> ${cfg.outFile} (plans: ${plans.length}, nodeTest: ${testMetrics.hasNodeTest}, speedTest: ${testMetrics.hasSpeedTest})`);
  }

  fs.writeFileSync(path.join(DATA_DIR, 'brands-metrics.json'), JSON.stringify(metricsMap, null, 2), 'utf8');
  console.log(`[SYNC] Saved data/brands-metrics.json with ${Object.keys(metricsMap).length} brands.`);
}

main();
