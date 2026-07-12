"use client";

import type { DayPlan, TravelGuide } from "@/types/guide";
import SpotCard from "./SpotCard";
import RestaurantCard from "./RestaurantCard";

export default function DayTimeline({
  dayPlans,
  guide,
}: {
  dayPlans: DayPlan[];
  guide: TravelGuide;
}) {
  const timeColors: Record<string, string> = {
    morning: "from-amber-400 to-orange-400",
    afternoon: "from-primary-400 to-primary-500",
    evening: "from-indigo-400 to-purple-400",
  };

  const timeIcons: Record<string, string> = {
    morning: "🌅",
    afternoon: "☀️",
    evening: "🌙",
  };

  return (
    <div className="space-y-10">
      {dayPlans.map((day, dayIdx) => (
        <div key={day.day}>
          {/* 天标题 */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary-600 text-white font-bold text-lg">
              {day.day}
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-800">
                第 {day.day} 天
              </h2>
              <p className="text-sm text-gray-500">{day.title}</p>
            </div>
          </div>

          {/* 时间线 */}
          <div className="relative pl-6 border-l-2 border-primary-200 space-y-6">
            {day.items.map((item, itemIdx) => {
              const place = guide.places.find(
                (p) => p.id === item.placeId
              );

              return (
                <div key={`${day.day}-${itemIdx}`} className="relative">
                  {/* 时间线圆点 */}
                  <div
                    className={`absolute -left-[29px] w-6 h-6 rounded-full bg-gradient-to-br ${
                      timeColors[item.time]
                    } flex items-center justify-center text-xs shadow-md`}
                  >
                    {timeIcons[item.time]}
                  </div>

                  {/* 时间标签 */}
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-medium text-gray-500">
                      {item.label}
                    </span>
                    <span className="text-sm text-gray-400">·</span>
                    <span className="text-sm text-gray-600">
                      {item.activity}
                    </span>
                  </div>

                  {/* 地点卡片 */}
                  {place &&
                    (place.type === "spot" ? (
                      <SpotCard place={place} />
                    ) : (
                      <RestaurantCard place={place} />
                    ))}

                  {/* 小贴士 */}
                  {item.tips && (
                    <div className="mt-2 text-xs text-gray-400 flex items-start gap-1">
                      <span>💡</span>
                      <span>{item.tips}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
