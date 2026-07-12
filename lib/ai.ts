import type { RawGuide } from "@/types/guide";
import {
  getCityInfo,
  extractCity,
  DEFAULT_CITY,
} from "@/lib/city-data";

const AI_API_KEY = process.env.AI_API_KEY || "";
const AI_API_URL =
  process.env.AI_API_URL || "https://api.anthropic.com/v1/messages";
const AI_MODEL = process.env.AI_MODEL || "claude-sonnet-4-5-20250929";

const SYSTEM_PROMPT = `你是一个资深的中文旅旅行规划师。根据用户的旅行需求，生成一份详细实用的旅行攻略。

你必须返回严格符合以下格式的 JSON（不要包含 markdown 代码块标记）：

{
  "destination": "城市名",
  "days": 数字,
  "tags": ["标签1", "标签2"],
  "budget": 数字（人均预算/元）,
  "dayPlans": [
    {
      "day": 1,
      "title": "第1天主题",
      "items": [
        {
          "time": "morning",
          "placeName": "地点全称（必须是真实存在的景点或餐厅）",
          "activity": "具体活动描述（含时间建议）",
          "tips": "实用小贴士"
        }
      ]
    }
  ],
  "places": [
    {
      "name": "地点全称（必须与 dayPlans 中的 placeName 完全一致）",
      "type": "spot",
      "description": "详细介绍（80-150字，含亮点、特色、适合人群）",
      "reason": "推荐理由",
      "dishes": ["招牌菜1", "招牌菜2"]  // 仅 type="restaurant" 时需要
    }
  ],
  "transportation": "城市间交通建议 + 市内交通方式 + 各景点间交通参考",
  "tips": ["实用注意事项1", "注意事项2", ...共5-8条，覆盖安全/季节/预订/穿搭等"]
}

核心规则：
1. 每天安排 2-3 个地点，分别对应 morning、afternoon、evening
2. 景点(type:"spot")和餐厅(type:"restaurant")交替安排，不要连续两个餐厅
3. places 数组必须包含 dayPlans 中出现的每一个 placeName
4. 只推荐该城市真实存在、知名度高的景点和餐厅
5. 餐厅的 dishes 字段必填，列出 4-6 道该店招牌菜
6. 行程要合理：同一天的地点地理位置相近，不要东奔西跑
7. 所有文字使用中文，描述要生动有感染力`;

/**
 * 调用 AI 生成旅行攻略原始结构
 */
export async function generateRawGuide(
  userPrompt: string
): Promise<RawGuide> {
  logAPI("AI", "开始生成攻略", { prompt: userPrompt.slice(0, 100) });

  if (!AI_API_KEY) {
    logAPI("AI", "未配置 API Key，使用城市数据库生成");
    return getCityBasedGuide(userPrompt);
  }

  const startTime = Date.now();
  try {
    const isAnthropic = AI_API_URL.includes("anthropic.com");
    const result = isAnthropic
      ? await callAnthropicAPI(userPrompt)
      : await callOpenAIAPI(userPrompt);

    logAPI("AI", "生成成功", { duration: `${Date.now() - startTime}ms` });
    return result;
  } catch (error) {
    const message = error instanceof Error ? error.message : "未知错误";
    logAPI("AI", "调用失败，降级到城市数据库", { error: message });
    return getCityBasedGuide(userPrompt);
  }
}

async function callAnthropicAPI(userPrompt: string): Promise<RawGuide> {
  const res = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": AI_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 4096,
      messages: [
        { role: "user", content: `${SYSTEM_PROMPT}\n\n用户需求：${userPrompt}` },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Anthropic API 返回 ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return parseAIResponse(data.content[0].text);
}

async function callOpenAIAPI(userPrompt: string): Promise<RawGuide> {
  const res = await fetch(AI_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${AI_API_KEY}`,
    },
    body: JSON.stringify({
      model: AI_MODEL,
      max_tokens: 4096,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI API 返回 ${res.status}: ${err.slice(0, 200)}`);
  }

  const data = await res.json();
  return parseAIResponse(data.choices[0].message.content);
}

function parseAIResponse(text: string): RawGuide {
  let cleaned = text.trim();
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.slice(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.slice(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.slice(0, -3);
  }
  cleaned = cleaned.trim();
  return JSON.parse(cleaned);
}

/**
 * 基于城市数据库生成攻略（有真实数据时优于纯 mock）
 */
function getCityBasedGuide(userPrompt: string): RawGuide {
  const cityName = extractCity(userPrompt) || DEFAULT_CITY;
  const city = getCityInfo(cityName);

  // 从输入中提取天数
  const daysMatch = userPrompt.match(/(\d+)天/);
  const days = daysMatch ? Math.min(parseInt(daysMatch[1]), 5) : 2;

  // 从输入中提取偏好标签
  const tags = extractTags(userPrompt, city?.defaultTags || ["自然风光", "美食之旅"]);

  if (!city) {
    // 数据库中没有这个城市，用通用逻辑
    return getGenericMock(cityName, days, tags);
  }

  // 使用城市数据库构建攻略
  return buildGuideFromCity(city, days, tags);
}

function extractTags(userPrompt: string, defaults: string[]): string[] {
  const tagMap: Record<string, string> = {
    自然: "自然风光", 风光: "自然风光", 山水: "自然风光", 户外: "自然风光",
    美食: "美食之旅", 小吃: "美食之旅", 火锅: "美食之旅", 烧烤: "美食之旅",
    历史: "人文历史", 文化: "人文历史", 古迹: "人文历史", 人文: "人文历史",
    亲子: "亲子时光", 小孩: "亲子时光", 孩子: "亲子时光",
    文艺: "文艺打卡", 拍照: "文艺打卡", 小众: "文艺打卡",
  };

  for (const [key, tag] of Object.entries(tagMap)) {
    if (userPrompt.includes(key) && !defaults.includes(tag)) {
      defaults = [tag, ...defaults].slice(0, 3);
    }
  }
  return defaults.slice(0, 3);
}

function buildGuideFromCity(
  city: import("@/lib/city-data").CityInfo,
  days: number,
  tags: string[]
): RawGuide {
  // 选择景点和餐厅进行编排
  const spots = [...city.spots];
  const restaurants = [...city.restaurants];

  // 根据天数计算需要的地点数
  const spotsPerDay = 2;
  const restaurantsPerDay = 1;
  const neededSpots = Math.min(spotsPerDay * days, spots.length);
  const neededRestaurants = Math.min(restaurantsPerDay * days, restaurants.length);

  const dayPlans: RawGuide["dayPlans"] = [];
  const placesMap = new Map<string, RawGuide["places"][0]>();

  const dayTemplates = [
    { title: "抵达{城}，感受城市初印象", morning: 0, afternoon: 0, evening: 0 },
    { title: "深入探索{城}的精华", morning: 1, afternoon: 1, evening: 1 },
    { title: "{城}深度文化之旅", morning: 0, afternoon: 1, evening: 0 },
    { title: "寻味{城}，美食与市井", morning: 0, afternoon: 1, evening: 0 },
    { title: "告别{城}，最后的惊喜", morning: 0, afternoon: 0, evening: 0 },
  ];

  let spotIdx = 0;
  let restIdx = 0;

  for (let d = 0; d < days; d++) {
    const template = dayTemplates[d % dayTemplates.length];
    const items: RawGuide["dayPlans"][0]["items"] = [];

    // 上午：景点
    if (spotIdx < neededSpots) {
      const spot = spots[spotIdx % spots.length];
      items.push({
        time: "morning" as const,
        placeName: spot.name,
        activity: d === 0
          ? `抵达${city.name}后，前往${spot.name}，感受城市的第一印象`
          : `前往${spot.name}，开启精彩的一天`,
        tips: spotIdx === 0 ? "建议早上早点出发，避开人流高峰" : undefined,
      });
      placesMap.set(spot.name, {
        name: spot.name,
        type: "spot" as const,
        description: spot.description,
        reason: spot.reason,
      });
      spotIdx++;
    }

    // 下午：景点或餐厅
    if (restIdx < neededRestaurants && items.length >= 1) {
      const rest = restaurants[restIdx % restaurants.length];
      items.push({
        time: "afternoon" as const,
        placeName: rest.name,
        activity: `到${rest.name}品尝${city.name}特色美食，补充能量`,
      });
      placesMap.set(rest.name, {
        name: rest.name,
        type: "restaurant" as const,
        description: rest.description,
        reason: rest.reason,
        dishes: rest.dishes,
      });
      restIdx++;
    } else if (spotIdx < neededSpots) {
      const spot = spots[spotIdx % spots.length];
      items.push({
        time: "afternoon" as const,
        placeName: spot.name,
        activity: `游览${spot.name}，慢慢感受${city.name}的独特魅力`,
        tips: "预留充足的游览时间",
      });
      placesMap.set(spot.name, {
        name: spot.name,
        type: "spot" as const,
        description: spot.description,
        reason: spot.reason,
      });
      spotIdx++;
    }

    // 晚上：餐厅或景点
    if (restIdx < neededRestaurants) {
      const rest = restaurants[restIdx % restaurants.length];
      items.push({
        time: "evening" as const,
        placeName: rest.name,
        activity: `晚餐时间，在${rest.name}享受一顿地道的${city.name}美食`,
      });
      placesMap.set(rest.name, {
        name: rest.name,
        type: "restaurant" as const,
        description: rest.description,
        reason: rest.reason,
        dishes: rest.dishes,
      });
      restIdx++;
    } else if (spotIdx < neededSpots) {
      const spot = spots[spotIdx % spots.length];
      items.push({
        time: "evening" as const,
        placeName: spot.name,
        activity: `傍晚的${spot.name}别有一番风情，享受${city.name}的夜景`,
      });
      placesMap.set(spot.name, {
        name: spot.name,
        type: "spot" as const,
        description: spot.description,
        reason: spot.reason,
      });
      spotIdx++;
    }

    if (items.length > 0) {
      dayPlans.push({
        day: d + 1,
        title: template.title.replace(/\{城\}/g, city.name),
        items,
      });
    }
  }

  return {
    destination: city.name,
    days: dayPlans.length,
    tags,
    budget: estimateBudget(city.name, days),
    dayPlans,
    places: Array.from(placesMap.values()),
    transportation: city.transportation,
    tips: city.tips,
  };
}

function estimateBudget(city: string, days: number): number {
  // 不同城市基础预算不同
  const base: Record<string, number> = {
    北京: 600, 上海: 600, 杭州: 500, 成都: 400,
    西安: 400, 厦门: 450,
  };
  return (base[city] || 500) * days;
}

/**
 * 通用 mock（数据库中没有的城市时使用）
 */
function getGenericMock(
  city: string,
  days: number,
  tags: string[]
): RawGuide {
  return {
    destination: city,
    days,
    tags,
    budget: 500 * days,
    transportation: `建议乘坐高铁前往${city}，市内可乘坐地铁和公交出行。`,
    tips: [
      "提前预订酒店和景点门票",
      "随身携带身份证",
      "关注当地天气预报",
      "注意饮食卫生",
      "保管好随身物品",
    ],
    dayPlans: Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      title: `第${i + 1}天：探索${city}`,
      items: [
        {
          time: "morning" as const,
          placeName: `${city}市中心景区`,
          activity: `游览${city}市中心，感受城市氛围`,
        },
        {
          time: "afternoon" as const,
          placeName: `${city}特色美食街`,
          activity: "品尝当地特色美食",
        },
        {
          time: "evening" as const,
          placeName: `${city}夜市`,
          activity: `逛${city}夜市，感受夜生活`,
        },
      ],
    })),
    places: [
      {
        name: `${city}市中心景区`,
        type: "spot" as const,
        description: `${city}最核心的旅游区域，汇集了主要景点和商业设施。`,
        reason: `${city}必游之地`,
      },
      {
        name: `${city}特色美食街`,
        type: "restaurant" as const,
        description: `${city}最受欢迎的美食聚集地。`,
        reason: "品尝地道美食的好去处",
        dishes: [`${city}特色菜1`, `${city}特色菜2`, "当地小吃"],
      },
      {
        name: `${city}夜市`,
        type: "spot" as const,
        description: `${city}最热闹的夜间活动场所。`,
        reason: "感受当地夜生活",
      },
    ],
  };
}

// ============================================
// API 调用日志
// ============================================
interface LogEntry {
  timestamp: string;
  service: string;
  action: string;
  details: Record<string, string>;
}

const apiLogs: LogEntry[] = [];
const MAX_LOGS = 100;

export function logAPI(
  service: string,
  action: string,
  details: Record<string, string> = {}
): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    service,
    action,
    details,
  };
  apiLogs.push(entry);
  if (apiLogs.length > MAX_LOGS) apiLogs.shift();

  // 开发模式下输出到控制台
  if (process.env.NODE_ENV === "development") {
    const icon = details.error ? "❌" : "✓";
    console.log(`${icon} [${service}] ${action}`, details);
  }
}

/** 获取最近日志（供调试面板使用） */
export function getRecentLogs(count = 20): LogEntry[] {
  return apiLogs.slice(-count);
}
