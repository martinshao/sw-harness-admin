# Feature Specifications

基础工程先执行 [SPEC-000](SPEC-000-project-foundation/spec.md)，状态见 [工程任务台账](SPEC-000-project-foundation/tasks.md)。DEL-009 保留为业务设计入口；Phase 3 客户 CRUD 已落地，当前以 [SPEC-001 台账](SPEC-001-customers/tasks.md) 与 [验证](SPEC-001-customers/verification.md) 为准，套餐P0已在本轮落地，证据见SPEC-000B。

> 交付物：DEL-009 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

本交付物按模块组织，每个模块包含 requirement、spec、acceptance；P0 不含订阅和导出。历史 Phase 0 测试为计划；实际实现与结果由各 Spec 的 verification 记录。

- [客户需求](SPEC-001-customers/requirement.md) · [客户规格](SPEC-001-customers/spec.md) · [客户验收与追踪](SPEC-001-customers/acceptance.md)
- [套餐需求](SPEC-002-plans/requirement.md) · [套餐规格](SPEC-002-plans/spec.md) · [套餐验收与追踪](SPEC-002-plans/acceptance.md)

## 13.3 通用交互验收

| 编号       | 验收条件                             |
| ---------- | ------------------------------------ |
| AC-COM-001 | 两个业务模块使用同一套公共 DataTable |
| AC-COM-002 | 两个业务模块使用同一套公共 FormModal |
| AC-COM-003 | 首次查询展示合理加载状态             |
| AC-COM-004 | 无数据时展示 Empty State             |
| AC-COM-005 | 查询失败时支持重试                   |
| AC-COM-006 | Mutation 期间禁止重复提交            |
| AC-COM-007 | 提交失败后保留用户输入               |
| AC-COM-008 | 删除和归档等危险操作需要确认         |
| AC-COM-009 | 页面刷新后恢复有效查询条件           |
| AC-COM-010 | 弹窗关闭后焦点合理恢复               |

## 通用验收执行约定

AC-COM-001/002 通过组件结构审查和双模块集成测试证明实际复用；003—008 通过显式 Mock 场景和用户行为测试验证；009 由 E2E-003/009 验证；010 通过键盘交互与焦点测试验证。验收结果统一为“未执行”。禁止把文档中的计划测试名报告为已存在测试文件。

原有 AC-CUS-001—006、AC-PLN-001—006 保留；新增编号及操作细节属于本轮整理补充。字段范围以 [PRD](../docs/product/prd.md) 为准；BR 以 [Domain Design](../docs/domain/domain-design.md) 为准；API 路径与错误见 [API & Mock Design](../docs/architecture/api-mock-design.md)。

当前API基础设施见 [SPEC-000A](SPEC-000A-api-foundation/spec.md)，不占用业务SPEC-001/002/003编号。

## 本轮基础设施与最小增量

[Phase4主规格](SPEC-000B-crud-patterns/spec.md) · [质量增量](SPEC-000C-quality-harness/spec.md) · [交付](SPEC-000D-final-delivery/spec.md) · [复制邮箱](SPEC-007-customer-contact-copy/spec.md)。本轮唯一任务台账在SPEC-000B，关联规格仅链接，不双写状态。

- [SPEC-008：后台视觉与交互优化](SPEC-008-admin-ui-refresh/spec.md) · [任务](SPEC-008-admin-ui-refresh/tasks.md) · [验证](SPEC-008-admin-ui-refresh/verification.md)。仅界面/局部交互，不改变业务协议。
