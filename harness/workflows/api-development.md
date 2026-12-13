# Contract-first API Workflow

需求/BR → 现有契约发现 → 设计与兼容性评审 → 在已有授权范围更新契约 → 类型/运行时资产生成 → Frontend API与Mock Service分别实现 → HTTP/业务集成验证 → Diff审查 → 证据与交接。

使用 [design-api-contract](../skills/design-api-contract/SKILL.md) 和 [api-change模板](../templates/api-change.md)。S级文档修改只Lint，新增操作或行为变更要Spec/影响分析，破坏已发布消费者的变更需明确确认及迁移方案。

生成后运行pnpm contract:check，再按实际影响运行pnpm verify或pnpm verify:all。HTTP测试与业务测试互补：检查结构不等于检查状态迁移；类型通过不等于响应真实合法。失败闭环不能弱化断言、改为放行未知API或手改生成产物。

协作优先顺序交接，必要时通过独立Worktree验证；当前只读Codex审查不冒充Claude/Codex两个Runtime。同一工作目录仅主Agent修改；不自动提交、推送、部署或打阶段完成tag。
