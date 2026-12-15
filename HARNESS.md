# SaaS Hub Harness

## 使用入口

面向日常操作的 [Codex 开发实战指南 v2](docs/engineering/codex-development-guide.md) 提供七项Skill选择、新模块需求模板与工单示例、分阶段命令/产物、质量验收/报告和恢复步骤。

准备实际试用并改进本体系时，使用 [Harness 使用测试与持续改进流程](docs/engineering/harness-usage-test-guide.md)：R0 基线、R1 新模块、R2 调整复验，附原始需求、命令、产物、用例与记录模板。

[AGENTS.md](AGENTS.md) 为共享规则源；Claude Code 通过 [CLAUDE.md](CLAUDE.md) 的原生导入加载。按 [知识路由](docs/index.md) 读取任务上下文，执行 [开发工作流](harness/workflows/development.md)。当前状态见 [SPEC-000B](specs/SPEC-000B-crud-patterns/tasks.md)。

## 工程控制接口

| 命令                 | 用途                                                                            |
| -------------------- | ------------------------------------------------------------------------------- |
| pnpm verify          | 格式、Lint、类型、架构、测试、构建、Harness检查；构建写dist但不修改源码         |
| pnpm verify:all      | 上述检查加Chromium E2E；验收审查仍需人工                                        |
| pnpm test:guardrails | 架构与Harness正反例隔离回归                                                     |
| pnpm harness:sync    | 唯一源复制Skill与references，清理生成目录陈旧文件                               |
| pnpm harness:check   | HC-001—010：指令、链接、Frontmatter、同步、模板、命令、Spec、规范和基础文件策略 |

## Skills与同步

唯一可编辑源：[harness/skills](harness/skills/)。能力：[prepare-task](harness/skills/prepare-task/SKILL.md)、[verify-delivery](harness/skills/verify-delivery/SKILL.md)。修改源后先格式化再同步，生成目录随仓库保存，不独立维护。CI只检查不自动同步。

## 状态、反馈与恢复

任务唯一状态在所属tasks.md；[当前索引](harness/state/active-task.md) 不复制任务清单。[project-status](harness/state/project-status.md) 维护阶段，[handoff](harness/state/handoff.md) 记录Git、范围、证据和下一步，[issues](harness/state/issues.md) 记录阻塞。改进使用 [模板](harness/improvements/template.md)。

## 边界

架构检查解析路径、重导出与字面量动态导入；非常量动态导入、网络调用绕行和领域语义需Review。基础敏感文件策略不替代专业Secret Scanning。项目指令不是Runtime权限，不扩大现有配置。

远程CI、分支保护、真实Claude Code / Codex Smoke及跨Agent交接必须有执行证据，不能用当前会话代替。结果见 [验证](specs/SPEC-000-project-foundation/verification.md)、[兼容性](harness/evals/phase-1-compatibility.md)。

## Phase2 API Harness

[OpenAPI](contracts/openapi.yaml) 是唯一协议源。新增 [design-api-contract](harness/skills/design-api-contract/SKILL.md)、[API工作流](harness/workflows/api-development.md)、[变更模板](harness/templates/api-change.md)，verify-delivery已包含API验收。

contract:check已纳入pnpm verify，执行OpenAPI lint、生成漂移/示例、API编译正反例与契约测试；生产Worker资源与生成校验器分别来自已锁定MSW与OpenAPI，不手改。生成JS和Worker不参与人工源码Lint/格式化，其完整性由对应生成和API门禁管理，不降低普通源码规范。

三项Skill与references/assets一同同步到两个适配目录，HC检查新增API规范、契约、生成类型及工作流。CI沿用统一verify命令，不重复执行第二套API套件。实际阶段证据见 [SPEC-000A](specs/SPEC-000A-api-foundation/verification.md)，独立审查见 [Phase2 Review](harness/evals/phase-2-review.md)。

## Phase 4 共享能力与最小后续

[组件目录](docs/components/catalog.md)、[CRUD](docs/patterns/crud-feature.md)、[Query](docs/patterns/query-and-mutation.md)、[表单错误](docs/patterns/form-errors.md)、[测试](docs/patterns/testing-crud.md)。共享Skill现为7项：原3项加create-crud-feature/create-spec/write-tests/review-code；修改源、格式化、sync、check，不手改适配器。

harness:check校验必需7项及所有新增Skill frontmatter，并校验Spec任务表的合法状态；原HC基础策略不冒充秘密扫描。pnpm test:evals在隔离源码副本展示分页故障0→1→0，已包含于verify；原始产物在test-results，不注入交付源码，不声称完整浏览器故障或效率提升。

[新上下文Codex发现实测](harness/evals/phase-4-discovery.md)、[最小Evaluation](harness/evals/phase-7-minimal.md)、[交付地图](docs/delivery/phase-4-8-scope.md)。第二Runtime、候选提交fresh clone、远程CI与人工签收仍需外部证据。
