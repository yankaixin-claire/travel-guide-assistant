"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ChatInput from "@/components/ChatInput";
import LoadingSpinner from "@/components/LoadingSpinner";
import type { TravelGuide } from "@/types/guide";

export default function Home() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"idle" | "loading" | "error">("idle");

  const handleGenerate = async (prompt: string) => {
    setIsLoading(true);
    setError("");
    setStep("loading");

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "生成失败");
      }

      const guide = data as TravelGuide;
      // 存入 sessionStorage 避免 URL 过长
      sessionStorage.setItem(`guide_${guide.id}`, JSON.stringify(guide));
      // 跳转到攻略展示页
      router.push(`/guide/${guide.id}`);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "生成攻略失败，请重试";
      setError(message);
      setStep("error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-1">
      {/* 主区域 */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        {/* 头部 */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-100 text-primary-700 text-sm font-medium mb-6">
            🌍 AI 智能旅行规划
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-800 mb-4">
            旅行攻略助手
          </h1>
          <p className="text-lg text-gray-500 max-w-md mx-auto">
            告诉我你想去哪，剩下的交给我 —— 景点、美食、地图、购票，一站式搞定
          </p>
        </div>

        {/* 输入区域 / 加载 / 错误 */}
        {step === "loading" ? (
          <LoadingSpinner />
        ) : (
          <>
            <ChatInput onGenerate={handleGenerate} isLoading={isLoading} />

            {error && (
              <div className="mt-4 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm max-w-2xl w-full">
                <p className="font-medium mb-1">❌ 生成失败</p>
                <p>{error}</p>
                {error.includes("API") && (
                  <p className="mt-2 text-red-500">
                    提示：请确认 .env.local 中已配置 AI_API_KEY（未配置时会使用模拟数据，此错误可能是其他原因导致）
                  </p>
                )}
                <button
                  onClick={() => setStep("idle")}
                  className="mt-3 text-sm text-red-600 underline hover:text-red-800"
                >
                  返回重试
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* 底部特性展示 */}
      <footer className="px-4 pb-8">
        <div className="max-w-3xl mx-auto">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: "🤖", title: "AI 智能规划", desc: "自然语言交互" },
              { icon: "📍", title: "位置导航", desc: "高德地图集成" },
              { icon: "🎫", title: "购票入口", desc: "一键跳转购票" },
              { icon: "🍜", title: "美食推荐", desc: "地道餐厅菜品" },
            ].map((f) => (
              <div
                key={f.title}
                className="text-center p-4 rounded-xl bg-white border border-primary-100"
              >
                <span className="text-2xl">{f.icon}</span>
                <h3 className="text-sm font-medium text-gray-700 mt-2">
                  {f.title}
                </h3>
                <p className="text-xs text-gray-400 mt-1">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
