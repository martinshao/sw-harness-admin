# 项目知识索引

当前界面优化：[SPEC-008](../specs/SPEC-008-admin-ui-refresh/spec.md) · [任务](../specs/SPEC-008-admin-ui-refresh/tasks.md) · [实际验证](../specs/SPEC-008-admin-ui-refresh/verification.md)。参考浅色后台图，业务与契约不变。

## 开发操作指南

[Codex 开发实战指南 v2](engineering/codex-development-guide.md)：新模块输入模板、七项Skill用法、工单新模块完整示例、分阶段命令/产物、验收与报告、交接及质量保障体系。

[Harness 使用测试与持续改进流程](engineering/harness-usage-test-guide.md)：从原始需求、基线试跑、新模块实测到问题归因、调整复验；含命令、预期产物、使用测试案例和结果模板。

## Phase 4 工程能力入口

[CRUD模式](patterns/crud-feature.md) · [组件目录](components/catalog.md) · [表格](components/data-table.md) · [表单](components/form-modal.md) · [搜索](components/search-form.md) · [缓存](patterns/query-and-mutation.md) · [错误](patterns/form-errors.md) · [测试](patterns/testing-crud.md)。

[本轮任务](../specs/SPEC-000B-crud-patterns/tasks.md) · [计划](../specs/SPEC-000B-crud-patterns/plan.md) · [验收](../specs/SPEC-000B-crud-patterns/acceptance.md)。重点 Phase4，后续按最小范围；历史外部验收保留。

## Phase 3 已有输入

[客户任务](../specs/SPEC-001-customers/tasks.md) · [计划](../specs/SPEC-001-customers/plan.md) · [验收](../specs/SPEC-001-customers/acceptance.md) · [验证](../specs/SPEC-001-customers/verification.md) · [组件候选](components/customer-patterns.md)。客户和套餐P0为当前本地实现；API/Mock底座不扩展，实际结果见SPEC-000B。

## 最小交付入口

[Phase4—8实际范围](delivery/phase-4-8-scope.md) · [演示](delivery/interview-demo.md) · [Codex发现实测](../harness/evals/phase-4-discovery.md) · [隔离Evaluation](../harness/evals/phase-7-minimal.md)。

## 已有工程基线

[SPEC-000 规格](../specs/SPEC-000-project-foundation/spec.md) · [计划](../specs/SPEC-000-project-foundation/plan.md) · [24项任务](../specs/SPEC-000-project-foundation/tasks.md) · [实际验证](../specs/SPEC-000-project-foundation/verification.md)。本轮用户已授权工程实施；下方 Phase 0 的未实现描述是设计整理当时状态，当前能力以 SPEC-000 证据为准。

### 任务感知上下文路由

| 当前任务          | 优先读取                                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| 产品 / 范围       | [PRD](product/prd.md)、[前端架构](architecture/frontend-architecture.md)                                                        |
| 新模块 / 业务规则 | [领域设计](domain/domain-design.md)、[功能规格](../specs/README.md)                                                             |
| React / 组件      | [组件](components/component-design.md)、[UI](design/ui-specification.md)、[标准](engineering/standards.md)                      |
| 状态管理          | [前端架构 STATE 规则](architecture/frontend-architecture.md)                                                                    |
| API / Mock        | [API 设计](architecture/api-mock-design.md)、[契约占位](../contracts/openapi.yaml)，正式实现见SPEC-000A                         |
| 架构 / 依赖       | [ADR](architecture/adr/README.md)、[实现映射](engineering/foundation.md)                                                        |
| 测试 / 交付       | [标准](engineering/standards.md)、对应 acceptance、[DoD](engineering/definition-of-done.md)                                     |
| 任务准备 / 恢复   | [工作流](../harness/workflows/development.md)、[活动任务](../harness/state/active-task.md)、[交接](../harness/state/handoff.md) |

## API工程上下文

已有 API 基础设施见 [SPEC-000A](../specs/SPEC-000A-api-foundation/spec.md)，[计划](../specs/SPEC-000A-api-foundation/plan.md)、[29项台账](../specs/SPEC-000A-api-foundation/tasks.md)、[实际验证](../specs/SPEC-000A-api-foundation/verification.md)。Phase1外部验收仍保留，当前任务授权允许推进API本地实现，不代表旧任务已通过。

| API任务         | 权威上下文                                                                                                        |
| --------------- | ----------------------------------------------------------------------------------------------------------------- |
| 使用/修改HTTP   | [OpenAPI](../contracts/openapi.yaml)、[API规范](engineering/api-standards.md)、[契约操作](../contracts/README.md) |
| Mock与错误      | [请求架构](architecture/api-mock-design.md)、[BR](domain/domain-design.md)                                        |
| DTO/表单/金额   | [数据模型](architecture/data-modeling.md)、对应Feature Spec                                                       |
| Query与缓存     | [Query协作](architecture/query-integration.md)                                                                    |
| 新增/破坏性变更 | [ADR-013—021](architecture/adr/README.md)、[API工作流](../harness/workflows/api-development.md)                   |

## Phase 0 工程设计基线

基线编号：**P0-DESIGN-001 / v0.1**，整理日期：2026-12-11。九项正式工程设计资产已落盘，状态为**待人工评审、待技术验证**，不是已验收的产品或运行成果。负责人待指定；下一接收角色为项目负责人及 Phase 1 工程实施者。

输入为 [Phase 0 设计初稿](../ref/SaaS-Hub-Phase-0.md)；各交付物头部记录输入文件 SHA-256，原文保留不改。当前导航及各主题文档为后续维护入口，不继续以参考归档作为独立演进的第二套规范。

| 编号    | 交付物 / 权威入口                                              | 来源章节     | 下游用途                         |
| ------- | -------------------------------------------------------------- | ------------ | -------------------------------- |
| DEL-001 | [Product PRD](product/prd.md)                                  | 二、三、十四 | 功能编号、字段、范围和 NFR       |
| DEL-002 | [Domain Design](domain/domain-design.md)                       | 四           | 实体、关系、BR 和状态机          |
| DEL-003 | [UI Design Specification](design/ui-specification.md)          | 五           | 路由、原型、交互状态             |
| DEL-004 | [Frontend Architecture](architecture/frontend-architecture.md) | 六—八        | 技术栈、分层、状态、数据流       |
| DEL-005 | [ADR Collection](architecture/adr/README.md)                   | 六           | ADR-001—012 的决策及代价         |
| DEL-006 | [Component Design](components/component-design.md)             | 十一         | 公共表格、表单等组件接口         |
| DEL-007 | [API & Mock Design](architecture/api-mock-design.md)           | 九、十       | 13 个 API、DTO、错误与 Mock      |
| DEL-008 | [Engineering Standards](engineering/standards.md)              | 七、十二     | ARCH、TS、REACT、门禁、DoD       |
| DEL-009 | [Feature Specifications](../specs/README.md)                   | 三、十三     | 两个模块规格、验收及全部 P0 追踪 |

九项是逻辑交付物，不要求机械地限制为九个文件：DEL-009 拆为规格索引及两个模块各三份文档。STATE 约束在前端架构中维护，ARCH 约束仅在工程标准中维护；业务规则引用 BR 编号，验收条件引用 AC 编号。减少重复维护，变更需同步受影响引用。

## 整理时的决策与未决事项

- 保留原需求、14 项 BR、12 项 ADR、10 项 ARCH、10 项 STATE 和原始 AC / E2E / MOCK / GATE 编号。
- 补齐 CUS-001—009 与 PLN-001—009 的 P0 追踪；新增验收、组件接口细节、ADR 替代方案及 API 细节标为本轮整理补充，待评审，不冒充原文已确认内容。
- MVP V1.0 为范围阶段名称，v0.1.0 为初始发布版本；未修改当前包版本或发布产品。
- 订阅及其关联删除校验留待 V1.1；预留订阅状态枚举、到期与变更策略待 SPEC-003 设计。
- Phase0整理时OpenAPI仍是占位；现已由 [正式契约](../contracts/openapi.yaml) 与SPEC-000A替代，当前以其为协议唯一来源。
- 依赖与 Node / pnpm 精确版本、库兼容性、运行性能、CI、架构检测和跨 Agent 执行均未验证。Phase 1 先建设基础工程，不直接越过契约阶段实现 CRUD。

## 文档交付检查与 Phase 0 退出条件

本轮只进行本地文档检查：相对文件链接可达、九项入口齐全、编号保留、P0 追踪覆盖及输入指纹一致性。检查结果在本轮交付回复中报告；不将其等同于功能测试通过。

- [x] 九项资产落盘并建立索引。
- [x] 补齐两个模块全部 P0 的需求—验收—计划测试追踪。
- [ ] 项目负责人完成设计评审并确认新增细节。
- [x] Phase 1 确认本地工具版本与工程可行性（不含远程/双Runtime验收）。
- [x] Phase 2 编写并在本地验证OpenAPI、生成类型及契约测试，协议差异见ADR-021。

文档整理完成不等于原文第十六节的全部退出条件已通过，不在本轮自动批准基线或开启实现。

## 按领域浏览

| 目录                  | 内容                               |
| --------------------- | ---------------------------------- |
| [产品](product/)      | 产品目标、用户、MVP 范围与验收标准 |
| [领域](domain/)       | 客户、套餐、订阅模型及业务约束     |
| [架构](architecture/) | 技术选型、分层设计与 ADR           |
| [工程](engineering/)  | 开发、测试、契约、Mock 与交付规范  |
| [组件](components/)   | 公共表格、表单及复用指南           |
| [交互](design/)       | 页面原型、信息架构及交互规格       |

- [项目说明](../README.md)
- [Harness 说明](../HARNESS.md)
- [原始建设方案](../ref/AI-Coding-SaaS-Harness-Engineering.md)
