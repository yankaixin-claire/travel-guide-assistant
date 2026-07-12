export default function LoadingSpinner({ message }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="relative w-20 h-20 mb-6">
        {/* 外圈旋转 */}
        <div
          className="absolute inset-0 rounded-full border-4 border-primary-100
                        border-t-primary-500 animate-spin"
        />
        {/* 内圈图标 */}
        <div className="absolute inset-2 rounded-full bg-primary-50 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-primary-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
      </div>
      <p className="text-primary-700 font-medium text-lg">
        {message || "正在为你生成旅行攻略..."}
      </p>
      <p className="text-gray-400 text-sm mt-2">
        AI 正在规划路线、查询景点信息、搜索图片
      </p>
    </div>
  );
}
