import { NextRequest, NextResponse } from "next/server";
import { generateRawGuide } from "@/lib/ai";
import { batchSearchPoi } from "@/lib/amap";
import { batchSearchImages, buildSearchQuery } from "@/lib/unsplash";
import type { TravelGuide, GuidePlace, DayPlan, DayItem } from "@/types/guide";

// 内存存储（演示项目用，生产环境需替换为数据库）
const guideStore = new Map<string, TravelGuide>();

export async function POST(request: NextRequest) {
  try {
    const { prompt } = await request.json();

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json(
        { error: "请输入旅行需求描述" },
        { status: 400 }
      );
    }

    // 1. AI 生成攻略原始结构
    console.log("🤖 AI 生成攻略中...");
    const raw = await generateRawGuide(prompt);

    // 生成唯一 ID
    const id = `guide_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

    // 2. 批量查询高德 POI 数据
    console.log("📍 查询地理位置数据...");
    const poiMap = await batchSearchPoi(
      raw.places.map((p) => ({ name: p.name, type: p.type })),
      raw.destination
    );

    // 3. 批量获取 Unsplash 图片（使用优化的关键词策略）
    console.log("🖼️ 获取图片...");
    const imageQueries = raw.places.map((p) => {
      const queries = buildSearchQuery(p.name, p.type, raw.destination);
      // 使用最佳策略的关键词（第一个）
      return queries[0];
    });
    const imageMap = await batchSearchImages(imageQueries, 2);

    // 获取封面图
    const coverImages = await batchSearchImages(
      [`${raw.destination} city skyline travel`],
      1
    );
    const coverImage = coverImages.get(
      `${raw.destination} city skyline travel`
    )?.[0]?.url;

    // 4. 组装完整攻略数据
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
      items: dp.items.map((item): DayItem => {
        const placeIdx = raw.places.findIndex(
          (p) => p.name === item.placeName
        );
        return {
          time: item.time,
          label: timeLabels[item.time] || item.time,
          placeId: `place_${placeIdx >= 0 ? placeIdx : 0}`,
          activity: item.activity,
          tips: item.tips,
        };
      }),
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

    // 存入内存
    guideStore.set(id, guide);

    console.log("✅ 攻略生成完成:", id);
    return NextResponse.json(guide);
  } catch (error) {
    console.error("生成攻略失败:", error);
    const message =
      error instanceof Error ? error.message : "生成攻略失败，请重试";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

/** 获取已生成的攻略（用于分享链接） */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json({ error: "缺少攻略 ID" }, { status: 400 });
  }

  const guide = guideStore.get(id);
  if (!guide) {
    return NextResponse.json({ error: "攻略不存在或已过期" }, { status: 404 });
  }

  return NextResponse.json(guide);
}
