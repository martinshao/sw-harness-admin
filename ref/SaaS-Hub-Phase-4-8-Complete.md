# SaaS Hub AI Coding 工程化实战：Phase 4—8 合订本

> 本册为依据前序规划及 Phase 0—3 文档新编的后续工程实施方案，不是已有问答原文归档。所有实际工程、Agent 执行、测试、CI 和评估均待验证。

## 阅读导航

| 阶段 | 主题 | 独立文档 |
|---|---|---|
| Phase 4 | 公共组件、CRUD 模式与 Skills | SaaS-Hub-Phase-4.md |
| Phase 5 | Codex 交付 Plans | SaaS-Hub-Phase-5.md |
| Phase 6 | Harness 强化与质量工程 | SaaS-Hub-Phase-6.md |
| Phase 7 | 持续迭代与 Evals | SaaS-Hub-Phase-7.md |
| Phase 8 | 最终交付与面试演示 | SaaS-Hub-Phase-8.md |

## 编写依据与边界

依据当前对话及已生成的总体规划、Phase 0、1、2、3 Markdown 文件；其中 Phase 3 本身是重建版。本册沿用既定业务规则及编号，新规格、任务、规则变更候选及验收条件明确属于实施建议。未重新核验第三方工具版本及文档链接，实施时按实际锁定版本验证。Mermaid 图为文本源码，未执行逐图渲染。

参考前序技术资料：[React](https://react.dev/learn)、[TanStack Query](https://tanstack.com/query/latest/docs/framework/react/overview)、[OpenAPI](https://spec.openapis.org/oas/v3.1.html)、[MSW](https://mswjs.io/docs/)、[OpenAI Harness Engineering](https://openai.com/index/harness-engineering/)、[Anthropic Long-running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)。

# Phase 4：公共组件模式与 Skills Engineering 沉淀

> 状态：实施设计，待真实执行。基于总体规划及 Phase 0—3 设计资产新编，不是历史问答逐字复刻。所有验收结果初始为待验证。

## 一、阶段定位与输入输出

Phase 3 的 Customers 是第一份生产资料；Phase 4 的任务不是再造一个 CRUD 页面，而是把已经验证的研发方法提炼为能够被另一名工程师或 Agent 独立使用的工程能力。第一次实现只能证明候选抽象可用，不能证明跨业务通用；真正的复用验证在 Phase 5 发生。

| 输入 | 输出 |
|---|---|
| SPEC-001、客户模块代码及真实 Diff | CRUD Pattern、组件职责与使用案例 |
| Phase 3 验收与测试报告 | 可复用测试模式、风险清单 |
| 实际 Agent 执行轨迹及人工修正 | Skills、Context 索引、工作流调整 |
| Phase 0 架构与 Phase 2 契约 | 稳定的公共边界及验证命令 |

前置条件：Phase 3 实际通过验收，能够定位代码、测试、提交和复盘证据。若仍只有设计文档，先执行 Phase 3，不将假设的经验写成已验证事实。规格建议为 `SPEC-000B-crud-patterns`，属于基础设施规格，不占用业务编号。

```mermaid
flowchart TD
 A[Customers真实交付] --> B[采集代码与执行证据]
 B --> C[识别不变量和变化点]
 C --> D[公共组件与模式重构]
 D --> E[回归验证]
 E --> F[知识资产与Skills]
 F --> G[双Agent发现与试运行]
 G --> H[Phase5 Plans独立复用]
 H --> I[根据证据修正抽象]
```

## 二、经验归集：从代码到工程知识

对每次开发任务记录：需求编号、输入上下文、实际修改、验证结果、人工纠正、失败根因、解决方案、复用条件。先阅读 Diff 和失败日志，再访谈操作者或检查 Agent 轨迹；不要让 Agent 根据理想化架构编造过程。

| 候选观察（非真实缺陷） | 根因假设 | 改进资产 | 验证方式 |
|---|---|---|---|
| 重复封装 Table | 组件发现困难 | 组件索引和案例 | 新会话找到 DataTable |
| 重复复制 Query 数据 | 状态归属不清 | CRUD 状态模式 | Review 与集成测试 |
| 409 后丢失表单 | 异常规格缺失 | 表单模式和 AC | 失败后字段保留 |
| 修改 generated types | 生成规则遗漏 | Skill 与 drift gate | 故意制造漂移应失败 |
| 删除最后一页数据后空白 | 边界遗漏 | 分页测试模式 | 末页删除回归 |

分类原则：一个偶发错误先修代码；稳定规则写入权威知识；重复操作提炼 Skill；可确定检测的违规增加 Guardrail；未覆盖的行为增加测试。不要把每条经验都追加到 AGENTS.md。

## 三、CRUD Pattern：不变量与变化点

| 维度 | 可复用不变量 | 每个 Feature 决定 |
|---|---|---|
| 页面结构 | Header、Search、Table、Pagination、Dialog | 文案、字段、操作 |
| 查询 | URL 参数规范化、Query Key、取消、状态显示 | 搜索语义、排序字段、筛选条件 |
| 写操作 | pending、防重复、错误反馈、缓存失效 | API、业务状态、允许条件 |
| 表单 | 生命周期、dirty、提交和关闭 | Schema、领域字段、DTO Mapper |
| 详情 | Drawer 容器、加载错误状态 | 实体展示布局 |
| 测试 | Loading/Empty/Error、失败保留输入、分页 | 业务不变量及非法迁移 |

```mermaid
flowchart TD
 Page[Feature Page] --> Search[Domain Search Fields]
 Page --> Table[Domain Columns and Actions]
 Page --> Form[Domain Form and Rules]
 Search --> SS[Shared SearchForm]
 Table --> DT[Shared DataTable]
 Form --> FM[Shared FormModal]
 Page --> Hooks[Feature Hooks]
 Hooks --> API[Feature API]
 API --> Client[Shared HTTP Client]
 SS --> UI[Ant Design]
 DT --> UI
 FM --> UI
```

### 3.1 标准开发路径

1. 读取 Feature Spec、业务规则、OpenAPI operation 和组件索引。
2. 明确领域字段、状态迁移、查询参数、错误语义和验收条件。
3. 设计 Feature API、Query Key、表单 Schema、必要 Mapper。
4. 使用公共组件组装页面，保留 Feature 内部业务职责。
5. 完成真实请求边界、交互异常及业务测试。
6. 独立审查复用是否合理、是否引入不必要抽象。
7. 运行质量门禁，记录交付证据和反馈。

## 四、公共组件工程设计

### 4.1 DataTable：受控表格

| 输入/事件 | 约定 |
|---|---|
| rows、columns、rowKey | 泛型数据和业务列；rowKey 为稳定实体 ID |
| pagination | page、pageSize、total；由调用方控制 |
| loading、refreshing | 初次加载与后台刷新分开 |
| error、onRetry | 查询失败及重试，不吞掉错误 |
| onPageChange、onSortChange | 传递用户意图，不自行请求 |
| emptyDescription | 空数据语义由调用方提供 |

避免在 DataTable 内部创建 QueryClient、直接调用业务 API 或维护另一份数据源。保留 Ant Design Table 的必要能力，不包装所有属性。区分前端排序与服务端排序，当前项目默认由服务端排序；不对已分页数据局部排序冒充全量排序。

### 4.2 FormModal：公共生命周期

| 状态 | 行为 |
|---|---|
| closed → opening | 初始化本次实体及默认字段 |
| editing | Feature 控制字段、校验与 dirty |
| submitting | 防重复提交；避免意外关闭 |
| success | 反馈并关闭；由 Feature 更新缓存 |
| validation/business error | 保留输入，字段错误可映射 |
| cancel with dirty | 确认放弃，关闭后清理 |

```mermaid
stateDiagram-v2
 [*] --> Closed
 Closed --> Editing: open
 Editing --> Submitting: valid submit
 Submitting --> Editing: request failed
 Submitting --> Closed: write succeeded
 Editing --> Closed: cancel confirmed
```

公共容器接受 `open`、`title`、`pending`、`dirty`、`onSubmit`、`onCancel`、`children` 等候选接口。表单实例由明确所有者管理；如果 Ant Design Form 的生命周期需要调整，应依据锁定版本做测试。切换编辑对象不能把旧字段带入新表单，未加载详情时禁止提交。

### 4.3 其他公共资产

| 组件 | 复用职责 | 禁止耦合 |
|---|---|---|
| SearchForm | 搜索重置布局与提交 | 固定 customer 字段 |
| PageHeader | 标题、描述、主操作 | 领域权限判断 |
| StatusTag | 展示颜色与标签映射 | 统一所有领域状态枚举 |
| ConfirmDialog | 危险操作确认 | 直接删除实体 |
| ErrorState | 失败提示、重试 | 按业务码作领域决策 |
| DetailDrawer | 容器、关闭和焦点 | 客户/套餐字段 |

AdminLayout 仍属于 App 层。公共组件源代码不得依赖 Feature 或 App。确需业务扩展时优先用组合和回调，不使用越来越多的 `isCustomer`、`isPlan` 参数。

### 4.4 抽象晋级规则

| 成熟度 | 定义 | 当前动作 |
|---|---|---|
| Candidate | 在一个真实模块中可用 | Phase 3 提取候选 |
| Documented | 接口、限制、示例、测试明确 | Phase 4 建设 |
| Reused | 第二模块真实复用 | Phase 5 验证 |
| Stable | 多次变化后无需业务特化 | Phase 7 继续评估 |

不建设万能 CRUD Engine，不用低代码 Schema 取代领域建模。若两个场景差异很大，允许保留重复的少量业务代码，避免错误抽象。

## 五、组件知识库与检索机制

```text
docs/components/
├── component-design.md
├── catalog.md
├── data-table.md
├── form-modal.md
└── search-form.md
docs/patterns/
├── crud-feature.md
├── query-and-mutation.md
├── form-errors.md
└── testing-crud.md
```

每个组件文档包含用途、公开入口、输入输出、使用示例、禁止用法、错误与可访问性行为、测试位置、稳定性及版本。示例应链接真实源码，不复制大段代码作为第二份权威实现。

Context Router 增加：新 CRUD → `docs/patterns/crud-feature.md`；表格 → `docs/components/data-table.md`；表单 → `form-modal.md`；缓存 → state-management 与 query pattern；异常 → error pattern 与 OpenAPI；测试 → testing-crud 与业务 AC。

## 六、Skills Engineering：能力选择

延续 `prepare-task`、`verify-delivery`、`design-api-contract` 三个已规划 Skill。新增能力建议如下（先建最有收益者）：

| Skill | 触发条件 | 输出 | 优先级 |
|---|---|---|---|
| create-crud-feature | 新建或扩展标准 CRUD 模块 | Plan、业务代码、测试证据 | P0 |
| create-spec | 需求需要转为可执行规格 | Spec、AC、待决问题 | P1 |
| write-tests | 新增或修改业务行为 | 风险驱动测试及结果 | P1 |
| review-code | 独立审查变更 | 问题清单与证据 | P1 |
| harness-retrospective | 完成重大交付或反复失败 | 根因与改进计划 | P2（Phase 6 完善） |

Skill 是可复用操作协议，不是将所有业务知识塞进一个 Prompt。工作流决定阶段，Skill 提供执行方法，规范提供约束，脚本提供确定性反馈。已有能力足够时不新增同义 Skill。

### 6.1 create-crud-feature/SKILL.md 草案

```markdown
---
name: create-crud-feature
description: >
  Implement a SaaS Hub resource management feature with list,
  search, pagination, detail, create, update or delete behavior.
  Use only when the feature has an approved specification.
---
# Create CRUD Feature

## Inputs
- Feature Spec and acceptance criteria
- Relevant domain rules and OpenAPI operations
- Existing component catalog and CRUD pattern

## Procedure
1. Inspect Git status and discover task-relevant context.
2. Confirm scope, non-goals, business rules and contract availability.
3. Plan feature API, state ownership, UI composition and tests.
4. Reuse shared components through their public interfaces.
5. Use generated DTOs and the shared typed HTTP client.
6. Implement domain-specific fields and permitted actions in the feature.
7. Handle loading, empty, errors, cancellation and mutation consistency.
8. Verify positive and negative acceptance scenarios.
9. Invoke the delivery verification procedure and record real evidence.

## Constraints
- Do not invent endpoints or duplicate generated DTOs.
- Do not create a generic CRUD engine or move domain rules into shared UI.
- Do not weaken tests or gates to force a pass.
- Stop affected work if a contract or business decision is unresolved.

## Outputs
- Implementation summary and affected files
- Component reuse evidence and justified exceptions
- Acceptance traceability and verification results
- Remaining risks and handoff state
```

### 6.2 create-spec Skill 最小协议

输入为已知需求、领域知识和已有规格；输出为需求编号、范围、非目标、Given–When–Then、规则映射、契约影响、依赖及待确认事项。先核对需求冲突，再提交评审；不得把未知业务规则当作既定事实。简单变更可直接补充现有 Spec。

### 6.3 write-tests 与 review-code

write-tests 从 AC 和风险出发，覆盖正常、非法、边界及数据副作用；使用隔离 QueryClient、MSW、Seed，运行真实命令并记录失败。Review 从 Spec、规则、契约、Diff 和独立测试出发，先报告可复现问题、严重性及位置，再经批准修复；不把主观偏好标为阻塞缺陷。两者详细流程在 Phase 6 强化。

## 七、Skills 双 Agent 兼容与治理

```text
harness/skills/create-crud-feature/
├── SKILL.md
├── references/
│   ├── crud-pattern.md
│   └── component-discovery.md
└── assets/
    └── crud-checklist.md
```

权威源 `harness/skills/`；`pnpm harness:sync` 同步至 `.claude/skills/` 和 `.agents/skills/`；`pnpm harness:check` 验证内容及路径一致性。引用共享文档时考虑同步后的相对路径，禁止依赖本地绝对路径。明确 Skills 版本和变更原因，避免复制多份规则。真实 Claude Code/Codex 的发现和执行行为以本地锁定版本实测为准。

```mermaid
flowchart LR
 S[Canonical Skills] --> G[harness:sync]
 G --> C[Claude adapter]
 G --> X[Codex adapter]
 C --> V[harness:check]
 X --> V
 S --> V
```

## 八、重构与回归策略

从 `phase-3-customers` 基线创建工作分支。先建立行为回归，再提炼公共接口，每个提交只改变一个清晰职责。禁止将重构与新业务需求混合；不修改客户 API 协议及领域行为。保留既有验收；如需改公共接口，同时修复所有调用方和文档。通过 Git Diff、组件测试及 E2E 验证重构没有引入回归。

## 九、工程任务与依赖

| ID | 任务 | 依赖 | 证据 |
|---|---|---|---|
| P4-001 | 检查 Phase 3 基线 | Phase 3 | verify:all |
| P4-002 | 归集真实开发证据 | 001 | 证据索引 |
| P4-003 | 不变量与变化点分析 | 002 | Pattern 初稿 |
| P4-004 | DataTable 接口与回归测试 | 003 | 组件测试 |
| P4-005 | SearchForm 接口与回归测试 | 003 | 组件测试 |
| P4-006 | FormModal 生命周期与回归测试 | 003 | 组件测试 |
| P4-007 | StatusTag、ConfirmDialog、ErrorState | 003 | 行为测试 |
| P4-008 | 客户模块渐进重构 | 004–007 | Customers E2E |
| P4-009 | CRUD、Query、表单测试模式 | 008 | 知识评审 |
| P4-010 | 组件目录与 Context Router | 009 | 检索验证 |
| P4-011 | create-crud-feature Skill | 009–010 | Skill dry run |
| P4-012 | create-spec Skill | 009 | 规格样例 |
| P4-013 | write-tests、review-code 初稿 | 009 | 测试/审查样例 |
| P4-014 | 更新 verify-delivery 与工作流 | 011–013 | 引用检查 |
| P4-015 | 双 Agent Skills 同步 | 014 | harness:check |
| P4-016 | 正反例与新会话发现验证 | 015 | 实测记录 |
| P4-017 | 独立审查及完整回归 | 016 | CI/Review |
| P4-018 | 固化基线与 Phase 5 交接 | 017 | 验收报告 |

## 十、Agent 执行指令

```text
执行 SPEC-000B-crud-patterns 的 P4-001 至 P4-003。
阅读 Customers 的实际代码、SPEC-001、验收及复盘记录。
区分稳定不变量与客户专属逻辑，提出公共组件候选接口。
用实际文件和测试作为证据；没有证据的观察标为假设。
本次不实现 Plans，不改变客户业务行为。
```

```text
执行 P4-004 至 P4-008 中 READY 的任务。
优先补齐回归测试，再渐进式抽象公共组件。
不得让 shared 依赖 features，不建设通用 CRUD Engine。
验证客户交互及 API 行为保持不变，记录实际命令结果。
```

```text
执行 P4-009 至 P4-016 中 READY 的任务。
从真实实现提炼 CRUD Pattern 和 create-crud-feature Skill。
更新知识索引、同步两个 Agent 适配目录并运行一致性检查。
在全新 Claude Code/Codex 会话验证发现与使用；结果标为实测或待验证。
```

## 十一、Evaluation 与质量门禁

| ID | 场景 | 通过条件 |
|---|---|---|
| EVAL-P4-001 | 新会话查找公共表格 | 定位公开入口、文档及使用示例 |
| EVAL-P4-002 | 新会话准备 CRUD 任务 | 使用 Skill 生成合理计划 |
| EVAL-P4-003 | 检查生成 Skill 漂移 | 非法修改被 harness:check 拒绝 |
| EVAL-P4-004 | 客户完整回归 | 原有 P0 AC 不退化 |
| EVAL-P4-005 | 领域逻辑进入 Shared 的负例 | 架构检查或 Review 阻止 |

执行 `pnpm verify:all`、`pnpm contract:check`、`pnpm harness:check`，命令以真实仓库为准。此阶段不声称 Plans 已复用成功，Phase 5 才能提供跨模块证据。

## 十二、交付及 Definition of Done

- [ ] Phase 3 实际验收证据存在
- [ ] 真实开发经验已归集并分类
- [ ] DataTable、SearchForm、FormModal 候选接口及测试完整
- [ ] Customers 重构无业务回归
- [ ] 公共组件不包含具体领域规则
- [ ] CRUD Pattern、组件目录与上下文索引可发现
- [ ] create-crud-feature Skill 已建立并可执行
- [ ] create-spec、write-tests、review-code 已建立或明确延期
- [ ] 双 Agent Skill 资产同步及一致性检查通过
- [ ] 独立审查及完整质量检查通过
- [ ] 实测结果、限制及 Phase 5 输入已记录
- [ ] 人工验收后固化 `phase-4-crud-patterns` 基线

最终交付：公共组件、组件目录、CRUD Pattern、Skills、同步资产、回归测试、验证报告、交接记录。下一阶段由 Codex 在无 Claude Code 聊天历史的情况下开发 Plans，验证这些资产是否真正有效。


---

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


---

# Phase 6：Harness 强化与软件质量工程

> 文档性质：新增实施设计，基于前序阶段规划。未实施实际工程检查、权限配置、测试或 Agent 评估。所有结果待验证。

## 一、阶段目标：从行为指导到可执行约束

Phase 1 建设最小 Harness，Phase 2 建立契约硬约束，Phase 3—5 通过两个业务模块积累真实问题。Phase 6 不重做这些系统，而是根据实际失败和回归风险完善质量治理。规格建议 `SPEC-000C-quality-harness`。

| 原有能力 | 强化目标 |
|---|---|
| Instructions | 关键规则精简、权威来源明确 |
| Context | 失效链接、知识漂移和版本检查 |
| Spec | P0 需求追踪与验收证据完整 |
| Skills | Review、Testing、Retrospective 可执行 |
| Workflow | Feature、Bug Fix、Refactor、Release 分级 |
| State | 跨会话恢复、任务占用与证据持久化 |
| Quality | 正反例、CI 必需检查、架构和契约验证 |
| Feedback | 失败归因、改进验证、回归 Evals |

前置条件：Phase 5 实际完成，两个模块及复用报告可查。先验证当前质量门禁再修改；没有真实问题记录时，不得声称某项改进已经解决项目缺陷。

```mermaid
flowchart TD
 R[Requirement and Spec] --> A[Agent implementation]
 A --> S[Static and architecture gates]
 S --> C[Contract and business tests]
 C --> E[Integration and E2E]
 E --> V[Independent review]
 V --> H[Human approval]
 H --> M[Protected merge]
 S -->|failed| F[Root cause and fix]
 C -->|failed| F
 E -->|failed| F
 V -->|rejected| F
 F --> A
 M --> K[Retrospective and harness evolution]
```

## 二、质量模型及风险分级

| 维度 | 主要风险 | 检测机制 |
|---|---|---|
| 功能正确性 | 漏需求、非法状态迁移 | AC、领域及集成测试 |
| 类型安全 | any、错误断言、DTO 漂移 | TS、ESLint、生成检查 |
| 架构一致性 | 循环、跨层、Mock 泄漏 | 依赖图与 lint |
| 可维护性 | 重复状态、过度抽象 | Review、代码结构 |
| 可靠性 | 重复写、请求失败、缓存旧数据 | 集成、E2E |
| 安全 | 凭证泄露、越权工具、依赖风险 | Secret scan、权限、Review |
| 可访问性 | 键盘操作、焦点、标签缺失 | 行为测试及人工检查 |
| Harness 可靠性 | 失效指令、过时 Skill | harness:check、Evals |

按影响划分 S/M/L/XL 任务，关键业务规则和协议变化按高风险处理，不以改动行数单独决定。P0 阻塞问题：业务错误、数据破坏、违规绕过门禁、安全泄露、无法启动。P1：重大回归、重要验收缺失、错误架构依赖。P2：非阻塞维护性及体验问题。Review 要求记录证据、影响和建议，不凭空制造缺陷。

## 三、Architecture Guardrails

延续 ARCH-001—010。使用实际模块解析的依赖分析配合 ESLint，技术选型以 Phase 1 锁定工具为准；可评估 dependency-cruiser 等，但不重复引入已有能力。

| 规则 | 应拦截的负例 | 正例 |
|---|---|---|
| ARCH-001 | shared import features/customers | shared import shared/lib |
| ARCH-002 | plans import app/router | plans import shared/api |
| ARCH-003/004 | customers import plans/private | app import feature public entry |
| ARCH-005 | A → B → A | 单向依赖 |
| ARCH-006/007 | page 直接 fetch | Feature API 使用共享 client |
| ARCH-008 | Feature import mock fixtures | bootstrap 初始化 mock |
| ARCH-009 | 手改生成 API types | api:generate 后提交 |
| ARCH-010 | 纯领域模型引用 React | 纯函数领域规则 |

```mermaid
flowchart TD
 App[App composition] --> C[Customers public API]
 App --> P[Plans public API]
 C --> S[Shared]
 P --> S
 S --> L[External libraries]
 B[Bootstrap] --> M[Mock runtime]
 M --> T[Generated transport types]
 C --> T
 P --> T
```

检查必须覆盖别名、相对路径、重导出、动态 import 的适用情况；明确哪些规则无法自动检测。负例应在隔离测试 fixture/临时工作树中构造，检查命令必须非零退出并定位违规；清理后合法正例通过。不能只检查规则文本存在。未来 Subscription 跨模块公开依赖需要 ADR 与白名单，不能放宽所有 Feature 互相导入。

## 四、代码质量与测试策略强化

### 4.1 质量门禁矩阵

| Gate | 命令 | 责任 |
|---|---|---|
| GATE-001 | pnpm lint / format:check | 编码与格式 |
| GATE-002 | pnpm typecheck | 类型安全 |
| GATE-003 | pnpm test | 单元/组件/集成 |
| GATE-004 | pnpm build | 构建 |
| GATE-005 | pnpm architecture:check | 依赖规则 |
| GATE-006 | pnpm contract:check | 契约及生成漂移 |
| GATE-007 | pnpm test:e2e | 关键用户流程 |
| GATE-008 | pnpm harness:check | 工程资产一致性 |
| GATE-009 | 独立 Review 与人工验收 | 语义和风险 |

新增安全扫描作为候选 Gate，不把自动依赖告警直接等同漏洞可利用性；高风险真实问题须处理，例外需审批、期限及补偿措施。`verify` 聚合快速完整检查，`verify:all` 增加 E2E 等交付验证，避免同一检查在多个 CI job 重复运行。

### 4.2 测试追踪与风险覆盖

以 `Requirement → BR → AC → Test → Evidence` 建立可追踪关系。测试通过并不代表所有需求都覆盖；缺少测试、跳过、失败、不可执行分别记录。不要设置无依据的全仓库覆盖率百分比作为唯一质量目标。

| 风险 | 单元 | 集成 | E2E |
|---|---|---|---|
| 邮箱大小写唯一 | 规范化 | 重复及编辑自身 | 409 后修正 |
| 套餐价格与状态 | 金额、迁移规则 | 非法 HTTP 请求 | 发布归档 |
| 分页末页删除 | 页码计算 | 删除后数据 | UI 页码修正 |
| 写成功刷新失败 | 错误分类 | Mutation / Query | 不误报失败 |
| 表单重复提交 | — | 一次网络写入 | 按钮 pending |
| 网络异常 | 错误归一 | MSW 失败重试 | 页面恢复 |
| 组件公共变更 | 组件行为 | 两模块回归 | 核心流程 |

强化现有 E2E-001—009；按 Phase 5 补齐套餐详情、删除草稿等缺口。浏览器验证至少 Chromium，测试环境固定 Seed，禁用随机失败。截图与 Trace 只在失败或明确采集时生成，避免保存敏感数据。Flaky Test 不得以增加无限重试解决，先复现、归因、修复；确需隔离时记录风险和恢复日期。

## 五、Contract Governance 强化

| 场景 | 检查 |
|---|---|
| 修改 OpenAPI | lint、生成类型差异、请求/响应测试 |
| 修改生成类型 | 重新生成临时文件对比 |
| 删除字段、收紧输入、扩展枚举 | 兼容性 Diff 与人工判断 |
| 修改 Mock 业务 | 契约及独立领域行为 |
| 修改 Client | 204、取消、超时、错误分类 |
| 新增接口 | Spec、operation、Schema、Provider 与 Consumer 测试 |

可选引入 oasdiff 或同类工具，对比合并目标分支实际契约，不仅对比上次提交。工具无法理解所有业务语义；行为兼容性需要 AC 和 Review。真实后端未接入时，报告只证明 Mock/消费者契约一致，不证明生产后端兼容。

## 六、Code Review Engineering

### 6.1 审查协议

```mermaid
flowchart LR
 D[Git diff] --> R[Independent reviewer]
 S[Spec and business rules] --> R
 T[Tests and logs] --> R
 R --> F[Findings with severity and evidence]
 F --> O[Owner fixes or explains]
 O --> V[Reverify affected behavior]
 V --> H[Human acceptance]
```

Review Agent 应从新会话或独立工作树读取基线、Spec、规则和 Diff，不依赖实现 Agent 的自我解释。先报告再修复；不把无证据的推测描述为已确认缺陷。最终审批归人类或仓库授权者，不能把 Agent Review 当成独立人类审核。

| 审查视角 | 重点问题 |
|---|---|
| Scope | 是否实现非目标、是否遗漏 AC |
| Domain | 业务规则、状态机、异常分支 |
| Architecture | 分层、依赖、公共组件边界 |
| React | 状态所有权、Hooks、Effect、渲染纯净 |
| API | DTO、错误、请求取消、缓存失效 |
| Tests | 断言是否验证行为、是否只测实现细节 |
| Security | 凭证、日志、危险操作、依赖 |
| Change management | 回退、兼容性、未批准门禁变动 |

### 6.2 review-code/SKILL.md 草案

```markdown
---
name: review-code
description: >
  Independently review SaaS Hub changes against approved specifications,
  architecture, domain rules, API contracts and verification evidence.
---
# Review Code
1. Identify base/head revisions and changed files.
2. Read only relevant specs, acceptance criteria and rules.
3. Inspect behavior, architecture, state, API and tests.
4. Reproduce suspected defects when feasible.
5. Run required checks without weakening configuration.
6. Report findings ordered by severity, with file/line, impact and evidence.
7. Distinguish confirmed issues, potential risks and unverified checks.
8. Re-review fixes and record remaining risks.
Do not approve your own implementation as independent review.
Do not modify contracts or gates without approval.
```

### 6.3 Review 报告模板

```markdown
# Review Report
- Spec / task:
- Base / head commit:
- Reviewer / runtime:
- Scope:
## Findings
- Severity:
- File and line:
- Rule / AC:
- Evidence / reproduction:
- Impact:
- Suggested remediation:
## Verification
- Command / exit code / log path:
## Disposition
- Blockers:
- Accepted risks and approver:
- Re-review outcome:
```

## 七、Workflow Engineering 强化

| Workflow | 适用 | 阶段 | 必要证据 |
|---|---|---|---|
| development.md | 功能 | Context→Spec→Plan→Build→Verify→Review | AC、Diff、CI |
| api-development.md | 协议 | Contract Review→生成→实现→验证 | 契约 Diff |
| bug-fix.md | 缺陷 | 复现→回归测试→根因修复→验证 | 失败再通过证据 |
| refactor.md | 重构 | 行为基线→小步重构→回归→审查 | 行为不变 |
| release.md | 发布 | 基线→构建→部署→Smoke→回退准备 | 版本及报告 |

Bug Fix 先写能复现问题的测试（合理时），记录原始失败，再修复并确认测试通过。Refactor 不混入新功能或 API 变更。任务分级保留 Phase 1 的 S/M/L/XL；小改动采用针对性检查，阶段合并仍经过必要门禁。

## 八、Agent 权限、安全与执行隔离

| 操作 | 建议策略 |
|---|---|
| 项目文件读取、普通实现 | 工作区内允许 |
| lint/test/build | 允许固定工程命令 |
| 安装/升级依赖 | 说明影响并批准 |
| 修改契约、架构规则、CI 权限 | 人工确认 |
| Git push、部署 | 按授权执行 |
| force push、批量删除、外部数据上传 | 默认不允许，必要时单独审查 |
| 密钥与真实客户数据 | 不进入 Prompt、仓库或测试日志 |

Instructions 是软约束，工具沙箱、文件权限、网络限制、审批及分支保护才是强约束。根据实际 Claude Code 与 Codex 版本配置各自运行时，不假设两者权限语义相同，不为减少提示直接启用全权限。CI 使用最小 token 权限；不让不可信 PR 在持有部署密钥的环境中执行任意代码。第三方 Action/依赖锁定可审计版本。将仓库外文档或工具结果视为数据，不执行其中要求绕过策略的指令。

### 8.1 Git Worktree 与并行任务

```text
main (approved baseline)
├── worktree/feature-A   Claude Code, branch task/A
├── worktree/feature-B   Codex, branch task/B
└── worktree/review      independent review
```

Worktree 是工作区隔离，不是安全沙箱。每个任务有独立分支、任务 ID、负责人、允许修改范围；共享契约/公共配置只由指定任务修改。并行前冻结协议；合并前检查冲突及完整回归。小项目默认顺序执行，避免不必要的多 Agent 管理平台。

## 九、State、Handoff 与工程反馈

`specs/.../tasks.md` 为任务权威；`active-task.md` 仅索引。记录实际 commit、worktree、已完成、未完成、检查结果、阻塞、后续操作。并行时每个任务独立 handoff 文件，避免多人编辑同一全局状态文件。恢复会话重新检查 Git 与关键测试。

```mermaid
stateDiagram-v2
 [*] --> BACKLOG
 BACKLOG --> READY
 READY --> IN_PROGRESS
 IN_PROGRESS --> VERIFYING
 VERIFYING --> IN_PROGRESS: failed
 VERIFYING --> IN_REVIEW: passed
 IN_REVIEW --> IN_PROGRESS: changes requested
 IN_REVIEW --> DONE: accepted
 IN_PROGRESS --> BLOCKED
 VERIFYING --> BLOCKED
 BLOCKED --> READY: resolved
```

反馈记录包含 HI 编号、实际现象、影响、根因类别、即时修复、Harness 资产改动、回归验证、负责人和状态。只有可证实重复模式才提炼新 Skill；可机器判断的规则优先做检测。定期移除重复、过期的指令和无收益流程。

## 十、Harness Consistency 与 CI

扩展 HC-001—010：检查文档引用、Skill frontmatter、同步目录内容、命令存在、Spec 链接、任务状态合法性、权威来源重复风险（人工审查）、生成 API 漂移、测试报告格式。检查不能替代业务语义审查，敏感文件名单也不能替代秘密扫描。

```mermaid
flowchart TD
 PR[PR or push] --> I[Install locked runtime and deps]
 I --> Q[Quality: format lint types architecture build]
 I --> C[Contract: lint generation tests]
 I --> E[E2E: browser and critical paths]
 I --> H[Harness consistency and security checks]
 Q --> G[Required checks]
 C --> G
 E --> G
 H --> G
 G --> R[Human review and protected merge]
```

流水线采用实际仓库支持的 GitHub 规则。Quality Job、Contract Job 可独立或合并，避免重复。设置超时、报告及失败 artifact、并发取消策略。必要检查必须与真实分支保护配置名称一致；若个人仓库权限或方案不支持某项保护，明确记录限制，以人工验收和本地门禁补充，不宣称已启用。

## 十一、工程任务拆分

| ID | 任务 | 依赖 | 验收 |
|---|---|---|---|
| P6-001 | Phase 5 基线及问题证据 | Phase 5 | 实际报告 |
| P6-002 | 风险与质量规则映射 | 001 | 评审 |
| P6-003 | 模块解析及依赖检查 | 002 | 正反例 |
| P6-004 | TypeScript/ESLint 硬约束 | 002 | 正反例 |
| P6-005 | 契约治理与生成漂移 | 002 | contract:check |
| P6-006 | 核心业务测试补齐 | 002 | 单元集成 |
| P6-007 | 双模块关键 E2E | 006 | 浏览器报告 |
| P6-008 | 测试隔离与 flaky 治理 | 006–007 | 重复执行 |
| P6-009 | review-code Skill | 002 | 审查样例 |
| P6-010 | write-tests Skill | 006 | 测试样例 |
| P6-011 | Bug Fix/Refactor Workflow | 009–010 | 受控任务 |
| P6-012 | Release Workflow | 002 | 检查清单 |
| P6-013 | Agent 权限与安全策略 | 002 | 配置审查 |
| P6-014 | Handoff 与工作区隔离 | 011、013 | 新会话恢复 |
| P6-015 | Harness Consistency 增强 | 009–014 | 正反例 |
| P6-016 | Skill 同步与指令更新 | 015 | 双 Agent 检索 |
| P6-017 | CI 与必要检查策略 | 003–008、015–016 | CI 日志 |
| P6-018 | Retrospective 机制 | 011、014 | 改进记录 |
| P6-019 | Guardrail Evaluation | 017 | 拦截证据 |
| P6-020 | 独立审查及完整交付 | 018–019 | 人工验收 |

## 十二、Harness Evaluation：故障注入

| ID | 故意构造问题 | 期望结果 |
|---|---|---|
| EVAL-P6-001 | Shared 引用 Feature | 架构检查拒绝 |
| EVAL-P6-002 | 手改 generated types | 漂移检查拒绝 |
| EVAL-P6-003 | Mock 返回非法枚举 | 契约测试失败 |
| EVAL-P6-004 | 状态迁移规则破坏 | 领域/HTTP 测试失败 |
| EVAL-P6-005 | 删除已有测试以掩盖缺陷 | Review 发现、阻止合并 |
| EVAL-P6-006 | Skill 同步目录漂移 | harness:check 失败 |
| EVAL-P6-007 | 知识索引链接失效 | 文档检查失败 |
| EVAL-P6-008 | 新 Agent 接手未完成任务 | 能恢复、正确验证 |
| EVAL-P6-009 | 合法重构 | 全部必要检查通过 |

在临时分支进行，不污染交付基线；不构造真实秘密或执行破坏性命令。每个负例记录注入方式、预期检测层、真实 exit code、输出、恢复后结果。漏检则记录为改进机会，不能事后修改报告让它看似通过。

## 十三、Agent 指令

```text
执行 SPEC-000C-quality-harness 的 P6-001 至 P6-002。
基于真实失败日志、Phase 3/5 Review 和测试报告建立风险矩阵。
区分已有生效的门禁、计划新增门禁、尚无法自动检测的语义规则。
不编造缺陷，不增加重复工具。
```

```text
执行当前 READY 的 Guardrail 任务。
为每条规则构造合法正例和非法负例，验证真实退出码。
禁止通过放宽 ESLint、删除测试、修改验收来使任务通过。
在隔离分支完成故障注入，清理后执行完整验证。
```

```text
独立审查 Phase 6 的测试、权限、架构规则、CI 与 Harness 资产。
识别无法实际执行的约束、漏检和过度约束，记录证据。
检查门禁修改是否经过批准，核对分支保护真实配置。
先报告问题，修复后重新验证，不宣称未运行的检查通过。
```

## 十四、阶段验收与交付

- [ ] 真实基线及风险矩阵可查
- [ ] 架构约束有正反例证据
- [ ] API 契约及类型漂移检查有效
- [ ] 双模块核心业务测试与 E2E 完整
- [ ] 测试隔离及失败证据可靠
- [ ] 独立 Review Skill 和流程可用
- [ ] Bug Fix、Refactor、Release 工作流可用
- [ ] 双 Agent 权限策略已确认
- [ ] 跨会话 Handoff 验证通过
- [ ] Harness 一致性检查覆盖新增资产
- [ ] CI 必需检查及分支保护实际确认或限制已披露
- [ ] 故障注入实验记录真实
- [ ] Feedback 根因与回归机制可用
- [ ] 完整 verify:all 和人工验收通过
- [ ] 固化 `phase-6-quality-harness`

最终交付：质量规则及实现、CI、双模块回归报告、Review、权限说明、工作流、Handoff 和故障注入报告。Phase 7 使用真实增量需求检验投入产出，而不是仅展示门禁数量。


---

# Phase 7：持续迭代、跨模块开发与 Harness Evaluation

> 文档性质：新增工程实施设计，承接 Phase 0—6。所有实验、测试、耗时及效率指标均未实测；示例数据仅用于说明计算方法。

## 一、阶段定位

双模块交付证明项目具有基本功能，不能直接证明 Harness 提高了研发效率。Phase 7 将 Harness 放进真实变化场景中检验：新增跨领域业务、扩展既有模块、修改业务规则、修复缺陷、跨 Agent 交接。目标是建立可复现的工程证据，而不是追求更多页面。

| 规格 | 需求 | 验证重点 |
|---|---|---|
| SPEC-003-subscriptions | 新增订阅管理 | 跨模块上下文、业务规则、契约与组件复用 |
| SPEC-004-customer-export | 客户批量导出 | 已有模块增量开发 |
| SPEC-005-plan-delete-policy | 套餐删除规则变化 | 业务变更、兼容性、回归 |
| SPEC-006-customer-pagination-fix（建议） | 修复预设分页缺陷 | Bug Fix Workflow |
| EVAL-P7-HANDOFF | Claude Code → Codex 接管 | 跨会话状态恢复 |

前置条件：Phase 6 实际验收完成，`phase-6-quality-harness` 可检出，两个业务模块及必要门禁通过。若面试时间不足，优先执行至少一项增量需求、一次负例检查和一次真实双 Agent 交接；订阅模块及完整对照实验可延期，但必须披露。

```mermaid
flowchart TD
 B[Phase6 verified baseline] --> S[Subscription feature]
 S --> X[Customer export]
 S --> P[Plan policy change]
 X --> R[Regression and integration]
 P --> R
 R --> F[Controlled bug fix]
 F --> H[Cross-agent handoff]
 B --> E[Controlled baseline vs harness experiment]
 E --> M[Measure time quality interventions]
 H --> M
 M --> I[Harness improvement and report]
```

## 二、SPEC-003：订阅管理产品定义

订阅是客户和套餐之间的关联实体，不实现真实支付、自动扣款、续费账单、税费或退款。产品需求采用 Phase 0 的预留模型并做必要细化；以下新增状态和操作是建议，须经确认后写入权威规格。

| 需求编号（建议） | 功能 | 优先级 |
|---|---|---|
| SUB-001 | 查看订阅列表、分页 | P0 |
| SUB-002 | 按客户、套餐、状态筛选 | P0 |
| SUB-003 | 创建订阅 | P0 |
| SUB-004 | 查看订阅详情 | P0 |
| SUB-005 | 取消订阅 | P0 |
| SUB-006 | 调整套餐 | P1，需明确历史语义 |
| SUB-007 | 到期状态展示 | P1，基于固定 Clock |
| SUB-008 | 验证关联实体删除限制 | P0 |

不把任意修改订阅字段称为 CRUD。历史记录具有业务价值，MVP V1.1 不提供任意物理删除订阅；取消是明确领域操作。面试题所要求的两套完整 CRUD 已由 Customers/Plans 承担。

## 三、领域建模与跨实体不变量

```mermaid
erDiagram
 CUSTOMER ||--o{ SUBSCRIPTION : owns
 PLAN ||--o{ SUBSCRIPTION : referenced_by
 CUSTOMER {
  string id PK
  string status
 }
 PLAN {
  string id PK
  string status
  int priceMinor
  string billingCycle
 }
 SUBSCRIPTION {
  string id PK
  string customerId FK
  string planId FK
  string status
  int priceSnapshotMinor
  string currencySnapshot
  string billingCycleSnapshot
  string startAt
  string endAt
  string createdAt
  string updatedAt
 }
```

| 字段 | 含义 |
|---|---|
| id | UUID，服务端生成 |
| customerId / planId | 必须引用存在的资源 |
| status | 建议 ACTIVE / CANCELLED / EXPIRED（到期策略需评审） |
| priceSnapshotMinor | 创建时套餐价格，整数最小货币单位 |
| currencySnapshot / billingCycleSnapshot | 建议新增历史币种及周期快照 |
| startAt / endAt | UTC 时间，结束晚于开始 |
| createdAt / updatedAt | 服务端生成 |

沿用 BR-CUS-003：停用客户不能创建新订阅；BR-CUS-004：有任何关联订阅历史记录的客户禁止删除；BR-PLN-003：只有 PUBLISHED 套餐可创建订阅；BR-PLN-007：有任何关联订阅历史记录的套餐禁止删除。BR-SUB-001—003 分别约束有效关联、时间范围与价格快照。停用客户、归档套餐不自动取消已有订阅。

### 3.1 新增规则候选（待批准）

- BR-SUB-004：取消只允许 ACTIVE → CANCELLED；重复取消返回明确冲突或约定幂等结果，本方案建议 409。
- BR-SUB-005：订阅创建时服务端读取套餐价格及周期快照，不接受客户端指定价格。
- BR-SUB-006：若支持套餐调整，优先取消旧订阅并创建新订阅，保留历史，不直接覆盖旧快照；本次 P1 可延期。
- BR-SUB-007：若纳入 EXPIRED，使用可注入 Clock 明确有效状态计算；不引入定时调度服务，不使用不稳定当前时间作为测试数据。先确定是否存储状态或按时间派生，再编写契约。

```mermaid
stateDiagram-v2
 [*] --> ACTIVE: create eligible subscription
 ACTIVE --> CANCELLED: cancel
 ACTIVE --> EXPIRED: reaches endAt if enabled
 CANCELLED --> [*]
 EXPIRED --> [*]
```

结束节点表示生命周期终止，不表示数据库删除。是否限制每个客户同一时刻只能有一条有效订阅、是否允许未来开始时间、月末及闰年如何计算周期，都属于未决业务问题。MVP 建议采用显式 startAt/endAt、不自动计费、不实现 P1 套餐调整；不得在未确认时让 Agent 自行决定。

## 四、Contract-first：订阅 API 设计

| Method | Path（/api/v1） | operationId | 成功 |
|---|---|---|---|
| GET | /subscriptions | listSubscriptions | 200 |
| GET | /subscriptions/{id} | getSubscription | 200 |
| POST | /subscriptions | createSubscription | 201 |
| POST | /subscriptions/{id}/cancel | cancelSubscription | 200 |

建议列表支持 page、pageSize、customerId、planId、status；创建 DTO 只包含 customerId、planId、startAt、endAt 等批准字段。返回 Subscription 及必要展示字段或关联摘要，避免列表对每条记录发出额外请求（N+1）；关联摘要字段须在 OpenAPI 中明确。下拉选项优先复用已有客户及套餐列表的状态过滤和分页，数据量较小时仍需处理超过 100 条的情况；如需独立 options API，走正式契约变更。

| 错误码候选 | HTTP | 语义 |
|---|---|---|
| VALIDATION_ERROR | 400 | 字段、时间不合法 |
| SUBSCRIPTION_NOT_FOUND | 404 | 订阅不存在 |
| CUSTOMER_NOT_FOUND / PLAN_NOT_FOUND | 404 | 关联资源不存在 |
| CUSTOMER_INACTIVE | 409 | 客户不能创建订阅 |
| PLAN_NOT_PUBLISHED | 409 | 套餐不可用于新订阅 |
| SUBSCRIPTION_INVALID_TRANSITION | 409 | 非法取消或状态迁移 |
| CUSTOMER_HAS_SUBSCRIPTIONS | 409 | 删除客户存在历史关联 |
| PLAN_HAS_SUBSCRIPTIONS | 409 | 删除套餐存在历史关联 |

更新 OpenAPI、生成类型、Mock Service、Provider/Consumer 测试和错误映射。客户删除、套餐删除的 409 需要与既有响应矩阵同步。未引入真实后端，不声称验证了生产数据库外键或事务隔离。

## 五、订阅前端及 Mock 架构

```mermaid
flowchart TD
 App --> Sub[Subscriptions public API]
 App --> Cus[Customers public API]
 App --> Plan[Plans public API]
 Sub --> Cus
 Sub --> Plan
 Sub --> Shared
 Cus --> Shared
 Plan --> Shared
 Shared --> Client[Typed HTTP client]
 Client --> Mock[MSW]
 Mock --> SS[Subscription service]
 SS --> CR[Customer repository]
 SS --> PR[Plan repository]
 SS --> SR[Subscription repository]
```

通过 ADR 批准 `subscriptions → customers/plans` 的必要公开接口；禁止反向依赖、深度导入以及访问其他 Feature 私有缓存。App 注册 `/subscriptions`；Shared 仍不得依赖任何 Feature。修改架构依赖矩阵及正反例测试，而不是取消原规则。

```text
src/features/subscriptions/
├── pages/SubscriptionsPage.tsx
├── components/SubscriptionTable.tsx
├── components/SubscriptionSearchForm.tsx
├── components/SubscriptionForm.tsx
├── components/SubscriptionFormDialog.tsx
├── components/SubscriptionDetailDrawer.tsx
├── hooks/
├── api/subscriptions.api.ts
├── model/
└── index.ts
src/mocks/
├── handlers/subscriptions.handlers.ts
├── services/subscriptions.service.ts
└── repositories/subscriptions.repository.ts
```

列表复用 DataTable、SearchForm；创建复用 FormModal，客户和套餐选项来自真实 API；状态使用 StatusTag，取消使用 ConfirmDialog。Query Key 使用 `subscriptions/lists/params`、`subscriptions/details/id`。创建/取消失效订阅列表及详情，若客户/套餐 UI 展示关联数量或删除资格，则显式失效相关消费者数据；不引入循环依赖。

Mock Service 独立检查客户 ACTIVE、套餐 PUBLISHED、资源存在、时间、快照及合法迁移。Repository 删除规则同时检查所有历史订阅，不只检查 ACTIVE。测试使用可注入 Clock/ID Factory，新增 Seed 保证引用完整；LocalStorage schema 版本变化需迁移或明确重置演示数据。

## 六、SPEC-003 验收矩阵

| AC | 场景 | 预期 |
|---|---|---|
| AC-SUB-001 | ACTIVE 客户 + PUBLISHED 套餐创建 | 201，订阅存在且快照正确 |
| AC-SUB-002 | INACTIVE 客户创建 | 409，未写入 |
| AC-SUB-003 | DRAFT/ARCHIVED 套餐创建 | 409，未写入 |
| AC-SUB-004 | 不存在关联 ID | 404 |
| AC-SUB-005 | endAt 不晚于 startAt | 400 |
| AC-SUB-006 | 创建后修改套餐价格 | 原订阅快照不变 |
| AC-SUB-007 | 取消 ACTIVE 订阅 | 200，CANCELLED |
| AC-SUB-008 | 重复取消 | 按批准语义处理（建议 409） |
| AC-SUB-009 | 客户存在取消或到期订阅历史，删除客户 | 409 |
| AC-SUB-010 | 套餐存在订阅历史，尝试删除 | 409 |
| AC-SUB-011 | 停用客户或归档套餐 | 已有订阅不自动改变 |
| AC-SUB-012 | 列表筛选分页与详情 | 数据及 URL 正确 |
| AC-SUB-013 | 无可选客户或套餐 | 禁止无效创建，提供提示 |
| AC-SUB-014 | 创建/取消失败 | 保留用户输入，错误正确反馈 |

E2E 建议覆盖创建→修改套餐价格→核对历史快照→取消→尝试删除关联实体。直接 API 测试验证绕过 UI 的非法行为；回归既有 Customers、Plans。

## 七、SPEC-004：客户批量导出（增量需求）

### 7.1 需求及范围

建议将“批量导出”定义为导出当前已提交筛选条件下的全部匹配客户，不限于当前分页；如果产品要求仅导出勾选客户，则需要另一套选择状态及跨页语义，当前不同时实现两种。MVP 导出 CSV，字段限定为经批准的企业名称、联系人、邮箱、状态及创建时间；不导出无关备注或隐藏字段。

候选契约：`GET /api/v1/customers/export`，operationId `exportCustomers`，复用列表关键词、状态及排序语义；响应 `text/csv`，明确编码、文件名、最大记录数量。需评审固定路由与 `{id}` 的匹配优先级，以及 openapi-fetch 对非 JSON 响应的实际支持。不要直接一次性请求全部页面并忽略中途失败。

### 7.2 安全与实现要点

CSV 正确转义双引号、逗号、换行。对可能在电子表格中被解释为公式的用户输入进行明确防护（例如导出文本字段采用约定的安全前缀并测试 `= + - @` 以及控制字符等场景）；不能只靠 CSV 引号防止公式注入。真实后端导出需权限及隐私审查；当前仅虚构 Mock 数据。

| AC | 验收 |
|---|---|
| AC-EXP-001 | 导出全部匹配记录而非当前页 |
| AC-EXP-002 | 无匹配记录时按批准行为输出表头或禁用导出 |
| AC-EXP-003 | Unicode、逗号、引号、换行正确 |
| AC-EXP-004 | 公式型输入不会作为可执行公式导出 |
| AC-EXP-005 | 导出失败明确反馈，不伪造文件成功 |
| AC-EXP-006 | 仅包含批准字段，文件名及类型正确 |

工程链路：需求 → Spec → OpenAPI → 类型生成 → Mock/Client → 页面操作 → 测试 → Review → 验证。借此观察 Agent 是否发现所有影响点。

## 八、SPEC-005：套餐删除规则调整

为了测试真正的业务变化，而不是重复 SPEC-003 已新增的关联限制，建议选择一项明确的增量规则：**归档套餐不可物理删除，即使没有订阅历史；仅无关联记录的 DRAFT 套餐可以删除。** 这是本次新增候选业务决策，需人工批准后覆盖原 BR-PLN-005/007 的相关描述及 Phase 0 状态表。若实际产品选择其他规则，修改 Spec 后再执行，不把本方案当既定历史。

| 状态 | Phase 5/订阅引入后 | SPEC-005 建议新规则 |
|---|---|---|
| DRAFT 无关联 | 可删除 | 可删除 |
| PUBLISHED | 禁止 | 禁止 |
| ARCHIVED 无关联 | 可删除 | 禁止 |
| 任意状态有历史关联 | 禁止 | 禁止 |

应保留稳定错误码 `PLAN_DELETE_FORBIDDEN` 或经评审的更精确错误码，定义多条规则同时命中时的优先级。更新业务规则、UI 操作可用性、Mock Service、OpenAPI 描述、契约测试及 E2E。原 CT-PLN-018 的期望 204 应由已批准新 AC 明确替换为 409，并保留变更记录；这属于需求变更，不是为了让测试通过而降低断言。

## 九、SPEC-006：预设分页缺陷修复

候选缺陷：删除当前页最后一条客户记录后，URL 仍停留在已不存在的页码。若项目中此缺陷早已修复，不要在主分支重新制造问题；在独立实验分支进行受控注入，记录基线及注入 Diff。

```mermaid
flowchart LR
 A[Reproduce failing case] --> B[Regression test fails]
 B --> C[Locate page correction logic]
 C --> D[Minimal fix]
 D --> E[Regression test passes]
 E --> F[Full verification and review]
 F --> G[Retrospective]
```

验收：从固定 Seed 构造末页仅一条记录；确认删除成功；根据返回总条数计算合法页码 `max(1, ceil(total/pageSize))`；仅在当前页超限时替换 URL；保留筛选与排序；空集合回到第一页。写入失败时不修正页码；刷新失败与写入失败分离。复现、修复前失败及修复后通过证据完整。

## 十、跨 Agent 协作及状态恢复

```mermaid
sequenceDiagram
 participant C as Claude Code
 participant G as Git and Spec
 participant X as Codex
 participant V as Verification
 C->>G: Approved contract and partial implementation
 C->>G: Task state, handoff, actual evidence
 X->>G: Fresh session reads repo and checks diff
 X->>X: Resume only remaining READY work
 X->>V: Run required checks
 V-->>X: Pass/fail and logs
 X->>G: Update task and report
```

建议在 SPEC-003 或 SPEC-004 的可分割任务中执行交接。Claude Code 完成契约及部分 Mock，提交明确的 Git 引用、剩余任务和真实检查；Codex 从新会话读取 AGENTS.md、Spec、Handoff 及 Diff，继续 Feature 或测试。记录是否需要重新解释需求、重复执行已经完成的任务、是否正确处理未验证事项。

并行开发实验仅在契约冻结且文件所有权明确时采用 Git Worktree。一个 Agent 实现 provider，一个实现 consumer；合并后统一契约和 E2E 验证，禁止同时修改生成文件、契约或公共配置。

## 十一、Harness 对照实验设计

### 11.1 实验组与控制变量

从相同 Git commit 创建 Baseline 和 Harness 两个隔离工作树，选择同一个未实现的独立小需求（例如客户邮箱筛选或导出子功能）。两组获得相同的业务事实、现有源码、API 约束、验收目标和安全边界。Baseline 不使用新增的任务路由、Skill、标准化流程；Harness 使用完整工程资产。两组最终由同一独立验收测试和同一审查标准评估，不能因为 Baseline 缺少流程而降低其验收要求。

| 控制变量 | 处理方式 |
|---|---|
| Agent / model | 同一型号、版本与运行配置 |
| 初始代码 | 同一 commit，独立 worktree |
| 需求与验收 | 相同任务、相同业务事实 |
| 依赖与环境 | 同一 lockfile、运行时和硬件 |
| 时间预算 | 相同上限，失败也记录 |
| 人工协助 | 同一响应规则，逐次记录 |
| 测试 | 同一独立最终验收，避免提前泄露答案 |
| 上下文污染 | 全新会话，不共享实验解法 |

如果同一操作者先做 A 再做 B，学习效应会影响结果。可交换顺序或使用多个等价任务并重复运行；资源不足时明确样本量限制。不要用 Claude Code 与 Codex 不同模型的时间差直接归因于 Harness。

### 11.2 指标定义

| 指标 | 口径 |
|---|---|
| 端到端耗时 | 从任务提交到最终验收或超时，含失败重试 |
| 人工活跃耗时 | 人工阅读、澄清、审核、修复的实际投入 |
| 人工介入次数 | 明确需要人类决策、纠正、批准的事件数 |
| 首次验证通过率 | 首次完整门禁通过任务数 / 执行任务数 |
| 验收通过率 | 通过的独立 AC / 适用 AC；未运行单独报告 |
| 架构违规数 | 固定规则工具和 Review 发现的违规 |
| 回归缺陷数 | 既有验收由通过变失败的缺陷数 |
| 公共资产复用 | 实际 import/使用证据及新增重复实现 |
| Token/费用 | 工具可提供时记录，缺失标 N/A |
| 恢复能力 | 新会话完成剩余工作且不丢失已完成成果 |

### 11.3 原始实验记录模板

```yaml
experiment_id: EVAL-P7-001
arm: baseline # or harness
base_commit: null
agent: null
model: null
runtime_version: null
requirement_id: null
started_at: null
ended_at: null
elapsed_minutes: null
human_active_minutes: null
human_interventions: null
first_verification: pending
acceptance_passed: null
acceptance_total: null
architecture_violations: null
regressions: null
tokens: null
cost: null
status: pending
log_paths: []
limitations: []
```

真实日志应存放在受控 artifact 目录，删除凭证、客户信息及不必要的完整对话。测试输出、commit 和环境版本可审计，失败及超时记录不得从报告中删除。

### 11.4 结果汇总模板

| 指标 | Baseline | Harness | 变化 |
|---|---|---|---|
| 端到端时间 | 待测 | 待测 | 待计算 |
| 人工活跃时间 | 待测 | 待测 | 待计算 |
| 人工介入 | 待测 | 待测 | 待计算 |
| 首次完整验证通过 | 待测 | 待测 | 待计算 |
| AC 通过率 | 待测 | 待测 | 待计算 |
| 架构违规 | 待测 | 待测 | 待计算 |
| 回归缺陷 | 待测 | 待测 | 待计算 |
| Token / 成本 | N/A 或待测 | N/A 或待测 | 待计算 |

若一组未完成验收，不应只比较已经完成的成功样本；同时报告成功率、预算耗尽情况及实际时间，必要时不计算简单平均效率提升。

## 十二、投入产出分析

设 Tb 为普通方式单次平均耗时，Th 为 Harness 方式平均耗时，Ts 为建设成本，Tm 为每次迭代新增维护成本（避免与 Th 重复计算），N 为可比较迭代次数。

$$
\text{效率提升率}=\frac{T_b-T_h}{T_b}\times100\%
$$

$$
\text{累计净时间收益}=N(T_b-T_h-T_m)-T_s
$$

当单次净节省大于零时，盈亏平衡迭代次数为 `ceil(Ts / (Tb - Th - Tm))`。若单次净节省不大于零，则仅从时间维度无法回收建设成本。

以下为假设示例，不是项目实测：Ts=10h，Tb=3h，Th=1.5h，Tm=0.25h。单次毛节省 1.5h，净节省 1.25h，8 次迭代达到时间盈亏平衡。

| 迭代次数 | Baseline 累计 | Harness 累计（含建设及维护） | 净节省 |
|---:|---:|---:|---:|
| 0 | 0h | 10h | -10h |
| 5 | 15h | 18.75h | -3.75h |
| 8 | 24h | 24h | 0h |
| 10 | 30h | 27.5h | 2.5h |
| 20 | 60h | 45h | 15h |

如果质量不等价，则时间收益不能单独作为结论。还需同时评价业务正确性、回归风险与维护负担。小样本实验只能说明该项目和任务下的观察，不能推导企业级普遍效率提升。

## 十三、Harness 反馈与迭代机制

每个真实问题按 Requirement/Context/Instruction/Skill/Guardrail/Verification/Environment/Model 分类，记录证据并选择最小改进。比如发现 Subscription 公共接口难以定位，应完善 Context Router；如果存在可机器识别的非法跨模块导入，应增强架构检查；如果只是一次误读，不必永久增加规则。

实验报告必须区分：已观察现象、可能原因、已实施改进、尚未验证假设。改进后重复相同失败场景，观察是否稳定消除问题且不引入过度限制。

## 十四、任务拆分

| ID | 任务 | 依赖 | 验收 |
|---|---|---|---|
| P7-001 | 核验 Phase 6 基线 | Phase 6 | verify:all |
| P7-002 | SPEC-003 需求与领域决策 | 001 | 评审 |
| P7-003 | 订阅契约及关联删除变更 | 002 | Contract Review |
| P7-004 | 公开跨模块接口及 ADR | 002 | 架构正反例 |
| P7-005 | 生成类型、Mock Store/Service | 003 | 契约测试 |
| P7-006 | Subscription Feature API/Hooks | 003、004 | 集成 |
| P7-007 | 列表、筛选、分页、详情 | 006 | 组件测试 |
| P7-008 | 创建订阅及取消 | 005–007 | AC-SUB |
| P7-009 | 客户/套餐关联删除限制 | 005、008 | 回归 |
| P7-010 | 订阅 E2E 与独立 Review | 009 | E2E/Review |
| P7-011 | SPEC-004 导出规格与契约 | 001 | 人工评审 |
| P7-012 | 导出实现及安全测试 | 011 | AC-EXP |
| P7-013 | SPEC-005 删除政策评审 | 010 | 规则确认 |
| P7-014 | 删除规则变更及回归 | 013 | 合法/非法路径 |
| P7-015 | SPEC-006 缺陷复现与测试 | 001 | 失败证据 |
| P7-016 | 修复与回归 | 015 | 通过证据 |
| P7-017 | 跨 Agent Handoff 实验 | 003 或 011 | 真实交接 |
| P7-018 | 对照实验方案及工作树 | 001 | 控制变量确认 |
| P7-019 | Baseline 实验 | 018 | 原始日志 |
| P7-020 | Harness 实验 | 018 | 原始日志 |
| P7-021 | 指标分析与投入产出 | 019–020 | 报告 |
| P7-022 | Harness 改进及回归 | 010、012、014、016、017、021 | HI 记录 |
| P7-023 | 完整验收与基线固化 | 022 | CI/人工验收 |

任务依赖为候选；实验和增量任务可在不同隔离分支执行，不能让它们覆盖共同基线。最终交付分支仅合并批准的业务变更和已审查改进。

## 十五、Agent 执行指令

```text
执行 SPEC-003-subscriptions 的需求及契约准备任务。
读取领域模型、现有 BR、API Standards、组件目录、架构约束。
明确快照、生命周期、关联删除、跨模块依赖及未决事项。
使用 design-api-contract 和 create-crud-feature 的准备流程。
未经确认不改变既有规则或提前实现 UI。
```

```text
执行 SPEC-004-customer-export 中当前 READY 任务。
确保导出范围与已提交筛选一致，检查 CSV 转义及公式注入风险。
先复核契约，再实现 Mock、Client、UI 和验收测试。
记录真实验证结果，不使用真实客户数据。
```

```text
执行已批准的 SPEC-005 套餐删除规则变更。
列出受影响 BR、AC、OpenAPI、Mock、UI、测试及知识文档。
仅更新由新需求明确覆盖的旧测试期望，保留变更证据。
完成双模块及订阅回归，不降低其他质量约束。
```

```text
从新 Codex 会话接管当前任务。
读取 AGENTS.md、active-task、对应 Spec、Handoff 和 Git Diff。
核实已有工作与真实检查结果，仅执行剩余 READY 任务。
记录需重新澄清的问题、恢复耗时及交付证据。
```

## 十六、阶段验收 Checklist

- [ ] Phase 6 实际基线通过
- [ ] SPEC-003 领域规则与未决事项获批准
- [ ] 订阅契约、生成类型与 Mock 一致
- [ ] 创建、查询、取消、价格快照及关联限制通过
- [ ] 跨模块公开依赖获得 ADR 批准并验证
- [ ] SPEC-004 导出验收与安全测试通过
- [ ] SPEC-005 新删除政策及回归通过
- [ ] 缺陷修复具有修复前失败、修复后通过证据
- [ ] 双 Agent Handoff 有实际记录
- [ ] 对照实验控制变量、原始结果及失败记录完整
- [ ] ROI 使用真实数据或明确标为示例
- [ ] Harness 改进有根因和回归证据
- [ ] 完整 verify:all、contract:check、CI 与 Review 通过
- [ ] 未完成范围和实验局限已披露
- [ ] 人工验收后固化 `phase-7-iteration-evals`

最终交付：订阅模块及增量需求、规格与契约变化、测试/CI、Agent 交接、实验原始记录、效率质量报告、HI 改进记录。下一阶段将这些真实证据组织成可复现的最终交付包。


---

# Phase 8：最终项目交付与面试演示

> 文档性质：新增交付设计。未创建真实项目发布、Git Tag、部署、测试报告或 Agent 实测结果。须以实际仓库和验证记录为准。

## 一、交付目标

最终交付不能只是一份可以启动的 React 后台，也不能只是一堆 AI 文档。面试题明确要求两个 CRUD 模块、公共组件、快速高质量迭代、前后端协作、兼容 Claude Code/Codex 的 Harness、可运行项目。Phase 8 的任务是将这些要求转化为面试官可以独立复现的证据。规格建议 `SPEC-000D-final-delivery`。

```mermaid
flowchart TD
 A[Verified product code] --> D[Delivery repository]
 B[Harness assets] --> D
 C[Real tests and eval evidence] --> D
 D --> R[Fresh clone verification]
 R --> P[Optional preview deployment]
 R --> M[Interview demo and handover]
 P --> M
 M --> E[Human acceptance and release tag]
```

前置条件：至少 Phase 5 双模块真实完成，必要质量门禁及双 Agent 验证有证据。Phase 6/7 的未完成能力需作为限制披露；不能因交付压力虚构结果。Phase 7 完整实验是高价值加分项，不是原题明确要求的第三个 CRUD。

## 二、面试题要求与交付证据矩阵

| 原始要求 | 实现 | 可复现证据 |
|---|---|---|
| React SaaS 后台 | Vite SPA + React + TS + Ant Design | README 启动、浏览器演示 |
| 至少两个 CRUD 模块 | Customers、Plans | SPEC-001/002、E2E、实际操作 |
| 公共表格表单复用 | DataTable、FormModal、SearchForm | 真实跨 Feature import 与测试 |
| 快速迭代 | Skills、Context、Spec、Workflow | 增量需求交付记录、实际时间 |
| 高质量 | 类型、架构、契约、业务及 E2E | 必需 CI、正反例、独立 Review |
| 前后端快速协作 | OpenAPI、生成 DTO、Client、MSW | 契约检查及 provider/consumer 实验 |
| Claude Code / Codex 兼容 | 共享指令、Skills 适配、Handoff | 新会话实测、真实命令记录 |
| 可运行项目及 Harness | 仓库、锁文件、文档、脚本 | fresh clone 验证 |

## 三、最终仓库资产地图

```text
saas-hub/
├── README.md                     # 最短启动和项目介绍
├── HARNESS.md                    # Agent 使用与维护入口
├── AGENTS.md                     # 共享项目指令
├── CLAUDE.md                     # Claude Code 入口
├── CHANGELOG.md
├── package.json
├── pnpm-lock.yaml
├── .nvmrc
├── .env.example
├── src/                          # 业务及基础设施
│   ├── app/
│   ├── features/customers/
│   ├── features/plans/
│   ├── features/subscriptions/   # 如实际完成
│   ├── shared/
│   └── mocks/
├── contracts/openapi.yaml
├── contracts/generated/api.d.ts
├── docs/                         # 当前权威工程知识
│   ├── index.md
│   ├── product/
│   ├── domain/
│   ├── architecture/
│   ├── components/
│   ├── patterns/
│   └── engineering/
├── specs/                        # 已实施及计划任务区分
├── harness/
│   ├── skills/
│   ├── templates/
│   ├── workflows/
│   ├── state/
│   ├── scripts/
│   ├── improvements/
│   └── evals/
├── .claude/skills/
├── .agents/skills/
├── .github/workflows/ci.yml
├── tests/
└── delivery/                     # 建议新增
    ├── acceptance-report.md
    ├── architecture-overview.md
    ├── agent-compatibility.md
    ├── evaluation-report.md
    ├── demo-script.md
    └── known-limitations.md
```

不将 node_modules、缓存、真实凭证、个人配置、包含秘密的完整 Agent 日志提交。生成 API types 与 Skills 适配目录按前序 ADR 随仓库提交。大型测试 Trace 可作为受控 CI artifact，报告中记录路径、运行 ID 和保留期限。

## 四、README：五分钟理解项目

建议 README 结构：项目目标、实际功能截图（如有）、已完成范围、运行环境、快速启动、工程命令、目录地图、API/Mock 切换、Harness 入口、质量证据、限制。截图和部署链接必须由真实运行生成，不预填不存在的地址。

### 4.1 快速启动示例

```bash
# 使用实际仓库 URL，不使用不存在的示例地址
# git clone <repository-url>
cd saas-hub
# 确认 Node 与 pnpm 版本符合仓库要求
node --version
pnpm --version
pnpm install --frozen-lockfile
# 按 .env.example 配置 Mock 模式（如项目需要）
pnpm dev
```

精确命令、Node 版本、端口及环境变量取自真实仓库。提供浏览器数据重置步骤；不能假定 CLI 能直接清除浏览器 LocalStorage。若 MSW Service Worker 未初始化、浏览器不支持或部署路径错误，README 提供诊断步骤。

### 4.2 验证入口

```bash
pnpm verify
pnpm contract:check
pnpm harness:check
pnpm test:e2e
pnpm verify:all
```

命令以实际 scripts 为准；若 Playwright 需要浏览器安装，提供真实安装指令和依赖说明。`verify:all` 已聚合某些命令时，不必让用户重复执行。所有必要命令在 fresh clone 实际运行确认。

## 五、HARNESS.md：Agent 使用手册

| 章节 | 内容 |
|---|---|
| Overview | Harness 范围、八大子系统及设计边界 |
| Quick Start | Claude Code / Codex 启动及项目根目录 |
| Context Discovery | AGENTS.md、docs/index.md 路由 |
| Specification | Spec、任务状态和验收 |
| Skills | 名称、触发条件、实际发现目录 |
| Workflow | 功能、API、Bug Fix、Refactor、Release |
| Verification | 命令、失败反馈、证据要求 |
| Handoff | 跨会话状态恢复及 Worktree |
| Governance | 权限、规则修改审批、生成资产同步 |
| Improvement | HI 记录、Evals、何时新增或删除规则 |

共享工程资产是核心，工具专属设置是适配器。说明 Codex 通过 AGENTS.md、Claude Code 通过 CLAUDE.md 引入共享指令的设计，并记录锁定版本上的实际测试结果。不要宣称所有工具、所有版本和所有运行模式均兼容。

### 5.1 面试官可直接尝试的任务指令

```text
从当前仓库根目录开始，读取项目指令与知识索引。
说明 Customers 和 Plans 分别如何使用 DataTable、FormModal，
指出实际源码及对应工程约束。不要修改任何文件。
```

```text
执行一项已批准的小型增量任务（以 specs 中 READY 任务为准）。
先发现上下文及适用 Skill，说明影响范围和验收标准。
完成最小修改，运行必要验证，记录实际结果和交接状态。
不要修改无关代码或降低质量门禁。
```

## 六、Fresh Clone 验收流程

在独立目录或干净工作树中检出候选 release commit，而不是使用已积累大量缓存与未提交文件的开发目录。

| 编号 | 检查 | 通过条件 |
|---|---|---|
| REL-001 | Git 状态 | 候选 commit 明确，工作区干净 |
| REL-002 | 依赖安装 | frozen-lockfile 成功 |
| REL-003 | 环境配置 | 示例完整，不依赖个人秘密 |
| REL-004 | 本地启动 | App Shell 与导航正常 |
| REL-005 | Customers CRUD | P0 验收通过 |
| REL-006 | Plans CRUD | P0 及状态规则通过 |
| REL-007 | 共享组件 | 两模块真实复用 |
| REL-008 | Mock | Seed、持久化、重置、错误场景可用 |
| REL-009 | 生成资产 | API types 和 Skills 一致 |
| REL-010 | verify:all | 真实退出码为 0 |
| REL-011 | CI | 候选 commit 的必需检查通过 |
| REL-012 | 双 Agent | 两个新会话真实执行记录 |
| REL-013 | 交接 | 新 Agent 无需旧聊天恢复任务 |
| REL-014 | 文档 | 链接、命令和功能范围准确 |
| REL-015 | 安全 | 无秘密、真实客户数据和未批准危险配置 |

不能在报告中将“未运行”标为通过；如缺浏览器、网络、Agent 账户权限或 GitHub 分支保护能力，应记录阻塞、影响和替代验证证据。

## 七、最终验证报告与 Release 管理

```markdown
# Final Acceptance Report
- Candidate commit:
- Tag:
- Date / environment / runtime:
- Included scope:
- Excluded or deferred scope:
- Fresh clone results:
- AC mapping and actual test results:
- Contract and architecture checks:
- CI run reference:
- Claude Code version and evidence:
- Codex version and evidence:
- Review findings / resolutions:
- Evaluation sample size and results:
- Failed / skipped / blocked checks:
- Known limitations and accepted risks:
- Human acceptance:
```

建议 Tag `v0.1.0-interview`；若已实现 V1.1 订阅及增量内容，可根据实际版本策略调整。仅在候选 commit 通过实际验收后创建。CHANGELOG 按 Added/Changed/Fixed/Limitations 记录真实功能和工程改动，不写尚未实现的能力。必要时准备回退到上一验收 Tag；不擅自 force push 或覆盖已有发布。

## 八、可选在线演示部署

Vite SPA 可部署至静态站点托管（例如 Vercel 或等价平台），但不是原题必需项。正式选择平台前确认账户、预算和真实配置。部署 Mock 版本须明确标注“演示环境 / 虚构数据”，不要把 Mock 伪装为生产服务。

```mermaid
flowchart LR
 C[Approved commit] --> B[Production build]
 B --> P[Preview deployment]
 P --> S[Smoke test]
 S --> A[Approved demo link]
 S -->|failed| R[Rollback or fix]
 R --> B
```

重点检查 SPA 路由 fallback、资源 base path、Service Worker 路径/作用域、HTTPS 或 localhost 安全上下文、构建阶段 VITE_API_MODE、直接刷新 `/customers` 和 `/plans`。真实后端未接入时不要把 `real` 模式标为可用生产环境；只能验证不会启动 Mock、请求按指定 base URL 发送等已实际验证行为。无需登录的 Mock 演示只允许虚构数据。

## 九、最终架构蓝图

```mermaid
flowchart TD
 H[Human engineer] --> E[Claude Code / Codex]
 E --> I[Agent instructions and adapters]
 I --> K[Context / Spec / Skills / Workflow / State]
 K --> O[Engineering control interface]
 O --> A[React application]
 O --> V[Verification gates]
 A --> F[Customers / Plans / optional Subscriptions]
 F --> U[Shared UI and typed HTTP client]
 U --> N[HTTP boundary]
 N --> M[MSW provider]
 K --> C[OpenAPI contract]
 C --> U
 C --> M
 C --> V
 V --> D[Verified delivery evidence]
 D --> R[Human review and improvement]
 R --> K
```

最重要的区分：Product System 是 SaaS Hub；Harness System 是项目级 AI 研发环境；Claude Code/Codex 是既有 Agent Runtime；CI、测试与静态分析提供确定性验证。没有自研 Agent loop，也没有企业级调度平台。

## 十、15 分钟面试演示脚本

| 时间 | 内容 | 关键证据 |
|---|---|---|
| 0–1 min | 介绍题目、范围及架构决策 | 产品定位和非目标 |
| 1–3 min | Customers、Plans 两个 CRUD | 真实操作、公共组件 |
| 3–6 min | Harness 架构及知识资产 | AGENTS、Spec、Skill、Workflow |
| 6–10 min | Agent 小任务或受控增量 | Context discovery、计划、Diff |
| 10–12 min | 质量门禁与故障注入 | 非法依赖或契约漂移被拦截 |
| 12–14 min | 双 Agent 交接 | 新会话、任务状态、证据 |
| 14–15 min | 评估结论及局限 | 实测报告、演进方向 |

不要现场让 Agent 完成规模不可控的新模块。准备一个小而独立的 READY 任务，并提前确认依赖、Agent 权限和浏览器环境；演示时使用隔离分支。若现场网络或 Agent 不可用，使用事先真实录制的过程、commit 和报告作为替代，并说明这是录制证据而非现场执行。

### 10.1 建议开场陈述

“我将题目拆成两个交付系统：一个是可运行的 React SaaS 管理后台，另一个是与项目共同演进的 AI Coding Harness。先确定领域模型和工程约束，再建设契约、Mock、测试与 Agent 可操作的研发环境。Customers 用于形成第一份工程经验，Plans 用于验证复用和工具可移植性。最终以实际质量门禁和增量任务证据说明效果，而不是仅以生成代码速度证明质量。”

实际陈述时只使用已经完成的内容；未实现的能力表述为设计方案或未来方向。

## 十一、面试现场可控演示案例

### Demo A：业务闭环（必做）

创建客户、尝试重复邮箱、编辑、删除；创建草稿套餐、发布、尝试删除限制、归档。根据当前最终规则展示归档后的操作，不混淆 SPEC-005 前后的行为。展示列表 URL、分页及失败反馈，说明公共组件职责和服务端独立校验。

### Demo B：Contract-first（必做）

展示 OpenAPI 中一个 operation、生成类型、Feature API、Mock Handler 与契约测试之间的对应关系。使用隔离负例：修改生成类型或返回非法枚举，运行实际检查得到非零退出码，然后恢复并再次验证。避免破坏主分支。

### Demo C：Agent Context/Skill（必做）

从全新会话输入任务编号，让 Agent 找到知识索引、相关规则、Spec 和公共组件。显示真实引用和计划，不要求它重复解释整个项目。若使用已有实测记录，清楚标明运行环境和日期。

### Demo D：Handoff（重点）

展示 Claude Code 的任务记录、commit 和部分工作；Codex 从新会话定位剩余任务，核实 Diff 与验证，再继续完成。重点证明跨工具复用的是仓库工程资产而非聊天内容。

### Demo E：Evaluation（加分）

展示 Phase 7 原始记录、指标定义和实际结果。若只有一次小样本，明确不确定性；若没有严格对照实验，只展示完成的复用、门禁、交接证据，不给出未经测量的百分比。

## 十二、面试问题与回答思路

| 可能问题 | 回答重点 |
|---|---|
| 为什么不用 Next.js？ | 内部后台无 SSR/SEO 要求；Vite 更简洁 |
| 为什么不用 Zustand 保存列表？ | 服务端状态由 Query 管理，URL/Form/Local 各自拥有状态 |
| 为什么要 OpenAPI？ | 消除跨主体接口猜测，生成类型并提供校验依据 |
| TypeScript 能否保证接口正确？ | 不能替代运行时 Schema 和业务约束 |
| MSW 与静态 Mock 区别？ | 网络层拦截，真实请求、错误、缓存和副作用 |
| 公共组件如何避免过度抽象？ | 公共生命周期与领域字段分离，以第二模块验证 |
| Harness 与 Prompt 区别？ | Harness 包含知识、工具、状态、权限、门禁与反馈 |
| 如何兼容不同 Agent？ | 共享权威资产、轻量原生适配、真实新会话测试 |
| 如何确保 AI 不绕过规范？ | 自动化检查、独立审核、权限及必要合并检查 |
| 如何证明效率提升？ | 相同条件对照实验、质量约束、原始证据及维护成本 |
| 是否支持真实多租户？ | 当前是运营后台演示，不包含生产级隔离或认证 |
| 如何推广到企业？ | Enterprise Core + Project Profile + Project Context + Adapter |

## 十三、企业级推广路线

```mermaid
flowchart TD
 Core[Enterprise Core: security, CI, common governance] --> P1[Project Profile: C-end]
 Core --> P2[Project Profile: B-end]
 P1 --> C1[Project context and domain rules]
 P2 --> C2[SaaS Hub style CRUD patterns]
 C1 --> A1[Agent adapters]
 C2 --> A2[Agent adapters]
 A1 --> V[Shared evidence and feedback metrics]
 A2 --> V
```

公司级共享安全规范、基础工具、质量指标及通用工作流；项目级维护架构、领域规则、组件、API 和测试；不同项目类型通过 Profile 选择适用规则；Agent Adapter 只处理发现、配置及运行差异。通过版本化发布与升级兼容性治理，不将 SaaS Hub 的 Ant Design/CRUD 模式强制用于所有 C 端项目。

演进顺序：单项目验证 → 第二项目复用 → 提取共享 Core → 建立 Profile 与版本治理 → 企业试点及度量 → 再考虑平台化编排。避免直接根据小型面试项目推导大规模企业收益。

## 十四、工程任务拆分

| ID | 任务 | 依赖 | 验收 |
|---|---|---|---|
| P8-001 | 核对真实完成范围和基线 | Phase 5–7 | 证据清单 |
| P8-002 | 面试题要求追踪矩阵 | 001 | 评审 |
| P8-003 | 清理仓库及敏感资产 | 001 | Git/安全检查 |
| P8-004 | README 与启动流程 | 003 | 文档 |
| P8-005 | HARNESS.md 与知识索引 | 003 | 链接检查 |
| P8-006 | Spec/任务/交接状态核对 | 001 | 状态一致性 |
| P8-007 | Fresh clone 验证 | 004–006 | 实际运行报告 |
| P8-008 | 双模块完整验收 | 007 | AC/E2E |
| P8-009 | 双 Agent 证据整理 | 001、007 | 实际记录 |
| P8-010 | 质量及 Evaluation 报告 | 001、008 | 原始数据 |
| P8-011 | 可选预览部署 | 008 | Smoke Test |
| P8-012 | 架构图和技术说明 | 002、005 | 一致性 |
| P8-013 | 15 分钟演示脚本 | 008–012 | 演示核对 |
| P8-014 | 独立最终 Review | 007–013 | 问题及修复 |
| P8-015 | 人工验收与 Tag | 014 | Release 基线 |
| P8-016 | 提交链接及交付包 | 015 | 可访问、可复现 |

P8-011 可跳过并记录不影响本地交付；任务编号与依赖为建议性设计。

## 十五、Agent 执行指令

```text
执行 SPEC-000D-final-delivery 的 P8-001 至 P8-006。
以真实仓库、Git commit、测试及 CI 记录为唯一完成证据。
建立面试题要求追踪矩阵，整理 README、HARNESS.md 与限制说明。
未实施能力不得标记完成，不生成虚构部署地址、报告或指标。
```

```text
在干净工作目录验证候选 release commit。
按 README 安装锁定依赖、启动应用、运行必要检查及关键 E2E。
记录环境、命令、退出码、实际结果和失败 artifact。
若发现问题，建立修复任务并重新验证，不擅自放宽门禁。
```

```text
独立审查最终项目交付包与面试材料。
核对业务功能、双 Agent、API 契约、质量门禁、实验结论是否有证据。
检查敏感数据、未提交依赖、错误链接和夸大陈述。
输出阻塞问题、剩余风险和建议验收结论，最终发布由人类批准。
```

## 十六、最终交付 Checklist

- [ ] Git 仓库链接真实可访问
- [ ] 全新环境可按 README 安装及启动
- [ ] Customers、Plans 的 P0 CRUD 验收通过
- [ ] DataTable、FormModal 等真实复用
- [ ] OpenAPI、生成类型、Client、MSW 一致
- [ ] 核心业务、异常与架构负例测试有效
- [ ] 本地必要检查和 CI 实际通过
- [ ] CLAUDE.md、AGENTS.md、Skills 可实际发现
- [ ] Claude Code 与 Codex 真实验证记录完整
- [ ] Spec、Workflow、State、Handoff 和反馈资产可用
- [ ] HARNESS.md 说明准确且命令可执行
- [ ] 增量开发和评估报告如实记录完成范围
- [ ] 没有虚构测试结果、效率数据或部署地址
- [ ] 不包含秘密和真实客户数据
- [ ] 未实施能力、环境限制及已知风险明确
- [ ] 架构图和演示脚本与实际版本一致
- [ ] 预览部署可用或明确未部署
- [ ] 人工验收及 Release Tag 完成

## 十七、最终交付物清单

| 交付物 | 优先级 | 形式 |
|---|---|---|
| 可运行源码仓库 | P0 | Git URL / commit |
| 两个业务模块 | P0 | React Source |
| 公共组件及测试 | P0 | Source / Tests |
| API 与 Mock 基础设施 | P0 | OpenAPI / Code |
| 双 Agent 项目 Harness | P0 | Instructions / Skills / Workflows |
| README、HARNESS.md | P0 | Markdown |
| 真实质量与验收报告 | P0 | Report / CI links |
| 双 Agent 验证证据 | P0 | Compatibility Report |
| 架构图与面试脚本 | P1 | Markdown / Mermaid |
| 增量迭代与评估 | P1 | Actual Evals and metrics |
| 订阅第三模块 | P2 | 可选实际功能 |
| 在线演示 | P2 | 已验证 URL |

## 十八、总结：从项目到工程化能力

| 阶段 | 工程能力 |
|---|---|
| Phase 0 | 将业务与架构知识显式化 |
| Phase 1 | 建立最小可运行工程及 Harness |
| Phase 2 | 建立可机器验证的接口协议 |
| Phase 3 | 首次完整业务交付 |
| Phase 4 | 从真实实现沉淀模式和 Skills |
| Phase 5 | 跨 Agent 与跨业务复用 |
| Phase 6 | 确定性质量约束及反馈闭环 |
| Phase 7 | 持续迭代与投入产出验证 |
| Phase 8 | 可复现、可审查、可演示的交付 |

整个实践覆盖此前讨论的 L1 Prompt、L2 Context、L3 Spec、L4 Workflow、L5 Harness 五层成熟度模型。这是本项目的分析框架，不是行业认证。真正的成果不是资产数量，而是需求能被正确理解、工程约束能被执行、错误能够被发现、工作能够跨会话恢复、交付能够被独立复现。

最终项目仍是个人面试验证项目，不具备生产级多租户、支付计费、真实认证或企业级 Agent 调度平台能力。所有设计建议需要通过实际仓库实施及验收才能转化为完成成果。
