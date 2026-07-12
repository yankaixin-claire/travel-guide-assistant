import type { GuidePlace } from "@/types/guide";

export default function RestaurantCard({ place }: { place: GuidePlace }) {
  const imageUrl =
    place.images?.[0]?.url ||
    place.poi?.photos?.[0] ||
    `https://picsum.photos/seed/${encodeURIComponent(place.name)}/800/400`;

  // 提取菜品列表
  const dishes = place.dishes;

  return (
    <div
      className="bg-white rounded-2xl overflow-hidden shadow-md border border-orange-100
                  hover:shadow-lg transition-shadow"
    >
      {/* 餐厅图片 */}
      <div className="relative h-44 overflow-hidden">
        <img
          src={imageUrl}
          alt={place.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute top-3 left-3">
          <span className="px-3 py-1 rounded-full text-xs font-medium bg-accent-400 text-white">
            🍴 美食
          </span>
        </div>
      </div>

      <div className="p-5">
        {/* 名称和地址 */}
        <h3 className="text-lg font-bold text-gray-800 mb-1">{place.name}</h3>
        {place.poi?.address && (
          <p className="text-sm text-gray-400 mb-3 flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            {place.poi.address}
          </p>
        )}

        {/* 描述 */}
        <p className="text-gray-600 text-sm leading-relaxed mb-4">
          {place.description}
        </p>

        {/* 推荐菜品 */}
        {dishes && dishes.length > 0 && (
          <div className="mb-4">
            <p className="text-sm font-medium text-gray-700 mb-2">
              🥢 推荐菜品
            </p>
            <div className="flex flex-wrap gap-2">
              {dishes.map((dish, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg text-xs bg-orange-50 text-orange-700
                             border border-orange-200"
                >
                  {dish}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* 导航按钮 */}
        {place.poi?.location && (
          <a
            href={`https://uri.amap.com/marker?position=${place.poi.location}&name=${encodeURIComponent(place.name)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 w-full px-4 py-2.5
                       rounded-xl bg-primary-600 text-white text-sm font-medium
                       hover:bg-primary-700 transition-colors"
          >
            📍 导航到餐厅
          </a>
        )}
      </div>
    </div>
  );
}
