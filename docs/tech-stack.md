# 技术栈说明

## 技术选型

| 层面 | 技术 | 版本 | 选型理由 |
|------|------|------|----------|
| 框架 | Next.js (App Router) | 16.x | 全栈框架，前后端一体，部署简单 |
| 语言 | TypeScript | 5.x | 类型安全，减少运行时错误 |
| 样式 | Tailwind CSS | 4.x | 原子化 CSS，主题配置灵活 |
| AI | Claude API / OpenAI 兼容 | - | 自然语言→结构化数据 |
| 地图 | 高德地图 Web服务 API + JS API | 2.0 | 国内最成熟，POI 搜索免费额度高 |
| 图片 | Unsplash API | - | 高质量免费图片，50次/小时 |
| 运行时 | Node.js | 24.x | Next.js 运行环境 |

## 依赖包

```json
{
  "next": "16.x",
  "react": "19.x",
  "react-dom": "19.x",
  "@tailwindcss/postcss": "^4",
  "tailwindcss": "^4",
  "typescript": "^5"
}
```

> **注意**：项目有意保持依赖精简，不引入额外状态管理库（React 内置 hooks 足够）、不引入 UI 组件库（Tailwind 手写更灵活）。

## 外部 API 依赖

| API | 必需？ | 免费额度 | 降级方案 |
|-----|--------|----------|----------|
| AI API | 可选 | 按量付费 | 内置智能 mock 数据 |
| 高德地图 | 可选 | 5000次/天 | mock 坐标和地址 |
| Unsplash | 可选 | 50次/小时 | picsum 占位图 |

## 浏览器兼容

- Chrome 90+
- Edge 90+
- Safari 15+
- Firefox 90+
- 移动端浏览器（iOS Safari, Android Chrome）

## 项目结构约定

```
旅行攻略助手/
├── app/                # Next.js App Router 页面和 API
│   ├── page.tsx         # → / (首页)
│   ├── guide/[id]/      # → /guide/:id (攻略页)
│   └── api/             # → /api/* (后端接口)
├── components/          # 可复用 React 组件
├── lib/                 # 工具函数和 API 封装
├── types/               # TypeScript 类型定义
├── docs/                # 项目文档
└── dev-logs/            # 开发日志
```
