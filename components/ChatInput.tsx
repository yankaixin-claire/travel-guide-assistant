"use client";

import { useState, useRef, useEffect } from "react";

export default function ChatInput({
  onGenerate,
  isLoading,
}: {
  onGenerate: (prompt: string) => void;
  isLoading: boolean;
}) {
  const [input, setInput] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 自动调整文本框高度
  useEffect(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = "auto";
      el.style.height = Math.min(el.scrollHeight, 150) + "px";
    }
  }, [input]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onGenerate(trimmed);
    setInput("");
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // 示例提示
  const examples = [
    "帮我规划一个杭州2日游，喜欢自然风光",
    "成都3天2晚美食之旅，预算2000元",
    "北京周末亲子游，适合带小朋友",
    "厦门4日文艺之旅，喜欢拍照打卡",
  ];

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* 示例提示 */}
      <div className="mb-6">
        <p className="text-sm text-primary-700 mb-3 font-medium">
          💡 试试这样说：
        </p>
        <div className="flex flex-wrap gap-2">
          {examples.map((ex, i) => (
            <button
              key={i}
              onClick={() => {
                if (!isLoading) {
                  setInput(ex);
                  // 自动聚焦并提交
                  setTimeout(() => {
                    textareaRef.current?.focus();
                  }, 100);
                }
              }}
              disabled={isLoading}
              className="text-sm px-3 py-1.5 rounded-full bg-white border border-primary-200
                         text-primary-700 hover:bg-primary-100 hover:border-primary-300
                         transition-colors disabled:opacity-50"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>

      {/* 输入区域 */}
      <div
        className="relative bg-white rounded-2xl shadow-lg border border-primary-100
                    focus-within:border-primary-400 focus-within:shadow-xl transition-all"
      >
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="描述你的旅行需求，例如：帮我规划一个成都3天2晚的美食之旅..."
          rows={1}
          disabled={isLoading}
          className="w-full resize-none px-5 py-4 pr-14 text-base bg-transparent
                     placeholder:text-gray-400 focus:outline-none disabled:opacity-50"
        />
        <button
          onClick={handleSubmit}
          disabled={!input.trim() || isLoading}
          className="absolute right-2 bottom-3 w-10 h-10 rounded-xl
                     bg-primary-600 text-white flex items-center justify-center
                     hover:bg-primary-700 disabled:opacity-40 disabled:cursor-not-allowed
                     transition-all active:scale-95"
        >
          {isLoading ? (
            <svg
              className="animate-spin w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
              />
            </svg>
          )}
        </button>
      </div>

      <p className="text-xs text-gray-400 mt-2 text-center">
        按 Enter 发送，Shift + Enter 换行
      </p>
    </div>
  );
}
