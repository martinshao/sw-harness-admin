---
name: verify-delivery
description: Verify completed SaaS Hub changes against their acceptance criteria and real engineering checks before marking a task done. Do not use as a substitute for implementation.
---

# verify-delivery

1. 核查 Git 状态与 Diff，确认任务范围及关联验收。
2. API、契约、Mock或Client变更须包含pnpm contract:check（已纳入verify，避免重复整套测试）。运行 pnpm verify；影响应用交互或阶段交付时运行 pnpm verify:all，避免无理由重复已完成检查。
3. 对照需求检查实际行为、架构边界与测试覆盖，不把命令成功当作全部业务验收。
4. 记录每项命令、环境、退出码、通过 / 失败 / 未执行及原因；未知结果不算通过。
5. 更新所属 tasks.md 与 verification.md；如仍需外部环境或真实 Agent 实测，标注阻塞 / 待验收，不标 DONE。

不得降低门禁、伪造测试或自动提交。输出变更摘要、验收结果、证据、剩余风险与任务状态。按需读取 [验证指南](references/verification-guide.md)。

新模块使用 [组件目录](../../../docs/components/catalog.md) 和 [测试模式](../../../docs/patterns/testing-crud.md) 核查真实调用/行为，不将候选接口晋级或双 Runtime 发现当成已验收。独立审查按 [review-code](../review-code/SKILL.md)；旧验证缺证据不改报通过。
