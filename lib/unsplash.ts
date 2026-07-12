import type { UnsplashImage } from "@/types/guide";
import { logAPI } from "@/lib/ai";

const UNSPLASH_KEY = process.env.UNSPLASH_ACCESS_KEY || "";

/**
 * 图片搜索关键词优化规则
 */
const KEYWORD_STRATEGIES: Record<
  string,
  (name: string, city: string) => string[]
> = {
  spot: (name, city) => [
    // 策略1：中文名 + 城市 + travel
    `${name} ${city} travel`,
    // 策略2：地名 + landmark
    `${name} landmark`,
    // 策略3：纯英文翻译尝试（用拼音）
    `${city} tourism`,
    // 策略4：风景通用词
    `${name} scenery`,
  ],
  restaurant: (name, _city) => [
    // 策略1：食物摄影
    `${name} food photography`,
    // 策略2：餐厅室内
    `chinese restaurant interior`,
    // 策略3：中文菜
    `chinese cuisine dish`,
    // 策略4：美食特写
    `asian food closeup`,
  ],
};

/**
 * 从 Unsplash 搜索图片（多策略尝试）
 */
export async function searchImages(
  query: string,
  count = 2
): Promise<UnsplashImage[]> {
  logAPI("Unsplash", "开始搜索", { query });

  if (!UNSPLASH_KEY) {
    logAPI("Unsplash", "未配置 Key，使用占位图", { query });
    return getMockImages(query, count);
  }

  const startTime = Date.now();
  try {
    const images = await doUnsplashSearch(query, count);
    if (images.length > 0) {
      logAPI("Unsplash", "搜索成功", {
        query,
        count: String(images.length),
        duration: `${Date.now() - startTime}ms`,
      });
      return images;
    }

    // 如果没结果，尝试简化查询
    const simplified = query.split(" ").slice(0, 2).join(" ");
    if (simplified !== query) {
      logAPI("Unsplash", "原词无结果，尝试简化", { original: query, simplified });
      const retry = await doUnsplashSearch(simplified, count);
      if (retry.length > 0) return retry;
    }

    logAPI("Unsplash", "无结果，使用占位图", { query });
    return getMockImages(query, count);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "未知错误";
    logAPI("Unsplash", "搜索异常，降级", { query, error: msg });
    return getMockImages(query, count);
  }
}

async function doUnsplashSearch(
  query: string,
  count: number
): Promise<UnsplashImage[]> {
  const params = new URLSearchParams({
    query,
    per_page: String(count),
    orientation: "landscape",
    content_filter: "high",
  });

  const url = `https://api.unsplash.com/search/photos?${params}`;

  try {
    const res = await fetch(url, {
      headers: { Authorization: `Client-ID ${UNSPLASH_KEY}` },
      signal: AbortSignal.timeout(5000),
    });

    if (!res.ok) return [];

    const data = await res.json();
    return (data.results || []).map(
      (item: Record<string, unknown>) =>
        ({
          url: (item.urls as Record<string, string>)?.regular || "",
          thumb: (item.urls as Record<string, string>)?.small || "",
          alt: (item.alt_description as string) || query,
          author: (item.user as Record<string, string>)?.name || "Unknown",
        } as UnsplashImage)
    );
  } catch {
    return [];
  }
}

/**
 * 为地点生成优化的搜索关键词
 */
export function buildSearchQuery(
  placeName: string,
  placeType: "spot" | "restaurant",
  city: string
): string[] {
  const strategies = KEYWORD_STRATEGIES[placeType];
  return strategies(placeName, city);
}

/**
 * 批量搜索图片
 */
export async function batchSearchImages(
  queries: string[],
  countPerQuery = 2
): Promise<Map<string, UnsplashImage[]>> {
  const results = new Map<string, UnsplashImage[]>();

  for (const query of queries) {
    const images = await searchImages(query, countPerQuery);
    results.set(query, images);
    // 避免请求过快（Unsplash 限流 50次/小时）
    await new Promise((r) => setTimeout(r, 200));
  }

  return results;
}

/**
 * 占位图生成
 */
function getMockImages(query: string, count: number): UnsplashImage[] {
  return Array.from({ length: count }, (_, i) => ({
    url: `https://picsum.photos/seed/${encodeURIComponent(query)}${i}/800/600`,
    thumb: `https://picsum.photos/seed/${encodeURIComponent(query)}${i}/400/300`,
    alt: query,
    author: "Placeholder Image",
  }));
}
