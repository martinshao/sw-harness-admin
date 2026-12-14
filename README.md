# SaaS Hub

企业 SaaS 客户与套餐管理后台，以及兼容 Claude Code / Codex 的项目级 Harness。

## 当前状态

Phase 2 API基础设施已落地：正式OpenAPI3.1、生成类型与预编译校验器、统一Client、MSW CRUD与状态机、内存/LocalStorage、Query协作和契约门禁。Phase 3 客户页面已接入列表、搜索、筛选、排序、分页、增改详情、启停与删除；套餐 P0 页面已接入列表、筛选/分页URL、增改详情、权益、精确金额、发布/归档及删除。

当前任务与真实结果见 [SPEC-000B 台账](specs/SPEC-000B-crud-patterns/tasks.md)、[验证报告](specs/SPEC-000B-crud-patterns/verification.md)。Phase 2 历史证据保留在所属 Spec。Phase1历史外部验收继续保留，不将本地配置当作远程CI或双Runtime验证。

## Phase 4 优先与最小交付

[本轮任务](specs/SPEC-000B-crud-patterns/tasks.md) · [验证](specs/SPEC-000B-crud-patterns/verification.md) · [交付地图](docs/delivery/phase-4-8-scope.md) · [15分钟演示](docs/delivery/interview-demo.md)。

公共组件目录/四类CRUD模式、四项新Skill（合计7项）、动态Skill/任务状态门禁已落地；套餐是第二复用点；客户详情增加复制邮箱。pnpm test:evals执行隔离分页缺陷演练，并纳入verify。本文不宣称远程CI、fresh clone、Claude Runtime、人工验收或Release已通过。

## 启动

使用 Node **24.15.0**（通过 nvm use 读取 .nvmrc）与 pnpm **11.5.2**。Corepack 用户可先启用 pnpm；无需配置外部账户或后端。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开终端输出的本地地址（默认 http://127.0.0.1:5173）。首页重定向到客户管理；菜单可切换套餐管理；未知路径显示404。直接访问 /plans 并刷新可恢复路由。可选环境变量见 .env.example；默认mock模式，不需要配置文件或外部账户即可启动。

## 验证与构建

```bash
pnpm verify
pnpm exec playwright install chromium
pnpm verify:all
pnpm build
pnpm preview
```

verify 非交互，依次执行格式、Lint、严格类型、架构、应用测试、守卫正反例、contract:check、生产构建、Harness检查；不修改源码。verify:all 再运行 Chromium 浏览器。依赖安装和首次浏览器下载需要网络；Linux CI 用 playwright install --with-deps chromium。失败返回非零，不运行任何大模型。

| 命令                                   | 用途                      |
| -------------------------------------- | ------------------------- |
| pnpm lint / lint:fix                   | 检查 / 显式修复Lint       |
| pnpm format / format:check             | 显式格式化 / 只读格式检查 |
| pnpm typecheck                         | 严格类型检查              |
| pnpm test / test:watch / test:coverage | 非交互 / 监听 / 覆盖率    |
| pnpm test:e2e                          | Chromium E2E              |
| pnpm architecture:check                | 模块解析、边界与循环      |
| pnpm test:guardrails                   | 架构 / Harness 正反例     |
| pnpm harness:sync / harness:check      | 同步共享Skills / 校验资产 |

CI 配置质量和 E2E 两个job，使用冻结锁文件、最小只读权限及失败产物。远程是否执行以报告为准，尚未配置仓库分支保护。

## API开发与Mock

```bash
pnpm contract:lint
pnpm api:generate
pnpm api:check
pnpm test:contract
pnpm contract:check
```

api:generate是显式写入；api:check只读验证全部生成资产和契约示例。contract:check包含静态API类型正反例、HTTP/业务/Query套件，已纳入verify，CI不用重复运行。

默认VITE_API_BASE_URL=/api/v1、VITE_API_MODE=mock、VITE_MOCK_DELAY_MS=300；real跳过MSW，不需改Feature，Vite变量需重建且不能放密钥。浏览器等待Worker就绪再挂载React。

本地mock控制可在浏览器控制台执行（仅mock模式存在）：

```js
window.__saasHubMock.reset();
window.__saasHubMock.scenario('SERVER_ERROR');
window.__saasHubMock.scenario('NORMAL');
```

reset恢复虚构Seed、Handler和场景，同时清Query缓存。Node测试用createMockServer.reset，不能用Node CLI伪称清掉正在运行的浏览器存储。真实网络模式仅用受控本地HTTP服务器验证，尚无生产后台。

详见 [契约维护](contracts/README.md)、[API架构](docs/architecture/api-mock-design.md)、[Query协作](docs/architecture/query-integration.md)。

## 工程导航

- [知识索引与任务上下文路由](docs/index.md)
- [共享 Agent 指令](AGENTS.md) / [Claude Code 入口](CLAUDE.md)
- [Harness 使用说明](HARNESS.md)
- [基础工程规格](specs/SPEC-000-project-foundation/spec.md)
- [业务功能规格](specs/README.md)
- [迭代记录](CHANGELOG.md)

src/app 负责应用组装；src/features 通过公开入口暴露占位模块；src/shared 保留通用能力；contracts 为正式接口契约及生成类型；docs 为权威知识库；harness 为Skills、工作流、模板、脚本与状态；tests 为集成与E2E；ref 为历史设计输入而非第二份活动规范。

## 后续阶段

按SPEC-000A补齐真实双Runtime协作、远程CI和阶段基线等外部验收，再执行Phase3客户业务规格。不提前实现套餐页面或邮箱搜索示例。本轮不自动提交、推送或部署。
