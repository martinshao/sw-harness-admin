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
