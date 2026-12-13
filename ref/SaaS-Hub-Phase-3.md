# Phase 3：使用 Claude Code 完成第一个业务模块 Customers

> 文档性质：基于 Phase 0–2 设计成果重建的实施方案（非原始问答逐字归档）。未检索到独立 Phase 3 完整问答。本文不代表项目已经实施或测试通过。

## 一、阶段目标与前置条件

Phase 3 是 SaaS Hub 第一次完整的 Harness-driven Feature Development。以 Customers CRUD 为载体，验证此前设计的知识、规格、接口契约、工作流、工具及质量门禁能否支撑实际交付，并为 Phase 4 提炼公共组件和 CRUD Skill 提供真实生产资料。

前置条件：Phase 0 设计基线已确认；Phase 1 基础工程与最小 Harness、Phase 2 API 与 Mock 基础设施实际落盘且通过 `pnpm verify:all` 和 `pnpm contract:check`。若尚未完成，记录阻塞，不将后续方案误标为已经实现。

```mermaid
flowchart TD
 A[Requirement] --> B[Context Discovery]
 B --> C[Specification]
 C --> D[Contract Review]
 D --> E[Technical Plan]
 E --> F[Implementation]
 F --> G[Verification]
 G --> H[Independent Review]
 H --> I[Delivery]
 I --> J[Harness Retrospective]
 G -->|失败| F
 H -->|退回| F
```

## 二、范围与非目标

实现 `/customers` 页面、客户查询、分页、状态筛选、创建、编辑、详情、删除、启用及停用；复用候选 DataTable、SearchForm、FormModal、StatusTag、ConfirmDialog、ErrorState。按 Phase 0 优先级处理排序和日期筛选；邮箱搜索及导出留作后续增量需求。不实现套餐页面、订阅管理、真实认证、RBAC、支付或多租户隔离。不引入新的全局状态库，不重复建设 HTTP Client 或 Mock。

## 三、SPEC-001：需求规格

| 编号 | 功能 | 优先级 |
|---|---|---|
| CUS-001 | 查看客户列表 | P0 |
| CUS-002 | 分页 | P0 |
| CUS-003 | 企业名称搜索 | P0 |
| CUS-004 | 状态筛选 | P0 |
| CUS-005 | 创建客户 | P0 |
| CUS-006 | 编辑客户 | P0 |
| CUS-007 | 删除客户 | P0 |
| CUS-008 | 查看详情 | P0 |
| CUS-009 | 启用或停用 | P0 |
| CUS-010 | 创建时间排序 | P1 |
| CUS-011 | 创建日期范围筛选 | P1 |
| CUS-012 | 批量导出 | V1.1 |

### 领域模型

| 字段 | 类型及约束 |
|---|---|
| id | UUID，服务端生成 |
| name | 去除首尾空格后 2–100 字符 |
| contactName | 1–50 字符，必填 |
| email | 合法邮箱，大小写不敏感唯一性 |
| phone | 可选，最长 32 字符 |
| remark | 可选，最长 500 字符 |
| status | ACTIVE / INACTIVE，创建默认 ACTIVE |
| createdAt / updatedAt | ISO 8601 UTC，服务端生成 |

BR-CUS-001：邮箱去除首尾空格并按大小写不敏感方式检查唯一性，编辑时排除当前客户。
BR-CUS-002：状态仅允许 ACTIVE、INACTIVE。
BR-CUS-003、004：停用客户不得创建新订阅；存在关联订阅记录不得删除，留待 V1.1 实现。

```mermaid
stateDiagram-v2
 [*] --> ACTIVE: 默认创建
 [*] --> INACTIVE: 指定停用
 ACTIVE --> INACTIVE: 停用
 INACTIVE --> ACTIVE: 启用
 ACTIVE --> [*]: 允许删除时
 INACTIVE --> [*]: 允许删除时
```

删除是资源操作，不是状态枚举。MVP 无订阅数据，不能声称已验证关联删除限制。

## 四、Context Discovery

| 任务 | 权威来源 |
|---|---|
| 产品范围 | docs/product/prd.md、roadmap.md |
| 客户领域 | docs/domain/domain-model.md、business-rules.md |
| 架构 | docs/architecture/overview.md、state-management.md |
| API | contracts/openapi.yaml、docs/engineering/api-standards.md |
| 公共组件 | docs/components/component-design.md、docs/design/page-patterns.md |
| 质量 | docs/engineering/coding-standards.md、architecture-rules.md、testing-strategy.md、definition-of-done.md |
| 执行 | AGENTS.md、CLAUDE.md、harness/workflows/development.md |
| 当前状态 | specs/SPEC-001-customers/tasks.md、harness/state/ |

实际文件路径需以仓库为准。先运行 prepare-task Skill，记录所读文档及规则编号，避免加载无关的历史设计全文。发现冲突时先记录并取得确认，不由 Agent 自行改变业务规则。

## 五、API 契约复核

沿用 Phase 2 的六个接口（Base Path `/api/v1`）。

| Method | Path | Operation ID | 成功响应 |
|---|---|---|---|
| GET | /customers | listCustomers | 200 |
| GET | /customers/{id} | getCustomer | 200 |
| POST | /customers | createCustomer | 201 |
| PATCH | /customers/{id} | updateCustomer | 200 |
| PATCH | /customers/{id}/status | updateCustomerStatus | 200 |
| DELETE | /customers/{id} | deleteCustomer | 204 |

列表参数 page、pageSize、keyword、status、sortBy、sortOrder；默认第一页、20 条、createdAt desc。keyword 仅搜索企业名称。分页响应 items、total、page、pageSize。创建允许传入 status；编辑资料与状态变更使用不同接口。PATCH 缺失字段保持原值，允许清空的字段以 null 表达，具体行为以已确认契约为准。

| 错误 | UI 处理 |
|---|---|
| VALIDATION_ERROR / 400 | 映射字段错误或表单提示 |
| CUSTOMER_NOT_FOUND / 404 | 提示资源已不存在，刷新相关数据 |
| CUSTOMER_EMAIL_DUPLICATED / 409 | 邮箱字段提示，保留输入 |
| INTERNAL_ERROR / 500 | 提供适当重试入口 |
| NETWORK_ERROR | 区分查询失败和写操作结果不确定 |
| Contract Error | 阻止非法响应进入业务状态 |
| Cancellation | 不作为普通业务失败提示 |

不得手工修改生成 DTO、猜测新字段或绕过共享 Client。如果契约未覆盖 P1 日期筛选，先走 API Change Spec，或将该需求明确延期。无需变更接口时不调用 design-api-contract 进行无意义重构。

## 六、页面及交互设计

```text
┌──────────────────────────────────────────────────────────┐
│ SaaS Hub                                  运营工作台      │
├──────────┬───────────────────────────────────────────────┤
│ 客户管理 │ 客户管理                          + 新增客户   │
│ 套餐管理 │ 企业名称 [____________] 状态 [全部 ▼] 搜索 重置 │
│          ├───────────────────────────────────────────────┤
│          │ 企业名称 | 联系人 | 邮箱 | 状态 | 创建时间 | 操作 │
│          │ Acme    | James  | ...  | 启用 | ... | 编辑 更多 │
│          │ Nova    | Emma   | ...  | 停用 | ... | 编辑 更多 │
│          ├───────────────────────────────────────────────┤
│ v0.1.0   │ 共 N 条                         < 1 2 3 >     │
└──────────┴───────────────────────────────────────────────┘
```

首次进入读取 URL 参数；非法页码及状态规范化；提交搜索重置为第一页；切换分页保留过滤；重置恢复默认查询。详情 Drawer 与新增/编辑 Modal 由局部状态控制，编辑时等待详情加载完成，避免旧表单数据泄漏。危险操作确认，重复提交禁用，失败保留输入。初次加载、空数据、后台刷新及失败分别处理；刷新失败不得误报已经成功的写操作失败。删除当前页最后一条时，根据最新 total 修正页码并重新查询。关闭弹窗后恢复焦点。

## 七、技术架构及目录

```mermaid
flowchart TD
 Page[CustomersPage] --> Table[CustomerTable]
 Page --> Search[CustomerSearchForm]
 Page --> Dialog[CustomerFormDialog]
 Page --> Detail[CustomerDetailDrawer]
 Table --> DT[Shared DataTable]
 Search --> SF[Shared SearchForm]
 Dialog --> FM[Shared FormModal]
 Page --> Hooks[Customer Query and Mutation Hooks]
 Hooks --> API[Customer Feature API]
 API --> Client[Shared Typed HTTP Client]
 Client --> Network[HTTP Boundary]
 Network --> MSW[MSW Handler]
 MSW --> Service[Customer Service]
 Service --> Repo[Repository]
```

```text
src/features/customers/
├── pages/CustomersPage.tsx
├── components/
│   ├── CustomerTable.tsx
│   ├── CustomerSearchForm.tsx
│   ├── CustomerForm.tsx
│   ├── CustomerFormDialog.tsx
│   └── CustomerDetailDrawer.tsx
├── hooks/
│   ├── useCustomersQuery.ts
│   ├── useCustomerQuery.ts
│   └── useCustomerMutations.ts
├── api/customers.api.ts
├── model/
│   ├── customer.types.ts
│   ├── customer.schema.ts
│   ├── customer.rules.ts
│   └── customer.query-keys.ts
├── tests/
└── index.ts
```

目录是候选结构；避免空壳文件及机械拆分。App 只通过公开入口引用 Feature；Shared 不依赖 Feature 或 App；页面不直接 fetch；生产业务代码不引用 Mock Store。

## 八、状态管理和数据流

| 状态 | 所有者 |
|---|---|
| 客户列表、详情、请求状态 | TanStack Query |
| 已提交关键词、状态、页码 | URL Search Params |
| 未提交搜索输入 | SearchForm |
| 编辑字段、校验、dirty | Ant Design Form |
| 弹窗及当前实体 ID | React 局部状态 |
| 状态标签、按钮可用性 | 派生计算 |

Query Key 沿用 Phase 2 的 `customers / lists / normalizedParams` 与 `customers / details / id`。参数规范化后同时用于请求和 key。传递 AbortSignal，GET 按已定义条件最多重试一次，Mutation 不自动重试。

```mermaid
sequenceDiagram
 participant U as User
 participant F as CustomerForm
 participant M as Mutation
 participant A as API/MSW
 participant Q as Query Cache
 U->>F: 提交
 F->>M: 合法表单数据
 M->>A: POST/PATCH
 alt 写入成功
 A-->>M: 201/200
 M->>Q: 更新或失效相关缓存
 M-->>F: 成功反馈并关闭
 Q->>A: 重新查询
 else 写入失败
 A-->>M: 400/409/500
 M-->>F: 保留输入并展示错误
 end
```

创建失效列表；编辑与状态变更更新或失效详情及列表；删除移除详情缓存并失效列表。写入成功后刷新失败单独提示，不引导重复提交。网络超时导致写入结果不确定时，先重新查询再决定下一步。

## 九、公共组件候选实现

| 组件 | 公共职责 | 领域职责留在 Feature |
|---|---|---|
| DataTable | 受控分页、排序、loading、empty、error、retry | 列定义、业务操作、查询 |
| SearchForm | 布局、搜索、重置 | 字段和 URL 映射 |
| FormModal | 开关、提交生命周期、dirty 确认 | 字段、校验、Mutation |
| StatusTag | 统一展示接口 | 状态映射及业务含义 |
| ConfirmDialog | 危险操作确认 | 删除资格判断 |
| ErrorState | 错误、重试入口 | 错误码语义 |

DataTable 接收 columns、rows、rowKey、loading、refreshing、error、pagination、onPageChange、onSortChange、onRetry、emptyDescription。FormModal 接收 open、title、pending、dirty、onSubmit、onCancel、children 等候选属性，具体接口在实现时验证。不要自研万能 CRUD Engine 或 JSON Schema 表单引擎。Phase 3 形成候选复用模式，Phase 4 沉淀，Phase 5 由 Plans 验证真实跨模块复用。

## 十、任务拆分与执行顺序（重建设计）

| ID | 任务 | 依赖 | 验收证据 |
|---|---|---|---|
| P3-001 | 检查 Phase 1/2 基线 | 前阶段 | verify:all、contract:check |
| P3-002 | 完善 SPEC-001 及验收 | 001 | P0 追踪矩阵 |
| P3-003 | Context Discovery 与 Technical Plan | 002 | 人工评审 |
| P3-004 | 复核客户 API 与 Mock | 003 | 契约测试 |
| P3-005 | 领域模型、表单 Schema、转换 | 004 | 单元测试 |
| P3-006 | Feature API 适配 | 004 | API 集成测试 |
| P3-007 | Query Key、查询及 Mutation Hooks | 006 | 缓存测试 |
| P3-008 | URL 查询参数规范化 | 003 | 边界测试 |
| P3-009 | DataTable、SearchForm 候选组件 | 003 | 组件测试 |
| P3-010 | 列表、搜索、筛选、分页 | 007、008、009 | 集成测试 |
| P3-011 | FormModal 及客户领域表单 | 005、009 | 组件测试 |
| P3-012 | 创建客户 | 007、011 | AC-CUS-001/002 |
| P3-013 | 编辑客户 | 007、011 | AC-CUS-003 |
| P3-014 | 客户详情 | 007 | 详情测试 |
| P3-015 | 状态切换 | 007、010 | AC-CUS-006 |
| P3-016 | 删除及页码修正 | 007、010 | AC-CUS-005 |
| P3-017 | 异常、空状态、可访问性 | 010–016 | 组件及集成测试 |
| P3-018 | E2E 与回归 | 017 | Playwright 报告 |
| P3-019 | 独立 Code Review | 018 | 问题清单 |
| P3-020 | 修复及完整验证 | 019 | verify:all / CI |
| P3-021 | 交付、交接、复盘 | 020 | 验证报告与改进记录 |

任务状态沿用 BACKLOG → READY → IN_PROGRESS → VERIFYING → IN_REVIEW → DONE；阻塞时进入 BLOCKED。以上任务编号及拆分为重建建议，并非原问答编号。

## 十一、测试与验收矩阵

| 验收 | Given / When / Then | 验证 |
|---|---|---|
| AC-CUS-001 | 合法且唯一邮箱 / 创建 / 201、列表更新、弹窗关闭 | E2E-001 |
| AC-CUS-002 | 已有相同邮箱 / 创建 / 409、字段错误、保留输入 | E2E-002 |
| AC-CUS-003 | 客户存在 / 编辑 / 列表与详情展示新值 | E2E-001 |
| AC-CUS-004 | 多页数据 / 搜索 / 页码回到 1、结果正确、URL 同步 | E2E-003 |
| AC-CUS-005 | 满足删除条件 / 确认删除 / 204、列表刷新、页码修正 | E2E-001/008 |
| AC-CUS-006 | ACTIVE / 停用 / INACTIVE、操作入口更新 | 领域及集成测试 |
| P3-AC-007 | 已有状态筛选 / 切换分页 / 条件保留 | E2E-003 |
| P3-AC-008 | 客户存在 / 查看详情 / 正确展示资料 | 集成测试 |
| P3-AC-009 | 请求失败 / 重试 / 恢复正常列表 | E2E-007 |
| P3-AC-010 | 有效 URL / 刷新 / 恢复查询条件 | E2E-009 |
| P3-AC-011 | INACTIVE / 启用 / ACTIVE | 集成测试 |
| P3-AC-012 | 请求处理中 / 再提交 / 不发起重复请求 | 组件测试 |
| P3-AC-013 | 编辑资料失败 / 返回错误 / 原输入保留 | 集成测试 |
| P3-AC-014 | 删除唯一一条末页数据 / 成功 / 返回有效页码 | E2E-008 |

单元测试覆盖字段边界、邮箱规范化、URL 参数、分页计算。组件测试覆盖表单提交、dirty、取消、字段错误、焦点及表格状态。集成测试使用真实 Client + MSW 和独立 QueryClient；测试后重置 Handler 和数据仓储。E2E 使用固定 Seed 与独立浏览器上下文。测试以验收规格为依据，避免仅根据实现生成同义断言。所有结果初始待验证。

## 十二、Claude Code 实际执行协议

### 任务一：准备规格与计划

```text
执行 SPEC-001-customers 的 P3-001 至 P3-003。
读取 AGENTS.md、docs/index.md、客户领域规则和当前 API 契约。
使用 prepare-task Skill，核实 Phase 1/2 的实际验证证据。
完善客户功能规格、P0 验收矩阵、技术方案、任务依赖。
只做准备工作，不实现业务功能。输出待确认项及下一 READY 任务。
```

### 任务二：实现业务功能

```text
执行 SPEC-001-customers 中当前 READY 的指定任务。
遵循 development workflow、架构规则及已确认契约。
使用生成 DTO、共享 HTTP Client 和 TanStack Query。
不得绕过 MSW、手写重复 DTO 或擅自修改接口。
完成最小合理变更，增加相关测试，记录实际验证结果。
若发现规格或契约冲突，停止受影响工作并记录阻塞。
```

### 任务三：交付验证

```text
使用 verify-delivery Skill 验证 SPEC-001-customers。
按验收矩阵逐项核对，运行 pnpm contract:check、pnpm verify:all。
检查 Git Diff、架构违规、测试隔离及错误处理。
输出实际命令、退出码、通过/失败/未执行项及剩余风险。
未经人工验收不标记为 DONE，不降低质量约束以使检查通过。
```

### 独立 Codex Review

```text
从全新会话审查 SPEC-001-customers 的当前变更。
以规格、领域规则、契约和验收条件为依据，不依赖 Claude Code 的聊天历史。
重点审查：状态所有权、模块边界、公共组件耦合、邮箱冲突、缓存失效、重复提交、分页边界、测试有效性。
先输出按严重程度排列的问题及文件位置，区分已确认问题与潜在风险。
运行必要验证；未经确认不修改契约、门禁或其他任务的文件。
```

## 十三、质量门禁与失败处理

| 门禁 | 检查 |
|---|---|
| pnpm format:check | 格式 |
| pnpm lint | React、Hooks、TS 等规则 |
| pnpm typecheck | 静态类型 |
| pnpm architecture:check | 分层及依赖 |
| pnpm test | 单元与集成 |
| pnpm contract:check | 契约及接口行为 |
| pnpm build | 构建 |
| pnpm harness:check | 指令、文档及 Skills 一致性 |
| pnpm test:e2e | 关键用户路径 |
| pnpm verify:all | 聚合交付验证 |

命令以实际 package.json 为准。缺失命令或工具不可用要记录为未验证，不以静态阅读代替运行证据。CI 失败需修复根因，禁止删除测试、降低断言或放宽规则来获得通过。

## 十四、交付证据与跨 Agent Handoff

```markdown
# SPEC-001 Verification Report
- Commit / branch:
- Agent / runtime:
- Scope and changed files:
- Acceptance results:
- Commands and exit codes:
- Test report paths:
- Review findings and resolutions:
- Failed or skipped checks:
- Known risks:
- Remaining tasks:
- Human acceptance:
```

任务状态由 specs/SPEC-001-customers/tasks.md 维护；harness/state/active-task.md 保存索引，handoff.md 保存上下文、Git 引用、实际验证及剩余事项。恢复任务时先检查工作区和真实代码，不仅依赖交接描述。

## 十五、Harness Retrospective 与 Phase 4 输入

| 观察问题 | 根因候选 | 改进方向 |
|---|---|---|
| Agent 猜测 API 字段 | Context / Contract Gap | 改善协议索引及类型检查 |
| 重复实现表格 | Component Discovery Gap | 完善组件知识和使用示例 |
| 缓存未刷新 | Skill / Verification Gap | 补充 Mutation 测试模式 |
| 表单失败丢失输入 | Specification Gap | 明确异常验收 |
| 非法跨层导入 | Guardrail Gap | 增加正反例自动化检查 |
| 重复提交 | Business / Verification Gap | 增加交互验收和测试 |

以上均为假设性观察，不代表项目已经出现这些缺陷。每条真实改进记录需包含任务编号、问题证据、根因、即时修复、Harness 变更和回归验证。

Phase 4 应基于实际 Customers 实现提取：公共组件 API 与案例、CRUD 页面组织模式、Query Key 及 Mutation 模式、表单校验和异常模式、测试模板、create-crud-feature Skill。不能提前假定候选组件已被第二业务模块证明可复用。

## 十六、阶段验收 Checklist

- [ ] 前置阶段实际通过验收
- [ ] SPEC-001、Plan、Tasks、Acceptance 已落盘
- [ ] 全部 P0 客户功能通过验收
- [ ] 六个客户 API 与生成类型一致
- [ ] 表格、表单公共候选组件可用
- [ ] 搜索、分页、筛选与 URL 一致
- [ ] 创建、编辑及邮箱冲突处理正确
- [ ] 客户详情、删除、状态切换正确
- [ ] Loading、Empty、Error、Retry 正确
- [ ] 重复提交及数据缓存一致性验证
- [ ] 表单失败保留输入与焦点行为验证
- [ ] 单元、组件、集成及 E2E 通过
- [ ] 架构检查与契约检查通过
- [ ] 完整构建及 CI 通过
- [ ] Claude Code 执行记录真实可查
- [ ] 独立 Codex Review 完成
- [ ] 验收报告、任务状态、交接记录完整
- [ ] 人工验收与 Git 基线固化
- [ ] Harness 复盘及 Phase 4 输入已记录

## 十七、阶段交付物及建议 Git 基线

| 交付物 | 内容 |
|---|---|
| SPEC-001 | 需求、规格、技术方案、任务、验收 |
| Customers Feature | 可运行的客户管理模块 |
| Shared Components | 公共组件候选实现及测试 |
| Verification | 测试、契约、CI、审查报告 |
| Harness State | 任务状态、交接、问题记录 |
| Retrospective | 真实反馈及待沉淀模式 |

建议在实际验收后创建 `phase-3-customers` Git Tag。当前文档仅为设计重建，不存在已完成的 Git Tag 或实际运行结果。

## 十八、参考与来源说明

本文依据当前对话中的 SaaS Hub 总体规划、Phase 0 产品需求与架构设计、Phase 1 最小 Harness 设计、Phase 2 API Contract 与 Mock 设计，以及 Phase 2 末尾列出的 Phase 3 十一步规划进行重建。原有需求、业务规则和接口编号尽量沿用；新增 P3 任务、补充验收编号及具体执行方案属于本次重建设计。

相关系列文件：

- AI-Coding-SaaS-Harness-Engineering.md
- SaaS-Hub-Phase-0.md
- SaaS-Hub-Phase-1.md
- SaaS-Hub-Phase-2.md

技术参考（沿用此前文档链接，本次未重新核验）：

- [React — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure)
- [TanStack Query — Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys)
- [MSW](https://mswjs.io/docs/)
- [OpenAPI 3.1](https://spec.openapis.org/oas/v3.1.html)
- [OpenAI — Harness Engineering](https://openai.com/index/harness-engineering/)
- [Anthropic — Effective Harnesses for Long-running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)

未取得 Phase 3 完整独立问答原文，不能保证与该原文的章节、措辞或图表一致。Mermaid 尚未进行渲染验证。下一阶段为 Phase 4：公共组件模式与 Skills 沉淀。
