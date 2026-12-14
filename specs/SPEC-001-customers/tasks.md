# SPEC-001 任务台账

唯一状态源。基线 aed99d7 / main。用户授权实施；人工验收后方可 DONE。

| 编号   | 内容             | 状态      | 证据                        |
| ------ | ---------------- | --------- | --------------------------- |
| P3-001 | 基线验证         | IN_REVIEW | [验证记录](verification.md) |
| P3-002 | SPEC 与 P0 追踪  | IN_REVIEW | [验证记录](verification.md) |
| P3-003 | 上下文与计划     | IN_REVIEW | [验证记录](verification.md) |
| P3-004 | API/Mock 核查    | IN_REVIEW | [验证记录](verification.md) |
| P3-005 | 表单规则映射     | IN_REVIEW | [验证记录](verification.md) |
| P3-006 | API 适配复用     | IN_REVIEW | [验证记录](verification.md) |
| P3-007 | Query 与缓存     | IN_REVIEW | [验证记录](verification.md) |
| P3-008 | URL 与边界       | IN_REVIEW | [验证记录](verification.md) |
| P3-009 | 表格与搜索候选   | IN_REVIEW | [验证记录](verification.md) |
| P3-010 | 列表查询分页     | IN_REVIEW | [验证记录](verification.md) |
| P3-011 | 表单候选         | IN_REVIEW | [验证记录](verification.md) |
| P3-012 | 创建与冲突       | IN_REVIEW | [验证记录](verification.md) |
| P3-013 | 编辑             | IN_REVIEW | [验证记录](verification.md) |
| P3-014 | 详情             | IN_REVIEW | [验证记录](verification.md) |
| P3-015 | 启停             | IN_REVIEW | [验证记录](verification.md) |
| P3-016 | 删除与页码       | IN_REVIEW | [验证记录](verification.md) |
| P3-017 | 异常空态可访问性 | IN_REVIEW | [验证记录](verification.md) |
| P3-018 | E2E 回归         | IN_REVIEW | [验证记录](verification.md) |
| P3-019 | 独立审查         | IN_REVIEW | [验证记录](verification.md) |
| P3-020 | 修复与完整门禁   | BLOCKED   | [验证记录](verification.md) |
| P3-021 | 交接与复盘       | IN_REVIEW | [验证记录](verification.md) |

本地实施、独立审查及最终 verify:all 全通过：31 应用、107 契约、10 守卫、13 Chromium。20 IN_REVIEW 等待人工签收；P3-020 本地完整门禁通过，但远程 CI 无运行证据，保留 BLOCKED。Claude Code 执行记录、历史阶段外部验收和获授权后的阶段 Git Tag 未完成，不用本地 Codex 结果替代。
