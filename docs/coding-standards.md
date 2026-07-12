# 代码规范

## 命名规范

### 文件命名

| 类型 | 规范 | 示例 |
|------|------|------|
| React 组件 | PascalCase | `ChatInput.tsx`, `SpotCard.tsx` |
| 工具函数模块 | kebab-like | `ai.ts`, `amap.ts` (一个单词时小写) |
| 类型定义 | kebab-like | `guide.ts` |
| API 路由 | route.ts | `app/api/generate/route.ts` |
| 页面 | page.tsx | `app/page.tsx` |
| 文档 | kebab-case | `design-spec.md` |

### 变量/函数命名

- 组件：PascalCase，如 `ChatInput`, `SpotCard`
- 函数：camelCase，如 `generateRawGuide`, `searchPoi`
- 常量：UPPER_SNAKE_CASE，如 `AI_API_KEY`, `SYSTEM_PROMPT`
- 类型/接口：PascalCase，如 `TravelGuide`, `GuidePlace`
- 文件内私有函数：以 `_` 开头或放在函数内部
- 布尔变量：用 `is`/`has`/`should` 前缀

### CSS 类名

- 使用 Tailwind 原子类，不自定义 class（除非必要）

## TypeScript 规范

- 所有 .tsx/.ts 文件启用严格模式
- 避免使用 `any`，优先使用 `unknown` 或具体类型
- 可选属性用 `?`，不滥用 `undefined`
- 导出类型用 `export interface` / `export type`
- API 响应需要显式类型标注

## React 组件规范

```tsx
// ✅ 推荐：函数组件 + 显式 Props 类型
export default function SpotCard({ place }: { place: GuidePlace }) {
  return <div>...</div>;
}

// ❌ 不推荐：匿名导出、缺少类型
export default function (props) { ... }
```

- 组件放在 `components/` 目录
- 一个文件一个组件（不作默认导出外还有命名导出）
- "use client" 指令放在文件第一行
- Props 类型内联定义（简单）或放在 types/ (复杂)
- 优先使用服务端组件，仅在需要交互时添加 "use client"

## API 路由规范

```tsx
// ✅ 标准结构
export async function POST(request: NextRequest) {
  try {
    // 1. 参数验证
    // 2. 业务逻辑
    // 3. 返回响应
    return NextResponse.json(data);
  } catch (error) {
    // 统一错误处理
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
```

- 每个路由文件只导出一个 HTTP 方法处理器
- 始终有 try-catch 错误处理
- 返回明确的 HTTP 状态码

## 注释规范

- 文件顶部：用 JSDoc 简要说明模块用途
- 函数：复杂逻辑加注释说明意图（说"为什么"而非"做什么"）
- 类型定义：关键字段加注释
- 组件：不写无意义注释，代码应该自解释

```tsx
/** 对 AI 返回的文本进行清理，移除 markdown 代码块标记 */
function parseAIResponse(text: string): RawGuide { ... }
```

## Git 提交规范（后续启用）

```
<type>: <简短描述>

类型：
- feat: 新功能
- fix: 修复
- docs: 文档
- style: 样式
- refactor: 重构
- test: 测试
- chore: 构建/工具

示例：
feat: 添加景点卡片组件
fix: 修复高德地图加载失败问题
docs: 更新 API 接口文档
```

## 环境变量

- 所有 API Key 通过 `.env.local` 配置
- 代码中用 `process.env.XXX` 读取
- `.env.local` 已在 `.gitignore` 中
- 提供 `.env.local` 模板文件（不含真实 Key）

## 安全注意事项

- API Key 只在服务端使用（`lib/` 和 `app/api/`）
- 前端通过 API 路由代理访问外部服务
- 不在客户端暴露任何 Key
- 用户输入做基本校验（类型检查、长度限制）
