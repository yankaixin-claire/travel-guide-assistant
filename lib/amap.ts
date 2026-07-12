import type { PoiData } from "@/types/guide";
import { getCityInfo, extractCity, type CitySpot, type CityRestaurant } from "@/lib/city-data";
import { logAPI } from "@/lib/ai";

const AMAP_KEY = process.env.AMAP_KEY || "";

/**
 * 高德地图 POI 搜索（带模糊匹配）
 * 对 AI 生成的地点名进行多种尝试以找到高德标准名称
 */
export async function searchPoi(
  keyword: string,
  city: string,
  type?: "spot" | "restaurant"
): Promise<PoiData | null> {
  logAPI("高德", "开始搜索", { keyword, city, type: type || "all" });

  if (!AMAP_KEY) {
    logAPI("高德", "未配置 Key，使用城市数据库降级", { keyword });
    return getMockPoiFromCityDB(keyword, city, type);
  }

  const startTime = Date.now();
  try {
    // 策略 1：直接用原名搜索
    let result = await doSearch(keyword, city, type);
    if (result) {
      logAPI("高德", "精确匹配成功", { keyword, duration: `${Date.now() - startTime}ms` });
      return result;
    }

    // 策略 2：去掉常见后缀再搜
    const simplified = simplifyKeyword(keyword);
    if (simplified !== keyword) {
      logAPI("高德", "原词无结果，尝试简化词", { original: keyword, simplified });
      result = await doSearch(simplified, city, type);
      if (result) {
        logAPI("高德", "简化匹配成功", { keyword: simplified, duration: `${Date.now() - startTime}ms` });
        return result;
      }
    }

    // 策略 3：用城市名+关键词搜索
    const withCity = `${city}${simplified}`;
    if (withCity !== keyword && withCity !== simplified) {
      result = await doSearch(withCity, undefined, type);
      if (result) {
        logAPI("高德", "城市前缀匹配成功", { keyword: withCity });
        return result;
      }
    }

    logAPI("高德", "所有策略无结果，使用城市数据库降级", { keyword });
    return getMockPoiFromCityDB(keyword, city, type);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "未知错误";
    logAPI("高德", "搜索异常，降级", { keyword, error: msg });
    return getMockPoiFromCityDB(keyword, city, type);
  }
}

/**
 * 执行高德搜索请求
 */
async function doSearch(
  keyword: string,
  city?: string,
  type?: "spot" | "restaurant"
): Promise<PoiData | null> {
  let searchType = "";
  if (type === "spot") {
    searchType = "风景名胜|公园|景点|博物馆|纪念馆|寺庙|古迹";
  } else if (type === "restaurant") {
    searchType = "餐厅|餐饮|美食|小吃";
  }

  const params = new URLSearchParams({
    key: AMAP_KEY,
    keywords: keyword,
    offset: "3",
    extensions: "all",
  });
  if (city) params.set("city", city);
  if (searchType) params.set("types", searchType);

  const url = `https://restapi.amap.com/v3/place/text?${params}`;

  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    const data = await res.json();

    if (data.status !== "1" || !data.pois?.length) {
      return null;
    }

    // 选择最佳匹配：优先选名称最相似的
    const best = findBestMatch(keyword, data.pois);
    return formatPoi(best);
  } catch {
    return null;
  }
}

/**
 * 模糊匹配：从搜索结果中选最佳匹配
 */
function findBestMatch(keyword: string, pois: Array<Record<string, unknown>>): Record<string, unknown> {
  if (pois.length === 1) return pois[0];

  // 按名称相似度排序
  const scored = pois.map((poi) => {
    const name = (poi.name as string) || "";
    return {
      poi,
      score: similarityScore(keyword, name),
    };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored[0].poi;
}

/**
 * 简单的名称相似度打分
 */
function similarityScore(query: string, target: string): number {
  const q = query.replace(/[^一-龥a-zA-Z]/g, "").toLowerCase();
  const t = target.replace(/[^一-龥a-zA-Z]/g, "").toLowerCase();

  if (q === t) return 100;
  if (t.includes(q) || q.includes(t)) return 80;

  // 逐字匹配
  let matches = 0;
  for (const char of q) {
    if (t.includes(char)) matches++;
  }
  return (matches / q.length) * 50;
}

/**
 * 简化关键词：去掉常见后缀
 */
function simplifyKeyword(keyword: string): string {
  const suffixes = [
    "风景区", "景区", "公园", "博物馆", "纪念馆",
    "步行街", "美食街", "小吃街", "商业街", "古街", "老街",
    "餐厅", "饭店", "酒楼", "火锅", "老店",
    "国家级", "省级", "市级",
    "旅游区", "度假区", "游览区",
  ];

  let result = keyword;
  for (const suffix of suffixes) {
    if (result.endsWith(suffix)) {
      result = result.slice(0, -suffix.length);
      break;
    }
  }
  return result || keyword;
}

function formatPoi(poi: Record<string, unknown>): PoiData {
  const location = (poi.location as string) || "";
  const name = (poi.name as string) || "";
  const address = (poi.address as string) || "";
  const tel = (poi.tel as string) || "";

  const photos: string[] = [];
  const photoList = poi.photos as Array<{ url: string }> | undefined;
  if (photoList?.length) {
    for (const p of photoList) {
      if (p.url) photos.push(p.url);
    }
  }

  // 购票引导链接
  let ticketUrl = "";
  if (name) {
    ticketUrl = `https://you.ctrip.com/search/?keyword=${encodeURIComponent(name)}`;
  }

  return {
    name,
    address,
    location,
    tel: tel || undefined,
    photos: photos.length > 0 ? photos : undefined,
    ticketUrl,
  };
}

/**
 * 批量搜索
 */
export async function batchSearchPoi(
  places: { name: string; type: "spot" | "restaurant"; searchKeyword?: string }[],
  city: string
): Promise<Map<string, PoiData>> {
  const results = new Map<string, PoiData>();

  for (const place of places) {
    const keyword = place.searchKeyword || place.name;
    const poi = await searchPoi(keyword, city, place.type);
    if (poi) {
      results.set(place.name, poi);
    }
    // 避免请求过快
    await new Promise((r) => setTimeout(r, 100));
  }

  return results;
}

/**
 * 从城市数据库获取模拟 POI 数据
 */
function getMockPoiFromCityDB(
  keyword: string,
  cityName: string,
  type?: string
): PoiData {
  const city = getCityInfo(cityName);
  const simplified = simplifyKeyword(keyword);

  if (city) {
    // 尝试在数据库中查找匹配的地点
    if (!type || type === "spot") {
      const spot = city.spots.find(
        (s: CitySpot) =>
          s.name.includes(simplified) || simplified.includes(s.name)
      );
      if (spot) {
        return {
          name: spot.name,
          address: `${city.name}市${spot.name}`,
          location: city.center,
          ticketUrl: `https://you.ctrip.com/search/?keyword=${encodeURIComponent(spot.name)}`,
        };
      }
    }

    if (!type || type === "restaurant") {
      const rest = city.restaurants.find(
        (r: CityRestaurant) =>
          r.name.includes(simplified) || simplified.includes(r.name)
      );
      if (rest) {
        return {
          name: rest.name,
          address: `${city.name}市${rest.name}`,
          location: city.center,
          ticketUrl: `https://you.ctrip.com/search/?keyword=${encodeURIComponent(rest.name)}`,
        };
      }
    }
  }

  // 兜底
  return {
    name: keyword,
    address: cityName ? `${cityName}市` : "",
    location: city?.center || "120.1550,30.2741",
    ticketUrl: `https://you.ctrip.com/search/?keyword=${encodeURIComponent(keyword)}`,
  };
}

/**
 * 获取高德地图 JS API 加载脚本 URL
 */
export function getAmapScriptUrl(): string {
  const key = AMAP_KEY || "YOUR_AMAP_KEY";
  return `https://webapi.amap.com/maps?v=2.0&key=${key}`;
}
