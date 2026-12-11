# 客户管理需求

> 交付物：DEL-009 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

规格：SPEC-001-customers。目标是让内部运营人员完成客户资料查询和生命周期操作。

权威功能范围和字段校验见 [PRD](../../docs/product/prd.md)，领域规则见 [Domain Design](../../docs/domain/domain-design.md)。本模块交付 CUS-001—CUS-009 全部 P0，P1 不阻塞首版。完整映射见 [acceptance.md](acceptance.md)。

不包含订阅、真实认证、RBAC、支付及多租户。客户导出属于 SPEC-004；订阅属于 SPEC-003，保留空目录不代表已实现。

实施输入：[UI 规格](../../docs/design/ui-specification.md)、[前端架构](../../docs/architecture/frontend-architecture.md)、[公共组件](../../docs/components/component-design.md)、[API & Mock](../../docs/architecture/api-mock-design.md)、[工程标准](../../docs/engineering/standards.md)。
