# SPEC-001 Handoff

- Objective：按用户授权落地 Phase 3 客户管理，不扩展套餐/订阅/API 协议。
- Git Reference：aed99d7 / main，当前工作区含本轮未提交变更；恢复先核对实际 git status，不直接相信本文件。
- Implementation：Customer Feature 页面/表单/详情/查询、Query Hooks、纯规则与 URL；六个 Shared 候选；测试与工程文档。不改生成 DTO、Mock、依赖版本或门禁。
- Decisions：[计划](../../specs/SPEC-001-customers/plan.md)、[组件约束](../../docs/components/customer-patterns.md)。编辑草稿不随后台错误卸载；写入与刷新失败分开；不确定写入先核实；取消迟到详情请求。
- Verification：[实际报告](../../specs/SPEC-001-customers/verification.md) 与 [独立审查](../../specs/SPEC-001-customers/review.md)。最终 pnpm verify:all 退出 0（31 应用、107 契约、10 守卫、13 Chromium）；后续新变更仍须重新验证。
- Remaining：人工验收、远程 CI、真实 Claude Code 执行、获授权后的提交/阶段 Tag；Phase 1/2 原外部阻塞继续保留。本地 Codex 不是双 Runtime 证据。
- Risks：Vite 主包大于 500kB 提示保留；公共候选未跨第二业务模块验证，日期筛选/导出/邮箱搜索/订阅规则延期。
- Next：先检查 [台账](../../specs/SPEC-001-customers/tasks.md) 和实际环境，完成剩余验收；Phase 4 根据 [复盘](../../specs/SPEC-001-customers/retrospective.md) 提取真实模式，不生成未经验证的通用 CRUD DSL。

- Failed Checks：本轮中间失败及修复见验证报告；最终无剩余本地失败，独立复审全部关闭。远程 CI、人工签收、Claude Code 执行和阶段基线仍缺外部证据。
