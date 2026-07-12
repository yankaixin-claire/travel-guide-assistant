"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import type { TravelGuide } from "@/types/guide";
import GuideHero from "@/components/GuideHero";
import DayTimeline from "@/components/DayTimeline";
import MapOverview from "@/components/MapOverview";
import LoadingSpinner from "@/components/LoadingSpinner";

export default function GuidePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [guide, setGuide] = useState<TravelGuide | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. 优先从 sessionStorage 读取（刚生成完跳转过来）
    const cached = sessionStorage.getItem(`guide_${id}`);
    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        setGuide(parsed);
        setLoading(false);
        // 读取后清除
        sessionStorage.removeItem(`guide_${id}`);
        return;
      } catch {
        // 解析失败，清除并尝试 API
        sessionStorage.removeItem(`guide_${id}`);
      }
    }

    // 2. 从 API 获取（分享链接或刷新页面场景）
    fetch(`/api/generate?id=${id}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.error) {
          router.push("/");
        } else {
          setGuide(data);
        }
      })
      .catch(() => router.push("/"))
      .finally(() => setLoading(false));
  }, [id, router]);

  if (loading) {
    return (
      <main className="flex-1 flex items-center justify-center">
        <LoadingSpinner message="加载攻略中..." />
      </main>
    );
  }

  if (!guide) {
    return (
      <main className="flex-1 flex flex-col items-center justify-center p-8">
        <p className="text-gray-400 text-lg mb-4">攻略不存在或已过期</p>
        <button
          onClick={() => router.push("/")}
          className="px-6 py-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-700"
        >
          返回首页
        </button>
      </main>
    );
  }

  return (
    <main className="flex-1">
      <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10">
        {/* 返回按钮 */}
        <button
          onClick={() => router.push("/")}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-700
                     mb-6 text-sm font-medium transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M15 19l-7-7 7-7" />
          </svg>
          返回首页，重新规划
        </button>

        {/* 顶部横幅 */}
        <GuideHero guide={guide} />

        {/* 内容区：行程 + 侧边 */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 左侧：每日行程 */}
          <div className="lg:col-span-2">
            <DayTimeline dayPlans={guide.dayPlans} guide={guide} />
          </div>

          {/* 右侧：辅助信息 */}
          <div className="space-y-6">
            {/* 地图总览 */}
            <MapOverview guide={guide} />

            {/* 交通建议 */}
            <div className="bg-white rounded-2xl p-5 shadow-md border border-primary-100">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                🚌 交通建议
              </h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {guide.transportation}
              </p>
            </div>

            {/* 注意事项 */}
            <div className="bg-white rounded-2xl p-5 shadow-md border border-amber-100">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                ⚠️ 注意事项
              </h3>
              <ul className="space-y-2">
                {guide.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                    <span className="text-amber-400 mt-0.5">•</span>
                    {tip}
                  </li>
                ))}
              </ul>
            </div>

            {/* 地点清单 */}
            <div className="bg-white rounded-2xl p-5 shadow-md border border-primary-100">
              <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                📋 地点清单
              </h3>
              <div className="space-y-2">
                {guide.places.map((p, i) => (
                  <div
                    key={p.id}
                    className="flex items-center gap-3 text-sm"
                  >
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 ${
                        p.type === "spot" ? "bg-primary-500" : "bg-accent-400"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-gray-700">{p.name}</span>
                    <span className="text-xs text-gray-400 ml-auto">
                      {p.type === "spot" ? "景点" : "餐厅"}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 底部声明 */}
        <div className="mt-12 text-center text-xs text-gray-400 pb-8">
          <p>本攻略由 AI 自动生成，信息仅供参考。请以实际情况为准。</p>
          <p className="mt-1">
            图片来源于 Unsplash 和高德地图 · 购票链接由携程提供
          </p>
        </div>
      </div>
    </main>
  );
}
