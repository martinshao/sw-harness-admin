# 标准研发工作流

初始化 Git / 指令 → 发现任务上下文 → 计划 → 最小合理实现 → 验证 → Diff 审查 → 记录 → 交接。失败则归因、修复、重新运行受影响检查。

| 级别 | 场景                   | 必要资产                      |
| ---- | ---------------------- | ----------------------------- |
| S    | 文案、局部样式         | 范围明确、针对性验证          |
| M    | 单模块变更 / 修复      | 简要计划、相关测试、Diff 审查 |
| L    | 新模块、接口变更       | 完整 Spec、任务拆分、质量门禁 |
| XL   | 架构 / 依赖 / 数据重构 | ADR、设计评审、回退策略       |

准备使用 [prepare-task](../skills/prepare-task/SKILL.md)，交付使用 [verify-delivery](../skills/verify-delivery/SKILL.md)。

按需使用模板：[需求](../templates/requirement.md)、[规格](../templates/spec.md)、[技术计划](../templates/technical-plan.md)、[任务](../templates/tasks.md)、[验收](../templates/acceptance.md)、[验证](../templates/verification.md)、[交接](../templates/handoff.md)。

命令：pnpm verify 为标准检查；pnpm verify:all 含 Chromium E2E。检查不应隐式修复文件。失败不弱化规范，按 [反馈模板](../improvements/template.md) 记录必要改进。

任务状态：BACKLOG → READY → IN_PROGRESS → VERIFYING → IN_REVIEW → DONE。验证失败回 IN_PROGRESS；确有外部阻塞标 BLOCKED，恢复后重新验证。DONE 需要验收和证据；active-task 只索引，不复制任务清单。

CRUD任务按 [模式](../../docs/patterns/crud-feature.md) 和 [组件目录](../../docs/components/catalog.md) 发现复用；缺陷/重构/发布分别用 [Bug Fix](bug-fix.md)、[Refactor](refactor.md)、[Release](release.md)。新模块可使用create-crud-feature，规格、测试、审查按需使用对应共享Skill。
