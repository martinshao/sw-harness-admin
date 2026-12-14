# 本轮任务台账（唯一状态源）

原文编号沿用；MIN 为本轮最小范围，完整后续阶段不宣称完成。

| ID     | 目标                  | 状态      | 证据                    |
| ------ | --------------------- | --------- | ----------------------- |
| P4-001 | 基线核验              | IN_REVIEW | [验证](verification.md) |
| P4-002 | 真实证据归集          | IN_REVIEW | [验证](verification.md) |
| P4-003 | 模式不变量分析        | IN_REVIEW | [验证](verification.md) |
| P4-004 | 表格行为与测试        | IN_REVIEW | [验证](verification.md) |
| P4-005 | 搜索行为与测试        | IN_REVIEW | [验证](verification.md) |
| P4-006 | 表单生命周期与测试    | IN_REVIEW | [验证](verification.md) |
| P4-007 | 其他公共候选行为      | IN_REVIEW | [验证](verification.md) |
| P4-008 | Customers 渐进重构    | IN_REVIEW | [验证](verification.md) |
| P4-009 | 四类工程模式          | IN_REVIEW | [验证](verification.md) |
| P4-010 | 组件目录与路由        | IN_REVIEW | [验证](verification.md) |
| P4-011 | CRUD Skill            | IN_REVIEW | [验证](verification.md) |
| P4-012 | Spec Skill            | IN_REVIEW | [验证](verification.md) |
| P4-013 | Testing/Review Skills | IN_REVIEW | [验证](verification.md) |
| P4-014 | 验收工作流更新        | IN_REVIEW | [验证](verification.md) |
| P4-015 | 双适配同步            | IN_REVIEW | [验证](verification.md) |
| P4-016 | 发现与正反例          | BLOCKED   | [验证](verification.md) |
| P4-017 | 独立审查与完整回归    | BLOCKED   | [验证](verification.md) |
| P4-018 | 阶段交接              | IN_REVIEW | [验证](verification.md) |
| P5-MIN | 套餐P0与复用          | IN_REVIEW | [验证](verification.md) |
| P6-MIN | 工作流和门禁增强      | IN_REVIEW | [验证](verification.md) |
| P7-MIN | 小增量与隔离故障演练  | IN_REVIEW | [验证](verification.md) |
| P8-MIN | 交付证据与演示        | IN_REVIEW | [验证](verification.md) |

本轮22项：20 IN_REVIEW（本地实现/证据具备，人工签收前不DONE），2 BLOCKED。P4-016的Codex发现/dry-run与资产同步通过，但Claude新会话缺证据；P4-017的独立Codex审查/本地完整门禁通过，但远程CI未运行。两项只阻塞外部验收，不表示本地功能失败。完整阶段其余未纳入任务按spec范围延期，MIN不冒充Phase5—8所有原任务完成。

最终verify:all退出0：58应用、107契约、10守卫、18浏览器；Eval真实0→1→0且完整运行后报告仍存在、源码指纹匹配；无自动提交/推送/Tag/部署。
