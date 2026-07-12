import { NextRequest, NextResponse } from "next/server";
import { searchPoi } from "@/lib/amap";

/** 代理地点搜索（前端调用以避免跨域和 Key 暴露） */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const keyword = searchParams.get("keyword");
  const city = searchParams.get("city");
  const type = searchParams.get("type") as "spot" | "restaurant" | null;

  if (!keyword) {
    return NextResponse.json({ error: "缺少搜索关键词" }, { status: 400 });
  }

  try {
    const poi = await searchPoi(keyword, city || "", type || undefined);
    return NextResponse.json(poi);
  } catch (error) {
    console.error("地点搜索失败:", error);
    return NextResponse.json({ error: "搜索失败" }, { status: 500 });
  }
}
