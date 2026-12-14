# SPEC-000B Handoff

- Objective：按用户授权重点Phase4，Phase5—8最小落地；保留上轮未提交Codex指南。
- Git Reference：输入b3da378 / main；本轮当前未提交。恢复必须先核查git status/实际文件，不依赖历史“通过”。
- Scope：组件目录/4模式/四新Skill、Shared改进与行为测试、Plans P0与第二复用、copy邮箱、动态Skill/任务状态门禁、工作流、隔离Eval、交付演示/文档。没有改HTTP、Mock、生成API/锁文件，没有新增依赖。
- Verification：最终pnpm verify:all退出0，58应用/107契约/10守卫/18浏览器；额外读取Eval JSON确认passed、当前模块SHA256、实际0/1/0，并确认浏览器专属.last-run passed。最后文档回填后执行format/harness/guardrail增量检查；见 [主报告](../../specs/SPEC-000B-crud-patterns/verification.md)。
- Review：独立新上下文Codex准备dry-run与另一次只读Review已记录；审查意见补证完成，无剩余本地阻碍。不冒充Claude或两个Runtime。
- Failures：基线fixture输入不全、Select标签、测试cache gc/异步通知、Python缺PyYAML、Eval指纹未写入Lint错误与浏览器清理Eval产物，均如实在报告分类。Python辅助校验器未成功，项目yaml/同步/引用/负例验证通过；未靠弱化检查过关。
- Artifacts：test-results/harness-evals持久化报告与日志；Playwright只清理test-results/playwright；默认Mock与固定Seed。执行pnpm verify:all可重现；不要同目录并发写入。
- Remaining：人工签收、真实Claude/远程CI、获授权候选提交、fresh clone、阶段Tag/部署；订阅/导出/删除政策和严格实验延期。20 IN_REVIEW/2 BLOCKED具体以主tasks为准，旧阶段不改报DONE。
- Next：先核查未提交工作与环境；若获授权提交，再在干净目录和远程对同commit验收，不重写已落地功能。参见 [交付地图](../../docs/delivery/phase-4-8-scope.md) 和 [复盘](../../specs/SPEC-000B-crud-patterns/retrospective.md)。
