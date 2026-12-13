# Phase 5：使用 Codex 完成第二个业务模块 Plans

> 文档性质：基于 Phase 0—4 设计基线新编的实施方案。未实际运行 Agent、代码、测试或 CI；结果均为待验证。新增任务编号和细化方案为建议。

## 一、阶段定位

Phase 3 验证第一次交付，Phase 4 提炼工程模式，Phase 5 验证可移植性和真正的跨业务复用。由 Codex 从全新会话完成 Plans，不能依赖 Claude Code 的聊天历史。人类提供需求及必要决策，仓库提供知识、规格、工具和反馈。

前置条件：`phase-4-crud-patterns` 已实际验收，客户模块可运行，公共组件候选接口稳定，create-crud-feature 可被 Codex 发现。先执行 `pnpm verify:all`、`pnpm contract:check`、`pnpm harness:check`；缺失命令或失败均须记录，不虚构基线。

```mermaid
flowchart TD
 A[Phase4 verified baseline] --> B[Fresh Codex session]
 B --> C[Discover AGENTS and context]
 C --> D[SPEC-002 and approved plan]
 D --> E[Reuse CRUD pattern and components]
 E --> F[Implement Plans domain differences]
 F --> G[Contract and acceptance tests]
 G --> H[Independent Claude Code review]
 H --> I[Human acceptance and reuse report]
 G -->|failure| E
```

## 二、产品范围与需求规格

模块编号 FEATURE-002；规格 `SPEC-002-plans`。MVP 仅管理订阅套餐元数据，不包含真实支付、计费、订阅关系和多租户。保留既定路由 `/plans`，替换占位页。

| ID | 功能 | 优先级 |
|---|---|---|
| PLN-001 | 查看套餐列表 | P0 |
| PLN-002 | 分页、名称搜索及筛选 | P0 |
| PLN-003 | 创建套餐 | P0 |
| PLN-004 | 编辑套餐 | P0 |
| PLN-005 | 删除套餐 | P0 |
| PLN-006 | 查看套餐详情 | P0 |
| PLN-007 | 发布套餐 | P0 |
| PLN-008 | 归档套餐 | P0 |
| PLN-009 | 管理套餐权益 | P0 |
| PLN-010 | 按价格排序 | P1 |

## 三、领域模型及状态机

| 字段 | 语义与约束 |
|---|---|
| id | UUID，服务端生成 |
| name | 2–50 字符，去除首尾空格 |
| description | 可选，最长 500 字符 |
| priceMinor | 非负安全整数，最小货币单位 |
| currency | MVP 固定 USD |
| billingCycle | MONTHLY / YEARLY |
| features | 最多 20 项，每项最长 100 字符 |
| status | DRAFT / PUBLISHED / ARCHIVED |
| createdAt、updatedAt | ISO 8601 UTC，服务端生成 |

最大价格、空白权益及重复权益的精确规则在正式 Spec 中确认，不能把 Phase 2 示例的 1,000,000 USD 上限直接当成既定需求。表单金额以十进制字符串处理，验证后转换为整数；不能用浮点数乘 100 的无校验结果作为唯一依据。

```mermaid
stateDiagram-v2
 [*] --> DRAFT: create
 DRAFT --> PUBLISHED: publish
 PUBLISHED --> ARCHIVED: archive
 DRAFT --> [*]: delete
 ARCHIVED --> [*]: delete if eligible
```

| 规则 | 行为 | 阶段 |
|---|---|---|
| BR-PLN-001 | 价格为非负整数最小货币单位 | MVP |
| BR-PLN-002 | 新建默认 DRAFT | MVP |
| BR-PLN-003 | 仅 PUBLISHED 可用于新增订阅 | Phase 7 |
| BR-PLN-004 | PUBLISHED 禁止直接删除 | MVP |
| BR-PLN-005 | ARCHIVED 禁止编辑及重新发布 | MVP |
| BR-PLN-006 | 发布后计费周期不可修改 | MVP |
| BR-PLN-007 | 有关联订阅记录不得删除 | Phase 7 |

发布后允许修改价格等已批准字段，未来订阅历史价格由快照保持。归档后不可再次发布。MVP 不声称已经覆盖关联订阅删除限制。前端控制操作入口，Mock 必须独立拒绝非法操作。

## 四、API Contract 与数据建模

Base Path `/api/v1`，沿用 Phase 2 契约，不新增重复请求层。

| Method | Path | operationId | 成功 |
|---|---|---|---|
| GET | /plans | listPlans | 200 |
| GET | /plans/{id} | getPlan | 200 |
| POST | /plans | createPlan | 201 |
| PATCH | /plans/{id} | updatePlan | 200 |
| POST | /plans/{id}/publish | publishPlan | 200 |
| POST | /plans/{id}/archive | archivePlan | 200 |
| DELETE | /plans/{id} | deletePlan | 204 |

查询参数以实际契约为准，通常包括 page、pageSize、keyword、status、billingCycle、sortBy、sortOrder。若 Phase 2 未包含所需参数，先走 design-api-contract，不自行发明字段。UpdatePlanRequest 不包含 status；状态迁移通过 Command Endpoint 执行。

| Error Code | 处理方式 |
|---|---|
| VALIDATION_ERROR | 对应字段或表单提示 |
| PLAN_NOT_FOUND | 提示资源已变化，刷新相关数据 |
| PLAN_INVALID_TRANSITION | 反馈状态冲突并重新读取 |
| PLAN_DELETE_FORBIDDEN | 拒绝删除，不伪造成功 |
| PLAN_UPDATE_FORBIDDEN | 保留输入并提示限制 |
| PLAN_BILLING_CYCLE_LOCKED | 禁止提交非法周期变更 |
| NETWORK_ERROR / Contract Error | 区分网络、协议及业务错误 |

类型来自 `contracts/generated/api.d.ts`。Form Model 可包含 priceInput，Feature mapper 将其转换为 priceMinor，UI 使用统一货币格式化函数。服务端生成字段不进入创建 DTO。

## 五、页面规格与交互

```text
┌─────────────────────────────────────────────────────────┐
│ SaaS Hub                                 运营工作台      │
├──────────┬──────────────────────────────────────────────┤
│ 客户管理 │ 套餐管理                         + 新增套餐   │
│ 套餐管理 │ 名称 [____] 状态 [全部] 周期 [全部] 搜索 重置 │
│          ├──────────────────────────────────────────────┤
│          │ 名称 | 价格 | 周期 | 状态 | 创建时间 | 操作    │
│          │ Starter | $9.99 | 月付 | Published | 编辑 归档 │
│          │ Pro     | $29.99| 月付 | Draft     | 编辑 发布 │
│          │ Legacy  | $19.99| 月付 | Archived  | 详情 删除 │
│          ├──────────────────────────────────────────────┤
│          │ 共 N 条                           < 1 2 >    │
└──────────┴──────────────────────────────────────────────┘
```

| 当前状态 | 详情 | 编辑 | 发布 | 归档 | 删除 |
|---|---|---|---|---|---|---|
| DRAFT | 是 | 是 | 是 | 否 | 是 |
| PUBLISHED | 是 | 是，周期锁定 | 否 | 是 | 否 |
| ARCHIVED | 是 | 否 | 否 | 否 | 是（MVP） |

新增表单：名称、描述、价格、固定货币、周期、权益。创建初始草稿，不提供任意状态选择。权益编辑应有添加、删除、长度限制及键盘操作。详情 Drawer 展示价格及全部权益。发布、归档、删除使用确认交互；请求中禁用重复提交。详情数据过期时以服务端 409 为准，不能认为按钮允许就必然成功。

## 六、复用设计及 Feature 架构

```mermaid
flowchart TD
 PP[PlansPage] --> PS[PlanSearchForm]
 PP --> PT[PlanTable]
 PP --> PF[PlanFormDialog]
 PP --> PD[PlanDetailDrawer]
 PS --> SF[Shared SearchForm]
 PT --> DT[Shared DataTable]
 PF --> FM[Shared FormModal]
 PT --> ST[Shared StatusTag]
 PP --> CD[Shared ConfirmDialog]
 PP --> Q[Plan Query and Mutation Hooks]
 Q --> A[Plans API]
 A --> C[Shared typed client]
 C --> M[MSW or backend]
```

| 公共资产 | Plans 复用方式 | 禁止做法 |
|---|---|---|
| DataTable | 传入套餐列、分页和排序 | 复制整个 CustomerTable |
| SearchForm | 提供名称、状态、周期字段 | 修改成仅适配套餐的公共组件 |
| FormModal | 组合 PlanForm 领域字段 | 将状态机写入公共弹窗 |
| StatusTag | 提供套餐状态映射 | 将 ACTIVE 等客户枚举强行合并 |
| ConfirmDialog | 发布、归档、删除确认 | 在 shared 内调用套餐 API |
| ErrorState | 通用请求失败及重试 | 吞掉 409 业务异常 |

```text
src/features/plans/
├── pages/PlansPage.tsx
├── components/
│   ├── PlanSearchForm.tsx
│   ├── PlanTable.tsx
│   ├── PlanForm.tsx
│   ├── PlanFormDialog.tsx
│   └── PlanDetailDrawer.tsx
├── hooks/
│   ├── usePlansQuery.ts
│   ├── usePlanQuery.ts
│   └── usePlanMutations.ts
├── api/plans.api.ts
├── model/
│   ├── plan.types.ts
│   ├── plan.schema.ts
│   ├── plan.rules.ts
│   ├── plan.mapper.ts
│   └── plan.query-keys.ts
├── tests/
└── index.ts
```

只创建必要文件。Plans 不依赖 Customers 内部实现。若公共接口不足，记录复用障碍，提出最小兼容变更，先回归 Customers；不为证明复用率而牺牲领域边界。

## 七、Context Discovery 与状态管理

Codex 从 AGENTS.md → docs/index.md → SPEC-002、领域规则、OpenAPI、组件目录、CRUD Pattern 开始。使用 `prepare-task`、`create-crud-feature`、`verify-delivery`；如需协议变更才使用 `design-api-contract`。记录实际读取文件和 Skill 发现方式，不能用模型事先知道 React 作为 Harness 已有效的证据。

| 状态 | 所有者 |
|---|---|
| 列表、详情、请求状态 | TanStack Query |
| 已提交过滤、排序、分页 | URL |
| 未提交搜索、表单字段 | 表单实例 |
| 弹窗、选中实体 ID | 局部状态 |
| 状态操作可用性 | 纯领域规则计算 |

Query Key：`plans/lists/normalizedParams`、`plans/details/id`，后续可用套餐选项 `plans/options/published`。写入成功后失效列表及相关详情；删除清除详情；发布及归档影响可用选项；不默认乐观更新，不自动重试写操作。删除末页记录修正页码，缓存刷新失败不能误报写入失败。

## 八、实施任务与依赖

| ID | 任务 | 前置 | 验收 |
|---|---|---|---|
| P5-001 | 核验 Phase 4 基线 | Phase 4 | verify:all |
| P5-002 | 新会话 Context/Skill Discovery | 001 | 检索记录 |
| P5-003 | SPEC-002 需求及 AC 补齐 | 002 | 人工确认 |
| P5-004 | Technical Plan 与复用分析 | 003 | 计划评审 |
| P5-005 | 复核契约及状态规则 | 004 | contract:check |
| P5-006 | Form Schema、金额 Mapper | 005 | 单元测试 |
| P5-007 | Plan Feature API | 005 | API 集成 |
| P5-008 | Query Key、Hooks、缓存策略 | 007 | 集成测试 |
| P5-009 | URL 参数规范化 | 004 | 边界测试 |
| P5-010 | 复用表格与搜索容器 | 008–009 | 组件测试 |
| P5-011 | 列表与筛选、分页 | 010 | 集成测试 |
| P5-012 | 复用表单容器及权益字段 | 006、010 | 组件测试 |
| P5-013 | 创建与编辑套餐 | 008、012 | AC-PLN-001/005/006 |
| P5-014 | 详情 Drawer | 008 | 集成测试 |
| P5-015 | 发布与归档 | 008、011 | 状态迁移测试 |
| P5-016 | 删除及页码修正 | 008、011 | 删除测试 |
| P5-017 | 异常、焦点及重复提交 | 013–016 | 负面测试 |
| P5-018 | Plans E2E | 017 | Playwright |
| P5-019 | Customers 回归 | 018 | 回归报告 |
| P5-020 | Claude Code 独立 Review | 019 | 审查记录 |
| P5-021 | 修复与完整质量门禁 | 020 | CI |
| P5-022 | 复用报告及 Phase 6 交接 | 021 | 验收与证据 |

## 九、验收与测试矩阵

| AC | Given / When / Then | 证据 |
|---|---|---|
| AC-PLN-001 | 合法输入 / 创建 / 201 且 DRAFT | E2E-004 |
| AC-PLN-002 | DRAFT / 发布 / PUBLISHED | E2E-004 |
| AC-PLN-003 | PUBLISHED / 直接调用删除 / 409 且实体不变 | CT-PLN-012 |
| AC-PLN-004 | PUBLISHED / 归档 / ARCHIVED | E2E-004 |
| AC-PLN-005 | PUBLISHED / 修改计费周期 / 禁止操作及 409 | CT-PLN-011 |
| AC-PLN-006 | 29.99 USD / 提交 / priceMinor=2999 | 单元、集成 |
| P5-AC-007 | ARCHIVED / 编辑或重新发布 / 409 | CT-PLN-015/016 |
| P5-AC-008 | DRAFT / 删除 / 204 且记录消失 | CT-PLN-017 |
| P5-AC-009 | ARCHIVED / 删除 / 204（MVP） | CT-PLN-018 |
| P5-AC-010 | 多状态及多页数据 / 搜索筛选 / URL 与列表一致 | E2E |
| P5-AC-011 | 套餐存在 / 查看详情 / 权益价格正确 | 集成 |
| P5-AC-012 | 无效价格或权益 / 提交 / 显示错误 | 组件 |
| P5-AC-013 | 409/500 / 表单写入失败 / 保留输入 | 集成 |
| P5-AC-014 | 请求 pending / 重复点击 / 仅一次写请求 | 组件 |
| P5-AC-015 | 最后一页删除最后记录 / 成功 / 页码修正 | E2E |
| P5-AC-016 | 修改公共组件后 / 客户流程 / 原有 AC 仍通过 | 回归 |

对所有合法及非法状态迁移进行参数化测试，直接调用 API 验证 UI 之外的服务端规则。测试使用隔离 Seed、QueryClient 与 Handler；不得依赖测试执行顺序。P1 价格排序只有在契约已支持且明确纳入本次范围时实现。

## 十、Codex 执行指令

```text
执行 SPEC-002-plans 的 P5-001 至 P5-004。
从 AGENTS.md 和 docs/index.md 开始，不依赖之前的 Claude Code 会话。
使用 prepare-task 与 create-crud-feature，发现真实公共组件、业务规则和接口。
输出复用计划、领域差异、验收矩阵、待确认项，暂不实现业务代码。
```

```text
执行 SPEC-002 中当前 READY 的指定任务。
复用已有 DataTable、SearchForm、FormModal，领域状态规则留在 Plans。
通过生成 DTO、共享 Client 和 MSW 实现，不擅自修改契约。
对价格、状态机、错误和缓存建立测试证据，更新任务记录。
```

```text
从全新 Claude Code 会话独立审查 Plans 实现。
核对 SPEC-002、BR-PLN、OpenAPI 和实际 Git Diff。
重点检查状态迁移、整数金额、公共组件耦合、缓存和回归。
输出按严重程度排序的问题、复现方式、文件位置及验证结果。
不擅自降低门禁或修改不相关代码。
```

## 十一、复用及双 Agent Evaluation

| 指标 | 采集方法 | 结果 |
|---|---|---|
| 公共组件复用 | 核对真实 import、渲染路径 | 待测 |
| 新增公共抽象 | Git Diff，记录变更原因 | 待测 |
| Skill 发现及执行 | 新会话工具记录 | 待测 |
| 上下文可发现性 | 规则编号及文件引用 | 待测 |
| 人工介入 | 记录每次澄清、修复及审批 | 待测 |
| 交付耗时 | 同口径实际计时 | 待测 |
| 首次验证通过 | 初次完整检查的实际结果 | 待测 |
| Customers 回归 | E2E、契约及组件测试 | 待测 |

Customers 与 Plans 业务复杂度不同、Agent 不同，直接比较耗时不能归因于 Harness。此阶段报告只能作为复用和兼容性证据，严格对照实验留到 Phase 7。

## 十二、质量门禁与交付

- [ ] Phase 4 真实基线通过
- [ ] Codex 独立发现项目知识和 Skills
- [ ] SPEC-002、技术计划和任务已确认
- [ ] 七个接口符合契约
- [ ] 列表、搜索、筛选、分页正常
- [ ] 创建、编辑、详情、删除正常
- [ ] 发布、归档及非法迁移验证通过
- [ ] 整数金额及权益字段正确
- [ ] 公共表格与表单真实跨模块复用
- [ ] 客户模块完整回归通过
- [ ] 异常交互、缓存及焦点测试通过
- [ ] contract:check、verify:all、harness:check 通过
- [ ] Claude Code 独立审查完成
- [ ] 实际复用报告和交接记录完整
- [ ] 人工验收后固化 `phase-5-plans`

交付包括 Plans Feature、SPEC-002、组件复用证据、测试/CI、独立 Review、知识及 Skill 修订。至此具备面试题最小双模块业务范围，但仅在实际实现并验收后才可宣称完成。Phase 6 继续将高价值工程约束转化为确定性门禁。
