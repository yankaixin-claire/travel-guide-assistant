# 系统架构

## 整体架构

```
┌─────────────────────────────────────────────────┐
│                   浏览器 (Client)                  │
│  ┌──────────┐  ┌──────────────────────────────┐  │
│  │ 首页 /    │  │ 攻略展示页 /guide/[id]       │  │
│  │ ChatInput │  │ GuideHero → DayTimeline      │  │
│  │           │  │   → SpotCard / RestaurantCard │  │
│  │           │  │   → MapOverview              │  │
│  └─────┬─────┘  └──────────────┬───────────────┘  │
└────────┼───────────────────────┼──────────────────┘
         │ fetch                  │ URL param / API
         ▼                        ▼
┌─────────────────────────────────────────────────┐
│              Next.js Server (Node.js)             │
│                                                   │
│  ┌──────────────────┐  ┌──────────────────────┐  │
│  │ /api/generate    │  │ /api/places          │  │
│  │ POST: 生成攻略    │  │ GET: 地点搜索代理     │  │
│  │ GET:  获取攻略    │  │                      │  │
│  └───────┬──────────┘  └──────────┬───────────┘  │
│          │                        │               │
│          ▼                        ▼               │
│  ┌───────────────────────────────────────────┐   │
│  │              lib/ 工具层                    │   │
│  │  lib/ai.ts     → AI API (Claude/OpenAI)   │   │
│  │  lib/amap.ts   → 高德地图 Web服务 API      │   │
│  │  lib/unsplash.ts → Unsplash API           │   │
│  └───────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
         │
         ▼ (网络请求)
┌─────────────────────┐  ┌──────────────┐  ┌──────────┐
│  AI API (Claude)    │  │ 高德地图 API  │  │ Unsplash │
│  自然语言→结构化JSON │  │ POI搜索/地理  │  │ 图片搜索  │
└─────────────────────┘  └──────────────┘  └──────────┘
```

## 数据流

```
用户自然语言输入
    │
    ▼
┌─ app/api/generate/route.ts ────────────────────┐
│  1. 接收 prompt                                  │
│  2. lib/ai.ts: AI 生成 RawGuide (结构化 JSON)     │
│  3. lib/amap.ts: 逐地点查询高德 POI              │
│  4. lib/unsplash.ts: 逐地点搜索图片              │
│  5. 组装完整 TravelGuide                        │
│  6. 存入内存 Map (guideStore)                    │
│  7. 返回 JSON 给前端                             │
└────────────────────────────────────────────────┘
    │
    ▼
┌─ 前端 guide/[id]/page.tsx ────────────────────┐
│  1. URL 参数解析 (或从 API GET 获取)              │
│  2. GuideHero: 渲染顶部横幅                       │
│  3. DayTimeline: 按天渲染行程                     │
│  4. SpotCard / RestaurantCard: 地点卡片           │
│  5. MapOverview: 动态加载高德 JS，渲染标记         │
└────────────────────────────────────────────────┘
```

## 模块职责

| 模块 | 文件 | 职责 |
|------|------|------|
| AI 接口 | `lib/ai.ts` | 封装 AI API 调用，提供 mock 降级 |
| 地图服务 | `lib/amap.ts` | 高德 POI 搜索、地理编码、JS SDK 加载 |
| 图片服务 | `lib/unsplash.ts` | Unsplash 搜索，占位图降级 |
| 攻略 API | `app/api/generate/route.ts` | 串联 AI + 地图 + 图片，组装攻略 |
| 地点 API | `app/api/places/route.ts` | 代理地点搜索，隐藏 Key |
| 首页 | `app/page.tsx` | 对话式输入界面 |
| 攻略页 | `app/guide/[id]/page.tsx` | 完整攻略展示 |

## 降级策略

所有外部 API 调用都有 try-catch，失败时自动降级：

| 外部依赖 | 降级行为 |
|----------|----------|
| AI API 未配置 | 使用内置 `getMockGuide()` |
| 高德 Key 未配置 | 使用 `getMockPoi()` |
| 高德搜索无结果 | 使用 `getMockPoi()` |
| Unsplash Key 未配置 | 使用 `picsum.photos` 占位图 |
| 高德 JS 加载失败 | 显示提示文字 |
