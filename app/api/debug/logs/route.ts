import { NextResponse } from "next/server";
import { getRecentLogs } from "@/lib/ai";

/**
 * 调试接口：查看最近的 API 调用日志
 * GET /api/debug/logs
 */
export async function GET() {
  // 仅在开发环境允许访问
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "仅开发环境可用" }, { status: 403 });
  }

  const logs = getRecentLogs(50);
  return NextResponse.json({
    count: logs.length,
    logs,
  });
}
