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
