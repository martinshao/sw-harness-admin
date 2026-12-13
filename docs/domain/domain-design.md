# Domain Design

> 交付物：DEL-002 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

# 四、领域建模（Domain Modeling）

领域建模是本项目最重要的基础设计之一。如果业务知识仅仅存在于开发人员脑海中，那么无论使用多么强大的 Coding Agent，它都只能通过现有代码反向推测业务意图。因此，领域模型、业务规则、生命周期和术语定义，都应该成为后续 Harness Context System 的核心知识资产。

## 4.1 领域划分

本项目划分为三个轻量级业务领域，不引入完整的 DDD 战术设计体系。

```mermaid
flowchart TD
 C[Customer Domain：Entity、Status、Rules] --> S[Subscription Domain V1.1：Entity、Status、Rules、Customer / Plan Reference]
 P[Plan Domain：Entity、Status、Rules] --> S
```

三个领域分别拥有自己的实体、业务状态、业务规则和数据访问能力。需要注意，前端业务模块与后端领域边界不一定完全一致。但对于本次小型项目，使用一致的领域划分可以降低认知成本。

## 4.2 领域实体关系图（ER Diagram）

```mermaid
erDiagram
 CUSTOMER ||--o{ SUBSCRIPTION : has
 PLAN ||--o{ SUBSCRIPTION : references
 CUSTOMER {
  uuid id PK
  string name
  string contactName
  string email
  string phone
  string status
  string remark
  datetime createdAt
  datetime updatedAt
 }
 PLAN {
  uuid id PK
  string name
  string description
  int priceMinor
  string currency
  string billingCycle
  string features
  string status
  datetime createdAt
  datetime updatedAt
 }
 SUBSCRIPTION {
  uuid id PK
  uuid customerId FK
  uuid planId FK
  string status
  int priceSnapshotMinor
  datetime startAt
  datetime endAt
  datetime createdAt
  datetime updatedAt
 }
```

一个客户可以拥有多条历史订阅记录，一个套餐可以被多个客户订阅。Subscription 在 V1.1 实现。

## 4.3 核心领域实体

### Customer Entity

| 属性        | 数据类型                 | 业务含义     |
| ----------- | ------------------------ | ------------ |
| id          | UUID                     | 客户唯一标识 |
| name        | string                   | 企业名称     |
| contactName | string                   | 联系人姓名   |
| email       | string                   | 联系邮箱     |
| phone       | string / null / optional | 联系电话     |
| status      | CustomerStatus           | 当前客户状态 |
| remark      | string / null / optional | 运营备注     |
| createdAt   | ISO 8601                 | 创建时间     |
| updatedAt   | ISO 8601                 | 更新时间     |

### Plan Entity

| 属性         | 数据类型                 | 业务含义         |
| ------------ | ------------------------ | ---------------- |
| id           | UUID                     | 套餐唯一标识     |
| name         | string                   | 套餐名称         |
| description  | string / null / optional | 套餐描述         |
| priceMinor   | integer                  | 最小货币单位价格 |
| currency     | USD                      | 货币类型         |
| billingCycle | BillingCycle             | 计费周期         |
| features     | string[]                 | 套餐权益列表     |
| status       | PlanStatus               | 套餐生命周期状态 |
| createdAt    | ISO 8601                 | 创建时间         |
| updatedAt    | ISO 8601                 | 更新时间         |

**金额在领域模型和 API 中使用整数最小货币单位存储，而不是直接使用 JavaScript 浮点数。**

| 页面展示价格 | API priceMinor |
| -----------: | -------------: |
|        $9.99 |            999 |
|       $29.90 |           2990 |
|       $99.00 |           9900 |

这样能够避免浮点计算精度问题。对于 MVP，暂时固定 USD，避免多货币体系带来的额外复杂度。

### Subscription Entity（预留）

| 属性               | 数据类型           | 业务含义             |
| ------------------ | ------------------ | -------------------- |
| id                 | UUID               | 订阅唯一标识         |
| customerId         | UUID               | 关联客户             |
| planId             | UUID               | 关联套餐             |
| status             | SubscriptionStatus | 订阅状态             |
| priceSnapshotMinor | integer            | 创建订阅时的价格快照 |
| startAt            | ISO 8601           | 开始时间             |
| endAt              | ISO 8601           | 到期时间             |
| createdAt          | ISO 8601           | 创建时间             |
| updatedAt          | ISO 8601           | 更新时间             |

为什么需要价格快照？假设客户购买套餐时的价格是 29 美元，之后运营人员将套餐价格调整为 49 美元。如果订阅记录直接读取套餐当前价格，就可能导致历史业务数据发生错误。虽然本项目不会实现真实计费，但通过这个字段可以体现对领域建模和数据一致性的理解。

## 4.4 客户生命周期状态机

```mermaid
stateDiagram-v2
 [*] --> ACTIVE: 默认创建
 [*] --> INACTIVE: 创建为停用
 ACTIVE --> INACTIVE: Deactivate
 INACTIVE --> ACTIVE: Activate
 ACTIVE --> [*]: Delete 无关联订阅记录
 INACTIVE --> [*]: Delete 无关联订阅记录
```

| 当前状态          | 操作       | 目标状态 | 约束                            |
| ----------------- | ---------- | -------- | ------------------------------- |
| 未创建            | Create     | ACTIVE   | 默认启用，也允许创建为 INACTIVE |
| ACTIVE            | Deactivate | INACTIVE | 不影响已有订阅                  |
| INACTIVE          | Activate   | ACTIVE   | 无额外限制                      |
| ACTIVE / INACTIVE | Delete     | 实体删除 | 不存在关联订阅记录              |

删除不是 CustomerStatus 中的一个枚举值，而是一个独立的资源删除操作。

## 4.5 套餐生命周期状态机

```mermaid
stateDiagram-v2
 [*] --> DRAFT: Create
 DRAFT --> DRAFT: Edit
 DRAFT --> PUBLISHED: Publish
 PUBLISHED --> PUBLISHED: Edit 计费周期不可修改
 PUBLISHED --> ARCHIVED: Archive
 DRAFT --> [*]: Delete 无关联订阅记录
 ARCHIVED --> [*]: Delete 无关联订阅记录
```

套餐归档后不再支持重新发布；如需重新使用，可以在未来增加复制套餐能力。

| 当前状态         | 操作    | 目标状态  | 是否允许             |
| ---------------- | ------- | --------- | -------------------- |
| 未创建           | Create  | DRAFT     | 是                   |
| DRAFT            | Edit    | DRAFT     | 是                   |
| DRAFT            | Publish | PUBLISHED | 是                   |
| PUBLISHED        | Edit    | PUBLISHED | 是，计费周期不可修改 |
| PUBLISHED        | Archive | ARCHIVED  | 是                   |
| PUBLISHED        | Delete  | —         | 否                   |
| ARCHIVED         | Edit    | —         | 否                   |
| ARCHIVED         | Publish | —         | 否                   |
| DRAFT / ARCHIVED | Delete  | 实体删除  | 无关联订阅时允许     |

与普通 CRUD 相比，这部分逻辑非常适合用于测试 Agent 对业务规则的理解。前端 UI 可以根据状态控制按钮可用性，但 Mock 或真实后端必须再次校验状态迁移合法性。不能仅靠隐藏按钮保证业务正确。

## 4.6 业务不变量（Business Invariants）

为所有核心业务规则分配唯一编号。

| 规则编号   | 业务规则                                           | 适用版本 |
| ---------- | -------------------------------------------------- | -------- |
| BR-CUS-001 | 客户邮箱去除首尾空格并按大小写不敏感方式检查唯一性 | V1.0     |
| BR-CUS-002 | 客户状态仅允许 ACTIVE、INACTIVE                    | V1.0     |
| BR-CUS-003 | 停用客户不能创建新订阅                             | V1.1     |
| BR-CUS-004 | 存在关联订阅记录的客户不得删除                     | V1.1     |
| BR-PLN-001 | 套餐价格为非负整数最小货币单位                     | V1.0     |
| BR-PLN-002 | 套餐创建时默认处于 DRAFT                           | V1.0     |
| BR-PLN-003 | 仅 PUBLISHED 套餐可用于创建订阅                    | V1.1     |
| BR-PLN-004 | PUBLISHED 套餐不能直接删除                         | V1.0     |
| BR-PLN-005 | ARCHIVED 套餐不能编辑或重新发布                    | V1.0     |
| BR-PLN-006 | 套餐发布后不得修改计费周期                         | V1.0     |
| BR-PLN-007 | 存在关联订阅记录的套餐不得删除                     | V1.1     |
| BR-SUB-001 | 订阅必须关联有效客户及套餐                         | V1.1     |
| BR-SUB-002 | 订阅结束时间必须晚于开始时间                       | V1.1     |
| BR-SUB-003 | 订阅必须保存创建时的价格快照                       | V1.1     |

```mermaid
flowchart TD
 R[BR-PLN-004：已发布套餐不能直接删除] --> D[领域文档]
 R --> U[前端 UI]
 R --> M[Mock API]
 R --> T[自动化测试]
```

同一业务规则，不同工程层面的约束与验证。这就是后续 Spec Engineering 中的 **Requirement Traceability（需求可追踪性）**。

## 术语与维护边界

Customer 为企业客户而非登录用户；Plan 为套餐定义；Subscription 为客户与套餐的历史业务关联；Archive 为不可逆归档，不等价于删除；priceMinor 为 USD 分（整数）。

本文件是 BR 编号、实体和状态机的权威来源。规格引用 BR 编号，不独立重定义领域规则。原始总体方案中的一般删除约束由本 Phase 0 的版本标记细化：订阅关联校验在 V1.1 生效。

预留订阅的具体状态枚举、套餐调整和到期策略尚未定义，留待 SPEC-003；不得据此实现订阅接口。

## Phase2协议进展

实体HTTP表示以 [OpenAPI](../../contracts/openapi.yaml) 为准；BR编号和版本边界不变。空值语义采用ADR-021。订阅规则仍仅预留，不在Mock中实现。
