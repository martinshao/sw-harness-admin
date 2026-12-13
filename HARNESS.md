# SaaS Hub Harness

## 使用入口

[AGENTS.md](AGENTS.md) 为共享规则源；Claude Code 通过 [CLAUDE.md](CLAUDE.md) 的原生导入加载。按 [知识路由](docs/index.md) 读取任务上下文，执行 [开发工作流](harness/workflows/development.md)。当前状态见 [SPEC-000](specs/SPEC-000-project-foundation/tasks.md)。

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
