/**
 * 客户端攻略生成模块
 * 用于 GitHub Pages 等静态托管环境（无服务器 API）
 * 使用城市数据库 + 占位图，完全在浏览器中运行
 */
import type { TravelGuide, GuidePlace, DayPlan, DayItem } from "@/types/guide";
import { generateRawGuide } from "@/lib/ai";
import { batchSearchPoi } from "@/lib/amap";
import { batchSearchImages, buildSearchQuery } from "@/lib/unsplash";

// 内存存储
const guideStore = new Map<string, TravelGuide>();

export async function generateGuide(prompt: string): Promise<TravelGuide> {
  // 1. 生成攻略原始数据
  const raw = await generateRawGuide(prompt);

  const id = `guide_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  // 2. 查询 POI 数据（有 Key 则真实查询，无则城市数据库降级）
  const poiMap = await batchSearchPoi(
    raw.places.map((p) => ({ name: p.name, type: p.type })),
    raw.destination
  );

  // 3. 获取图片
  const imageQueries = raw.places.map((p) => {
    const queries = buildSearchQuery(p.name, p.type, raw.destination);
    return queries[0];
  });
  const imageMap = await batchSearchImages(imageQueries, 2);

  // 封面图
  const coverQueries = buildSearchQuery(raw.destination, "spot", raw.destination);
  const coverImages = await batchSearchImages([coverQueries[0]], 1);
  const coverImage = coverImages.get(coverQueries[0])?.[0]?.url;

  // 4. 组装
  const places: GuidePlace[] = raw.places.map((p, i) => ({
    id: `place_${i}`,
    name: p.name,
    type: p.type,
    description: p.description,
    reason: p.reason,
    poi: poiMap.get(p.name),
    images: imageMap.get(imageQueries[i]) || [],
    dishes: p.dishes,
  }));

  const timeLabels: Record<string, string> = {
    morning: "上午",
    afternoon: "下午",
    evening: "晚上",
  };

  const dayPlans: DayPlan[] = raw.dayPlans.map((dp) => ({
    day: dp.day,
    title: dp.title,
    items: dp.items.map((item): DayItem => ({
      time: item.time,
      label: timeLabels[item.time] || item.time,
      placeId: `place_${raw.places.findIndex((p) => p.name === item.placeName)}`,
      activity: item.activity,
      tips: item.tips,
    })),
  }));

  const guide: TravelGuide = {
    id,
    destination: raw.destination,
    days: raw.days,
    tags: raw.tags,
    budget: raw.budget,
    dayPlans,
    places,
    transportation: raw.transportation,
    tips: raw.tips,
    createdAt: new Date().toISOString(),
    coverImage,
  };

  // 存入内存（同一会话内可通过 GET 获取）
  guideStore.set(id, guide);

  // 也存入 sessionStorage 供跨页面使用
  if (typeof window !== "undefined") {
    sessionStorage.setItem(`guide_${id}`, JSON.stringify(guide));
  }

  return guide;
}

export function getGuide(id: string): TravelGuide | null {
  // 先查 sessionStorage
  if (typeof window !== "undefined") {
    const cached = sessionStorage.getItem(`guide_${id}`);
    if (cached) {
      try {
        return JSON.parse(cached);
      } catch {
        // ignore
      }
    }
  }
  return guideStore.get(id) || null;
}
