# SaaS Hub

企业 SaaS 客户与套餐管理后台，以及兼容 Claude Code / Codex 的项目级 Harness。

## 当前状态

Phase 1 基础工程已实现，页面仅为占位，没有业务 CRUD、API 或 Mock。原有 Phase 0 设计资产保留；实际工程结果、失败及外部验收条件见 [SPEC-000 验证报告](specs/SPEC-000-project-foundation/verification.md)，24项状态以 [任务台账](specs/SPEC-000-project-foundation/tasks.md) 为准。不把配置存在当作双 Agent 或远程 CI 已通过。

## 启动

使用 Node **24.15.0**（通过 nvm use 读取 .nvmrc）与 pnpm **11.5.2**。Corepack 用户可先启用 pnpm；无需配置外部账户或后端。

```bash
pnpm install --frozen-lockfile
pnpm dev
```

打开终端输出的本地地址（默认 http://127.0.0.1:5173）。首页重定向到客户管理；菜单可切换套餐管理；未知路径显示404。直接访问 /plans 并刷新可恢复路由。可选环境变量 VITE_APP_TITLE 见 .env.example；不需要复制环境文件即可启动。

## 验证与构建

```bash
pnpm verify
pnpm exec playwright install chromium
pnpm verify:all
pnpm build
pnpm preview
```

verify 非交互，依次执行格式、Lint、严格类型、架构、Vitest、守卫正反例、生产构建、Harness检查；不修改源码。verify:all 再运行 Chromium 浏览器。依赖安装和首次浏览器下载需要网络；Linux CI 用 playwright install --with-deps chromium。失败返回非零，不运行任何大模型。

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

## 工程导航

- [知识索引与任务上下文路由](docs/index.md)
- [共享 Agent 指令](AGENTS.md) / [Claude Code 入口](CLAUDE.md)
- [Harness 使用说明](HARNESS.md)
- [基础工程规格](specs/SPEC-000-project-foundation/spec.md)
- [业务功能规格](specs/README.md)
- [迭代记录](CHANGELOG.md)

src/app 负责应用组装；src/features 通过公开入口暴露占位模块；src/shared 保留通用能力；contracts 为接口契约（仍未实现）；docs 为权威知识库；harness 为Skills、工作流、模板、脚本与状态；tests 为集成与E2E；ref 为历史设计输入而非第二份活动规范。

## 后续阶段

完成 SPEC-000 的外部验收和阶段基线后进入 Phase 2（OpenAPI、类型生成、API Client、MSW），再进入业务模块实现。本轮不自动提交、推送或部署。
