# 分阶段开发计划

## 总览

| 阶段 | 名称 | 状态 | 目标 |
|------|------|------|------|
| Phase 0 | 项目初始化 | ✅ 完成 | 创建项目骨架、绿色主题、基础类型 |
| Phase 1 | MVP 核心功能 | ✅ 完成 | 首页对话输入、AI 生成攻略、攻略展示页 |
| Phase 2 | 数据充实 | 🔜 待开始 | 接入真实 API、优化数据准确性 |
| Phase 3 | 体验优化 | 🔜 待开始 | 错误处理、性能优化、移动端适配 |
| Phase 4 | 增强功能 | 📋 规划中 | 用户系统、分享、导出等功能 |
| Phase 5 | 部署上线 | 📋 规划中 | 部署到 Vercel/服务器、域名配置 |

---

## Phase 0: 项目初始化 ✅

**目标**：搭建可运行的项目骨架

- [x] 创建 Next.js + TypeScript + Tailwind 项目
- [x] 配置绿色主题色系（primary-50 ~ primary-900）
- [x] 配置点缀色（accent-400/500）
- [x] 创建目录结构（app/ components/ lib/ types/ docs/ dev-logs/）
- [x] 编写 CLAUDE.md 工作指引
- [x] 创建开发规范文档

## Phase 1: MVP 核心功能 ✅

**目标**：用户能输入需求并看到完整攻略

- [x] 定义 TypeScript 类型（`types/guide.ts`）
- [x] 封装 AI 接口 + mock 数据（`lib/ai.ts`）
- [x] 封装高德地图 API + mock（`lib/amap.ts`）
- [x] 封装 Unsplash API + 占位图（`lib/unsplash.ts`）
- [x] 攻略生成 API（`app/api/generate/route.ts`）
- [x] 地点搜索代理 API（`app/api/places/route.ts`）
- [x] 首页 - 对话输入界面（`app/page.tsx`）
- [x] 攻略展示页（`app/guide/[id]/page.tsx`）
- [x] ChatInput 组件（含示例提示）
- [x] LoadingSpinner 组件
- [x] GuideHero 组件（顶部横幅）
- [x] DayTimeline 组件（时间线）
- [x] SpotCard 组件（景点卡片 + 购票 + 导航）
- [x] RestaurantCard 组件（餐厅卡片 + 菜品）
- [x] MapOverview 组件（高德地图）
- [x] .env.local 环境变量模板
- [x] 编译通过（TypeScript + Next.js build）

## Phase 2: 数据充实 🟡 进行中

**目标**：接入真实 API，让攻略数据更准确

- [ ] 引导用户注册 AI API Key
- [ ] 引导用户注册高德地图 API Key
- [ ] 引导用户注册 Unsplash API Key
- [ ] 测试 AI 生成内容的质量和准确性
- [x] 优化 AI prompt，提高攻略质量
- [x] 创建 5 座城市真实地标数据库（杭州/成都/北京/厦门/西安）
- [x] 测试高德 POI 搜索匹配准确度（未配 Key 时降级到城市数据库）
- [x] 添加模糊匹配逻辑（3层策略：精确→简化→城市前缀 + 相似度打分）
- [x] 添加 Unsplash 关键词优化（景点/餐厅双策略）
- [x] 添加 API 调用日志和错误监控（GET /api/debug/logs）

## Phase 3: 体验优化 🔜

**目标**：打磨用户体验

- [ ] 错误处理完善（网络超时、API 限流等）
- [ ] 移动端适配（响应式布局检查）
- [ ] 加载性能优化（图片懒加载、骨架屏）
- [ ] 攻略生成进度反馈（实时显示当前步骤）
- [ ] 添加「重新生成」按钮
- [ ] 添加「复制/分享」功能
- [ ] SEO 基础优化（meta 标签）
- [ ] 暗色模式支持（可选）

## Phase 4: 增强功能 📋

**目标**：增加实用功能

- [ ] 攻略保存到本地（LocalStorage）
- [ ] 历史攻略列表
- [ ] 攻略对比功能
- [ ] 天气信息集成
- [ ] PDF 导出
- [ ] 生成分享图
- [ ] 更多目的地模板

## Phase 5: 部署上线 📋

**目标**：让其他人也能使用

- [ ] Vercel 部署配置
- [ ] 环境变量配置
- [ ] 自定义域名
- [ ] 监控和日志
- [ ] 使用文档

---

## 开发原则

1. **小步迭代**：每个阶段产出可运行的版本，不追求一步到位
2. **降级优先**：所有外部依赖必须有降级方案，确保无 Key 也能跑
3. **测试先行**：每完成一个功能就手动测试，不积累问题
4. **文档同步**：代码变更后同步更新文档
5. **日志记录**：每天在 `dev-logs/` 下记录进展
