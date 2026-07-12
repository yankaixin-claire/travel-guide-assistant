# CLAUDE.md - 旅行攻略助手工作指引

## 项目简介

这是一个基于 Next.js 16 的 AI 旅行攻略生成网页应用。用户用自然语言输入旅行需求，AI 自动生成包含景点、美食、地图导航和购票入口的完整攻略。

## 📁 关键文件路径

### 项目文档（必读）

| 文档 | 路径 | 何时阅读 |
|------|------|----------|
| 产品需求 | [docs/requirements.md](./docs/requirements.md) | 了解功能范围和优先级 |
| 技术栈 | [docs/tech-stack.md](./docs/tech-stack.md) | 了解技术选型和依赖 |
| 设计规范 | [docs/design-spec.md](./docs/design-spec.md) | 写 UI 代码前必读 |
| 系统架构 | [docs/architecture.md](./docs/architecture.md) | 理解数据流和模块关系 |
| API 文档 | [docs/api-guide.md](./docs/api-guide.md) | 调试接口时参考 |
| 开发计划 | [docs/development-plan.md](./docs/development-plan.md) | 了解当前阶段和进度 |
| 代码规范 | [docs/coding-standards.md](./docs/coding-standards.md) | 写代码前必读 |
| 文档索引 | [docs/README.md](./docs/README.md) | 快速导航所有文档 |

### 开发日志

| 目录 | 说明 |
|------|------|
| [dev-logs/](./dev-logs/) | 每日开发日志，文件名格式 `YYYY-MM-DD.md` |

### 源代码

| 目录/文件 | 说明 |
|-----------|------|
| [types/guide.ts](./types/guide.ts) | 所有 TypeScript 类型定义 |
| [lib/ai.ts](./lib/ai.ts) | AI 接口封装 + mock 数据 |
| [lib/amap.ts](./lib/amap.ts) | 高德地图 API 封装 + mock |
| [lib/unsplash.ts](./lib/unsplash.ts) | Unsplash 图片 API 封装 + 占位图 |
| [app/api/generate/route.ts](./app/api/generate/route.ts) | 攻略生成核心 API |
| [app/api/places/route.ts](./app/api/places/route.ts) | 地点搜索代理 API |
| [app/page.tsx](./app/page.tsx) | 首页 |
| [app/guide/[id]/page.tsx](./app/guide/%5Bid%5D/page.tsx) | 攻略展示页 |
| [components/](./components/) | 所有 React 组件 |

## 🔧 常用命令

```bash
# 开发（项目根目录执行）
npm run dev          # 启动开发服务器 → http://localhost:3000

# 质量检查
npm run build        # 生产构建（含 TypeScript 检查）
npm run lint         # ESLint 检查

# 测试 API
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"prompt":"杭州2日游"}'
```

## 🗺️ 工作流程

### 每次开发前
1. 查阅 [docs/development-plan.md](./docs/development-plan.md) 确认当前阶段
2. 阅读前一天的 [dev-logs/](./dev-logs/) 了解进度
3. 确认本次要做的任务在当前阶段的待办列表中

### 开发中
1. 遵循 [docs/coding-standards.md](./docs/coding-standards.md) 的命名和格式规范
2. UI 变更时参考 [docs/design-spec.md](./docs/design-spec.md) 的颜色和组件规范
3. API 变更时更新 [docs/api-guide.md](./docs/api-guide.md)
4. 小步提交，每完成一个功能点就测试验证

### 每天结束时
1. 在 `dev-logs/YYYY-MM-DD.md` 记录：
   - ✅ 完成的事项
   - 🔜 待办事项
   - 🐛 遇到的问题及解决方案
   - 📝 备注/想法
2. 更新 [docs/development-plan.md](./docs/development-plan.md) 中的任务勾选状态

## ⚠️ 重要约定

### 降级优先原则
所有外部 API 调用**必须**有降级方案：
- AI API 不可用 → 内置 `getMockGuide()` 
- 高德 API 不可用 → `getMockPoi()`
- Unsplash 不可用 → `picsum.photos` 占位图
- **项目在任何时候（无 Key、无网络）都应该能完整运行**

### 安全原则
- API Key **只能**在服务端代码中使用（`lib/`、`app/api/`）
- 前端通过 API 路由代理访问外部服务
- `.env.local` 不提交到版本控制

### 用户是初学者
- 代码注释用中文
- 文档用中文
- 配置步骤要清晰、可操作
- 不确定的地方先问用户再动手

### 当前阶段
**Phase 1 已完成 → Phase 2 待开始**

Phase 2 主要任务是接入真实 API 并测试数据准确性。在用户注册完 API Key 之前，不要催促——模拟数据已经可以完整演示所有功能。
