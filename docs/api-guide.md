# API 接口文档

## 基础信息

- 基础路径：`http://localhost:3000`
- 请求格式：`application/json`
- 响应格式：`application/json`
- 字符编码：UTF-8

---

## 1. 生成攻略

### POST /api/generate

根据用户自然语言输入生成完整旅行攻略。

**请求体**

```json
{
  "prompt": "帮我规划一个杭州2日游，喜欢自然风光"
}
```

| 字段 | 类型 | 必填 | 说明 |
|------|------|------|------|
| prompt | string | 是 | 用户的旅行需求描述 |

**成功响应 (200)**

返回完整的 `TravelGuide` 对象，结构如下：

```json
{
  "id": "guide_1783830418289_dq68py",
  "destination": "杭州",
  "days": 2,
  "tags": ["自然风光", "美食之旅"],
  "budget": 1000,
  "coverImage": "https://picsum.photos/...",
  "dayPlans": [
    {
      "day": 1,
      "title": "初见杭州，感受城市魅力",
      "items": [
        {
          "time": "morning",
          "label": "上午",
          "placeId": "place_0",
          "activity": "漫步湖畔，欣赏自然风光",
          "tips": "建议早起，避开人流高峰"
        }
      ]
    }
  ],
  "places": [
    {
      "id": "place_0",
      "name": "杭州西湖风景区",
      "type": "spot",
      "description": "杭州最著名的风景名胜区...",
      "reason": "城市名片，必打卡景点",
      "poi": {
        "name": "杭州西湖风景区",
        "address": "浙江省杭州市西湖区",
        "location": "120.1550,30.2741",
        "tel": "0571-88888888",
        "photos": ["https://..."],
        "ticketUrl": "https://you.ctrip.com/search/?keyword=杭州西湖"
      },
      "images": [
        {
          "url": "https://picsum.photos/800/600",
          "thumb": "https://picsum.photos/400/300",
          "alt": "杭州西湖",
          "author": "Mock Image"
        }
      ],
      "dishes": null
    }
  ],
  "transportation": "建议乘坐高铁前往杭州...",
  "tips": ["提前预订酒店和景点门票..."],
  "createdAt": "2026-07-12T10:00:00.000Z"
}
```

**错误响应**

| 状态码 | 说明 |
|--------|------|
| 400 | 缺少 prompt 参数 |
| 500 | 生成失败（含错误详情） |

```json
{
  "error": "错误描述"
}
```

### GET /api/generate?id={guideId}

通过 ID 获取之前生成的攻略（服务器内存存储，重启后丢失）。

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| id | string | 是 | 攻略 ID |

**响应**

返回 `TravelGuide` 对象，或 404。

---

## 2. 地点搜索代理

### GET /api/places

代理高德地图 POI 搜索，避免前端暴露 API Key。

**查询参数**

| 参数 | 类型 | 必填 | 说明 |
|------|------|------|------|
| keyword | string | 是 | 搜索关键词（如"西湖"） |
| city | string | 否 | 城市名 |
| type | string | 否 | "spot" 或 "restaurant" |

**成功响应 (200)**

```json
{
  "name": "杭州西湖风景区",
  "address": "浙江省杭州市西湖区",
  "location": "120.1550,30.2741",
  "tel": "0571-88888888",
  "photos": ["https://..."],
  "ticketUrl": "https://you.ctrip.com/search/?keyword=..."
}
```

无结果时返回 `null`。

---

## 类型定义

完整类型定义见 [../types/guide.ts](../types/guide.ts)

### 核心类型

- `TravelGuide` - 完整攻略对象
- `DayPlan` - 一天行程
- `DayItem` - 单个行程项
- `GuidePlace` - 地点（景点或餐厅）
- `PoiData` - 高德地图 POI 数据
- `UnsplashImage` - 图片数据

### 内部类型

- `RawGuide` - AI 返回的原始攻略（未充实 POI/图片）
- `RawPlace` - 原始地点数据
- `RawDayPlan` / `RawDayItem` - 原始行程数据
