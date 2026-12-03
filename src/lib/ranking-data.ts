import fs from 'node:fs';
import path from 'node:path';

export interface ScoreBreakdownItem {
  key: string;
  label: string;
  weight: number;
  score: number;
  note: string;
}

export interface RankedBrandItem {
  rank: number;
  prevRank: number;
  change: 'up' | 'down' | 'same' | 'new' | 'locked';
  changeDelta: number;
  isEditorialLocked: boolean;
  id: string;
  name: string;
  englishName: string;
  affUrl: string;
  detailUrl: string;
  minMonthlyPrice: number | null;
  minPlanTraffic: string;
  protocols: string;
  lineTypes: string;
  regions: string;
  nodeCount: string;
  promoCode: string;
  promoDiscount: string;
  hasSufficientData: boolean;
  score: number | null;
  scoreBreakdown: ScoreBreakdownItem[];
  dataStatus: string;
  networkStatus: string;
  lastTestTime: string;
  nodeTestImg: string | null;
  timeWindow: string;
  networkPeriod: string;
  responseRate: number | null;
  avgLatencyMs: number | null;
  medianSpeedMbps: number | null;
}

export interface RankingBriefing {
  summary: string;
  topRiser: string;
  topFaller: string;
  newEntries: string;
  latestMaintenance: string;
  latestPricing: string;
  latestSpeedTest: string;
}

export interface RankingSnapshot {
  date: string;
  timezone: string;
  lastCheckedAt: string;
  lastCheckedDisplay: string;
  lastCollectedAt: string;
  lastCalculatedAt: string;
  lastContentUpdatedAt: string;
  contentChanged: boolean;
  totalBrands: number;
  briefing: RankingBriefing;
  items: RankedBrandItem[];
}

export interface RankingHistoryIndex {
  updatedAt: string;
  records: {
    date: string;
    lastCalculatedAt: string;
    briefing: string;
    items: {
      id: string;
      name: string;
      rank: number;
      prevRank: number;
      change: string;
      changeDelta: number;
      score: number | null;
      isEditorialLocked: boolean;
    }[];
  }[];
}

export function getLatestRanking(): RankingSnapshot {
  const latestPath = path.resolve('data/rankings/latest.json');
  const raw = fs.readFileSync(latestPath, 'utf-8');
  return JSON.parse(raw) as RankingSnapshot;
}

export function getRankingHistory(): RankingHistoryIndex {
  const historyPath = path.resolve('data/rankings/history-index.json');
  if (!fs.existsSync(historyPath)) {
    return { updatedAt: '', records: [] };
  }
  const raw = fs.readFileSync(historyPath, 'utf-8');
  return JSON.parse(raw) as RankingHistoryIndex;
}
