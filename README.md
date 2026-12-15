# SaaS Hub

React / TypeScript / Vite SaaS 管理后台，以及面向 Codex / Claude Code 的项目级 Harness。既提供可运行的客户/套餐业务，也提供从轻量需求到实现、验证、交接与持续改进的工程环境。

## 当前状态

- **业务应用**：Customers / Plans P0 已本地实现，包含 CRUD、筛选分页 URL、客户启停、套餐金额/权益与发布归档；默认 MSW，可独立启动。
- **Harness**：共享指令、知识路由、七项 Skill、Spec/任务状态、工作流、质量门禁、交接和反馈资产已落地；需求入口支持一句话增量或模型驱动新模块。
- **页面体验**：参考图驱动的浅色后台、响应式导航、独立筛选/数据卡片及表格密度已实现。最近界面阶段的本地验证见 [SPEC-008 验证](specs/SPEC-008-admin-ui-refresh/verification.md)，不作为新变更的免检证明。

当前工作从[任务入口](harness/state/active-task.md)查看，状态以所属 Spec 的任务台账为准；界面任务仍为 IN_REVIEW，等待人工视觉验收。历史阶段范围见[交付地图](docs/delivery/phase-4-8-scope.md)，不把本地实现等同于全部阶段已签收。

## 如何使用 Harness

在本项目中打开 Codex 或 Claude Code，直接提出需求，无需先填写长篇需求文档：

```text
客户列表新增邮箱搜索能力。
```

新模块可以提供模型/DDL/模型文件和搜索字段：

```text
新增模型管理模块，数据模型见附带文件，搜索字段：name、provider、status，需要前后端联调。
```

AI 负责发现上下文、补齐需求/AC并落盘，再进入原有研发、实现、测试与验收流程；常规约定沿用工程，仅关键业务歧义或必要联调缺口集中提问。以上是用法示例，不代表这些功能已实现或本次已授权开发；真实后端联调仍需可用的后端与环境，Mock通过不能代替联调。

| 你要做什么                  | 阅读入口                                                                                                    |
| --------------------------- | ----------------------------------------------------------------------------------------------------------- |
| 开发新模块、增量或修复      | [Codex 开发实战指南](docs/engineering/codex-development-guide.md)：需求输入、Skill、命令、阶段产物与验收    |
| 实测 Harness 并根据问题调整 | [使用测试与持续改进流程](docs/engineering/harness-usage-test-guide.md)：R0 基线 → R1 开发实测 → R2 调整复验 |
| 了解规则、同步与状态恢复    | [Harness 说明](HARNESS.md)、[共享指令](AGENTS.md)、[知识索引](docs/index.md)                                |
| 快速演示已有成果            | [15 分钟演示](docs/delivery/interview-demo.md)                                                              |

优先复用现有组件、CRUD 模式与七项 Skill，不重建通用引擎。Skill 唯一编辑源为 [harness/skills](harness/skills/)，修改后运行 `pnpm harness:sync` 和 `pnpm harness:check`；适配目录不手改。Skill 是 Agent 操作指南，不是同名终端生成命令。

## 启动

使用 Node **24.15.0**（使用 nvm 时执行 `nvm use` 读取 [.nvmrc](.nvmrc)）与 pnpm **11.5.2**，版本依据 [package.json](package.json)。默认 Mock 无需配置外部账户或后端。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开终端输出的本地地址（默认 http://127.0.0.1:5173）。首页重定向到客户管理；菜单可切换套餐管理；未知路径显示404。直接访问 /plans 并刷新可恢复路由。可选环境变量见 [.env.example](.env.example)；默认mock模式，不需要配置文件或外部账户即可启动。

## 验证与构建

```bash
pnpm verify
pnpm exec playwright install chromium
pnpm verify:all
pnpm build
pnpm preview
```

常规交付运行 `pnpm verify`；路由、布局或阶段交付运行 `pnpm verify:all`。上面的命令为可选入口，不必每次全部重复执行；浏览器只需首次或缺失时安装。

verify 非交互，依次执行格式、Lint、严格类型、架构、应用测试、守卫正反例、contract:check、test:evals、生产构建、Harness检查；不修改源码。verify:all 再运行 Chromium 浏览器。依赖安装和首次浏览器下载需要网络；Linux CI 用 playwright install --with-deps chromium。失败返回非零，不运行任何大模型。

| 命令                                   | 用途                         |
| -------------------------------------- | ---------------------------- |
| pnpm lint / lint:fix                   | 检查 / 显式修复Lint          |
| pnpm format / format:check             | 显式格式化 / 只读格式检查    |
| pnpm typecheck                         | 严格类型检查                 |
| pnpm test / test:watch / test:coverage | 非交互 / 监听 / 覆盖率       |
| pnpm test:e2e                          | Chromium E2E                 |
| pnpm architecture:check                | 模块解析、边界与循环         |
| pnpm test:guardrails                   | 架构 / Harness 正反例        |
| pnpm test:evals                        | 隔离分页故障演练，预期 0→1→0 |
| pnpm harness:sync / harness:check      | 同步共享Skills / 校验资产    |

[CI 配置](.github/workflows/ci.yml)包含 quality / e2e 两个 job，分别运行 verify / 浏览器测试；e2e 失败时上传报告与测试产物。远程是否通过以实际运行记录为准，配置文件不证明分支保护已启用。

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

[src/app](src/app/) 负责组装；[src/features](src/features/) 为业务模块及公开入口；[src/shared](src/shared/) 为通用能力；[contracts](contracts/) 为协议及生成类型；[docs](docs/) 为知识库；[harness](harness/) 为 Skill、工作流、模板、脚本与状态；[tests](tests/) 为集成与 E2E；[ref](ref/) 为历史设计输入，不是第二份活动规范。

## 最小交付边界

当前交付是“可本地运行的客户/套餐后台 + 可使用和迭代的项目级 Harness”，不是完整 SaaS 服务端或自研 Agent 平台。订阅、导出、认证/RBAC、多租户等未实现；完整效率对照实验、fresh clone、真实双 Runtime、远程 CI 与人工签收须分别有证据，不因本地门禁通过而自动完成。不自动提交、推送或部署。
