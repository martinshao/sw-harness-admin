# Phase 0：SaaS Hub 产品需求定义、领域建模与前端架构设计

正式进入 SaaS Hub 的 AI Coding 工程化实战。

在这个阶段，我们首先以资深软件工程师和架构师的视角完成传统软件工程中的需求分析、领域建模、架构设计与技术决策，再将这些设计成果转化为未来 Claude Code 和 Codex 能够理解、检索、执行和验证的工程资产。

**Phase 0 的核心目标，是建立整个项目的 Engineering Baseline（工程设计基线）。**

这一步的质量，会直接决定后续 Context Engineering、Spec Engineering、Skills Engineering 和 Harness Engineering 的建设质量。

> 归档说明：依据上一轮 Phase 0 回答整理。保留二十章设计结构、规格编号及主要工程内容；原交互图形转为 Mermaid、表格或文本原型，动态勾选转为静态任务清单。本文件是设计初稿，不是已实施或已验证的工程成果。

## 目录

1. Phase 0 建设目标与实施路线
2. 产品需求定义
3. 功能需求设计
4. 领域建模
5. 信息架构与页面交互设计
6. 前端技术选型与架构决策
7. 前端应用架构详细设计
8. 状态管理架构设计
9. API Contract 与前后端协作设计
10. Mock 基础设施架构设计
11. 公共组件体系详细设计
12. 工程质量基线设计
13. 功能验收规格
14. 非功能需求与工程边界
15. Phase 0 工程资产沉淀
16. Phase 0 任务完成标准
17. Phase 0 实际交付计划
18. Phase 0 与 Phase 1 的衔接
19. 最终架构蓝图
20. 本阶段总结

---

# 一、Phase 0 建设目标与实施路线

```mermaid
flowchart TD
 A[01 Product Definition：产品定位、目标用户、业务范围] --> B[02 Requirement Engineering：功能需求、非功能需求、验收条件]
 B --> C[03 Domain Modeling：领域实体、实体关系、业务规则、状态机]
 C --> D[04 Interaction Design：信息架构、页面原型、交互规范]
 D --> E[05 Architecture Design：技术选型、应用分层、模块边界、状态管理]
 E --> F[06 API Contract Design：接口规范、数据协议、Mock 策略]
 F --> G[07 Component Design：公共组件、复用模式、组件边界]
 G --> H[08 Quality & Acceptance：测试策略、工程约束、验收标准]
 H --> I[09 Engineering Asset Delivery：PRD、ADR、Spec、领域知识、架构知识]
```

## 1.1 本阶段的输入与输出

| 输入 | 输出 |
|---|---|
| 原始 AI Coding 面试题 | 产品需求文档 PRD |
| SaaS Hub 初步业务规划 | 业务领域模型 |
| React 技术栈要求 | 前端架构设计 |
| 两个 CRUD 模块要求 | 模块功能规格 |
| 公共组件复用要求 | 公共组件设计方案 |
| 前后端快速协作要求 | API Contract 设计 |
| Claude Code / Codex 兼容要求 | Agent 可消费的工程知识资产 |
| 快速、高质量迭代要求 | 工程质量与验收基线 |

## 1.2 本阶段的工程原则

- **Human-led Architecture**：核心业务定义与架构决策由工程师主导，AI 辅助分析。
- **Domain First**：先明确业务模型和业务规则，再设计页面与接口。
- **Contract First**：前后端围绕统一接口契约进行协作。
- **Design for Agent**：设计成果既要让人类理解，也要能够被 Agent 按需读取。
- **Executable Constraints**：后续尽可能将设计原则转化为可自动检测的工程约束。
- **Avoid Over-engineering**：不为了展示 AI Coding 能力而人为增加业务和架构复杂度。

本阶段不初始化项目、不编写业务代码、不配置 Agent Skills、不搭建 CI。所有这些工作留给后续实施阶段。

# 二、产品需求定义（Product Definition）

## 2.1 项目基本信息

| 属性 | 定义 |
|---|---|
| 产品名称 | SaaS Hub |
| 项目标识 | saas-hub |
| 产品类型 | B 端 SaaS 运营管理后台 |
| 目标用户 | SaaS 企业内部运营人员 |
| 应用形态 | 桌面端 Web 管理系统 |
| 开发模式 | AI-assisted / Harness-driven Engineering |
| 支持 Agent | Claude Code、Codex |
| 初始版本 | v0.1.0 |
| 后端形态 | Mock API，预留真实后端接入能力 |

## 2.2 产品背景

假设一家 SaaS 软件公司提供多个不同价格和权益的订阅套餐。随着客户数量增加，运营人员需要通过一个统一后台完成企业客户管理、套餐管理，以及后续的客户订阅关系管理。

目前需要解决的核心业务问题包括：

- 企业客户资料缺少统一管理入口。
- 不同订阅套餐缺少标准化管理能力。
- 客户与套餐之间的订阅关系需要统一维护。
- 运营操作需要遵循明确的业务状态与数据约束。

SaaS Hub 将作为这些业务的统一管理工作台，同时作为 AI Coding Harness 的真实业务验证载体。

## 2.3 产品功能地图

```mermaid
flowchart TD
 A[SaaS Hub 企业 SaaS 运营管理平台] --> B[客户管理 Customers V1.0 必做]
 A --> C[套餐管理 Plans V1.0 必做]
 A --> D[订阅管理 Subscriptions V1.1 迭代]
 B --> E[客户查询、创建、编辑、删除、状态]
 C --> F[套餐查询、创建、编辑、删除、上下架]
 D --> G[订阅查询、创建、调整套餐、取消、关联]
 A --> H[公共应用能力：布局、导航、表格、表单、消息反馈、异常处理]
```

## 2.4 产品版本规划

| 功能 | MVP V1.0 | V1.1 | 未来扩展 |
|---|:---:|:---:|:---:|
| 应用布局与导航 | ✓ | | |
| 客户 CRUD | ✓ | | |
| 套餐 CRUD | ✓ | | |
| 公共表格与表单 | ✓ | | |
| Mock 服务 | ✓ | | |
| 客户状态管理 | ✓ | | |
| 套餐状态管理 | ✓ | | |
| 订阅管理 | | ✓ | |
| 客户批量导出 | | ✓ | |
| 真实用户认证 | | | ✓ |
| RBAC 权限管理 | | | ✓ |
| 多租户隔离 | | | ✓ |
| 真实支付计费 | | | ✓ |
| 数据分析 Dashboard | | | ✓ |

这里有一个刻意的设计：**订阅管理虽然在 Phase 0 进行基础领域建模，但不在 MVP 中实现。** 它将作为未来验证 Harness 持续迭代能力的正式需求。

另外，本项目是 SaaS 运营管理系统的原型，而不是具备生产级多租户隔离能力的完整 SaaS 基础平台。面试交付时需要准确说明这一点。

# 三、功能需求设计（Functional Requirements）

## 3.1 客户管理模块

模块编号：`FEATURE-001`；需求规格编号：`SPEC-001-customers`。

### 功能需求清单

| 需求编号 | 功能 | 优先级 |
|---|---|---|
| CUS-001 | 查看客户列表 | P0 |
| CUS-002 | 客户分页查询 | P0 |
| CUS-003 | 按企业名称搜索 | P0 |
| CUS-004 | 按客户状态筛选 | P0 |
| CUS-005 | 创建客户 | P0 |
| CUS-006 | 编辑客户 | P0 |
| CUS-007 | 删除客户 | P0 |
| CUS-008 | 查看客户详情 | P0 |
| CUS-009 | 启用或停用客户 | P0 |
| CUS-010 | 按创建时间排序 | P1 |
| CUS-011 | 按创建日期范围筛选 | P1 |
| CUS-012 | 批量导出客户 | V1.1 |

### 客户表单字段定义

| 字段 | 类型 | 必填 | 校验规则 |
|---|---|:---:|---|
| 企业名称 | String | ✓ | 去除首尾空格后 2–100 字符 |
| 联系人 | String | ✓ | 1–50 字符 |
| 联系邮箱 | String | ✓ | 合法邮箱、全局唯一 |
| 联系电话 | String | | 最长 32 字符 |
| 客户状态 | Enum | ✓ | ACTIVE / INACTIVE |
| 备注 | String | | 最长 500 字符 |
| 创建时间 | DateTime | 系统生成 | 不可编辑 |
| 更新时间 | DateTime | 系统生成 | 不可编辑 |

### 客户列表交互规格

| 场景 | 预期行为 |
|---|---|
| 首次进入页面 | 加载第一页数据 |
| 点击搜索 | 更新查询参数，返回第一页 |
| 点击重置 | 清除筛选条件，重新查询 |
| 切换分页 | 保留现有搜索及筛选条件 |
| 点击新增 | 打开空白客户表单 |
| 点击编辑 | 加载当前客户数据 |
| 提交成功 | 关闭表单、刷新列表、成功提示 |
| 提交失败 | 保留表单输入、展示错误 |
| 点击删除 | 展示确认弹窗 |
| 删除失败 | 保留原列表数据、展示失败原因 |
| 请求失败 | 显示异常状态和重试入口 |
| 无查询结果 | 展示空状态 |

## 3.2 套餐管理模块

模块编号：`FEATURE-002`；需求规格编号：`SPEC-002-plans`。

### 功能需求清单

| 需求编号 | 功能 | 优先级 |
|---|---|---|
| PLN-001 | 查看套餐列表 | P0 |
| PLN-002 | 分页、搜索、筛选 | P0 |
| PLN-003 | 创建套餐 | P0 |
| PLN-004 | 编辑套餐 | P0 |
| PLN-005 | 删除套餐 | P0 |
| PLN-006 | 查看套餐详情 | P0 |
| PLN-007 | 发布套餐 | P0 |
| PLN-008 | 归档套餐 | P0 |
| PLN-009 | 管理套餐权益 | P0 |
| PLN-010 | 按价格排序 | P1 |

### 套餐表单字段定义

| 字段 | 类型 | 必填 | 校验规则 |
|---|---|:---:|---|
| 套餐名称 | String | ✓ | 2–50 字符 |
| 套餐描述 | String | | 最长 500 字符 |
| 套餐价格 | Decimal Input | ✓ | 非负数，最多两位小数 |
| 货币 | Enum | ✓ | MVP 固定 USD |
| 计费周期 | Enum | ✓ | MONTHLY / YEARLY |
| 套餐权益 | String Array | | 最多 20 项，每项最长 100 字符 |
| 套餐状态 | Enum | 系统管理 | DRAFT / PUBLISHED / ARCHIVED |
| 创建时间 | DateTime | 系统生成 | 不可编辑 |
| 更新时间 | DateTime | 系统生成 | 不可编辑 |

套餐模块不仅包含普通 CRUD，还引入套餐生命周期状态机。这样可以在保持项目简单的同时，验证 AI Agent 是否能够正确理解业务约束，而不是仅仅生成表单和表格。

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

| 属性 | 数据类型 | 业务含义 |
|---|---|---|
| id | UUID | 客户唯一标识 |
| name | string | 企业名称 |
| contactName | string | 联系人姓名 |
| email | string | 联系邮箱 |
| phone | string / optional | 联系电话 |
| status | CustomerStatus | 当前客户状态 |
| remark | string / optional | 运营备注 |
| createdAt | ISO 8601 | 创建时间 |
| updatedAt | ISO 8601 | 更新时间 |

### Plan Entity

| 属性 | 数据类型 | 业务含义 |
|---|---|---|
| id | UUID | 套餐唯一标识 |
| name | string | 套餐名称 |
| description | string / optional | 套餐描述 |
| priceMinor | integer | 最小货币单位价格 |
| currency | USD | 货币类型 |
| billingCycle | BillingCycle | 计费周期 |
| features | string[] | 套餐权益列表 |
| status | PlanStatus | 套餐生命周期状态 |
| createdAt | ISO 8601 | 创建时间 |
| updatedAt | ISO 8601 | 更新时间 |

**金额在领域模型和 API 中使用整数最小货币单位存储，而不是直接使用 JavaScript 浮点数。**

| 页面展示价格 | API priceMinor |
|---:|---:|
| $9.99 | 999 |
| $29.90 | 2990 |
| $99.00 | 9900 |

这样能够避免浮点计算精度问题。对于 MVP，暂时固定 USD，避免多货币体系带来的额外复杂度。

### Subscription Entity（预留）

| 属性 | 数据类型 | 业务含义 |
|---|---|---|
| id | UUID | 订阅唯一标识 |
| customerId | UUID | 关联客户 |
| planId | UUID | 关联套餐 |
| status | SubscriptionStatus | 订阅状态 |
| priceSnapshotMinor | integer | 创建订阅时的价格快照 |
| startAt | ISO 8601 | 开始时间 |
| endAt | ISO 8601 | 到期时间 |
| createdAt | ISO 8601 | 创建时间 |
| updatedAt | ISO 8601 | 更新时间 |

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

| 当前状态 | 操作 | 目标状态 | 约束 |
|---|---|---|---|
| 未创建 | Create | ACTIVE | 默认启用，也允许创建为 INACTIVE |
| ACTIVE | Deactivate | INACTIVE | 不影响已有订阅 |
| INACTIVE | Activate | ACTIVE | 无额外限制 |
| ACTIVE / INACTIVE | Delete | 实体删除 | 不存在关联订阅记录 |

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

| 当前状态 | 操作 | 目标状态 | 是否允许 |
|---|---|---|---|
| 未创建 | Create | DRAFT | 是 |
| DRAFT | Edit | DRAFT | 是 |
| DRAFT | Publish | PUBLISHED | 是 |
| PUBLISHED | Edit | PUBLISHED | 是，计费周期不可修改 |
| PUBLISHED | Archive | ARCHIVED | 是 |
| PUBLISHED | Delete | — | 否 |
| ARCHIVED | Edit | — | 否 |
| ARCHIVED | Publish | — | 否 |
| DRAFT / ARCHIVED | Delete | 实体删除 | 无关联订阅时允许 |

与普通 CRUD 相比，这部分逻辑非常适合用于测试 Agent 对业务规则的理解。前端 UI 可以根据状态控制按钮可用性，但 Mock 或真实后端必须再次校验状态迁移合法性。不能仅靠隐藏按钮保证业务正确。

## 4.6 业务不变量（Business Invariants）

为所有核心业务规则分配唯一编号。

| 规则编号 | 业务规则 | 适用版本 |
|---|---|---|
| BR-CUS-001 | 客户邮箱去除首尾空格并按大小写不敏感方式检查唯一性 | V1.0 |
| BR-CUS-002 | 客户状态仅允许 ACTIVE、INACTIVE | V1.0 |
| BR-CUS-003 | 停用客户不能创建新订阅 | V1.1 |
| BR-CUS-004 | 存在关联订阅记录的客户不得删除 | V1.1 |
| BR-PLN-001 | 套餐价格为非负整数最小货币单位 | V1.0 |
| BR-PLN-002 | 套餐创建时默认处于 DRAFT | V1.0 |
| BR-PLN-003 | 仅 PUBLISHED 套餐可用于创建订阅 | V1.1 |
| BR-PLN-004 | PUBLISHED 套餐不能直接删除 | V1.0 |
| BR-PLN-005 | ARCHIVED 套餐不能编辑或重新发布 | V1.0 |
| BR-PLN-006 | 套餐发布后不得修改计费周期 | V1.0 |
| BR-PLN-007 | 存在关联订阅记录的套餐不得删除 | V1.1 |
| BR-SUB-001 | 订阅必须关联有效客户及套餐 | V1.1 |
| BR-SUB-002 | 订阅结束时间必须晚于开始时间 | V1.1 |
| BR-SUB-003 | 订阅必须保存创建时的价格快照 | V1.1 |

```mermaid
flowchart TD
 R[BR-PLN-004：已发布套餐不能直接删除] --> D[领域文档]
 R --> U[前端 UI]
 R --> M[Mock API]
 R --> T[自动化测试]
```

同一业务规则，不同工程层面的约束与验证。这就是后续 Spec Engineering 中的 **Requirement Traceability（需求可追踪性）**。

# 五、信息架构与页面交互设计

## 5.1 路由设计

MVP 采用 SPA 管理后台，详情、创建及编辑使用 Drawer 或 Modal，不额外增加独立页面。

| 路由 | 页面 | 版本 |
|---|---|---|
| `/` | 重定向至客户管理 | V1.0 |
| `/customers` | 客户管理 | V1.0 |
| `/plans` | 套餐管理 | V1.0 |
| `/subscriptions` | 订阅管理 | V1.1 |
| `*` | 404 页面 | V1.0 |

MVP 不建设独立 Dashboard 页面。首页直接进入客户管理，避免开发没有实际价值的统计卡片。

## 5.2 客户管理页面原型

```text
┌──────────────────────────────────────────────────────────────┐
│ SaaS Hub                                   运营工作台   A   │
├──────────────┬───────────────────────────────────────────────┤
│ 管理中心     │ 管理中心 / 客户管理                           │
│ 客户管理  ●  │ 客户管理                         + 新增客户   │
│ 套餐管理     │ [搜索企业名称] [全部状态 ▼] [重置] [搜索]      │
│ 订阅管理     ├─────────────┬──────────┬──────────┬───────────┤
│ (预留)       │ 企业名称    │ 联系人   │ 状态     │ 操作      │
│              │ Acme Inc.   │ James    │ Active   │ 编辑·更多 │
│              │ Nova Labs   │ Emma     │ Active   │ 编辑·更多 │
│              │ Orbit Studio│ Alex     │ Inactive │ 编辑·更多 │
│ v0.1.0       │ Vertex Co.  │ David    │ Active   │ 编辑·更多 │
│              │                         共24条  < 1 2 3 >    │
└──────────────┴───────────────────────────────────────────────┘
```

低保真原型，最终以 Ant Design 标准后台布局实现。

## 5.3 新增及编辑客户表单

```text
┌────────────────────────────────────┐
│ 新增客户                         × │
├────────────────────────────────────┤
│ * 企业名称 [请输入企业名称       ] │
│ * 联系人   [请输入联系人姓名     ] │
│ * 联系邮箱 [example@company.com  ] │
│   联系电话 [请输入联系电话       ] │
│   客户状态 [● 启用]                │
│   备注     [请输入备注信息（选填）]│
├────────────────────────────────────┤
│                   [取消] [确认创建]│
└────────────────────────────────────┘
```

公共表单容器负责统一的表单提交、取消、加载状态、关闭确认等行为，而客户具体字段及业务校验仍由 Customers Feature 定义。

## 5.4 套餐管理页面原型

管理中心 / 套餐管理　　**套餐管理**　　[+ 新增套餐]

[搜索套餐名称]　[全部状态]　[搜索]

| 套餐名称 | 价格 | 周期 | 状态 | 操作 |
|---|---|---|---|---|
| Starter | $9.99 | 月付 | Published | 编辑 · 归档 |
| Professional | $29.99 | 月付 | Published | 编辑 · 归档 |
| Enterprise | $299 | 年付 | Draft | 编辑 · 发布 |
| Legacy | $19.99 | 月付 | Archived | 详情 · 删除 |

共 4 条记录　< 1 >

可以看到两个模块的页面结构高度一致，差异主要在字段、查询条件、业务操作和状态规则。这就是后续提炼标准 CRUD 开发 Skill 的基础。

## 5.5 标准 CRUD 页面模式

| 页面区域 | 职责 |
|---|---|
| Page Header | 页面标题、描述、主要操作入口 |
| Search / Filter | 查询表单、筛选、重置 |
| Data Table | 业务列、状态列、操作列 |
| Pagination | 页码、总条数、每页数量 |
| Entity Form | 新增、编辑、详情交互 |
| Feedback | Loading、Empty、Error、Success |

后续所有类似业务模块，都应该优先遵循这一页面模式。

# 六、前端技术选型与架构决策

## 6.1 技术栈最终设计基线

延续上一阶段的技术选型，并进一步明确每项技术的使用边界。

| 技术领域 | 技术选型 | 使用职责 |
|---|---|---|
| UI Framework | React | 组件化 UI |
| Language | TypeScript | 静态类型系统 |
| Build Tool | Vite | 开发及构建 |
| Package Manager | pnpm | 依赖管理 |
| Router | React Router | 路由、URL 状态 |
| UI Library | Ant Design | 中后台基础组件 |
| Server State | TanStack Query | 服务端数据及缓存 |
| Client State | React State / Context | 局部及少量全局状态 |
| Global Store | Zustand（按需） | 跨组件共享客户端状态 |
| Form | Ant Design Form | 表单状态与交互 |
| Schema Validation | Zod | 边界数据及领域输入校验 |
| HTTP Client | Fetch-based Client | 统一网络请求 |
| API Contract | OpenAPI 3.1 | 前后端接口契约 |
| API Type Generation | openapi-typescript | 接口类型生成 |
| Mock | MSW | 网络层模拟 |
| Unit Test | Vitest | 单元测试 |
| Component Test | Testing Library | 组件行为测试 |
| E2E Test | Playwright | 浏览器业务流程测试 |
| Lint | ESLint | 代码及架构约束 |
| Formatter | Prettier | 格式化 |
| CI | GitHub Actions | 自动化质量门禁 |

这里不在 Phase 0 锁定所有依赖的精确版本，Phase 1 初始化时再进行兼容性确认，通过 lockfile 固定实际安装版本。

## 6.2 核心架构决策记录（ADR）

ADR，即 Architecture Decision Record，用来记录一个架构决策是什么、为什么这样选择、放弃了哪些方案，以及这个决策可能带来的影响。建议从第一天就将重要技术选择沉淀为 ADR，而不是只在 README 中列出技术栈。

| ADR 编号 | 架构决策 | 核心原因 |
|---|---|---|
| ADR-001 | React SPA + Vite | 内部后台无 SEO 和 SSR 需求 |
| ADR-002 | Feature-based Architecture | 保持领域内聚和模块隔离 |
| ADR-003 | Ant Design 作为基础 UI | 降低后台组件建设成本 |
| ADR-004 | TanStack Query 管理服务端状态 | 避免重复建设请求缓存体系 |
| ADR-005 | URL 优先、局部状态优先 | 降低全局状态复杂度 |
| ADR-006 | OpenAPI Contract First | 支持前后端并行研发 |
| ADR-007 | MSW 作为 Mock 基础设施 | 模拟真实网络调用 |
| ADR-008 | 渐进式公共组件抽象 | 避免过度设计 |
| ADR-009 | 自动化架构依赖约束 | 防止 Agent 破坏架构边界 |
| ADR-010 | Agent-neutral Harness | Claude Code、Codex 共享工程资产 |
| ADR-011 | 整数最小货币单位 | 避免金额精度问题 |
| ADR-012 | 单仓库、单应用 | 控制面试项目工程复杂度 |

### ADR-001 示例：为什么选择 Vite 而不是 Next.js？

| 比较维度 | Vite SPA | Next.js |
|---|---|---|
| SSR | 不需要 | 支持，但本项目不需要 |
| SEO | 内部后台不关注 | 更适合公开内容站点 |
| 部署复杂度 | 较低 | 取决于运行模式 |
| Agent 上下文复杂度 | 较低 | 涉及更多运行时概念 |
| 业务适配程度 | 高 | 可以实现，但没有明显收益 |

**最终决策：采用 Vite SPA。** 选择不是因为 Next.js 不好，而是因为 SaaS Hub 的业务特点不需要它提供的额外能力。这也是面试时应该体现的架构判断力：技术选型是解决业务问题，而不是最大化技术先进性。

# 七、前端应用架构详细设计

## 7.1 整体应用架构

```mermaid
flowchart TD
 A[Application Layer：应用入口、Router、Providers、Admin Layout] --> F[Feature Layer]
 F --> C[Customers：Pages、Components、Hooks、Model、API]
 F --> P[Plans：Pages、Components、Hooks、Model、API]
 F --> S[Subscriptions V1.1：Pages、Components、Hooks、Model、API]
 C --> SH[Shared Layer]
 P --> SH
 S --> SH
 SH --> SC[Shared Components：DataTable / FormModal]
 SH --> HH[Shared Hooks：URL Query / Common UI]
 SH --> SA[Shared API：HTTP Client / API Error]
 SH --> SL[Shared Lib：Date / Currency / Validation]
 SH --> E[External Infrastructure：React、Ant Design、Query Client、Browser APIs]
 SA --> CT[API Contract：OpenAPI / Types]
 SA --> M[Mock Runtime：MSW / Data Store]
```

API Contract 是协议边界；Mock 是独立的运行时模拟环境，不属于业务 UI 层。

核心架构思想是 Feature-based Architecture + Layered Dependency Constraints。与传统按照文件类型划分整个项目的方式相比，Feature-based Architecture 将同一个业务领域的页面、组件、数据请求和模型放在同一个目录中。对于 Agent 而言，这样也能够减少不必要的全仓库搜索，降低任务上下文的范围。

## 7.2 项目源码目录设计

以下仅为目标目录结构，不是代码实现。

```text
saas-hub/
├── src/
│   ├── app/
│   │   ├── router/
│   │   ├── providers/
│   │   ├── layouts/
│   │   ├── config/
│   │   └── styles/
│   │
│   ├── features/
│   │   ├── customers/
│   │   │   ├── pages/
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   ├── api/
│   │   │   ├── model/
│   │   │   ├── utils/
│   │   │   ├── tests/
│   │   │   └── index.ts
│   │   │
│   │   └── plans/
│   │       ├── pages/
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── api/
│   │       ├── model/
│   │       ├── utils/
│   │       ├── tests/
│   │       └── index.ts
│   │
│   ├── shared/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   ├── lib/
│   │   ├── types/
│   │   └── constants/
│   │
│   └── mocks/
│       ├── handlers/
│       ├── repositories/
│       ├── fixtures/
│       ├── scenarios/
│       ├── browser.ts
│       └── server.ts
│
├── contracts/
│   ├── openapi.yaml
│   └── generated/
│
├── docs/
├── specs/
├── harness/
├── tests/
└── ...
```

不要求每一个 Feature 都创建上述全部子目录。没有实际内容的目录不需要提前创建。

## 7.3 Feature 内部模块划分

以 Customers Feature 为例：

| 内部模块 | 职责 | 不应该负责 |
|---|---|---|
| pages | 业务页面组装 | 直接实现 HTTP 请求 |
| components | 领域业务组件 | 直接操作其他领域数据 |
| hooks | 查询、Mutation、交互编排 | 复杂纯领域计算 |
| api | 客户接口调用 | 页面及弹窗逻辑 |
| model | 类型、Schema、状态规则 | React UI |
| utils | 纯函数及数据转换 | 副作用和网络请求 |
| tests | 当前领域测试 | 无关模块测试 |
| index.ts | Feature Public API | 暴露全部内部实现 |

### 单个业务模块目标结构

```text
features/customers/
├── pages/
│   └── CustomersPage
├── components/
│   ├── CustomerTable
│   ├── CustomerSearchForm
│   ├── CustomerForm
│   ├── CustomerFormDialog
│   └── CustomerDetailDrawer
├── hooks/
│   ├── useCustomersQuery
│   ├── useCustomerQuery
│   ├── useCreateCustomer
│   ├── useUpdateCustomer
│   └── useDeleteCustomer
├── api/
│   └── customers.api
├── model/
│   ├── customer.types
│   ├── customer.schema
│   ├── customer.rules
│   └── customer.query-keys
└── index
```

这些是候选模块和职责定义，不代表必须机械地拆分为这么多文件。对于简单的 Hooks，可以合理合并。拆分的依据是职责、复杂度和变化原因，而不是统一规定每个函数都必须放在一个独立文件中。

## 7.4 架构依赖方向

```mermaid
flowchart TD
 A[App] --> C[Customers]
 A --> P[Plans]
 C --> S[Shared]
 P --> S
 S --> L[External Libraries]
 C -. 禁止直接依赖内部实现 .- P
 S -. 禁止反向依赖 .- A
```

实线为允许依赖，虚线为禁止依赖。

### 架构约束清单

| 规则编号 | 约束 | 后续执行机制 |
|---|---|---|
| ARCH-001 | Shared 不得依赖 Features 或 App | ESLint |
| ARCH-002 | Features 不得依赖 App | ESLint |
| ARCH-003 | Feature 不得直接引用其他 Feature 内部实现 | ESLint |
| ARCH-004 | 跨模块依赖必须经过公开接口并经过设计评审 | ESLint + Review |
| ARCH-005 | 禁止循环依赖 | 依赖分析工具 |
| ARCH-006 | 页面不得直接调用 fetch | ESLint / Review |
| ARCH-007 | API 请求必须通过统一 Client | ESLint / Review |
| ARCH-008 | 生产业务代码不得直接依赖 Mock 数据 | ESLint |
| ARCH-009 | 自动生成的 API 类型不得手工修改 | CI |
| ARCH-010 | 领域纯逻辑不得依赖 React | ESLint / Review |

订阅模块在未来可以通过 Customers 和 Plans 的公开 API 查询客户及套餐选项，但不能直接访问其页面组件、私有状态和内部缓存实现。这份约束清单就是未来 Harness Guardrails 的初始设计依据。

## 7.5 业务数据流架构

```mermaid
flowchart TD
 A[Page / Business Component：用户操作、页面渲染] --> H[Feature Hook：业务操作编排、查询参数]
 H --> Q[TanStack Query：Query / Mutation / Cache]
 Q --> F[Feature API：具体业务接口、DTO 转换]
 F --> C[Shared HTTP Client：HTTP / Headers / Error Normalization]
 C --> N[Network Boundary：真实 HTTP 请求语义]
 N --> M[Mock API：MSW Handler / Repository]
 N --> B[Real Backend：Future Integration]
```

业务模块不需要感知当前请求由 MSW 处理还是真实后端处理。

# 八、状态管理架构设计

这是 React 中后台项目最容易出现架构混乱的地方，也是 AI 生成代码容易重复制造问题的地方。不能简单地告诉 Agent：项目使用 Zustand，所以所有状态都使用 Zustand。应该首先明确状态的性质、所有权、生命周期和共享范围。

## 8.1 状态分类与技术选型

| 状态分类 | 示例 | 工具 |
|---|---|---|
| Server State | 客户列表、套餐列表、实体详情 | TanStack Query |
| URL State | 页码、关键词、筛选、排序 | React Router |
| Form State | 字段值、校验、Dirty 状态 | Ant Design Form |
| Local UI State | 弹窗、Drawer、当前编辑对象 ID | React useState |
| Global Client State | 侧边栏、主题、全局用户偏好 | Zustand / Context（按需） |
| Derived State | 按钮可用性、状态标签、计算结果 | Render-time Computation |

React 官方文档强调，应避免冗余、重复及相互矛盾的状态；TanStack Query 则通过 Query Key 和缓存失效机制管理服务端数据。React Router 可以使用 URL Search Params 表达可导航的页面状态。

## 8.2 具体业务状态归属

| 状态 | 所有者 |
|---|---|
| 客户列表数据 | TanStack Query |
| 客户详情数据 | TanStack Query |
| 套餐列表数据 | TanStack Query |
| 列表请求 Loading | TanStack Query |
| 列表请求 Error | TanStack Query |
| 创建请求 Pending | Mutation |
| 当前页码 | URL Search Params |
| 当前筛选状态 | URL Search Params |
| 已提交搜索关键词 | URL Search Params |
| 正在输入的搜索关键词 | SearchForm |
| 新增弹窗是否打开 | 页面局部状态 |
| 当前编辑客户 ID | 页面局部状态 |
| 客户表单字段值 | Ant Design Form |
| 表单校验错误 | Ant Design Form |
| 套餐能否删除 | 领域规则计算 |
| 侧边栏是否折叠 | Layout State，必要时 Zustand |
| 全局主题 | Context 或 Zustand |

## 8.3 状态选择决策树

```mermaid
flowchart TD
 A{状态是否来自服务端？} -- 是 --> Q[TanStack Query]
 A -- 否 --> B{是否需要 URL 分享或刷新恢复？}
 B -- 是 --> U[URL Search Params]
 B -- 否 --> C{是否属于表单输入与验证？}
 C -- 是 --> F[Ant Design Form]
 C -- 否 --> D{是否能够通过现有数据计算？}
 D -- 是 --> R[直接计算，不新增状态]
 D -- 否 --> E{是否需要跨多个独立组件共享？}
 E -- 是 --> S[Context / Zustand]
 E -- 否 --> L[React Local State：优先保持状态局部化]
```

### 关于 Zustand 的最终决定

MVP 不强制引入 Zustand。当跨页面的客户端状态出现明确需求时，再引入 Zustand Store。如果只是为了证明自己掌握 Zustand，而把客户列表、接口 Loading、表单字段全部存进 Store，会增加状态同步成本，并削弱 TanStack Query 的价值。

## 8.4 Query Key 设计规范

| 查询场景 | Query Key 逻辑结构 |
|---|---|
| 所有客户相关查询 | customers |
| 客户列表 | customers / list / queryParams |
| 客户详情 | customers / detail / customerId |
| 所有套餐相关查询 | plans |
| 套餐列表 | plans / list / queryParams |
| 套餐详情 | plans / detail / planId |
| 可用套餐选项 | plans / options / published |

每个领域维护自己的 Query Key Factory。不允许在不同组件中随意拼接 Query Key，也不能遗漏会影响查询结果的筛选参数。

## 8.5 Mutation 与缓存一致性策略

本项目采用 **Pessimistic Update（等待服务端确认后更新 UI）**，不默认使用乐观更新。

```mermaid
sequenceDiagram
 participant U as User / UI
 participant M as Mutation
 participant A as Mock / API
 participant Q as Query Cache
 U->>M: 提交表单
 M->>A: 发送请求
 A-->>M: 成功响应
 M->>Q: Invalidate Query
 Q->>A: 重新查询
 A-->>Q: 最新数据
 M-->>U: 反馈结果
```

创建或编辑成功后，触发相应列表和详情缓存的刷新。刷新失败与写入失败需要区别处理。

| 业务操作 | 缓存策略 |
|---|---|
| 创建客户 | 失效客户列表查询 |
| 编辑客户 | 更新或失效客户详情、客户列表 |
| 删除客户 | 清理对应详情缓存、失效客户列表 |
| 启用或停用客户 | 失效详情、列表及相关选项 |
| 发布套餐 | 失效套餐详情、列表及可用套餐选项 |
| 归档套餐 | 失效套餐详情、列表及可用套餐选项 |

如果删除的是当前页最后一条记录，需要根据最新总条数调整有效页码并重新查询。

## 8.6 React 状态与 Hooks 约束

| 规则编号 | 规范 |
|---|---|
| STATE-001 | 禁止将 Query 数据重复复制到 Zustand |
| STATE-002 | 禁止将表单完整字段值复制到全局 Store |
| STATE-003 | 派生数据优先计算，不通过 Effect 同步 |
| STATE-004 | URL 管理已提交的列表查询参数 |
| STATE-005 | 不使用 Effect 处理可以直接由用户事件处理的操作 |
| STATE-006 | 不提前使用 useMemo、useCallback 进行无依据的优化 |
| STATE-007 | 自定义 Hooks 必须具有明确的可复用职责 |
| STATE-008 | 复杂纯业务逻辑从 Hooks 中提取为纯函数 |
| STATE-009 | Mutation 执行期间防止重复提交 |
| STATE-010 | 状态应尽可能接近其使用位置 |

这些不是全部 React 最佳实践，而是 SaaS Hub 最应该优先落实的状态管理约束。

# 九、API Contract 与前后端协作设计

## 9.1 API 设计原则

本项目采用 RESTful API + OpenAPI Contract First。API Contract 是前端、Mock 和未来真实后端之间的唯一协议基准。

```mermaid
flowchart TD
 C[OpenAPI Contract：Paths、Schemas、Parameters、Responses、Errors] --> F[Frontend：类型生成 / API Client]
 C --> M[Mock：Handlers / Business Rules]
 C --> B[Backend：未来实现 / Contract Tests]
 F --> V[Contract Validation：请求参数校验、响应结构校验、类型一致性检查]
 M --> V
 B --> V
```

## 9.2 通用 API 规范

| 项目 | 规范 |
|---|---|
| Base Path | `/api/v1` |
| 数据格式 | JSON |
| 字段命名 | camelCase |
| 资源标识 | UUID |
| 时间格式 | ISO 8601，UTC |
| 分页模式 | Page-based Pagination |
| 页码起点 | 1 |
| 默认 pageSize | 20 |
| 最大 pageSize | 100 |
| 排序方向 | asc / desc |
| 金额 | 整数最小货币单位 |
| 错误处理 | HTTP Status + 结构化错误响应 |
| API 版本 | URL Versioning |

HTTP 状态码表达请求结果，不设计所有接口都返回 HTTP 200，再通过业务字段判断成功失败的模式。

## 9.3 客户管理 API

| Method | Endpoint | 功能 | 成功状态码 |
|---|---|---|---:|
| GET | /customers | 获取客户列表 | 200 |
| GET | /customers/:id | 获取客户详情 | 200 |
| POST | /customers | 创建客户 | 201 |
| PATCH | /customers/:id | 修改客户信息 | 200 |
| PATCH | /customers/:id/status | 修改客户状态 | 200 |
| DELETE | /customers/:id | 删除客户 | 204 |

完整路径统一添加 `/api/v1` 前缀。

### 客户列表查询参数

| 参数 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| page | integer | 1 | 页码 |
| pageSize | integer | 20 | 每页数量 |
| keyword | string | 无 | 企业名称搜索 |
| status | enum | 无 | 客户状态 |
| sortBy | enum | createdAt | 排序字段 |
| sortOrder | enum | desc | 排序方向 |

在 MVP 中，客户关键词搜索仅支持企业名称，不默认搜索邮箱。后续增加邮箱搜索时，作为正式增量需求进入 Spec 流程，而不是提前实现。

### 创建与编辑 DTO 的差异

| 字段 | CreateCustomerRequest | UpdateCustomerRequest | CustomerResponse |
|---|:---:|:---:|:---:|
| id | | | ✓ |
| name | 必填 | 可选 | ✓ |
| contactName | 必填 | 可选 | ✓ |
| email | 必填 | 可选 | ✓ |
| phone | 可选 | 可选 | ✓ |
| remark | 可选 | 可选 | ✓ |
| status | 可选 | | ✓ |
| createdAt | | | ✓ |
| updatedAt | | | ✓ |

编辑基础信息和修改客户状态是两种不同的业务操作，因此使用不同的接口。

## 9.4 套餐管理 API

| Method | Endpoint | 功能 | 成功状态码 |
|---|---|---|---:|
| GET | /plans | 获取套餐列表 | 200 |
| GET | /plans/:id | 获取套餐详情 | 200 |
| POST | /plans | 创建套餐 | 201 |
| PATCH | /plans/:id | 编辑套餐 | 200 |
| POST | /plans/:id/publish | 发布套餐 | 200 |
| POST | /plans/:id/archive | 归档套餐 | 200 |
| DELETE | /plans/:id | 删除套餐 | 204 |

套餐发布和归档属于具有明确业务含义的领域操作。采用单独的 Command Endpoint，而不是允许客户端自由修改任意 status 字段。这样能够让状态迁移约束更加明确。

## 9.5 分页响应数据模型

| 字段 | 类型 | 说明 |
|---|---|---|
| items | Entity[] | 当前页数据 |
| total | integer | 满足查询条件的数据总量 |
| page | integer | 当前页码 |
| pageSize | integer | 每页数量 |

不在响应中重复存储可以直接计算的 totalPages。

$$
totalPages=\left\lceil\frac{total}{pageSize}\right\rceil
$$

## 9.6 API 错误模型

| 字段 | 类型 | 用途 |
|---|---|---|
| code | string | 稳定的机器可识别错误码 |
| message | string | 错误说明 |
| fieldErrors | array / optional | 字段级校验错误 |
| requestId | string / optional | 请求追踪标识 |

### 错误码定义

| HTTP Status | Error Code | 业务场景 |
|---:|---|---|
| 400 | VALIDATION_ERROR | 字段格式或参数错误 |
| 404 | CUSTOMER_NOT_FOUND | 客户不存在 |
| 404 | PLAN_NOT_FOUND | 套餐不存在 |
| 409 | CUSTOMER_EMAIL_DUPLICATED | 客户邮箱重复 |
| 409 | CUSTOMER_HAS_SUBSCRIPTIONS | 客户存在订阅记录 |
| 409 | PLAN_HAS_SUBSCRIPTIONS | 套餐存在订阅记录 |
| 409 | PLAN_INVALID_TRANSITION | 套餐状态迁移非法 |
| 409 | PLAN_DELETE_FORBIDDEN | 已发布套餐不允许删除 |
| 409 | PLAN_UPDATE_FORBIDDEN | 已归档套餐不可编辑 |
| 409 | PLAN_BILLING_CYCLE_LOCKED | 已发布套餐计费周期不可修改 |
| 500 | INTERNAL_ERROR | 服务端异常 |
| 无 HTTP 响应 | NETWORK_ERROR | 网络连接异常 |

其中，订阅关联相关错误码在 V1.1 才需要实现。前端应根据稳定错误码映射提示信息，而不是通过匹配服务端 message 文本来决定业务行为。

## 9.7 类型体系设计

```mermaid
flowchart TD
 A[OpenAPI Schema：接口协议唯一来源] --> B[Generated API DTO：自动生成的请求、响应类型]
 B --> C[Domain Model：业务语义、状态规则、纯函数]
 C --> D[View Model / Form Model：表格展示、表单输入、UI 所需数据]
```

这里需要避免两种极端：第一种是整个项目所有地方都直接使用 API DTO，导致接口数据结构和 UI 强耦合。第二种是为了体现分层，为每个完全相同的数据结构重复定义 DTO、Entity、ViewModel、FormModel。

本项目采用渐进式转换：

- API DTO 与领域数据结构一致时，直接复用生成类型。
- 当业务语义、数据格式发生差异时，引入显式转换。
- 金额输入属于典型需要转换的场景：表单使用十进制输入，API 使用整数最小货币单位。
- 自动生成类型不能替代运行时数据校验。

# 十、Mock 基础设施架构设计

## 10.1 Mock 不是 Fixtures

很多 AI 生成的中后台项目，会在页面组件内部直接定义一组数组，然后通过本地状态模拟增删改查。这种方式虽然能够快速实现页面，但无法真正验证前后端协作、请求异常、缓存一致性、业务约束和真实 API 切换能力。

因此本项目采用 MSW。MSW 支持在浏览器及 Node.js 环境中模拟网络接口，使开发环境和自动化测试能够复用接口模拟定义。

## 10.2 Mock 内部架构

```mermaid
flowchart TD
 A[Browser / Test Runtime：真实 API Client 发起 HTTP 请求] --> B[MSW Handler：路由匹配、参数解析、响应生成]
 B --> C[Mock Business Service：字段校验、业务规则、状态迁移]
 C --> D[Mock Repository：查询、插入、更新、删除]
 D --> E[Data Store：Memory / LocalStorage / Seed Fixtures]
```

Mock 模拟独立服务端行为。即使前端遗漏某个校验，Mock 也应该返回正确的业务错误。

## 10.3 Mock 数据初始化

建议初始数据规模如下。

| 领域数据 | 数量 | 目的 |
|---|---:|---|
| ACTIVE 客户 | 24 | 验证分页及正常操作 |
| INACTIVE 客户 | 6 | 验证状态筛选 |
| DRAFT 套餐 | 2 | 验证编辑、发布、删除 |
| PUBLISHED 套餐 | 3 | 验证已发布规则 |
| ARCHIVED 套餐 | 1 | 验证归档限制 |
| 订阅记录 | 0 | MVP 不实现订阅 |

所有 Seed 数据应为虚构数据，使用稳定 ID 和确定性的时间字段，方便自动化测试引用。

## 10.4 Mock 场景设计

| 场景编号 | 场景 | 验证目标 |
|---|---|---|
| MOCK-001 | 正常查询 | 列表及分页 |
| MOCK-002 | 空数据 | Empty State |
| MOCK-003 | 固定请求延迟 | Loading State |
| MOCK-004 | 服务端异常 | Error State |
| MOCK-005 | 邮箱重复 | 表单业务错误 |
| MOCK-006 | 非法状态迁移 | 领域规则 |
| MOCK-007 | 资源不存在 | 404 处理 |
| MOCK-008 | 网络异常 | 重试能力 |
| MOCK-009 | 删除最后一页最后一条数据 | 分页修正 |
| MOCK-010 | 数据重置 | 测试可重复性 |

不建议默认随机制造请求失败，否则会导致演示和自动化测试结果不稳定。异常场景应该能够通过明确的测试设置触发。

## 10.5 不同环境下的 Mock 策略

| 环境 | 数据策略 |
|---|---|
| 本地开发 | MSW + 可持久化数据 |
| 在线演示 | MSW + LocalStorage |
| 单元测试 | 纯函数及独立测试数据 |
| 组件集成测试 | MSW + 隔离内存数据 |
| E2E 测试 | MSW + 独立浏览器上下文、固定 Seed |
| 未来生产环境 | 关闭 Mock，接入真实 API |

项目需要提供明确的数据重置能力，使面试官可以恢复到初始演示状态。

# 十一、公共组件体系详细设计

公共组件复用是面试题明确提出的要求。但公共组件设计不能只关注组件能否被复用，还需要考虑：

- 组件是否具有稳定职责。
- 是否降低了业务开发成本。
- 是否产生了业务耦合。
- 是否容易测试。
- 是否能被 Agent 正确发现和使用。

## 11.1 组件体系分层

```mermaid
flowchart TD
 L3[L3 Feature Components：CustomerForm、CustomerTable、PlanForm、PlanTable] --> L2[L2 Shared Pattern Components：DataTable、FormModal、SearchForm、StatusTag、ConfirmDialog、ErrorState]
 L2 --> L1[L1 UI Primitives：Ant Design Table、Form、Input、Select、Modal、Button]
```

不要重新实现 Ant Design 已经提供的基础能力。只有当项目需要统一交互行为、默认配置或者工程约束时，才增加一层公共组件封装。

## 11.2 公共组件资产清单

| 组件 | 职责 | 优先级 |
|---|---|---|
| AdminLayout | 后台应用布局 | P0 |
| PageHeader | 页面标题及主要操作 | P0 |
| DataTable | 通用数据表格模式 | P0 |
| SearchForm | 查询表单容器 | P0 |
| FormModal | 通用表单弹窗及提交生命周期 | P0 |
| StatusTag | 状态映射及统一展示 | P0 |
| ConfirmDialog | 危险操作确认 | P0 |
| ErrorState | 错误及重试 | P0 |
| DetailDrawer | 实体详情容器 | P1 |
| EmptyState | 统一空状态 | P1 |

## 11.3 DataTable 组件设计

DataTable 是本项目最重要的复用资产之一。

### 职责设计

| 应该负责 | 不应该负责 |
|---|---|
| 表格基础布局 | 请求客户列表 API |
| 分页展示 | 管理业务 Query Key |
| Loading 展示 | 判断套餐是否能够删除 |
| 空状态处理 | 处理客户状态迁移 |
| 统一 rowKey 约定 | 控制全局业务状态 |
| 排序及分页事件 | 决定具体业务字段 |
| 错误及重试入口 | 自行维护服务端数据缓存 |

### 组件接口规格

仅定义设计层面的输入输出，不编写组件代码。

| 输入属性 | 职责 |
|---|---|
| columns | 业务模块提供的列配置 |
| rows | 当前列表数据 |
| rowKey | 实体唯一标识 |
| loading | 首次加载状态 |
| refreshing | 后台刷新状态 |
| error | 查询错误 |
| pagination | 当前页码、每页数量、总量 |
| onPageChange | 分页变化回调 |
| onSortChange | 排序变化回调 |
| onRetry | 请求重试回调 |
| emptyDescription | 空状态提示 |

### DataTable 复用关系

```mermaid
flowchart TD
 C[CustomerTable：企业名称、联系人、邮箱、客户状态、业务操作] --> D[Shared DataTable：Pagination、Loading、Empty、Error、Sorting]
 P[PlanTable：套餐名称、价格、计费周期、套餐状态、业务操作] --> D
 D --> A[Ant Design Table]
```

DataTable 应该是受控组件，查询参数和业务数据由 Feature 提供。这样后续新增订阅管理模块时，只需要定义新的业务列及领域操作，而不需要重复实现表格生命周期。

## 11.4 FormModal 组件设计

表单复用采用 **Form Shell + Domain Fields（公共表单容器 + 领域字段）** 模式。

```text
┌───────────────────────────────────────────────────┐
│ FormModal · Public Shell                          │
├───────────────────────────────────────────────────┤
│ Form Title                                      × │
│ ┌────────────────────┐ ┌────────────────────────┐ │
│ │ CustomerForm       │ │ PlanForm               │ │
│ │ 企业名称           │ │ 套餐名称               │ │
│ │ 联系人             │ │ 套餐价格               │ │
│ │ 联系邮箱           │ │ 计费周期               │ │
│ │ 客户状态           │ │ 套餐权益               │ │
│ └────────────────────┘ └────────────────────────┘ │
│ 根据当前业务渲染其中一套领域字段，而非同时展示。  │
│                                  [取消] [提交]   │
└───────────────────────────────────────────────────┘
```

公共容器负责通用交互行为，领域表单负责字段和业务验证。

### FormModal 需要统一的行为

| 行为 | 设计要求 |
|---|---|
| 打开 | 根据当前任务初始化数据 |
| 关闭 | 未保存修改时提示确认 |
| 提交 | 先执行字段验证 |
| 请求中 | 禁止重复提交 |
| 提交成功 | 关闭弹窗、更新业务数据 |
| 提交失败 | 保留字段值并提示错误 |
| 字段错误 | 支持服务端字段级错误 |
| 再次打开 | 不保留上一实体的编辑状态 |

公共组件不应直接调用某个具体领域的 Mutation，而是由业务模块传入提交行为和提交状态。

## 11.5 SearchForm 组件设计

SearchForm 负责统一查询表单的布局、搜索和重置按钮，但不负责具体查询字段。客户模块提供企业名称、客户状态等字段；套餐模块提供套餐名称、套餐状态及计费周期等字段。查询提交时，将有效参数同步到 URL，并重置页码为 1。

## 11.6 组件抽象原则

这次不建设万能 CRUD Engine，不建设低代码 JSON Schema 渲染器，不建设全自动页面生成平台。

| 原则 | 含义 |
|---|---|
| Composition First | 优先组件组合 |
| Domain Independence | 公共组件不依赖具体业务 |
| Controlled Interfaces | 关键状态由调用方管理 |
| Explicit over Implicit | 明确输入输出，减少隐藏行为 |
| Progressive Abstraction | 从真实复用场景中提炼抽象 |
| Minimal Wrapper | 不无意义包装整个 UI 组件库 |
| Testable Behavior | 公共行为可独立测试 |

第一版公共组件在客户模块中形成候选实现，在套餐模块开发中验证其抽象是否合理。

# 十二、工程质量基线设计（Quality Baseline）

这一部分虽然属于后续 Harness Engineering 的核心建设内容，但质量标准必须在 Phase 0 就进行定义。否则 Agent 只能通过「功能是否能够运行」来判断任务完成，而无法理解项目真正的质量要求。

## 12.1 软件质量模型

```mermaid
flowchart TD
 Q[Engineering Quality] --- C[功能正确性 Correctness]
 Q --- M[可维护性 Maintainability]
 Q --- T[可测试性 Testability]
 Q --- A[架构一致性 Architecture]
 Q --- R[可复用性 Reusability]
 Q --- B[健壮性 Reliability]
```

| 质量维度 | 衡量标准 |
|---|---|
| 功能正确性 | 所有 P0 业务验收条件通过 |
| 可维护性 | 职责明确、类型安全、命名清晰 |
| 可测试性 | 核心业务规则可以独立验证 |
| 架构一致性 | 不存在非法依赖及架构违规 |
| 可复用性 | 两个模块真实复用公共表格和表单 |
| 健壮性 | 正确处理请求失败、非法操作及边界场景 |
| 安全性 | 无敏感凭证泄露、不执行不可信内容 |
| 可访问性 | 表单标签、键盘交互、焦点行为及状态提示可用 |

## 12.2 TypeScript 规范基线

| 编号 | 规范 |
|---|---|
| TS-001 | 开启 TypeScript strict 模式 |
| TS-002 | 禁止无合理依据使用 any |
| TS-003 | 外部不确定数据使用 unknown，并进行类型收窄 |
| TS-004 | 禁止通过类型断言掩盖真实类型错误 |
| TS-005 | API 类型通过统一契约生成 |
| TS-006 | 领域状态使用明确的联合类型或枚举 |
| TS-007 | 对重要状态分支进行穷尽性检查 |
| TS-008 | 类型定义与使用领域保持合理内聚 |
| TS-009 | 不使用 ts-ignore 随意绕过类型检查 |
| TS-010 | 边界数据必须考虑运行时校验 |

## 12.3 React 组件规范基线

| 编号 | 规范 |
|---|---|
| REACT-001 | 组件应具有明确的主要职责 |
| REACT-002 | 渲染过程保持纯净 |
| REACT-003 | 不在组件渲染过程中执行网络请求 |
| REACT-004 | 不直接修改 Props 和 State |
| REACT-005 | 遵循 Rules of Hooks |
| REACT-006 | Effect 用于与外部系统同步，而非任意业务编排 |
| REACT-007 | 复杂业务逻辑优先提取至纯函数或领域模块 |
| REACT-008 | 列表渲染使用稳定业务 ID 作为 Key |
| REACT-009 | 不无依据地使用 memo 及其他性能优化 |
| REACT-010 | 所有数据页面考虑 Loading、Empty、Error |
| REACT-011 | 不在组件内部声明需要保持身份稳定的子组件 |
| REACT-012 | 优先通过组合实现组件复用 |

这些约束后续需要分别映射到 ESLint、TypeScript、Review Skill、测试以及项目规范文档。

## 12.4 测试策略

采用分层测试策略，而不是为了增加测试数量而对所有组件进行机械式测试。

```text
                       /\
                      / E2E \
                     /_______\
                    / Integration \
                   / Feature / API \
                  /    Components   \
                 /____________________\
                /       Unit Tests     \
               / Domain Rules / Schema  \
              /      Pure Functions     \
             /____________________________\
```

优先覆盖业务行为和风险，测试金字塔仅作为组织思路，不机械要求固定测试比例。

### 单元测试

| 测试对象 | 重点 |
|---|---|
| Customer Schema | 邮箱格式、必填项、字符长度 |
| Customer Rules | 客户状态及删除条件 |
| Plan Schema | 金额范围、权益字段 |
| Plan Rules | 合法和非法状态迁移 |
| Currency Formatter | 金额格式化、整数转换 |
| Pagination Utilities | 页码范围和边界 |
| Query Parameter Parser | URL 参数合法性 |

### 组件及集成测试

| 测试对象 | 重点 |
|---|---|
| DataTable | 数据、分页、空状态、异常状态 |
| FormModal | 初始化、提交、取消、失败处理 |
| CustomerForm | 字段验证及服务端错误 |
| PlanForm | 金额输入及状态限制 |
| Customers Feature | 查询与 CRUD 协作 |
| Plans Feature | 查询、发布、归档及删除 |

### E2E 测试

| 编号 | 业务路径 |
|---|---|
| E2E-001 | 创建客户 → 搜索客户 → 编辑 → 删除 |
| E2E-002 | 创建重复邮箱客户 → 展示错误 → 修正后提交 |
| E2E-003 | 客户查询 → 分页 → 筛选 → URL 恢复 |
| E2E-004 | 创建套餐 → 编辑 → 发布 → 归档 |
| E2E-005 | 已发布套餐无法删除 |
| E2E-006 | 已归档套餐无法编辑或重新发布 |
| E2E-007 | 请求失败 → 重试 → 恢复正常 |
| E2E-008 | 删除当前页最后一条记录 → 页码修正 |
| E2E-009 | 页面重新加载后保留有效查询条件 |

## 12.5 自动化质量门禁

Phase 0 先定义这些门禁，Phase 1 开始逐步实现。

| Gate | 检查内容 | 阻塞合并 |
|---|---|:---:|
| GATE-001 | ESLint | ✓ |
| GATE-002 | TypeScript Check | ✓ |
| GATE-003 | Unit / Integration Tests | ✓ |
| GATE-004 | Production Build | ✓ |
| GATE-005 | Architecture Check | ✓ |
| GATE-006 | Contract Check | ✓ |
| GATE-007 | Critical E2E Tests | ✓ |
| GATE-008 | Harness Asset Consistency | ✓ |
| GATE-009 | Code Review | 人工审核 |

核心领域规则要求覆盖全部已定义的合法状态迁移、非法迁移和重要输入边界。不设置一个缺乏业务依据的全仓库 100% 测试覆盖率目标。

# 十三、功能验收规格（Acceptance Criteria）

功能验收标准不能只写成「完成客户管理功能」或「完成套餐 CRUD」。应该使用可测试的行为描述。建议采用 Given–When–Then 格式，让需求、业务规则、测试之间建立清晰关系。

## 13.1 客户管理验收规格

### AC-CUS-001：成功创建客户

- **Given**：当前邮箱未被其他客户使用，用户填写合法客户资料。
- **When**：用户点击确认创建。
- **Then**：客户创建成功，表单关闭，列表更新，显示成功反馈。
- 关联需求：CUS-005 / BR-CUS-001。

### AC-CUS-002：拒绝重复邮箱

- **Given**：系统中已存在相同邮箱的客户。
- **When**：用户使用该邮箱创建新客户。
- **Then**：接口返回 409；邮箱字段展示错误；表单数据保留。
- 关联需求：CUS-005 / BR-CUS-001。

### AC-CUS-003：编辑客户资料

- **Given**：目标客户存在，用户打开编辑表单。
- **When**：修改合法字段并提交。
- **Then**：客户资料更新成功，列表及详情展示最新信息。
- 关联需求：CUS-006。

### AC-CUS-004：客户查询及分页

- **Given**：系统存在多页客户数据。
- **When**：用户输入企业名称并提交搜索。
- **Then**：页码重置为 1，列表只展示符合条件的数据，URL 同步查询参数。
- 关联需求：CUS-001 / CUS-002 / CUS-003。

### AC-CUS-005：确认删除客户

- **Given**：目标客户存在且满足删除条件。
- **When**：用户点击删除并确认。
- **Then**：客户被删除，列表刷新，必要时修正页码。
- 关联需求：CUS-007。

### AC-CUS-006：客户状态变更

- **Given**：客户当前处于 ACTIVE 状态。
- **When**：用户执行停用操作。
- **Then**：客户变为 INACTIVE，列表状态及操作入口同步更新。
- 关联需求：CUS-009 / BR-CUS-002。

## 13.2 套餐管理验收规格

### AC-PLN-001：创建草稿套餐

- **Given**：用户填写合法的套餐资料。
- **When**：提交新增套餐表单。
- **Then**：套餐创建成功，初始状态为 DRAFT。
- 关联需求：PLN-003 / BR-PLN-002。

### AC-PLN-002：发布套餐

- **Given**：套餐处于 DRAFT 状态。
- **When**：用户确认发布。
- **Then**：套餐变为 PUBLISHED，显示对应业务操作。
- 关联需求：PLN-007。

### AC-PLN-003：禁止删除已发布套餐

- **Given**：套餐处于 PUBLISHED 状态。
- **When**：尝试调用删除接口。
- **Then**：接口返回 409，套餐保持原有状态。前端不展示可执行的删除入口。
- 关联需求：PLN-005 / BR-PLN-004。

### AC-PLN-004：归档套餐

- **Given**：套餐处于 PUBLISHED 状态。
- **When**：用户确认归档。
- **Then**：套餐变为 ARCHIVED，不再允许编辑及发布。
- 关联需求：PLN-008 / BR-PLN-005。

### AC-PLN-005：禁止修改已发布套餐计费周期

- **Given**：套餐已经发布。
- **When**：尝试变更计费周期。
- **Then**：前端限制操作，直接接口调用也被拒绝。
- 关联需求：PLN-004 / BR-PLN-006。

### AC-PLN-006：金额精度正确

- **Given**：用户输入套餐价格 29.99 USD。
- **When**：提交套餐表单。
- **Then**：API 使用 2999 作为 priceMinor，列表正确展示 $29.99。
- 关联需求：PLN-003 / BR-PLN-001 / ADR-011。

## 13.3 通用交互验收

| 编号 | 验收条件 |
|---|---|
| AC-COM-001 | 两个业务模块使用同一套公共 DataTable |
| AC-COM-002 | 两个业务模块使用同一套公共 FormModal |
| AC-COM-003 | 首次查询展示合理加载状态 |
| AC-COM-004 | 无数据时展示 Empty State |
| AC-COM-005 | 查询失败时支持重试 |
| AC-COM-006 | Mutation 期间禁止重复提交 |
| AC-COM-007 | 提交失败后保留用户输入 |
| AC-COM-008 | 删除和归档等危险操作需要确认 |
| AC-COM-009 | 页面刷新后恢复有效查询条件 |
| AC-COM-010 | 弹窗关闭后焦点合理恢复 |

## 13.4 需求追踪矩阵（Traceability Matrix）

这是后续整个 Spec Engineering 的基础。

| Requirement | Business Rule | Acceptance | Test |
|---|---|---|---|
| CUS-005 创建客户 | BR-CUS-001 | AC-CUS-001/002 | E2E-001/002 |
| CUS-007 删除客户 | 删除条件 | AC-CUS-005 | E2E-001/008 |
| CUS-009 状态管理 | BR-CUS-002 | AC-CUS-006 | Customer Rules Test |
| PLN-003 创建套餐 | BR-PLN-001/002 | AC-PLN-001/006 | E2E-004 + Unit |
| PLN-005 删除套餐 | BR-PLN-004 | AC-PLN-003 | E2E-005 |
| PLN-007 发布套餐 | 状态迁移约束 | AC-PLN-002 | E2E-004 |
| PLN-008 归档套餐 | BR-PLN-005 | AC-PLN-004 | E2E-004/006 |
| PLN-004 编辑套餐 | BR-PLN-006 | AC-PLN-005 | Integration Test |

以上是重点需求的追踪矩阵示例。后续编写正式 Spec 时，需要补齐全部 P0 需求的追踪关系。

最终形成：

```mermaid
flowchart TD
 R[Requirement：PLN-005 删除套餐] --> B[Business Rule：BR-PLN-004 已发布套餐禁止删除]
 B --> A[Acceptance Criteria：AC-PLN-003 拒绝非法删除]
 A --> I[Implementation：UI Action + Plan Rules + Mock Handler]
 I --> T[Automated Test：E2E-005 + Domain Rule Test]
 T --> V[Verification Evidence：CI Report / Test Result]
```

这样 Agent 可以明确知道每一项功能为什么存在、应该如何实现，以及如何证明它满足要求。

# 十四、非功能需求与工程边界

## 14.1 非功能需求（NFR）

| 编号 | 分类 | 要求 |
|---|---|---|
| NFR-001 | 可运行性 | 全新环境可通过 README 启动 |
| NFR-002 | 可复现性 | 锁定依赖及运行时版本 |
| NFR-003 | 可维护性 | 遵循模块分层和依赖规则 |
| NFR-004 | 可测试性 | 核心业务规则可独立测试 |
| NFR-005 | 可扩展性 | 新增 CRUD 模块不需要重写基础架构 |
| NFR-006 | 兼容性 | 支持主流 Chromium 桌面浏览器 |
| NFR-007 | 可用性 | 建议支持 1024px 及以上桌面布局 |
| NFR-008 | 安全性 | 不提交密钥及真实客户信息 |
| NFR-009 | 性能 | 避免重复请求及无必要的全局渲染 |
| NFR-010 | 可观测性 | 保留必要请求错误和异常信息 |
| NFR-011 | Agent 兼容 | Claude Code、Codex 可读取共享工程资产 |
| NFR-012 | 前后端协作 | Mock 与真实 API 切换不修改业务组件 |

## 14.2 初始性能预算

本项目不是高并发交易系统，不需要直接引入复杂性能优化体系。但可以设置初始性能目标，在后续运行环境中验证。

| 指标 | 初始目标 |
|---|---|
| 本地开发启动 | 尽量控制在 5 秒以内 |
| 页面导航 | 非网络等待情况下，交互流畅 |
| Mock 默认延迟 | 200–400ms，固定可配置 |
| 生产构建 | 不存在构建错误 |
| 页面运行 | 无未处理 JavaScript 异常 |
| 列表处理能力 | 验证至少 1000 条 Mock 数据下的分页行为 |
| 网络请求 | 避免无必要的重复请求 |
| Bundle Size | 建立初始测量基线，监控后续增长 |

这些属于建议性性能预算，并不是已经测得的项目性能。正式性能验收需要固定硬件、浏览器、缓存和构建环境。

## 14.3 明确不建设的内容

| 暂不建设 | 原因 |
|---|---|
| Next.js SSR | 内部后台无对应需求 |
| 微前端 | 项目规模不足 |
| Monorepo | 当前只有一个应用 |
| 自研 UI 组件库 | Ant Design 足够 |
| 低代码表单引擎 | 过度抽象 |
| 真实认证服务 | 非面试核心要求 |
| 多租户数据隔离 | 超出 MVP 范围 |
| 完整 RBAC | 后续扩展 |
| 真实支付计费 | 业务复杂度过高 |
| 向量数据库与 RAG | 仓库文件检索已经足够 |
| 自研 Agent Runtime | 已有 Claude Code 和 Codex |
| 多 Agent 调度平台 | 项目级 Harness 不需要 |
| 企业级 AI Coding 工作台 | 当前任务是单项目验证 |

主动定义 Non-goals，是非常重要的架构能力。AI Agent 通常具备较强的扩展实现能力。如果没有明确范围，它可能会增加一些看似合理、实际上没有价值的功能。

# 十五、Phase 0 工程资产沉淀

前面完成的产品需求、领域模型、业务规则和架构决策，不能只保存在聊天窗口中。需要将这些内容转化为正式的 Repository Knowledge Assets，成为 Phase 1 工程初始化时的输入。

## 15.1 工程知识资产目录

建议最终形成以下文档结构：

```text
saas-hub/
├── docs/
│   ├── index.md
│   │
│   ├── product/
│   │   ├── overview.md
│   │   ├── prd.md
│   │   ├── scope.md
│   │   └── roadmap.md
│   │
│   ├── domain/
│   │   ├── glossary.md
│   │   ├── domain-model.md
│   │   ├── business-rules.md
│   │   ├── customer-domain.md
│   │   ├── plan-domain.md
│   │   └── subscription-domain.md
│   │
│   ├── architecture/
│   │   ├── overview.md
│   │   ├── frontend-architecture.md
│   │   ├── module-boundaries.md
│   │   ├── state-management.md
│   │   ├── data-flow.md
│   │   ├── api-design.md
│   │   ├── mock-architecture.md
│   │   └── adr/
│   │       ├── ADR-001-vite-spa.md
│   │       ├── ADR-002-feature-architecture.md
│   │       └── ...
│   │
│   ├── design/
│   │   ├── information-architecture.md
│   │   ├── page-patterns.md
│   │   └── wireframes.md
│   │
│   ├── components/
│   │   ├── overview.md
│   │   ├── data-table.md
│   │   ├── form-modal.md
│   │   └── search-form.md
│   │
│   └── engineering/
│       ├── coding-standards.md
│       ├── architecture-rules.md
│       ├── testing-strategy.md
│       ├── quality-gates.md
│       └── definition-of-done.md
│
├── specs/
│   ├── SPEC-001-customers/
│   │   ├── requirement.md
│   │   ├── spec.md
│   │   └── acceptance.md
│   │
│   └── SPEC-002-plans/
│       ├── requirement.md
│       ├── spec.md
│       └── acceptance.md
│
└── contracts/
    └── openapi.yaml
```

这是目标知识资产地图，不意味着第一天必须创建几十个独立文档。实际建设时可以先将相关内容合并，等信息规模增大后再拆分。对于 Agent 而言，准确的知识索引比大量零散文件更重要。

## 15.2 文档资产与 Harness 的映射关系

Phase 0 · Engineering Knowledge：传统软件工程的设计成果。

| 设计成果 | Harness 子系统 | 价值 |
|---|---|---|
| PRD / Domain Model | Context Engineering | 让 Agent 正确理解产品与业务 |
| Architecture / ADR | Instruction Engineering | 让 Agent 理解技术选择与架构约束 |
| Requirement / Acceptance | Spec Engineering | 让 Agent 获得明确任务与验收条件 |
| CRUD / Component Pattern | Skills Engineering | 让 Agent 复用成熟开发模式 |
| Contract / Test Strategy | Quality Engineering | 让 Agent 验证接口与功能正确性 |
| Quality Gates / DoD | Harness Guardrails | 将工程标准转化为可执行约束 |

这张映射实际上揭示了传统软件工程与 AI Coding 工程化之间的关系。Harness Engineering 并不是重新发明软件工程。它首先要求我们做好传统软件工程，再将过去依赖人类经验、口头沟通、个人理解的工程知识，转化为 Agent 可以理解并执行的环境。

## 15.3 知识资产的唯一真实来源

避免相同的规则在十几个文档中重复维护。

| 知识类型 | Canonical Source | 其他文件的处理方式 |
|---|---|---|
| 产品功能范围 | product/prd.md | 引用需求编号 |
| 领域业务规则 | domain/business-rules.md | 引用 BR 编号 |
| 架构决策 | architecture/adr/ | 引用 ADR 编号 |
| 架构约束 | engineering/architecture-rules.md | 指令中提供索引 |
| API 契约 | contracts/openapi.yaml | 类型及文档自动生成 |
| 功能验收 | specs/.../acceptance.md | 测试引用 AC 编号 |
| 组件规范 | docs/components/ | Skills 引用组件文档 |
| 完成标准 | engineering/definition-of-done.md | Workflow 引用 DoD |

后续 `AGENTS.md` 和 `CLAUDE.md` 主要提供工程知识导航和核心行为约束，而不是复制整个 PRD 和所有技术文档。

# 十六、Phase 0 任务完成标准

这一阶段的 Definition of Done 与后续代码交付的 Definition of Done 不同。Phase 0 关注设计是否明确、边界是否清晰，以及是否具备进入工程实施阶段的条件。

## Phase 0 设计验收清单（25/31）

已勾选项表示本次对话已提供相应设计内容，不代表已经创建仓库文件或完成技术验证。

### 产品需求（5/5）

- [x] 明确产品定位和目标用户
- [x] 确定 MVP 与未来功能边界
- [x] 定义客户管理功能规格
- [x] 定义套餐管理功能规格
- [x] 明确非目标范围

### 领域建模（5/5）

- [x] 完成核心领域实体定义
- [x] 完成实体关系设计
- [x] 完成客户生命周期状态机
- [x] 完成套餐生命周期状态机
- [x] 完成业务不变量编号

### 前端架构（5/5）

- [x] 确定技术栈及选型理由
- [x] 确定应用分层及 Feature 边界
- [x] 确定架构依赖约束
- [x] 确定状态管理策略
- [x] 确定公共组件设计

### 接口与协作（5/5）

- [x] 定义 REST API 接口清单
- [x] 定义请求响应及错误模型
- [x] 明确接口契约唯一来源
- [x] 完成 Mock 架构设计
- [x] 明确 Mock 与真实后端切换策略

### 质量及验收（5/5）

- [x] 定义工程质量标准
- [x] 定义测试分层策略
- [x] 定义质量门禁
- [x] 定义功能验收规格
- [x] 建立需求追踪矩阵初稿

### 设计资产正式交付（0/6）

- [ ] 正式生成并评审 PRD 文件
- [ ] 正式生成并评审领域知识文档
- [ ] 正式生成 ADR 及架构文档
- [ ] 补齐全部 P0 功能 Spec
- [ ] 编写并验证 OpenAPI 文件
- [ ] 建立知识索引并确认设计基线

# 十七、Phase 0 实际交付计划

从正式工程实施的角度，我建议将本阶段设计成果进一步收敛为九个核心交付物，而不是一开始就维护几十份文档。

| 编号 | 交付物 | 包含内容 |
|---|---|---|
| DEL-001 | Product PRD | 产品定位、功能需求、范围 |
| DEL-002 | Domain Design | 实体、关系、业务规则、状态机 |
| DEL-003 | UI Design Specification | 页面原型、交互规则 |
| DEL-004 | Frontend Architecture | 技术选型、分层、依赖、数据流 |
| DEL-005 | ADR Collection | 核心技术决策及理由 |
| DEL-006 | Component Design | 公共组件职责和接口规格 |
| DEL-007 | API & Mock Design | API Contract、Mock 架构 |
| DEL-008 | Engineering Standards | 编码规范、测试、质量门禁 |
| DEL-009 | Feature Specifications | 客户、套餐 Spec 及验收条件 |

## 17.1 交付物建设依赖关系

```mermaid
flowchart TD
 P[Product PRD DEL-001] --> D[Domain Design DEL-002]
 P --> A[Frontend Architecture DEL-004 / 005]
 D --> U[UI Design DEL-003]
 D --> M[API & Mock DEL-007]
 A --> M
 A --> C[Components DEL-006]
 U --> F[Feature Specs DEL-009]
 M --> F
 C --> Q[Quality Standards DEL-008]
 F --> E[Engineering Baseline Phase 0 Exit]
 Q --> E
```

## 17.2 建议实施顺序

| 步骤 | 实施工作 | 产出 |
|---|---|---|
| Step 0.1 | 确认产品与业务范围 | PRD |
| Step 0.2 | 确认领域模型及业务规则 | Domain Design |
| Step 0.3 | 确认页面规格 | UI Specification |
| Step 0.4 | 确认技术选型和应用分层 | Architecture + ADR |
| Step 0.5 | 确认组件与状态架构 | Component Design |
| Step 0.6 | 确认 API 契约 | OpenAPI Design |
| Step 0.7 | 确认质量与测试标准 | Quality Baseline |
| Step 0.8 | 补齐模块规格及验收条件 | Feature Specs |
| Step 0.9 | 正式生成工程文档并评审 | Phase 0 Baseline |

# 十八、Phase 0 与 Phase 1 的衔接

到目前为止，我们主要完成了 SaaS Hub 的传统软件工程设计。接下来进入 Phase 1 时，才正式开始将这些设计资产注入 Agent 的工程环境。

```mermaid
flowchart TD
 P0[Phase 0 · Engineering Design：Product PRD、Domain Model、Architecture、API Design、Component Design、Acceptance Criteria] --> P1[Phase 1 · Project Foundation：React + Vite Project、Repository Structure、AGENTS.md / CLAUDE.md、Context Index、ESLint / TypeScript、CI / Verify Commands]
 P1 --> P2[Phase 2 · Contract & Mock：OpenAPI、API Client、MSW、契约验证]
 P2 --> P3[Phase 3 · First AI-driven Feature：由 Claude Code 在受约束工程环境中完成客户模块]
```

Phase 1 的关键不是直接让 Claude Code 或 Codex 实现两个 CRUD 模块。而是先建设一个能够约束未来所有业务实现的 Project Foundation。

| 建设任务 | 目标 |
|---|---|
| 初始化仓库 | 建立可复现的运行环境 |
| 初始化 React 工程 | 建立最小可运行应用 |
| 建立模块目录 | 落地架构设计 |
| 建立技术规范 | 落地代码质量约束 |
| 建立知识库 | 导入 Phase 0 设计资产 |
| 建立 AGENTS.md | Codex 项目指令入口 |
| 建立 CLAUDE.md | Claude Code 项目指令入口 |
| 建立 Spec 模板 | 统一需求交付形式 |
| 建立验证命令 | Agent 可自主验证 |
| 建立基础 CI | 确定性质量门禁 |
| 双 Agent 验证 | 确认最小 Harness 可被正确消费 |

# 十九、最终架构蓝图

将本次 Phase 0 与之前的 AI Coding 工程化整体规划结合起来，SaaS Hub 的最终架构可以概括为以下结构。

```mermaid
flowchart TD
 A[SaaS Hub：AI Coding Engineering Reference Project] --> P[Product System：React SaaS 后台]
 A --> H[Harness System：AI 研发工程环境]
 P --> K[Shared Engineering Knowledge]
 H --> K
 K --- K1[PRD / Domain Model / Architecture / ADR / API Contract / Component Spec / Business Rules / Quality Standards / Acceptance]
 K --> X[Execution Environment]
 X --> CC[Claude Code]
 X --> CX[Codex]
 X --- T[Skills / Workflow / Task State / Toolchain / Quality Gates / CI]
 CC --> V[Verified Software Delivery：业务功能、自动化测试、构建产物、验收证据]
 CX --> V
 V --> I[Continuous Harness Improvement：执行、验证、问题归因、知识更新、工程进化]
 I --> K
```

Shared Engineering Knowledge 是 Phase 0 建设的核心内容。

# 二十、本阶段总结

这次 Phase 0，我们完成了以下设计内容：

| 数量 | 设计内容 | 说明 |
|---:|---|---|
| 2 + 1 | 核心业务模块 | 客户、套餐、预留订阅 |
| 12 | 架构决策 | ADR 初始基线 |
| 14 | 业务不变量 | 包含 V1.1 预留规则 |
| 13 | 核心 API 接口 | 客户 6 个、套餐 7 个 |
| 10 | 架构约束 | ARCH-001—010 |
| 10 | 公共组件 | P0 / P1 组件资产 |
| 9 | E2E 测试路径 | 业务与异常验证 |
| 9 | 核心设计交付物 | Phase 1 的工程输入 |

## 本阶段最重要的工程思想

结合我们此前讨论的 AI Coding 五个成熟度阶段，以及你在前端架构、工程效能和质量治理方面的经验，我认为这次实战应该坚持一个非常重要的原则：

**先建立正确的软件工程设计，再建立能够理解并执行这些设计的 AI 工程环境。**

传统的软件工程能力仍然是基础，只不过在 AI Coding 时代，过去依赖开发人员个人理解和经验的知识，需要进一步进行外部化、结构化、标准化和自动化。

```mermaid
flowchart TD
 H[Human Engineering Knowledge：人类软件工程经验] --> S[Explicit Engineering Specification：显式工程知识与规格]
 S --> C[Agent-readable Context：Agent 可理解的上下文]
 C --> E[Executable Engineering Constraints：可执行的工程约束]
 E --> V[Verified AI Software Delivery：可验证的 AI 软件交付]
```

这条路径，才是我们这次 SaaS Hub 项目真正要走通的 AI Coding 工程化路径。

## 参考资料

| 官方资料 | 对应设计 |
|---|---|
| [React — Choosing the State Structure](https://react.dev/learn/choosing-the-state-structure) | React 状态管理规范 |
| [React — Thinking in React](https://react.dev/learn/thinking-in-react) | 组件划分、状态所有权 |
| [TanStack Query — Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) | Query Key 设计 |
| [TanStack Query — Query Invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation) | 缓存一致性 |
| [React Router — State Management](https://reactrouter.com/explanation/state-management) | URL 状态管理 |
| [MSW Documentation](https://mswjs.io/docs/) | Mock 基础设施 |

---

## 当前阶段状态与下一步

**Phase 0：设计方案初稿已完成，正式工程资产尚未落盘。**

需要说明，本次客户字段、套餐生命周期、API 路径、金额模型、状态管理方案及 MVP 范围，均属于根据面试题做出的建议性设计决策。目前尚未创建任何项目文件，没有编写业务代码，也没有验证依赖版本兼容性、OpenAPI 契约文件及自动化门禁。完整 P0 Spec 和详细测试用例仍需补齐。

建议下一步先将本次内容沉淀为正式的九项 Phase 0 工程设计资产，然后正式进入：

**Phase 1：SaaS Hub 基础工程初始化与最小 Harness Engineering 建设。**

届时重点解决的不是如何让 AI 编写 CRUD，而是如何从一个空仓库开始，建设一个能够让 Claude Code 和 Codex 按照既定架构、工程标准和业务规则进行持续开发的项目环境。
