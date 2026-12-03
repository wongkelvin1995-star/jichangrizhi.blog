import type { BrandConfig } from './types';

/**
 * 首页固定品牌顺序配置表（20 家完整收录）
 * 前五名锁定为本站编辑推荐位置：
 * 01 灵动云
 * 02 暮光加速
 * 03 微风网络
 * 04 飞猫云
 * 05 大佬云
 * 第 6–20 名纳入动态排名池，由 Daily Ranking Engine PRO 结合真实实测与资料评分。
 */
export const BRAND_ORDER: BrandConfig[] = [
  {
    order: 1,
    name: '灵动云',
    id: 'lingdongyun',
    file: '灵动云_机场品牌资料_2026-11-23.md',
    tagline: 'IEPL/IPLC 专线与 BGP 智能调度，20-21 点晚高峰 60 节点 100% 连通零超时',
    badge: 'IEPL/IPLC 专线'
  },
  {
    order: 2,
    name: '暮光加速',
    id: 'muguang',
    file: '暮光加速_2026-11-23.md',
    tagline: 'BGP 智能路由 + IPLC 专线出口，至尊版 1500GB 仅 ¥180，凌晨 60 节点 100% 连通',
    badge: 'BGP + IPLC'
  },
  {
    order: 3,
    name: '微风网络',
    id: 'weifeng',
    file: '微风网络_2026-11-23.md',
    tagline: '平价高性价比大流量套餐与 IPLC 优化线路，支持多周期及不限时流量包',
    badge: '平价灵活'
  },
  {
    order: 4,
    name: '飞猫云',
    id: 'feimaoyun',
    file: '飞猫云_2026-11-23.md',
    tagline: '高性价比精简节点与 VLESS 专线，午高峰 19 节点 94.7% 响应，最低 ¥15/月起',
    badge: '高性价比'
  },
  {
    order: 5,
    name: '大佬云',
    id: 'dalaoyun',
    file: '大佬云_2026-11-23.md',
    missing: false,
    tagline: 'VLESS 协议与 IEPL 专线，最低月付 ¥19.99、全节点 1×、不限同时在线设备',
    badge: 'IEPL 专线'
  },
  {
    order: 6,
    name: 'FLYV（飞V）',
    id: 'flyv',
    file: '飞V_2026-11-23.md',
    tagline: '傍晚预高峰 60 节点 98.3% 响应、均延 39.6ms（新/港/台全线 11-35ms）',
    badge: '低延迟亚太'
  },
  {
    order: 7,
    name: '浪网',
    id: 'langwang',
    file: '浪网_2026-11-23.md',
    tagline: '平价月付与一次性流量包设计，面向深夜前及夜间娱乐与日常通用代理',
    badge: '通用代理'
  },
  {
    order: 8,
    name: '隐形人',
    id: 'yinxingren',
    file: '隐形人_2026-11-23.md',
    tagline: '早高峰 60 节点 95.0% 响应，香港 20 节点 100% 连通稳在 65-68ms',
    badge: '港日均衡'
  },
  {
    order: 9,
    name: '梯子云',
    id: 'tiziyun',
    file: '梯子云_2026-11-23.md',
    tagline: '下午办公平稳期 49 节点 98.0% 响应，台湾 10 节点全线 57-66ms',
    badge: '商务办公'
  },
  {
    order: 10,
    name: '无忧连接',
    id: 'wuyoulianjie',
    file: '无忧连接_2026-11-23.md',
    tagline: '稳定长周期年付与月度周期套餐，提供工单客服与多平台兼容',
    badge: '长周期年付'
  },
  {
    order: 11,
    name: 'Firefly',
    id: 'firefly',
    file: 'Firefly_2026-11-23.md',
    tagline: '轻量快速出海体验，主打流媒体观看与低延迟网页浏览',
    badge: '流媒体优化'
  },
  {
    order: 12,
    name: '全球云',
    id: 'quanqiuyun',
    file: '全球云_2026-11-23.md',
    tagline: '覆盖全球主要骨干节点，支持跨境电商、流媒体与跨平台协同',
    badge: '全球骨干'
  },
  {
    order: 13,
    name: '灵猫网络',
    id: 'lingmaoyun',
    file: '灵猫网络_2026-11-23.md',
    tagline: '灵动轻便的个人加速方案，简单易用的多系统快速导入',
    badge: '简单易用'
  },
  {
    order: 14,
    name: '闪跃 FlashLeap',
    id: 'shanyue',
    file: '闪跃_FlashLeap_2026-11-23.md',
    tagline: '低延迟线路优化，适配移动端与桌面端游戏及实时通信场景',
    badge: '低延迟优化'
  },
  {
    order: 15,
    name: '跨界云',
    id: 'kuajieyun',
    file: '跨界云_2026-11-23.md',
    tagline: '跨境办公与学术检索专用线路，保障主流科研与学习平台连接',
    badge: '学术办公'
  },
  {
    order: 16,
    name: 'Sogo云',
    id: 'sogoyun',
    file: 'Sogo云_2026-11-23.md',
    tagline: '注重稳定与客服响应的跨境网络接入服务',
    badge: '稳定服务'
  },
  {
    order: 17,
    name: '唯兔云（V2云）',
    id: 'weituyun',
    file: '唯兔云_V2云_2026-11-23.md',
    tagline: '多协议兼容节点与弹性流量包，适合多设备日常备用',
    badge: '多协议兼容'
  },
  {
    order: 18,
    name: 'U1S1（有一说一）',
    id: 'u1s1',
    file: 'U1S1_有一说一_2026-11-23.md',
    tagline: '透明计费与实测节点标注，提供直观的套餐与流量选项',
    badge: '实测透明'
  },
  {
    order: 19,
    name: '光速云 LightSpeed',
    id: 'guangsuyun',
    file: '光速云_LightSpeed_2026-12-03.md',
    tagline: '高速多线跨境加速与轻量灵活套餐，适配日常办公与流媒体',
    badge: '高速多线'
  },
  {
    order: 20,
    name: '星岛梦 StarDream',
    id: 'xingdaomeng',
    file: '星岛梦_StarDream_2026-12-03.md',
    tagline: '星岛梦全球节点加速服务，提供多地区线路与多端兼容支持',
    badge: '多地区覆盖'
  }
];
