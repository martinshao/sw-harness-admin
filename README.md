# SaaS Hub

企业 SaaS 客户、套餐与订阅管理后台，及兼容 Claude Code / Codex 的 Harness 工程骨架。

## 当前状态

已完成目录骨架及九项 Phase 0 工程设计资产整理，设计待人工评审与技术验证。尚未初始化 React 工程、安装依赖或编写业务代码。当前不可运行，没有构建、测试或 CI 命令。

目录依据 [参考方案第八节](ref/AI-Coding-SaaS-Harness-Engineering.md#八最终项目目录结构规划) 创建，直接使用当前目录作为仓库根目录，不额外嵌套 `saas-hub/`。

## 目录导航

| 路径 | 职责 |
| --- | --- |
| `src/app/` | 应用入口、路由与布局 |
| `src/features/customers/` | 客户模块 |
| `src/features/plans/` | 套餐模块 |
| `src/features/subscriptions/` | 订阅模块 |
| `src/shared/` | 公共组件、Hooks 与 API Client |
| `src/mocks/` | Mock 服务 |
| `contracts/` | OpenAPI 契约及生成产物 |
| `docs/` | 产品、领域、架构、工程及组件知识 |
| `specs/` | 三个业务模块及客户导出增量需求规格 |
| `harness/` | 共享 Skills、工作流、模板、脚本、策略、状态、评估与改进 |
| `.claude/` | Claude Code 适配 |
| `.agents/` | Codex Skills 适配 |
| `.codex/` | 按需配置的 Codex 专属设置 |
| `tests/` | 集成、端到端测试与测试数据 |
| `.github/` | CI 与 PR 模板 |
| `ref/` | 原始参考资料 |

空目录使用 `.gitkeep` 占位。配置和接口契约只保留占位，不代表功能已经实现。`pnpm-lock.yaml` 待首次正式安装依赖后由 pnpm 生成，不手工伪造。

## 后续实施

1. 评审 [Phase 0 九项设计资产](docs/index.md)，确认范围、补充约定与未决项。
2. 确认技术选型并初始化 React / TypeScript 工程及依赖。
3. 建立最小 Harness、接口契约与 Mock。
4. 逐个实现业务模块，再补齐质量门禁与跨 Agent 验证。

参见 [知识索引](docs/index.md)、[Harness 说明](HARNESS.md) 和 [迭代记录](CHANGELOG.md)。
