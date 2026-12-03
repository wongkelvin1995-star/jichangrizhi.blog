import fs from 'node:fs';
import path from 'node:path';

const METRICS_PATH = path.resolve('data/brands-metrics.json');
const RANKINGS_DIR = path.resolve('data/rankings');
const HISTORY_DIR = path.join(RANKINGS_DIR, 'history');
const LATEST_PATH = path.join(RANKINGS_DIR, 'latest.json');
const HISTORY_INDEX_PATH = path.join(RANKINGS_DIR, 'history-index.json');
const PUBLIC_RANKINGS_DIR = path.resolve('public/data/rankings');

if (!fs.existsSync(HISTORY_DIR)) fs.mkdirSync(HISTORY_DIR, { recursive: true });
if (!fs.existsSync(PUBLIC_RANKINGS_DIR)) fs.mkdirSync(PUBLIC_RANKINGS_DIR, { recursive: true });

const LOCKED_TOP_5 = ['lingdongyun', 'muguang', 'weifeng', 'feimaoyun', 'dalaoyun'];

// Initialization pool order for tie-breaking / initial baseline
const POOL_INIT_ORDER = [
  'flyv', 'langwang', 'yinxingren', 'tiziyun', 'wuyoulianjie',
  'firefly', 'quanqiuyun', 'lingmaoyun', 'shanyue', 'kuajieyun',
  'sogoyun', 'weituyun', 'u1s1', 'guangsuyun', 'xingdaomeng'
];

function getShanghaiNow() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });
  const str = fmt.format(now); // "YYYY-MM-DD HH:MM:SS"
  const [datePart, timePart] = str.split(' ');
  return {
    date: datePart,
    iso: `${datePart}T${timePart}+08:00`,
    display: `${datePart} ${timePart} (UTC+8)`
  };
}

function computeScoreBreakdown(m) {
  const hasSufficientData = Boolean(m.hasNodeTest || m.hasSpeedTest);

  // 1. 网络稳定性及连接成功率 (30%)
  let stabilityScore = 0;
  let stabilityNote = '暂无实测响应率';
  if (typeof m.responseRate === 'number') {
    stabilityScore = Math.round((m.responseRate / 100) * 30 * 10) / 10;
    stabilityNote = `实测节点响应率 ${m.responseRate}%`;
  } else if (m.hasSpeedTest) {
    stabilityScore = 24.0;
    stabilityNote = '品牌方提供 MiaoKo 测速记录';
  }

  // 2. 节点延迟表现 (15%)
  let latencyScore = 0;
  let latencyNote = '暂无延迟实测';
  if (typeof m.avgLatencyMs === 'number' && m.avgLatencyMs > 0) {
    // 30ms -> 15, 120ms -> 7.5, linear clamp [5, 15]
    const raw = 15 - Math.max(0, m.avgLatencyMs - 30) * 0.085;
    latencyScore = Math.round(Math.max(5, Math.min(15, raw)) * 10) / 10;
    latencyNote = `平均延迟 ${m.avgLatencyMs} ms`;
  }

  // 3. 实际下载速度表现 (15%)
  let speedScore = 0;
  let speedNote = '未含带宽吞吐测速';
  if (typeof m.medianSpeedMbps === 'number' && m.medianSpeedMbps > 0) {
    // 200+ Mbps -> 15, 50 Mbps -> 9
    const raw = 7 + (m.medianSpeedMbps / 220) * 8;
    speedScore = Math.round(Math.max(6, Math.min(15, raw)) * 10) / 10;
    speedNote = `MiaoKo 中位速度约 ${m.medianSpeedMbps} Mbps`;
  }

  // 4. 套餐性价比 (15%)
  let valueScore = 10.0;
  let valueNote = '标准多档位套餐';
  if (typeof m.minMonthlyPrice === 'number' && m.minMonthlyPrice > 0) {
    if (m.minMonthlyPrice <= 15) valueScore = 14.5;
    else if (m.minMonthlyPrice <= 20) valueScore = 13.5;
    else if (m.minMonthlyPrice <= 30) valueScore = 12.0;
    else valueScore = 10.5;
    valueNote = `最低月付 ¥${m.minMonthlyPrice}（${m.minPlanTraffic || '见详情'}）`;
  }

  // 5. 节点及地区覆盖 (10%)
  const regionCount = m.regions ? m.regions.split(/[、,，]/).length : 0;
  const coverageScore = Math.round(Math.min(10, Math.max(4, regionCount * 1.6)) * 10) / 10;
  const coverageNote = m.regions ? `覆盖 ${regionCount} 个地区（${m.nodeCount || '多节点'}）` : '地区信息待补充';

  // 6. 客户端与协议兼容性 (5%)
  const protoScore = m.protocols ? 4.5 : 3.0;
  const protoNote = m.protocols ? `协议：${m.protocols}` : '协议待确认';

  // 7. 服务与维护表现 (5%)
  const serviceScore = m.promoCode ? 4.8 : 4.2;
  const serviceNote = m.promoCode ? `提供优惠码 ${m.promoCode}` : '正常工单/客服支持';

  // 8. 数据时效性及完整度 (5%)
  const freshnessScore = (m.hasNodeTest && m.plansCount >= 5) ? 5.0 : (hasSufficientData ? 4.5 : 3.5);
  const freshnessNote = `资料更新：${m.updatedAt || '2026-12-03'}`;

  const total = hasSufficientData
    ? Math.round((stabilityScore + latencyScore + speedScore + valueScore + coverageScore + protoScore + serviceScore + freshnessScore) * 10) / 10
    : null;

  return {
    hasSufficientData,
    total,
    breakdown: [
      { key: 'stability', label: '网络稳定性及连接成功率', weight: 30, score: stabilityScore, note: stabilityNote },
      { key: 'latency', label: '节点延迟表现', weight: 15, score: latencyScore, note: latencyNote },
      { key: 'speed', label: '实际下载速度表现', weight: 15, score: speedScore, note: speedNote },
      { key: 'value', label: '套餐性价比', weight: 15, score: valueScore, note: valueNote },
      { key: 'coverage', label: '节点及地区覆盖', weight: 10, score: coverageScore, note: coverageNote },
      { key: 'compatibility', label: '客户端与协议兼容性', weight: 5, score: protoScore, note: protoNote },
      { key: 'service', label: '服务与维护表现', weight: 5, score: serviceScore, note: serviceNote },
      { key: 'freshness', label: '数据时效性及完整度', weight: 5, score: freshnessScore, note: freshnessNote }
    ]
  };
}

function main() {
  if (!fs.existsSync(METRICS_PATH)) {
    console.error('[Ranking Engine] Missing data/brands-metrics.json. Run sync-dec3-brands.mjs first.');
    process.exit(1);
  }

  const metrics = JSON.parse(fs.readFileSync(METRICS_PATH, 'utf8'));
  const now = getShanghaiNow();

  // Load previous snapshot (prefer yesterday's final snapshot, or latest)
  let prevSnapshot = null;
  if (fs.existsSync(LATEST_PATH)) {
    try {
      prevSnapshot = JSON.parse(fs.readFileSync(LATEST_PATH, 'utf8'));
    } catch {
      prevSnapshot = null;
    }
  }

  // Find baseline snapshot from previous day if available
  let baselineSnapshot = prevSnapshot;
  if (prevSnapshot && prevSnapshot.date === now.date) {
    // Look for most recent snapshot before today
    const files = fs.readdirSync(HISTORY_DIR).filter(f => f.endsWith('.json')).sort().reverse();
    const prevDayFile = files.find(f => f !== `${now.date}.json`);
    if (prevDayFile) {
      try {
        baselineSnapshot = JSON.parse(fs.readFileSync(path.join(HISTORY_DIR, prevDayFile), 'utf8'));
      } catch {
        // fallback to prevSnapshot
      }
    }
  }

  const prevRankMap = {};
  if (baselineSnapshot && Array.isArray(baselineSnapshot.items)) {
    baselineSnapshot.items.forEach(item => {
      prevRankMap[item.id] = item.rank;
    });
  }

  // 1. Build Locked TOP 5
  const top5Items = LOCKED_TOP_5.map((id, idx) => {
    const m = metrics[id];
    const sb = computeScoreBreakdown(m);
    const rank = idx + 1;
    const prevRank = prevRankMap[id] ?? rank;
    return {
      rank,
      prevRank,
      change: 'locked',
      changeDelta: 0,
      isEditorialLocked: true,
      id: m.id,
      name: m.name,
      englishName: m.englishName,
      affUrl: m.affUrl,
      detailUrl: `/airports/${m.id}/`,
      minMonthlyPrice: m.minMonthlyPrice,
      minPlanTraffic: m.minPlanTraffic,
      protocols: m.protocols,
      lineTypes: m.lineTypes,
      regions: m.regions,
      nodeCount: m.nodeCount,
      promoCode: m.promoCode,
      promoDiscount: m.promoDiscount,
      hasSufficientData: sb.hasSufficientData,
      score: sb.total,
      scoreBreakdown: sb.breakdown,
      dataStatus: sb.hasSufficientData ? '已核验实测' : '资料完整·待补测速',
      networkStatus: (m.hasNodeTest && m.responseRate !== null)
        ? `响应率 ${m.responseRate}%${m.avgLatencyMs !== null ? ` · 均延 ${m.avgLatencyMs}ms` : ''}`
        : (m.hasSpeedTest && m.medianSpeedMbps !== null)
          ? `测速中位 ${m.medianSpeedMbps} Mbps${m.avgLatencyMs !== null ? ` · 均延 ${m.avgLatencyMs}ms` : ''}`
          : '正常运营（待补充宽带实测图）',
      lastTestTime: m.testTime || m.updatedAt,
      nodeTestImg: m.nodeTestImg,
      timeWindow: m.timeWindow,
      networkPeriod: m.networkPeriod,
      responseRate: m.responseRate,
      avgLatencyMs: m.avgLatencyMs,
      medianSpeedMbps: m.medianSpeedMbps
    };
  });

  // 2. Build Dynamic Pool (Rank 6+)
  const remainingIds = Object.keys(metrics).filter(id => !LOCKED_TOP_5.includes(id));
  const scoredPool = remainingIds.map(id => {
    const m = metrics[id];
    const sb = computeScoreBreakdown(m);
    const prevRank = prevRankMap[id] ?? null;
    const initIdx = POOL_INIT_ORDER.indexOf(id);
    return {
      id,
      m,
      sb,
      prevRank,
      initOrder: initIdx >= 0 ? initIdx : 999
    };
  });

  // Deterministic sort:
  // 1. Brands with sufficient test data first, sorted by score desc
  // 2. Tie-breaker: hasNodeTest > hasSpeedTest > prevRank > initOrder
  scoredPool.sort((a, b) => {
    if (a.sb.hasSufficientData !== b.sb.hasSufficientData) {
      return a.sb.hasSufficientData ? -1 : 1;
    }
    if (a.sb.total !== null && b.sb.total !== null && a.sb.total !== b.sb.total) {
      return b.sb.total - a.sb.total;
    }
    if (a.m.hasNodeTest !== b.m.hasNodeTest) {
      return a.m.hasNodeTest ? -1 : 1;
    }
    if (a.prevRank !== null && b.prevRank !== null && a.prevRank !== b.prevRank) {
      return a.prevRank - b.prevRank;
    }
    return a.initOrder - b.initOrder;
  });

  const dynamicItems = scoredPool.map((entry, idx) => {
    const rank = idx + 6;
    const prevRank = entry.prevRank;
    let change = 'same';
    let changeDelta = 0;
    if (prevRank === null) {
      change = baselineSnapshot ? 'new' : 'same';
    } else if (prevRank > rank) {
      change = 'up';
      changeDelta = prevRank - rank;
    } else if (prevRank < rank) {
      change = 'down';
      changeDelta = rank - prevRank;
    }

    const m = entry.m;
    const sb = entry.sb;
    return {
      rank,
      prevRank: prevRank ?? rank,
      change,
      changeDelta,
      isEditorialLocked: false,
      id: m.id,
      name: m.name,
      englishName: m.englishName,
      affUrl: m.affUrl,
      detailUrl: `/airports/${m.id}/`,
      minMonthlyPrice: m.minMonthlyPrice,
      minPlanTraffic: m.minPlanTraffic,
      protocols: m.protocols,
      lineTypes: m.lineTypes,
      regions: m.regions,
      nodeCount: m.nodeCount,
      promoCode: m.promoCode,
      promoDiscount: m.promoDiscount,
      hasSufficientData: sb.hasSufficientData,
      score: sb.total,
      scoreBreakdown: sb.breakdown,
      dataStatus: sb.hasSufficientData ? '已核验实测' : '观察区（待补实测）',
      networkStatus: (m.hasNodeTest && m.responseRate !== null)
        ? `响应率 ${m.responseRate}%${m.avgLatencyMs !== null ? ` · 均延 ${m.avgLatencyMs}ms` : ''}`
        : (m.hasSpeedTest && m.medianSpeedMbps !== null)
          ? `测速中位 ${m.medianSpeedMbps} Mbps${m.avgLatencyMs !== null ? ` · 均延 ${m.avgLatencyMs}ms` : ''}`
          : '资料已收录·待补充实测',
      lastTestTime: m.testTime || m.updatedAt,
      nodeTestImg: m.nodeTestImg,
      timeWindow: m.timeWindow,
      networkPeriod: m.networkPeriod,
      responseRate: m.responseRate,
      avgLatencyMs: m.avgLatencyMs,
      medianSpeedMbps: m.medianSpeedMbps
    };
  });

  const allItems = [...top5Items, ...dynamicItems];

  // Auto-generate authentic daily briefing
  const risers = dynamicItems.filter(i => i.change === 'up').sort((a, b) => b.changeDelta - a.changeDelta);
  const fallers = dynamicItems.filter(i => i.change === 'down').sort((a, b) => b.changeDelta - a.changeDelta);
  const newcomers = dynamicItems.filter(i => i.change === 'new');
  const hasRealChanges = risers.length > 0 || fallers.length > 0 || newcomers.length > 0;

  const briefing = {
    summary: hasRealChanges
      ? `今日共有 ${risers.length} 家机场排名上升、${fallers.length} 家下降${newcomers.length > 0 ? `、${newcomers.length} 家新晋入榜` : ''}；TOP 5 固定编辑推荐保持不变。`
      : '今日动态排名池无新增波动，整体榜单与前一日保持一致（系统坚持无真实数据变化不人为制造排名波动原则）。',
    topRiser: risers[0] ? `${risers[0].name}（↑ ${risers[0].changeDelta}，现第 ${risers[0].rank} 名）` : '暂无上升变动',
    topFaller: fallers[0] ? `${fallers[0].name}（↓ ${fallers[0].changeDelta}，现第 ${fallers[0].rank} 名）` : '暂无下降变动',
    newEntries: newcomers.length > 0 ? newcomers.map(n => n.name).join('、') : '今日无新入榜品牌（20 家完整收录）',
    latestMaintenance: '当前 20 家收录品牌资料均已核验至 2026-12-03；梯子云日本单节点超时、隐形人 3 节点超时已在实测记录中如实标注。',
    latestPricing: '大佬云更新 ¥19.99/月（120GB）及优惠码 dly888（7 折）；暮光加速至尊版 1500GB 月付 ¥180；飞猫云月付 ¥15 起。',
    latestSpeedTest: '已收录暮光加速、隐形人、飞猫云、梯子云、FLYV、灵动云 6 大时段宽带节点实测图；FLYV 傍晚均延 39.6ms，灵动云晚高峰 60 节点 100% 连通。'
  };

  // Detect whether content actually changed compared to prevSnapshot
  const prevItemsDigest = prevSnapshot ? JSON.stringify(prevSnapshot.items.map(i => ({ id: i.id, rank: i.rank, score: i.score }))) : '';
  const currItemsDigest = JSON.stringify(allItems.map(i => ({ id: i.id, rank: i.rank, score: i.score })));
  const contentChanged = prevItemsDigest !== currItemsDigest;

  const snapshot = {
    date: now.date,
    timezone: 'Asia/Shanghai (UTC+8)',
    lastCheckedAt: now.iso,
    lastCheckedDisplay: now.display,
    lastCollectedAt: '2026-12-03T14:20:00+08:00',
    lastCalculatedAt: now.iso,
    lastContentUpdatedAt: contentChanged || !prevSnapshot ? now.iso : prevSnapshot.lastContentUpdatedAt,
    contentChanged,
    totalBrands: allItems.length,
    briefing,
    items: allItems
  };

  fs.writeFileSync(LATEST_PATH, JSON.stringify(snapshot, null, 2), 'utf8');
  fs.writeFileSync(path.join(HISTORY_DIR, `${now.date}.json`), JSON.stringify(snapshot, null, 2), 'utf8');

  // Update history index & copy to public/data/rankings/ for client-side date/range switching
  const historyFiles = fs.readdirSync(HISTORY_DIR).filter(f => f.endsWith('.json')).sort();
  const historyRecords = historyFiles.map(f => {
    const data = JSON.parse(fs.readFileSync(path.join(HISTORY_DIR, f), 'utf8'));
    return {
      date: data.date,
      lastCalculatedAt: data.lastCalculatedAt,
      briefing: data.briefing.summary,
      items: data.items.map(i => ({
        id: i.id,
        name: i.name,
        rank: i.rank,
        prevRank: i.prevRank,
        change: i.change,
        changeDelta: i.changeDelta,
        score: i.score,
        isEditorialLocked: i.isEditorialLocked
      }))
    };
  });

  fs.writeFileSync(HISTORY_INDEX_PATH, JSON.stringify({ updatedAt: now.iso, records: historyRecords }, null, 2), 'utf8');
  fs.writeFileSync(path.join(PUBLIC_RANKINGS_DIR, 'latest.json'), JSON.stringify(snapshot, null, 2), 'utf8');
  fs.writeFileSync(path.join(PUBLIC_RANKINGS_DIR, 'history.json'), JSON.stringify({ updatedAt: now.iso, records: historyRecords }, null, 2), 'utf8');

  console.log(`[Ranking Engine] Snapshot saved for ${now.date} (${allItems.length} brands). ContentChanged=${contentChanged}`);
}

main();
