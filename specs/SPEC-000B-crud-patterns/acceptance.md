# 验收矩阵

| ID        | 验收                                                                  | 证据                           |
| --------- | --------------------------------------------------------------------- | ------------------------------ |
| AC-P4-001 | 公共组件与客户行为不退化，覆盖数据/分页/错误/重试/脏数据/pending/焦点 | shared 组件测试、Customers E2E |
| AC-P4-002 | 组件目录与四类模式引用真实代码、测试与限制                            | Harness 链接检查、独立发现     |
| AC-P4-003 | 四项 Skill 输入/执行/约束/产出明确，双适配同步且漂移失败              | skill dry-run、Harness 正反例  |
| AC-P4-004 | 从真实 Phase3失败提炼经验，不伪造成功率/效率/双Runtime                | evidence/review                |
| AC-P5-001 | 套餐 P0 金额/权益/状态与CRUD符合原有AC，真实复用组件                  | SPEC-002、单元、E2E、原API测试 |
| AC-P6-001 | 新增Skill非法frontmatter/资源缺失/任务非法状态被拒绝；合法fixture通过 | guardrail测试                  |
| AC-P7-001 | 复制邮箱成功/失败有反馈，无意外请求或资料变更                         | SPEC-007、组件/浏览器测试      |
| AC-P7-002 | 隔离分页缺陷导致真实回归失败，原实现恢复通过                          | evaluation 日志与报告          |
| AC-P8-001 | README/Harness/演示与实现一致，真实未完成项不写通过                   | 最终报告、harness:check        |

适用工程门禁 verify:all；人工与远程外部验收单列，不能以本地 Codex 代替 Claude 或 fresh clone。
