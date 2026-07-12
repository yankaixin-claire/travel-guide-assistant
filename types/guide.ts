/** 攻略中的地点（景点或餐厅） */
export interface GuidePlace {
  id: string;
  name: string;
  type: "spot" | "restaurant";
  /** AI 生成的描述 */
  description: string;
  /** 推荐理由 */
  reason: string;
  /** 高德 POI 补充数据 */
  poi?: PoiData;
  /** Unsplash 补充图片 */
  images?: UnsplashImage[];
  /** 推荐菜品（仅餐厅） */
  dishes?: string[];
}

/** 高德地图 POI 返回数据 */
export interface PoiData {
  name: string;
  address: string;
  location: string; // "lng,lat"
  tel?: string;
  /** 高德返回的图片 */
  photos?: string[];
  /** 购票/详情链接 */
  ticketUrl?: string;
}

/** Unsplash 图片 */
export interface UnsplashImage {
  url: string;
  thumb: string;
  alt: string;
  author: string;
}

/** 一天中的行程项 */
export interface DayItem {
  time: "morning" | "afternoon" | "evening";
  label: string; // "上午" | "下午" | "晚上"
  placeId: string;
  activity: string;
  tips?: string;
}

/** 一天的行程 */
export interface DayPlan {
  day: number;
  title: string;
  items: DayItem[];
}

/** 完整攻略 */
export interface TravelGuide {
  id: string;
  /** 目的地城市 */
  destination: string;
  /** 行程天数 */
  days: number;
  /** 旅行主题标签 */
  tags: string[];
  /** 预算估算（元） */
  budget: number;
  /** 每日行程 */
  dayPlans: DayPlan[];
  /** 所有地点汇总 */
  places: GuidePlace[];
  /** 交通建议 */
  transportation: string;
  /** 注意事项 */
  tips: string[];
  /** 生成时间 */
  createdAt: string;
  /** 封面图 */
  coverImage?: string;
}

/** AI 返回的原始攻略结构（不含 POI 补充数据） */
export interface RawGuide {
  destination: string;
  days: number;
  tags: string[];
  budget: number;
  dayPlans: RawDayPlan[];
  places: RawPlace[];
  transportation: string;
  tips: string[];
}

interface RawDayPlan {
  day: number;
  title: string;
  items: RawDayItem[];
}

interface RawDayItem {
  time: "morning" | "afternoon" | "evening";
  placeName: string;
  activity: string;
  tips?: string;
}

interface RawPlace {
  name: string;
  type: "spot" | "restaurant";
  description: string;
  reason: string;
  /** 推荐菜品（餐厅时） */
  dishes?: string[];
}
