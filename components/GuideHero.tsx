import type { TravelGuide } from "@/types/guide";

export default function GuideHero({ guide }: { guide: TravelGuide }) {
  const budgetLevel =
    guide.budget < 1000 ? "经济" : guide.budget < 3000 ? "舒适" : "豪华";

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary-700 via-primary-600 to-primary-800 text-white">
      {/* 背景装饰 */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white" />
        <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white" />
      </div>

      <div className="relative px-6 py-8 sm:px-10 sm:py-12">
        {/* 目的地 */}
        <div className="flex items-baseline gap-2 mb-2">
          <h1 className="text-3xl sm:text-4xl font-bold">{guide.destination}</h1>
          <span className="text-primary-200 text-lg">
            {guide.days}天{guide.days - 1}晚
          </span>
        </div>

        {/* 标签 */}
        <div className="flex flex-wrap gap-2 mb-6">
          {guide.tags.map((tag) => (
            <span
              key={tag}
              className="px-3 py-1 rounded-full text-sm bg-white/20 backdrop-blur-sm"
            >
              {tag}
            </span>
          ))}
          <span className="px-3 py-1 rounded-full text-sm bg-accent-400/80">
            {budgetLevel}游 · ¥{guide.budget}/人
          </span>
        </div>

        {/* 概览统计 */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <StatItem
            icon="🏞️"
            label="景点"
            value={
              guide.places.filter((p) => p.type === "spot").length + " 个"
            }
          />
          <StatItem
            icon="🍴"
            label="美食"
            value={
              guide.places.filter((p) => p.type === "restaurant").length +
              " 家"
            }
          />
          <StatItem
            icon="📅"
            label="行程"
            value={guide.days + " 天"}
          />
        </div>
      </div>
    </div>
  );
}

function StatItem({
  icon,
  label,
  value,
}: {
  icon: string;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2">
      <span className="text-xl">{icon}</span>
      <div>
        <div className="text-lg font-bold">{value}</div>
        <div className="text-xs text-primary-200">{label}</div>
      </div>
    </div>
  );
}
