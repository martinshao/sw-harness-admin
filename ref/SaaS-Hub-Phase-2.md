# Phase 2：API Contract Engineering 与 Mock 基础设施建设

> SaaS Hub · AI Coding 工程化实战 · Phase 2 设计基线

## 原始问题

开始 **Phase 2：API Contract Engineering 与 Mock 基础设施建设**

## 导读

Phase 0 完成产品定义、领域建模、前端架构和质量基线设计。Phase 1 规划 React 基础工程、项目知识库、Agent Instructions、Spec System、Skills、Workflow、质量门禁以及 Claude Code 和 Codex 的兼容机制。

Phase 2 建设前后端协作工程体系，不仅是定义 API、封装 Fetch、使用 MSW 模拟接口，更重要的是解决 AI Coding 时代的协作问题：如何让前后端 Agent 基于同一协议并行开发，避免猜测字段和业务规则，保证文档、类型、Mock 和真实后端一致，将变更纳入 Spec、Workflow 和自动化门禁，使接口开发成为可复用能力。

**核心目标：将 API Contract 从静态接口文档升级为连接业务需求、前端实现、后端服务、Mock、测试及 Coding Agent 的统一工程协议。**

本阶段为详细建设方案，不直接修改本地项目；正式实施以 Phase 0、Phase 1 已落盘并通过验收为前置条件。

## 目录

1. [建设目标与阶段定位](#一phase-2-建设目标与阶段定位)
2. [API Contract Engineering 的价值](#二为什么-api-contract-engineering-是-ai-coding-的核心基础设施)
3. [总体技术架构](#三phase-2-总体技术架构)
4. [实施路线图](#四phase-2-实施路线图)
5. [API Standards](#五step-21api-standards-接口规范体系)
6. [OpenAPI Contract](#六step-22openapi-contract-engineering)
7. [类型生成](#七step-23api-类型生成与契约一致性)
8. [HTTP Client](#八step-24统一-http-client-架构)
9. [数据模型](#九step-25api-dto-与-domain-model-设计)
10. [MSW Runtime](#十step-26msw-mock-runtime-建设)
11. [Mock Service 与 Repository](#十一step-27mock-service-与-repository-建设)
12. [TanStack Query](#十二step-28tanstack-query-请求协作体系)
13. [Contract Testing](#十三step-29contract-testing-与运行时契约验证)
14. [API Harness](#十四step-210面向-agent-的-api-harness-engineering)
15. [Workflow](#十五contract-first-development-workflow)
16. [邮箱搜索案例](#十六案例新增客户邮箱搜索功能)
17. [工程命令及 CI](#十七step-211统一工程命令与-ci-增量门禁)
18. [Agent 协作](#十八前后端-agent-协作模型)
19. [仓库结构](#十九phase-2-最终仓库结构)
20. [任务规格](#二十phase-2-正式工程任务规格)
21. [实际执行指令](#二十一如何使用-claude-code-与-codex-实际执行-phase-2)
22. [Evaluation](#二十二phase-2-harness-evaluation)
23. [Definition of Done](#二十三phase-2-definition-of-done)
24. [时间及优先级](#二十四phase-2-实施时间及优先级)
25. [成熟度映射](#二十五phase-2-与-ai-coding-五个成熟度阶段的映射)
26. [最终蓝图](#二十六phase-2-最终工程架构蓝图)
27. [参考资料](#二十七参考资料)
28. [总结与下一步](#二十八阶段总结与下一步)

# 一、Phase 2 建设目标与阶段定位

## 1.1 阶段定位

```mermaid
flowchart TD
 A[Phase 0: Engineering Design] --> B[Phase 1: Project Foundation]
 B --> C[Phase 2: API Engineering]
 C --> D[Contract-first Development Environment]
 D --> E[Phase 3: Customers Feature]
```

Phase 2 包含 Contract System、Type System、API Infrastructure、Mock Infrastructure、Contract Verification、Agent Collaboration，形成可并行研发、可独立验证、可切换真实后端的环境。

## 1.2 建设范围

| 建设领域 | 核心内容 | 产出 |
|---|---|---|
| API Contract | REST API、Schema、错误模型 | OpenAPI 文件 |
| Contract Governance | 接口规范、变更流程 | API Standards |
| Type Generation | 自动生成接口类型 | Generated Types |
| HTTP Infrastructure | 类型安全请求客户端 | API Client |
| Data Modeling | DTO、Domain、Form Model | 数据转换规范 |
| Mock Infrastructure | MSW、数据仓储、业务服务 | Mock Runtime |
| State Integration | Query、Mutation、Cache | 请求协作规范 |
| Contract Testing | 请求响应契约验证 | Contract Tests |
| Harness Extension | API Skill、Workflow、Context | AI 协作资产 |
| Quality Gates | 契约一致性及自动化检查 | CI 增量门禁 |

## 1.3 不建设内容

不正式实现客户、套餐管理页面。不建设真实后端、数据库、认证、支付、API Gateway、微服务、消息队列及企业级 API 管理平台。但 Mock 必须具备完整客户及套餐 CRUD 和业务规则校验。

# 二、为什么 API Contract Engineering 是 AI Coding 的核心基础设施？

## 2.1 传统协作问题

```mermaid
flowchart TD
 A[产品需求] --> B[后端开发] --> C[接口文档可能滞后] --> D[前端手写类型与临时 Mock] --> E[联调发现不一致] --> F[返工]
 F --> C
```

| 开发环节 | 对客户状态的理解 |
|---|---|
| 产品需求 | 正常、停用 |
| 前端 Agent | active / disabled |
| 后端 Agent | ACTIVE / INACTIVE |
| Mock Agent | enabled: boolean |
| 测试 Agent | status: 0 / 1 |

各局部实现可能都能通过自己的测试，但整体无法协作。问题不在于模型不会写代码，而在于缺少共同遵守、可机器验证的协议。

## 2.2 Contract-first Development

```mermaid
flowchart TD
 A[Product Requirement + Domain Model] --> B[OpenAPI Contract]
 B --> C[Frontend Track: Types / Client / UI / Query]
 B --> D[Backend Track: HTTP / Domain / Persistence]
 B --> E[Testing Track: Mock / Contract / Edge / E2E]
 C --> F[Contract Verification]
 D --> F
 E --> F
```

OpenAPI 描述 HTTP API 的路径、参数、响应和数据模型。延续 OpenAPI 3.1 决策。Contract-first 的本质不是先写 YAML，而是先确定系统之间如何协作，再允许不同开发主体并行实现。

## 2.3 四个工程层次

| 层次 | 职责 | 实现 |
|---|---|---|
| L1 Documentation | 人类理解接口 | OpenAPI |
| L2 Type Safety | 编译期约束 | TypeScript 类型生成 |
| L3 Runtime Validation | 验证实际请求响应 | Schema Validator |
| L4 Contract Governance | 防止变更及漂移 | CI、Diff、Contract Tests |

TypeScript 类型在运行时擦除，不能证明实际 JSON 合法。四层需要共同形成闭环。

# 三、Phase 2 总体技术架构

## 3.1 API Engineering Architecture

```mermaid
flowchart TD
 K[PRD / Domain Rules / Feature Spec / ADR] --> O[OpenAPI Contract]
 O --> G[Type Generator / Contract Linter / Schema Validator]
 G --> T[Generated API Types]
 T --> C[Type-safe HTTP Client]
 C --> F[Feature API Adapters]
 F --> Q[TanStack Query Integration]
 Q --> U[React Feature UI]
 C --> N[HTTP Network Boundary]
 N --> M[MSW Handlers / Services / Repositories / Store]
 N --> R[Real Backend / Database]
 M --> V[Contract Tests + CI Quality Gates]
 R --> V
```

## 3.2 技术选型

| 技术领域 | 选型 | 职责 |
|---|---|---|
| API 描述 | OpenAPI 3.1.x | 唯一协议来源 |
| 文件格式 | YAML | 易读 |
| API Lint | Redocly CLI | 契约结构及规范检查 |
| 类型生成 | openapi-typescript | 自动生成 TS 类型 |
| HTTP Client | openapi-fetch | 类型安全请求 |
| Runtime Validation | Ajv 2020 + 格式校验 | JSON Schema 验证 |
| 表单及领域校验 | Zod | 输入和表单模型 |
| Mock | MSW | 网络拦截 |
| Server State | TanStack Query | 查询、Mutation、缓存 |
| Contract Testing | Vitest + MSW + Validator | 接口行为及契约验证 |
| API 文档 | Redoc / Swagger UI（可选） | 人类阅读 |
| Breaking Change | oasdiff（可选） | 兼容性分析 |

openapi-fetch 是对 Phase 0 的 Fetch Client 决策的具体化。openapi-typescript 生成无运行时依赖的类型，openapi-fetch 消费这些类型，但二者不能自动完成运行时契约验证。

## 3.3 工具边界

| 工具 | 能解决 | 不能单独解决 |
|---|---|---|
| OpenAPI | 描述协议 | 实际服务正确性 |
| Redocly CLI | 文档质量 | 实际响应校验 |
| openapi-typescript | 静态类型 | 运行时校验 |
| openapi-fetch | 类型安全调用 | 业务规则及缓存一致性 |
| Ajv | JSON Schema 校验 | 跨实体约束 |
| Zod | 表单及领域输入 | 自动与 OpenAPI 同步 |
| MSW | 网络模拟 | 生产后端能力 |
| TanStack Query | 服务端状态 | 接口正确性 |
| Vitest | 执行测试 | 发现所有未定义需求 |

Ajv 支持 Draft 2020-12，可配合 ajv-formats 校验 email、UUID、date-time。OpenAPI 3.1 与现代 JSON Schema 更好衔接，但不能直接把整个 OpenAPI 文档交给 Ajv 验证 HTTP 请求；还需 Operation 匹配、参数解析、状态码、Content-Type、引用和方言适配。

## 3.4 新增 ADR

| ADR | 决策 | 理由 |
|---|---|---|
| ADR-013 | OpenAPI YAML 唯一协议源 | 消除漂移 |
| ADR-014 | 使用 openapi-fetch | 避免重复建设 |
| ADR-015 | 生成类型随仓库提交 | 离线阅读、CI 漂移检查 |
| ADR-016 | Contract Schema 与 Domain Validation 分离 | 区分协议及业务 |
| ADR-017 | MSW 网络层模拟 | Feature 不感知 Mock |
| ADR-018 | Mock Service 与 Repository 分离 | 独立测试 |
| ADR-019 | 测试使用隔离内存数据 | 确定性 |
| ADR-020 | API 变更纳入门禁 | 防止未经评审的变更 |

正式实施需写入 ADR 并评审。

# 四、Phase 2 实施路线图

| 步骤 | 建设内容 | 产出 |
|---|---|---|
| 2.1 | API Standards | 接口规范 |
| 2.2 | OpenAPI Contract | 13 个接口 |
| 2.3 | Code Generation | 类型生成与漂移检测 |
| 2.4 | HTTP Infrastructure | Client、异常、环境配置 |
| 2.5 | Data Modeling | DTO、Domain、Form Model |
| 2.6 | Mock Runtime | MSW 初始化 |
| 2.7 | Mock Data & Services | 仓储、服务、CRUD |
| 2.8 | Query Integration | 缓存及请求协作 |
| 2.9 | Contract Testing | 运行时校验 |
| 2.10 | Harness Extension | API 知识、Skill、Workflow |
| 2.11 | Quality Gates | 契约 CI、兼容性 |
| 2.12 | Evaluation & Delivery | 双 Agent 验证及交付 |

先定义规范，再落实实现；先建设最小能力，再通过真实业务迭代完善抽象。

# 五、Step 2.1：API Standards 接口规范体系

文件：`docs/engineering/api-standards.md`。

## 5.1 基础协议

| 规范项 | 标准 |
|---|---|
| API 风格 | RESTful HTTP API |
| Base Path | `/api/v1` |
| 格式 | JSON |
| URL | 小写、复数资源名 |
| JSON 字段 | camelCase |
| ID | UUID |
| 时间 | ISO 8601，UTC |
| 金额 | 整数最小货币单位 |
| 默认分页 | page=1、pageSize=20 |
| 最大 pageSize | 100 |
| 排序 | asc / desc |
| 状态 | 字符串枚举 |
| 错误 | HTTP Status + Error Code |
| 文档 | OpenAPI 3.1 |
| Operation ID | 全局唯一且具有业务语义 |

## 5.2 HTTP Method

| Method | 场景 | 示例 |
|---|---|---|
| GET | 查询 | 客户列表 |
| POST | 创建资源或领域命令 | 创建、发布套餐 |
| PATCH | 部分更新 | 编辑客户 |
| DELETE | 删除 | 删除草稿套餐 |
| PUT | 完整替换 | 暂不使用 |

资源更新与领域命令不同，不应允许任意修改 status 来绕过生命周期。

## 5.3 HTTP 状态码

| 状态码 | 含义 | 场景 |
|---|---|---|
| 200 | 成功 | 查询、编辑、状态变更 |
| 201 | 创建成功 | 创建客户、套餐 |
| 204 | 无响应体 | 删除 |
| 400 | 请求不合法 | 参数或字段错误 |
| 404 | 不存在 | 客户、套餐不存在 |
| 409 | 状态冲突 | 邮箱重复、非法迁移 |
| 500 | 服务异常 | Mock 异常 |

401、403、429 等在认证、权限、限流引入后扩展。

## 5.4 字段语义

| 场景 | 约定 |
|---|---|
| Required | 必须提供 |
| Optional | 可不提供 |
| Nullable | 允许显式 null |
| PATCH 缺失字段 | 保持原值 |
| PATCH null | 清空允许清空的字段 |
| 空字符串 | 按字段规则拒绝或规范化 |
| 空数组 | 没有元素 |
| 服务端生成字段 | 客户端不得赋值 |
| 未定义字段 | 请求体拒绝未知字段 |

phone 缺失表示不修改，null 表示清空，非空字符串表示更新。

## 5.5 分页排序

| 参数 | 类型 | 约束 |
|---|---|---|
| page | integer | >=1 |
| pageSize | integer | 1–100 |
| keyword | string | 可选、trim |
| status | enum | 对应资源状态 |
| sortBy | enum | 指定字段 |
| sortOrder | enum | asc / desc |

```mermaid
flowchart TD
 A[原始集合] --> B[关键词过滤] --> C[条件筛选] --> D[稳定排序] --> E[计算过滤后总量] --> F[分页切片] --> G[响应]
```

总条数为过滤后数据总量；排序相同则按 ID 等稳定字段次级排序。超出最大页码返回空列表及实际总量，由前端决定是否修正 URL。

## 5.6 API 工程约束

| 编号 | 规则 |
|---|---|
| API-001 | 所有业务接口必须存在于 OpenAPI |
| API-002 | Operation ID 全局唯一 |
| API-003 | API 类型从契约生成 |
| API-004 | 禁止手改生成类型 |
| API-005 | 请求通过统一 HTTP Client |
| API-006 | DTO 不含 UI 专属状态 |
| API-007 | Mock 遵循 HTTP 协议 |
| API-008 | HTTP 失败不得伪装成成功 |
| API-009 | 以稳定 Error Code 处理错误 |
| API-010 | 金额使用整数最小货币单位 |
| API-011 | 列表遵循分页语义 |
| API-012 | API 变更同步类型及测试 |
| API-013 | 破坏性变更需要确认 |
| API-014 | 测试未匹配业务请求必须失败 |
| API-015 | UI 禁止直接访问 Mock Repository |
| API-016 | 请求、响应及业务规则具备验证证据 |

# 六、Step 2.2：OpenAPI Contract Engineering

## 6.1 资产组织

```text
contracts/
├── openapi.yaml
├── README.md
├── generated/
│   └── api.d.ts
└── examples/
    ├── customers/
    └── plans/
```

未来可拆分为 paths/customers.yaml、paths/plans.yaml、components/schemas、parameters、responses，由 Redocly 打包；当前 13 个接口无需提前复杂化。

## 6.2 客户接口

| Method | Path | Operation ID | Success | Failure |
|---|---|---|---|---|
| GET | /customers | listCustomers | 200 | 400、500 |
| GET | /customers/{id} | getCustomer | 200 | 400、404、500 |
| POST | /customers | createCustomer | 201 | 400、409、500 |
| PATCH | /customers/{id} | updateCustomer | 200 | 400、404、409、500 |
| PATCH | /customers/{id}/status | updateCustomerStatus | 200 | 400、404、500 |
| DELETE | /customers/{id} | deleteCustomer | 204 | 400、404、500 |

全部使用 `/api/v1` 前缀。V1.1 增加关联订阅冲突 409。

## 6.3 套餐接口

| Method | Path | Operation ID | Success | Failure |
|---|---|---|---|---|
| GET | /plans | listPlans | 200 | 400、500 |
| GET | /plans/{id} | getPlan | 200 | 400、404、500 |
| POST | /plans | createPlan | 201 | 400、500 |
| PATCH | /plans/{id} | updatePlan | 200 | 400、404、409、500 |
| POST | /plans/{id}/publish | publishPlan | 200 | 400、404、409、500 |
| POST | /plans/{id}/archive | archivePlan | 200 | 400、404、409、500 |
| DELETE | /plans/{id} | deletePlan | 204 | 400、404、409、500 |

## 6.4 Schema 清单

| 类型 | 资产 |
|---|---|
| Customer Entity | Customer |
| Customer Status | CustomerStatus |
| Customer List | CustomerPage |
| Customer Create | CreateCustomerRequest |
| Customer Update | UpdateCustomerRequest |
| Customer Status Update | UpdateCustomerStatusRequest |
| Plan Entity | Plan |
| Plan Status | PlanStatus |
| Billing Cycle | BillingCycle |
| Plan List | PlanPage |
| Plan Create | CreatePlanRequest |
| Plan Update | UpdatePlanRequest |
| Error | ApiError |
| Field Error | FieldError |

CreateCustomerRequest 不包含服务端生成的 id、createdAt、updatedAt；UpdatePlanRequest 不直接暴露 status。

## 6.5 OpenAPI 契约示例

以下是草稿，非完整 13 接口契约，未执行 Lint。

```yaml
openapi: 3.1.0
info:
  title: SaaS Hub API
  version: 0.1.0
servers:
  - url: /api/v1
paths:
  /customers:
    post:
      operationId: createCustomer
      summary: Create a customer
      tags:
        - Customers
      description: |
        Creates a customer.
        Email uniqueness follows BR-CUS-001.
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/CreateCustomerRequest'
      responses:
        '201':
          description: Customer created
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Customer'
        '400':
          description: Invalid request
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ApiError'
        '409':
          description: Email already exists
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ApiError'
        '500':
          description: Internal server error
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/ApiError'
components:
  schemas:
    CreateCustomerRequest:
      type: object
      additionalProperties: false
      required:
        - name
        - contactName
        - email
      properties:
        name:
          type: string
          minLength: 2
          maxLength: 100
        contactName:
          type: string
          minLength: 1
          maxLength: 50
        email:
          type: string
          format: email
        phone:
          type: [string, "null"]
          maxLength: 32
        remark:
          type: [string, "null"]
          maxLength: 500
        status:
          type: string
          enum:
            - ACTIVE
            - INACTIVE
          default: ACTIVE
    Customer:
      type: object
      required:
        - id
        - name
        - contactName
        - email
        - status
        - createdAt
        - updatedAt
      properties:
        id:
          type: string
          format: uuid
        name:
          type: string
        contactName:
          type: string
        email:
          type: string
          format: email
        phone:
          type: [string, "null"]
        remark:
          type: [string, "null"]
        status:
          type: string
          enum: [ACTIVE, INACTIVE]
        createdAt:
          type: string
          format: date-time
        updatedAt:
          type: string
          format: date-time
    ApiError:
      type: object
      required:
        - code
        - message
      properties:
        code:
          type: string
        message:
          type: string
```

正式契约需补齐字段级错误、示例、排序、错误码、边界及其他接口。`default: ACTIVE` 仅描述默认值，Mock Service 仍需实现。

## 6.6 Contract 与领域规则边界

| Contract Constraints | Domain Constraints |
|---|---|
| 字段存在性、数据类型 | 邮箱唯一性 |
| 字符串长度、枚举 | 状态迁移 |
| 金额非负整数 | 已发布套餐禁止删除 |
| 响应结构 | 计费周期锁定、关联约束、历史价格一致性 |

**Valid Schema ≠ Valid Business Operation。** 两个邮箱格式合法的客户仍可能违反唯一性规则，须由 Mock Service 与真实后端负责。

# 七、Step 2.3：API 类型生成与契约一致性

## 7.1 类型生成架构

```mermaid
flowchart TD
 A[contracts/openapi.yaml] --> B[contract:lint] --> C[api:generate] --> D[contracts/generated/api.d.ts]
 D --> E[HTTP Client]
 D --> F[Feature API]
 D --> G[Mock / Tests]
```

## 7.2 使用原则

生成 DTO 唯一来源为 OpenAPI；固定生成工具版本；生成类型随契约提交；禁止手改；引用 paths、components、operations；仅在语义不同时进行领域转换；仍需运行时校验。不要在 Feature 中重新手写完整 CustomerResponse。

## 7.3 命令

```bash
pnpm exec redocly lint contracts/openapi.yaml
pnpm exec openapi-typescript \
  contracts/openapi.yaml \
  -o contracts/generated/api.d.ts
```

实际版本通过 package.json 和 pnpm-lock.yaml 锁定。

## 7.4 Generated Asset Drift Check

```mermaid
flowchart TD
 A[Contract Changed] --> B[生成类型到临时文件] --> C{与已提交文件一致?}
 C -->|是| D[通过]
 C -->|否| E[非零退出码，要求重新生成]
```

`api:check` 是只读验证；`api:generate` 才执行写操作。仅运行 TypeScript Check 无法保证生成文件没有漂移。

# 八、Step 2.4：统一 HTTP Client 架构

## 8.1 定位

```mermaid
flowchart TD
 A[Feature API] <--> B[SaaS Hub API Adapter]
 B <--> C[openapi-fetch]
 C <--> D[Fetch / Middleware]
 D <--> E[HTTP Network]
```

在 openapi-fetch 之上增加薄层适配，不自研 Axios 替代品，不重复包装所有方法。

## 8.2 职责

| 应该负责 | 不应该负责 |
|---|---|
| Base URL、类型安全请求 | 客户业务规则 |
| 请求参数、取消 | 套餐状态机、页面导航 |
| 网络异常归一化 | 表单状态、弹窗 |
| HTTP 错误解析、Request ID | 所有错误全局 Toast |
| 响应边界校验 | Query 缓存、完整领域行为 |

例如 409 邮箱重复应由 Feature 决定是否展示字段级错误，而非 Client 自动弹出 Toast。

## 8.3 请求生命周期

```mermaid
sequenceDiagram
 participant F as Feature
 participant C as API Client
 participant N as Network
 participant M as Mock/API
 F->>C: 领域 API 调用
 C->>N: 构建请求
 N->>M: HTTP Request
 M-->>N: HTTP Response
 N-->>C: 响应解析
 C->>C: Normalize / Validate
 C-->>F: Data / ApiError
 F->>F: 业务处理
```

## 8.4 错误模型

| 类别 | 示例 | 策略 |
|---|---|---|
| Network Error | 网络失败 | 重试入口 |
| Timeout Error | 超时 | 明确提示 |
| HTTP / Business Error | 400、404、409、500 | 按状态码及错误码处理 |
| Contract Error | 响应不符合契约 | 阻止错误数据进入业务 |
| Cancellation | 查询取消 | 不作为普通业务失败 |

ApiError 字段：kind、可选 status、code、message、fieldErrors、requestId、cause。客户端错误不能伪装成服务端实际返回的 HTTP 状态码。

## 8.5 重试策略

| 场景 | 策略 |
|---|---|
| GET 网络错误或 5xx | 最多自动重试 1 次 |
| GET 400/404/409 | 不重试 |
| POST/PATCH/DELETE | 不自动重试 |
| Contract Error | 不重试 |
| Cancellation | 不重试、不提示 |

主要由 Query 统一重试，避免 Client 与 Query 重复重试。写操作可能服务端已成功但客户端未收到响应，未来可引入幂等键。

## 8.6 环境配置

```dotenv
VITE_API_BASE_URL=/api/v1
VITE_API_MODE=mock
VITE_MOCK_DELAY_MS=300
```

| 环境 | Mode | 行为 |
|---|---|---|
| 本地开发 | mock | 启动 MSW |
| 面试演示 | mock | 支持持久化 |
| 测试 | mock | 专属网络拦截和数据环境 |
| 未来生产 | real | 不启动 MSW |

Vite 环境变量通常构建时注入，切换可能需要重新构建。VITE_ 变量不能保存密钥。

# 九、Step 2.5：API DTO 与 Domain Model 设计

## 9.1 四类数据模型

| 层次 | 职责 |
|---|---|
| L1 Transport Model | OpenAPI 生成的请求响应 DTO |
| L2 Domain Model | 实体、业务状态、业务规则 |
| L3 Form Model | 用户输入、编辑及字段校验 |
| L4 View Model | 表格、详情及展示 |

是逻辑职责分类，不要求每个实体创建四份相同类型。

## 9.2 套餐价格示例

| 数据层 | 字段 | 示例 |
|---|---|---|
| Form Model | priceInput | `"29.99"` |
| API DTO | priceMinor | `2999` |
| Domain Model | priceMinor + currency | 2999 USD |
| View Model | formattedPrice | $29.99 |

输入解析 → 精度验证 → 整数转换 → API 传输 → 展示格式化。使用经过验证的十进制字符串进行整数计算，保证安全整数范围；不能假设任意浮点数乘 100 都可靠。

原交互演示假设上限 1,000,000 USD，最多两位小数；29.99 转为 2999。非法负数、超过两位小数或超过上限应拒绝。正式上限须在 Spec 与契约中确认。

## 9.3 Mapper 原则

| 场景 | 是否需要 Mapper |
|---|---|
| DTO 与 Domain 完全一致 | 不需要 |
| 字段命名不同 | 需要 |
| 金额格式不同 | 需要 |
| API 时间转为本地展示 | 格式化函数 |
| API 字段组合为业务概念 | 需要 |
| 表单与请求不同 | 需要 |
| 仅增加架构层次 | 不需要 |

按需增加 customer.mapper.ts、plan.mapper.ts，不提前建设全部 View Model。

## 9.4 OpenAPI、Ajv 与 Zod

| 校验类型 | 权威来源 | 执行机制 |
|---|---|---|
| 请求结构 | OpenAPI | Ajv 或兼容校验器 |
| 响应结构 | OpenAPI | 契约测试、运行时校验 |
| 表单输入 | Feature Form Schema | Zod + Ant Design Form |
| 状态迁移 | Domain Rules | 领域纯函数及业务测试 |
| 邮箱唯一性 | Business Rules | Mock / Real Backend |
| 关联实体存在性 | Business Rules | Mock / Real Backend |

避免双重 Schema Source of Truth。例如 OpenAPI 长度 100 而 Zod 限制 50，需要有明确需求理由及测试，否则是漂移。

# 十、Step 2.6：MSW Mock Runtime 建设

## 10.1 网络层 Mock

| 方式 | 优势 | 局限 |
|---|---|---|
| 页面内静态数据 | 简单 | 无法验证真实请求及缓存 |
| API 函数内返回 Mock | 有接口抽象 | 侵入请求层 |
| MSW 网络层 Mock | 沿用真实请求 | 需要维护拦截和环境 |

MSW 在浏览器和 Node.js 测试环境提供网络拦截，共享模拟逻辑。

## 10.2 Mock / Real 切换

```mermaid
flowchart TD
 A[React Feature] --> B[Feature API + HTTP Client] --> C[HTTP Request /api/v1/customers]
 C -->|mock mode| D[MSW / Mock Services / Local Data Store]
 C -->|real mode| E[Real Backend / Database]
```

原交互示意中，Mock Mode 启用拦截，Real Mode 跳过拦截。未实际连接后台服务。Feature 不应存在 Mock Mode 分支；切换时不应修改业务组件及 Hooks。

## 10.3 工程目录

```text
src/mocks/
├── browser.ts
├── server.ts
├── create-mock-runtime.ts
├── handlers/
│   ├── index.ts
│   ├── customers.handlers.ts
│   └── plans.handlers.ts
├── services/
│   ├── customers.service.ts
│   └── plans.service.ts
├── repositories/
│   ├── customers.repository.ts
│   └── plans.repository.ts
├── store/
│   ├── memory-store.ts
│   └── local-storage-store.ts
├── fixtures/
│   ├── customers.seed.ts
│   └── plans.seed.ts
├── scenarios/
│   ├── error.scenarios.ts
│   └── empty.scenarios.ts
└── utils/
    ├── pagination.ts
    ├── mock-error.ts
    └── clock.ts
```

浏览器与 Node 测试入口不同，共享 Handler Factory、Service、Repository；浏览器不可引入 Node 专属模块。

## 10.4 启动生命周期

```mermaid
flowchart TD
 A[读取环境配置] --> B{API Mode}
 B -->|mock| C[加载 Mock Runtime] --> D[等待 Worker 启动]
 B -->|real| E[检查真实 API 配置] --> F[跳过 Mock 初始化]
 D --> G[Mount React Application]
 F --> G
```

等待 MSW 初始化完成再渲染发请求组件，避免首次请求漏拦截。使用 setupWorker、start、setupServer 等 API，锁定主版本，避免混用旧版教程。

## 10.5 未匹配请求处理

| 请求类型 | 开发环境 | 测试环境 |
|---|---|---|
| 已定义业务 API | 正常拦截 | 正常拦截 |
| 未定义业务 API | 明确报错 | 测试失败 |
| 静态资源 | 正常加载 | 按环境处理 |
| 明确允许的其他请求 | 放行 | 白名单 |

Agent 调用不存在的接口应明确失败，不应悄悄返回空数据或意外访问真实互联网。

# 十一、Step 2.7：Mock Service 与 Repository 建设

## 11.1 Mock 不是静态响应

需要支持数据查询、持久化写入、搜索分页筛选、唯一性、状态迁移、非法操作拒绝、字段级错误、网络及服务异常、初始化和重置。创建后列表必须反映真实数据变化。

## 11.2 内部架构

```mermaid
flowchart TD
 A[MSW HTTP Handler] <--> B[Contract Validator]
 B <--> C[Mock Business Service]
 C <--> D[Mock Repository]
 D <--> E[Storage Adapter: Memory / LocalStorage]
 E <--> F[Seed Fixtures]
```

不引入 ORM、DI 容器或完整后端 DDD；按实际复杂度划分职责。

## 11.3 职责边界

| 层次 | 职责 | 不应该负责 |
|---|---|---|
| Handler | HTTP 路由参数状态码 | 大量业务计算 |
| Validator | 请求结构校验 | 邮箱全局唯一性 |
| Service | 业务操作及规则 | UI 展示 |
| Repository | 数据访问持久化 | Query Cache |
| Store | 数据保存 | 业务决策 |
| Fixture | 初始数据 | 动态业务规则 |

Mock 模拟独立服务端。不能只复用 CustomerForm 校验逻辑代替服务端校验，否则相同缺陷可能导致虚假安全感；可共享协议类型，但关键行为由独立验收测试验证。

## 11.4 Customer Mock Service

| Operation | 行为 |
|---|---|
| listCustomers | 搜索、筛选、排序、分页 |
| getCustomer | ID 查询 |
| createCustomer | 规范化、唯一性、默认状态 |
| updateCustomer | 资源检查、字段更新、唯一性 |
| updateCustomerStatus | 合法状态更新 |
| deleteCustomer | 删除存在资源 |

```mermaid
flowchart TD
 A[接收 CreateCustomerRequest] --> B[规范化名称及邮箱] --> C[输入校验] --> D[邮箱唯一性检查] --> E[生成 UUID / 默认状态 / 时间] --> F[Repository 写入] --> G[201 响应及 Schema 校验]
 C -->|非法| H[400]
 D -->|冲突| I[409]
```

原始请求结构非法和规范化后业务输入非法均返回 400。编辑邮箱时排除当前客户自身。

## 11.5 Plan Mock Service

| Operation | 行为 |
|---|---|
| listPlans | 搜索、状态、周期筛选、分页 |
| getPlan | 详情 |
| createPlan | 创建 DRAFT |
| updatePlan | 按状态限制字段 |
| publishPlan | DRAFT → PUBLISHED |
| archivePlan | PUBLISHED → ARCHIVED |
| deletePlan | 删除允许删除的套餐 |

```mermaid
stateDiagram-v2
 [*] --> DRAFT
 DRAFT --> PUBLISHED: publish
 PUBLISHED --> ARCHIVED: archive
 DRAFT --> [*]: delete
 ARCHIVED --> [*]: delete
```

原交互状态机转换为静态操作矩阵：

| 状态 | 发布 | 归档 | 修改计费周期 | 删除 |
|---|---|---|---|---|
| DRAFT | 200 / PUBLISHED | 409 PLAN_INVALID_TRANSITION | 200 | 204 |
| PUBLISHED | 409 PLAN_INVALID_TRANSITION | 200 / ARCHIVED | 409 PLAN_BILLING_CYCLE_LOCKED | 409 PLAN_DELETE_FORBIDDEN |
| ARCHIVED | 409 PLAN_INVALID_TRANSITION | 409 PLAN_INVALID_TRANSITION | 409 PLAN_UPDATE_FORBIDDEN | 204 |

删除后实体不存在。原示例用于理解直接 API 调用约束，实际 UI 应限制非法操作；未连接 MSW。V1.1 再增加关联记录限制。

## 11.6 Repository 接口

| Method | 职责 |
|---|---|
| list | 条件查询 |
| findById | ID 查询 |
| findByEmail | 客户邮箱查询 |
| insert | 插入 |
| update | 更新 |
| remove | 删除 |
| reset | 恢复初始数据 |

无需模拟完整数据库事务、锁及索引。唯一性检查与写入之间避免不必要的异步间隔；真实后端最终依靠数据库唯一约束。

## 11.7 Storage Adapter

```mermaid
flowchart TD
 A[Customer / Plan Repository] --> B[Storage Adapter Interface]
 B --> C[Memory Store]
 B --> D[LocalStorage Store]
```

| 能力 | Memory Store | LocalStorage Store |
|---|---|---|
| CRUD | 支持 | 支持 |
| 刷新后保留 | 否 | 是 |
| 测试实例隔离 | 是 | 需独立上下文 |
| 重置 | 支持 | 支持 |
| 版本控制 | 不需要 | 需要 |

LocalStorage 命名空间示例 `saas-hub:mock:v1`；版本不兼容时明确提示并恢复 Seed。只适用于虚构数据，不具备生产级安全、隔离和并发一致性。

## 11.8 Seed 与确定性测试

客户 30 个：24 ACTIVE、6 INACTIVE；套餐 6 个：2 DRAFT、3 PUBLISHED、1 ARCHIVED。稳定 ID、固定时间、可重复初始化、虚构身份。提供可替换 Clock 和 ID Factory，验证创建和更新时间及标识。

## 11.9 Mock 场景

| Scenario | 行为 | 验证 |
|---|---|---|
| NORMAL | 正常请求 | CRUD |
| EMPTY | 空列表 | Empty State |
| SLOW | 固定延迟 | Loading |
| SERVER_ERROR | 500 | 错误处理 |
| NETWORK_ERROR | 网络失败 | 重试 |
| DUPLICATE_EMAIL | 409 | 字段错误 |
| INVALID_TRANSITION | 409 | 业务约束 |
| NOT_FOUND | 404 | 资源不存在 |
| INVALID_RESPONSE | 非法响应 | Contract Error |
| RESET | 恢复初始数据 | 可复现性 |

INVALID_RESPONSE 仅用于故意构造的异常测试。MSW 动态覆盖 Handler，resetHandlers() 恢复初始 Handler，但**重置 Handler 不等于重置 Mock 数据**。分别清理 overrides、Repository、Query Cache、浏览器持久化数据。

# 十二、Step 2.8：TanStack Query 请求协作体系

## 12.1 状态所有权

```mermaid
flowchart TD
 A[URL State: page / keyword / status] --> C[Feature Hooks]
 B[Form State: inputs / errors] --> C
 C <--> D[TanStack Query: Query / Mutation / Cache / Invalidation]
 D <--> E[Feature API + HTTP Client]
```

TanStack Query 管理服务端状态；Zustand 不负责客户及套餐列表缓存。

## 12.2 Query Key Factory

| 逻辑结构 | 用途 |
|---|---|
| customers | 全部客户查询 |
| customers / lists | 全部客户列表 |
| customers / lists / normalizedParams | 指定条件列表 |
| customers / details | 全部客户详情 |
| customers / details / id | 指定客户详情 |
| plans | 全部套餐查询 |
| plans / lists / normalizedParams | 指定条件列表 |
| plans / details / id | 套餐详情 |
| plans / options / published | 已发布选项，V1.1 |

Key 包含全部影响请求结果的变量，先规范化查询参数再生成 Key 和请求。缺失 page 与 page=1 语义相同时应一致。

## 12.3 QueryClient 配置

| 配置 | 建议（非官方默认） |
|---|---|
| staleTime | 30 秒 |
| gcTime | 5 分钟 |
| GET Retry | 符合条件时最多 1 次 |
| Mutation Retry | 关闭 |
| refetchOnWindowFocus | MVP 关闭 |
| refetchOnReconnect | 保留 |
| 测试 Retry | 关闭 |
| 乐观更新 | 默认不启用 |

运营后台不需要高频实时更新，未来实时场景重新评估。

## 12.4 Query Cancellation

```mermaid
sequenceDiagram
 participant U as User
 participant Q as Query
 participant F as Fetch
 U->>Q: Active filter
 Q->>F: Request A
 U->>Q: Inactive filter
 Q->>F: Abort A when no longer needed
 Q->>F: Request B with new key
 F-->>Q: Latest result
```

Query Function 提供 AbortSignal，传递至 Fetch。不同参数采用不同 Key；即使旧请求最终返回，也不能覆盖当前查询条件的数据。

## 12.5 Mutation 与缓存失效

```mermaid
flowchart TD
 A[提交表单并校验] --> B[Mutation Pending / 防重复提交] --> C[API 成功] --> D[更新或失效缓存] --> E[重新获取受影响数据] --> F[更新 UI / 成功反馈]
```

| Mutation | 列表 | 详情 | 关联选项 |
|---|---|---|---|
| createCustomer | 失效 | 可写入新实体 | 必要时 |
| updateCustomer | 失效 | 更新或失效 | 必要时 |
| updateCustomerStatus | 失效 | 更新或失效 | 失效 |
| deleteCustomer | 失效 | 移除 | 失效 |
| createPlan | 失效 | 可写入新实体 | 通常无需 |
| updatePlan | 失效 | 更新或失效 | 受影响时 |
| publishPlan | 失效 | 更新或失效 | 失效 |
| archivePlan | 失效 | 更新或失效 | 失效 |
| deletePlan | 失效 | 移除 | 必要时 |

写入失败与写入成功后刷新失败不同，不能诱导重复提交。

## 12.6 交付边界

建立 QueryClient 配置、Key 规范、参数规范化工具、ApiError 适配、取消传递、Query Integration Demo、Mutation 及缓存测试模式。完整 Customers Hooks 留到 Phase 3，Plans Hooks 留到 Phase 5，不提前生成无真实用途的 Hooks。

# 十三、Step 2.9：Contract Testing 与运行时契约验证

## 13.1 四层验证

| 层次 | 职责 | 示例 |
|---|---|---|
| L4 Business Behavior | 业务规则、状态迁移、副作用 | 已发布套餐不可删除 |
| L3 Runtime Contract | 请求响应符合 Schema 和 HTTP | priceMinor 整数 |
| L2 Static Type | 编译期类型 | 非法 status |
| L1 Contract Document | 语法引用规范 | Operation ID 唯一 |

四层互补，Lint 通过不证明实际响应合法，Schema 合法不证明业务正确。

## 13.2 Validator 设计

```mermaid
flowchart TD
 A[加载 OpenAPI / 解析引用] --> B[定位 Method + Path Operation] --> C[校验 Path / Query / Header / Body] --> D[执行真实 HTTP 调用，由 MSW 拦截] --> E[定位 Status + Content-Type Response] --> F[验证 JSON Schema] --> G[输出 Operation / Status / 错误路径]
```

| Validator | 职责 |
|---|---|
| validateRequest | 参数及请求体 |
| validateResponse | 状态码、响应头和体 |
| resolveOperation | 定位接口 |
| validateExamples | 校验示例 |
| formatErrors | Agent 可定位的失败信息 |

Ajv 负责 Schema；Operation Resolver 及 HTTP 协议需要额外适配或采用已验证的 3.1 兼容工具。不自研完整通用 Runtime。

## 13.3 环境策略

| 环境 | 策略 |
|---|---|
| Contract Tests | 严格校验请求、状态码、响应 |
| Mock Runtime | 请求结构及领域规则 |
| 开发 | 关键响应校验 |
| 演示 | 保持关键边界校验 |
| 未来生产 | 按数据风险和性能决定 |

从 OpenAPI 派生校验资产或编译产物，避免浏览器解析整个文档。Ajv 动态编译需考虑 CSP，必要时预编译；实施时验证兼容性。

## 13.4 Customer Contract Tests

| ID | 内容 | 预期 |
|---|---|---|
| CT-CUS-001 | 默认列表 | 200，分页结构正确 |
| CT-CUS-002 | 指定页码 | 200，数据范围正确 |
| CT-CUS-003 | 企业名称搜索 | 200，符合条件 |
| CT-CUS-004 | 状态筛选 | 200，状态正确 |
| CT-CUS-005 | 非法分页参数 | 400 |
| CT-CUS-006 | 存在客户 | 200，Customer Schema |
| CT-CUS-007 | 不存在客户 | 404 |
| CT-CUS-008 | 创建合法客户 | 201，真实写入 |
| CT-CUS-009 | 缺失字段 | 400 |
| CT-CUS-010 | 非法邮箱 | 400 |
| CT-CUS-011 | 重复邮箱 | 409 |
| CT-CUS-012 | 邮箱大小写及空格重复 | 409 |
| CT-CUS-013 | 编辑信息 | 200，真实更新 |
| CT-CUS-014 | 编辑保留自身邮箱 | 200 |
| CT-CUS-015 | 编辑为其他客户邮箱 | 409 |
| CT-CUS-016 | 停用客户 | 200，INACTIVE |
| CT-CUS-017 | 删除客户 | 204，无响应体 |
| CT-CUS-018 | 删除不存在客户 | 404 |

必须验证真实副作用，如创建后列表能查询到新客户。

## 13.5 Plan Contract Tests

| ID | 内容 | 预期 |
|---|---|---|
| CT-PLN-001 | 查询列表 | 200 |
| CT-PLN-002 | 查询详情 | 200 |
| CT-PLN-003 | 创建草稿 | 201，DRAFT |
| CT-PLN-004 | 负数价格 | 400 |
| CT-PLN-005 | 非整数最小货币金额 | 400 |
| CT-PLN-006 | 非法计费周期 | 400 |
| CT-PLN-007 | 编辑草稿 | 200 |
| CT-PLN-008 | 发布草稿 | 200，PUBLISHED |
| CT-PLN-009 | 重复发布 | 409 |
| CT-PLN-010 | 修改已发布价格 | 200 |
| CT-PLN-011 | 修改已发布计费周期 | 409 |
| CT-PLN-012 | 删除已发布套餐 | 409 |
| CT-PLN-013 | 归档已发布套餐 | 200，ARCHIVED |
| CT-PLN-014 | 归档草稿 | 409 |
| CT-PLN-015 | 编辑归档套餐 | 409 |
| CT-PLN-016 | 重新发布归档套餐 | 409 |
| CT-PLN-017 | 删除草稿 | 204 |
| CT-PLN-018 | 删除归档套餐 | 204 |

测试相互隔离，不能依赖前一个测试先创建或发布套餐。

## 13.6 基础设施测试

| ID | 内容 |
|---|---|
| CT-INF-001 | OpenAPI 能加载及校验 |
| CT-INF-002 | Operation ID 唯一 |
| CT-INF-003 | 示例符合 Schema |
| CT-INF-004 | 生成类型与契约一致 |
| CT-INF-005 | Client 正确处理 204 |
| CT-INF-006 | 正确处理 400 字段错误 |
| CT-INF-007 | 正确处理 409 业务错误 |
| CT-INF-008 | 正确处理 500 |
| CT-INF-009 | 正确处理网络失败 |
| CT-INF-010 | AbortSignal 正确传递 |
| CT-INF-011 | 非法响应触发 Contract Error |
| CT-INF-012 | 未定义业务请求失败 |
| CT-INF-013 | 数据重置恢复 Seed |
| CT-INF-014 | Handler Override 不污染其他测试 |
| CT-INF-015 | Mock / Real Mode 配置正确 |

共 51 项初始场景，可参数化测试、状态迁移矩阵和场景组合，不必对应 51 个文件。

## 13.7 漂移拦截演示

Expected Contract（字段片段）：

```json
{
  "priceMinor": 2999,
  "status": "DRAFT"
}
```

Invalid Response：

```json
{
  "priceMinor": "29.99",
  "status": "active"
}
```

示意错误输出：

```text
Contract Validation Failed
/priceMinor: must be integer
/status: must be an allowed PlanStatus value
```

反馈应包含 Operation、状态码、JSON 路径及违反的约束。实际错误格式取决于验证器。

# 十四、Step 2.10：面向 Agent 的 API Harness Engineering

前述 API 工程能力需要转化为 Claude Code 和 Codex 可以持续消费的环境，防止 Agent 重新手写类型、设计不存在的路径、绕过 MSW 或在组件直接请求。

## 14.1 增量架构

```mermaid
flowchart TD
 A[Phase 1 Minimum Harness] --> B[Phase 2 API Harness Extension]
 B --> C[API Context / Specification]
 B --> D[API Skill / Workflow]
 B --> E[API Guardrails / Verification]
 C --> F[Contract-aware Claude Code / Codex]
 D --> F
 E --> F
```

在 Phase 1 基础上扩展，而非重建 Harness。

## 14.2 API 知识资产

| 文件 | 职责 |
|---|---|
| `docs/engineering/api-standards.md` | API-001—016 |
| `docs/architecture/api-and-mock.md` | 请求及 Mock 架构 |
| `docs/architecture/data-modeling.md` | DTO、Domain、Form Model |
| `docs/domain/business-rules.md` | 已有 BR 规则 |
| `docs/architecture/state-management.md` | Query 协作 |
| `contracts/README.md` | 生成、使用及变更 |
| `contracts/openapi.yaml` | 唯一协议来源 |
| `docs/index.md` | API 任务上下文路由 |

### API Context Routing Table

| 任务 | 优先读取 |
|---|---|
| 使用已有 API | OpenAPI 对应 Operation、Client 规范 |
| 新增接口 | Feature Spec、Domain Rules、API Standards |
| 修改字段 | OpenAPI、调用方、变更流程 |
| 开发 Mock | Mock 架构、Operation、业务规则 |
| 编写表单 | Feature Spec、DTO、转换规范 |
| 编写 Query Hook | Query Key、Feature API |
| 处理错误 | ApiError、错误码 |
| 修复契约失败 | 实际错误、OpenAPI、Handler |
| 接入真实后端 | 环境配置、契约版本、集成测试 |

延续 Task-aware Context Loading，不要求每次组件开发都读取全部契约。

## 14.3 AGENTS.md 增量更新

```markdown
## API Engineering

- The OpenAPI contract in contracts/openapi.yaml
  is the canonical HTTP API specification.

- Use generated API types and the shared client.
  Never invent undocumented endpoints or fields.

- Read docs/engineering/api-standards.md
  when changing API-related behavior.

- Do not edit generated API types manually.

- Do not import mock repositories or fixtures
  into production feature code.

- Contract changes must update generated types,
  affected mocks, consumers and tests.

- Run pnpm contract:check before completing
  an API-related task.

- Breaking contract changes require approval.
```

CLAUDE.md 继续引用共享指令，不重复维护。

## 14.4 新增 API Skill

Phase 1 已有 prepare-task、verify-delivery。Phase 2 增加 design-api-contract，输入为需求 Spec、领域规则、现有 OpenAPI；输出为 Contract Diff、类型生成结果、Mock / Test 变更计划。

```text
harness/skills/design-api-contract/
├── SKILL.md
├── references/
│   ├── contract-design-guide.md
│   ├── compatibility-guide.md
│   └── error-design-guide.md
└── assets/
    └── api-change-template.md
```

### SKILL.md 初始设计

```markdown
---
name: design-api-contract
description: >
  Design or update SaaS Hub HTTP API contracts.
  Use when adding endpoints, changing request or
  response schemas, modifying API errors, or
  coordinating contract-first development.
---

# Design API Contract

## Inputs

- Approved requirement or feature specification
- Relevant business rules
- Existing OpenAPI contract
- API engineering standards

## Procedure

1. Read the requirement and acceptance criteria.
2. Identify affected domain entities.
3. Inspect existing API operations and schemas.
4. Determine whether existing operations can be reused.
5. Propose methods, paths and operation IDs.
6. Define request parameters and schemas.
7. Define success and error responses.
8. Document business rules not expressible in schemas.
9. Evaluate compatibility and affected consumers.
10. Update the OpenAPI contract after approval.
11. Run contract lint and type generation.
12. Update affected mocks and contract tests.
13. Run contract verification.

## Constraints

- OpenAPI is the canonical API contract.
- Never manually edit generated API types.
- Never invent undocumented business behavior.
- Do not introduce breaking changes without approval.
- Do not fabricate verification results.

## Outputs

- Contract change summary
- Affected operations and schemas
- Compatibility assessment
- Generated type changes
- Mock and consumer impact
- Contract verification evidence
- Remaining risks
```

首先在 13 个接口建设中真实使用，若过长、触发不明确或与 Workflow 重复则精简。

## 14.5 Skills 同步

```mermaid
flowchart TD
 A[harness/skills: prepare-task / verify-delivery / design-api-contract] --> B[pnpm harness:sync]
 B --> C[.claude/skills]
 B --> D[.agents/skills]
 C --> E[pnpm harness:check]
 D --> E
```

升级 verify-delivery：修改 OpenAPI、Feature API、Mock Handler 或 Client 时增加契约验证，不建立完全独立的验收体系。

# 十五、Contract-first Development Workflow

## 15.1 工作流

文件：`harness/workflows/api-development.md`。

```mermaid
flowchart TD
 A[01 Requirement Analysis] --> B[02 Contract Discovery] --> C[03 Contract Design] --> D[04 Compatibility Review] --> E[05 Contract Approval] --> F[06 Contract Publication / Type Generation]
 F --> G[Frontend Track: API / Mapping / Query / UI / Consumer Tests]
 F --> H[Mock / Backend Track: Handler / Service / Repository / Provider Tests]
 G --> I[07 Integration and Contract Verification]
 H --> I
 I --> J[08 Code Review and Quality Gates] --> K[09 Delivery and Knowledge Update]
```

并行前提是 Contract 已明确，否则只是推迟沟通和返工成本。

## 15.2 变更分类

| 类型 | 示例 | 处理 |
|---|---|---|
| Documentation Change | 修改描述 | Lint |
| Additive Change | 增加可选请求字段 | 影响分析及回归 |
| New Operation | 新增查询 | Spec、契约、实现、测试 |
| Behavioral Change | 修改搜索语义 | 业务评审及验收更新 |
| Breaking Change | 删除响应字段 | 审批、迁移 |
| Structural Change | 重构错误模型 | 全局影响及 ADR |

新增必填请求字段或响应枚举也可能破坏兼容。

## 15.3 Compatibility Matrix

| 变更 | 通常风险 |
|---|---|
| 删除接口 | 破坏性 |
| 修改 HTTP Method | 破坏性 |
| 删除响应字段 | 可能破坏性 |
| 修改响应字段类型 | 破坏性 |
| 增加必填请求字段 | 破坏性 |
| 收紧请求校验 | 可能破坏性 |
| 增加可选请求字段 | 通常兼容 |
| 增加响应字段 | 通常兼容，取决于消费者 |
| 扩展响应枚举 | 可能破坏性 |
| 修改错误码语义 | 可能破坏性 |
| 修改默认分页大小 | 行为兼容风险 |

可引入 oasdiff 进行结构差异分析，但不能替代业务语义评审。

## 15.4 API Change Spec 模板

`harness/templates/api-change.md`

```markdown
# API Change Specification

## Metadata

- Change ID:
- Related Spec:
- Affected Operations:
- Change Type:
- Compatibility Risk:

## 1. Requirement

## 2. Existing Contract

## 3. Proposed Contract

## 4. Business Rules

## 5. Request / Response Changes

## 6. Error Behavior

## 7. Consumer Impact

## 8. Mock / Backend Impact

## 9. Compatibility and Migration

## 10. Acceptance Criteria

## 11. Verification Evidence
```

小型调整可合并到 Feature Spec 的章节。

# 十六、案例：新增客户邮箱搜索功能

## 16.1 原始需求

运营人员希望在客户管理列表中，根据联系邮箱快速查找企业客户。Phase 0 的 keyword 只支持企业名称，因此涉及查询语义变更。此处仅作后续迭代案例，不提前实现。

## 16.2 候选方案

| 方案 | 设计 | 影响 |
|---|---|---|
| A | keyword 同时匹配名称和邮箱 | UI 简单，改变原行为 |
| B | 独立 email 参数 | 意图明确，保留原语义 |

只增加邮箱过滤选 B；若产品要求统一搜索框则选 A。案例采用 B。

## 16.3 Requirement to Delivery

```mermaid
flowchart TD
 A[新增邮箱查询] --> B[Spec: 可选 email / 大小写不敏感模糊查询] --> C[GET customers 增加参数] --> D[重新生成类型] --> E[Mock 增加过滤] --> F[前端字段 / URL / Query Key] --> G[契约测试] --> H[Quality Gates] --> I[Delivery Evidence]
```

## 16.4 追踪矩阵

| 资产 | 变更 |
|---|---|
| Requirement | 邮箱搜索 |
| Feature Spec | 邮箱语义 |
| OpenAPI | 可选 email 参数 |
| Generated Types | 自动更新 |
| Customer API | 支持参数 |
| Mock Service | 邮箱过滤 |
| URL State | 保存 email |
| Query Key | 纳入 email |
| Contract Test | 过滤、组合筛选、分页及空结果 |
| E2E Test | 页面交互 |
| Verification | 实际检查证据 |

没有 Harness 时 Agent 可能只修改搜索表单及列表过滤；有 Harness 后应识别整个变更链。

# 十七、Step 2.11：统一工程命令与 CI 增量门禁

## 17.1 新增命令

| 命令 | 职责 |
|---|---|
| `pnpm contract:lint` | OpenAPI 检查 |
| `pnpm api:generate` | 生成 TS 类型 |
| `pnpm api:check` | 漂移检查 |
| `pnpm test:contract` | 契约测试 |
| `pnpm contract:check` | 聚合检查 |
| `pnpm mock:reset` | 支持该命令的数据环境重置 |
| `pnpm contract:diff` | 可选兼容性差异 |
| `pnpm api:docs` | 可选文档生成 |

Node CLI 无法直接清除运行中的浏览器 LocalStorage。浏览器通过应用内 Reset 或自动化命令重置；Node 测试通过 Repository.reset。不可提供伪重置命令。

## 17.2 Contract Check

```mermaid
flowchart TD
 A[OpenAPI Lint] --> B[Generated Types Drift Check] --> C[Contract Example Validation] --> D[HTTP Contract Tests] --> E[Business Behavior Tests]
```

必要检查失败返回非零退出码。

## 17.3 Phase 1 验证升级

| 层级 | 原能力 | Phase 2 增量 |
|---|---|---|
| Fast Feedback | Lint、Types、局部测试 | 局部 Contract Test |
| Standard | verify | contract:check |
| Full | verify:all | API 集成及关键网络场景 |
| Harness Check | 指令、Skills、文档 | API 规范、契约引用、生成资产 |
| CI | Quality + E2E | Contract Gate |

合理配置 Vitest Test Projects 或目录，避免重复执行整套测试。

## 17.4 CI

```mermaid
flowchart TD
 A[PR / Push] --> B[Checkout / Runtime / Frozen Lockfile]
 B --> C[Code Quality: Lint / Types / Architecture / Unit / Build]
 B --> D[Contract Quality: Lint / Drift / Schema / Behavior / Optional Diff]
 B --> E[Runtime Quality: Playwright / Mock Startup / Errors / Reports / Artifacts]
 C --> F[Required Checks + Human Review]
 D --> F
 E --> F
```

可独立 Job 或纳入 verify，避免其他 Job 重复检查，优先简单可靠。

## 17.5 Guardrails

| 规则 | 机制 |
|---|---|
| 禁止手改生成类型 | Drift Check |
| 禁止未定义接口 | 类型安全 Client + 未匹配请求检查 |
| 禁止响应漂移 | Contract Tests |
| 禁止非法枚举 | TypeScript + Schema |
| 禁止绕过 Client | ESLint / Architecture Rules |
| 禁止 UI 引用 Mock Store | 依赖检查 |
| 禁止破坏性变更 | Contract Diff + Review |
| 禁止弱化测试 | 敏感文件 Review |
| 禁止非法迁移 | Service Tests |
| 禁止虚构结果 | CI 日志及任务证据 |

# 十八、前后端 Agent 协作模型

## 18.1 职责

```mermaid
flowchart TD
 A[Human Engineer / Product Owner] --> B[Shared Contract + Specification]
 B --> C[Contract Agent: OpenAPI / Generated Types]
 B --> D[Frontend Agent: Client / Hooks / React UI]
 B --> E[Mock Agent: Handler / Service / Store]
 C --> F[Independent Verification]
 D --> F
 E --> F
```

这些是逻辑角色，不要求部署三个 Runtime；Claude Code 和 Codex 可在不同会话承担角色。

## 18.2 协作模式

| 模式 | 执行 | 适用 |
|---|---|---|
| Single Agent | 顺序完成契约、Mock、Client | 低复杂度 |
| Sequential Handoff | Claude Code 契约，Codex Mock | 双 Agent 验证 |
| Parallel Worktrees | 同一契约、分别开发 | 并行验证 |
| Multi-agent Orchestration | 自动调度角色 | 大型企业 |

以 Sequential Handoff 为主，Parallel Worktrees 为验证手段，不额外建设调度框架。

## 18.3 推荐分工

| 任务 | 主体 |
|---|---|
| 业务规则与契约评审 | Human + Claude Code |
| OpenAPI 正式资产 | Claude Code |
| 类型生成及工具链 | Claude Code |
| HTTP Client | Codex |
| Mock Runtime / Services | Claude Code 或 Codex |
| 契约测试 | 另一 Agent 独立补充 |
| 架构及业务审查 | Human + 独立 Agent |
| CI 及验收 | 确定性工具 |

测试应从独立验收规格出发，不应只是根据现有实现生成能够通过的断言。

# 十九、Phase 2 最终仓库结构

```text
saas-hub/
├── src/
│   ├── app/
│   │   ├── config/
│   │   │   └── env.ts
│   │   └── providers/
│   │       └── query-client.ts
│   ├── shared/
│   │   ├── api/
│   │   │   ├── client.ts
│   │   │   ├── api-error.ts
│   │   │   ├── response-handler.ts
│   │   │   └── index.ts
│   │   └── lib/
│   │       ├── currency.ts
│   │       └── pagination.ts
│   └── mocks/
│       ├── browser.ts
│       ├── server.ts
│       ├── create-mock-runtime.ts
│       ├── handlers/
│       ├── services/
│       ├── repositories/
│       ├── store/
│       ├── fixtures/
│       ├── scenarios/
│       └── utils/
├── public/
│   └── mockServiceWorker.js
├── contracts/
│   ├── README.md
│   ├── openapi.yaml
│   ├── generated/
│   │   └── api.d.ts
│   └── examples/
├── tests/
│   ├── setup/
│   ├── contract/
│   │   ├── customers.contract.test.ts
│   │   ├── plans.contract.test.ts
│   │   └── infrastructure.contract.test.ts
│   ├── integration/
│   │   ├── api-client.test.ts
│   │   └── query-integration.test.tsx
│   └── utils/
│       ├── contract-validator.ts
│       └── mock-runtime.ts
├── docs/
│   ├── index.md
│   ├── architecture/
│   │   ├── api-and-mock.md
│   │   ├── data-modeling.md
│   │   └── state-management.md
│   └── engineering/
│       └── api-standards.md
├── specs/
│   └── SPEC-000A-api-foundation/
│       ├── spec.md
│       ├── plan.md
│       ├── tasks.md
│       └── verification.md
├── harness/
│   ├── skills/
│   │   ├── prepare-task/
│   │   ├── verify-delivery/
│   │   └── design-api-contract/
│   ├── workflows/
│   │   ├── development.md
│   │   └── api-development.md
│   ├── templates/
│   │   └── api-change.md
│   ├── scripts/
│   │   └── check-api-generated.mjs
│   └── evals/
│       └── api-engineering/
├── .claude/
│   └── skills/
├── .agents/
│   └── skills/
├── .github/
│   └── workflows/
│       └── ci.yml
├── redocly.yaml
├── AGENTS.md
└── package.json
```

候选目录，不要求所有文件独立存在。按复杂度合并，不创建空壳抽象。

# 二十、Phase 2 正式工程任务规格

规格编号 **SPEC-000A-api-foundation**，不占用 SPEC-001、002、003 业务编号。

## 20.1 任务拆分

| Task ID | 任务 | 前置依赖 | 验收方式 |
|---|---|---|---|
| P2-001 | 检查 Phase 1 基线 | Phase 1 | verify:all |
| P2-002 | 建立 API Standards | P2-001 | 文档评审 |
| P2-003 | 完善 API 相关 ADR | P2-002 | ADR 评审 |
| P2-004 | 定义通用 Schema 及错误模型 | P2-002 | 契约评审 |
| P2-005 | 客户六个接口契约 | P2-004 | OpenAPI Lint |
| P2-006 | 套餐七个接口契约 | P2-004 | OpenAPI Lint |
| P2-007 | 契约工具链初始化 | P2-003 | 工具执行 |
| P2-008 | API 类型自动生成 | P2-005、006、007 | 类型检查 |
| P2-009 | 生成资产漂移检查 | P2-008 | 正反例验证 |
| P2-010 | Runtime Validator 技术验证 | P2-005、006、007 | Schema 验证 |
| P2-011 | API 环境配置 | P2-003 | 配置测试 |
| P2-012 | 统一 HTTP Client | P2-008、011 | Client Test |
| P2-013 | ApiError 及响应处理 | P2-012 | 错误场景测试 |
| P2-014 | DTO 与金额转换规范 | P2-008 | 转换测试 |
| P2-015 | MSW Runtime 初始化 | P2-011 | 网络拦截验证 |
| P2-016 | Seed 与 Storage Adapter | P2-015 | 数据重置测试 |
| P2-017 | Customer Repository / Service | P2-005、016 | 业务规则测试 |
| P2-018 | Plan Repository / Service | P2-006、016 | 状态机测试 |
| P2-019 | Customer / Plan Handlers | P2-010、017、018 | HTTP 验证 |
| P2-020 | Mock 异常场景 | P2-019 | 场景测试 |
| P2-021 | Query Integration 验证 | P2-013、014、019 | 集成测试 |
| P2-022 | Customer Contract Tests | P2-013、019 | 契约测试 |
| P2-023 | Plan Contract Tests | P2-013、019 | 契约测试 |
| P2-024 | Infrastructure Contract Tests | P2-009、010、020、021 | 基础设施测试 |
| P2-025 | API 知识及指令更新 | P2-002、003、021 | 知识检索 |
| P2-026 | API Skill 与 Workflow | P2-025 | Skill 执行 |
| P2-027 | API 质量门禁及 CI | P2-022、023、024、026 | CI 验证 |
| P2-028 | 双 Agent 协作 Evaluation | P2-027 | 实际任务验证 |
| P2-029 | 最终验收与基线固化 | P2-028 | 完整交付报告 |

## 20.2 依赖关系

```mermaid
flowchart TD
 A[Phase 1 Verified Baseline / P2-001] --> B[Standards + ADR + Contract / P2-002 to 007]
 B --> C[Client Track / 008-014 and 021]
 B --> D[Mock Track / 015-020]
 B --> E[Harness Track / 025-026]
 C --> F[Contract Verification + CI / 022-024 and 027]
 D --> F
 E --> F
 F --> G[Cross-Agent Evaluation / 028] --> H[Phase 2 Exit / 029]
```

Track 仅为职责分组，实际依赖以上表为准；Handler 依赖 Validator，Harness 文档依赖实际 Client 与 Query 验证。

# 二十一、如何使用 Claude Code 与 Codex 实际执行 Phase 2

理论上已有最小 Harness，使用 SPEC-000A 驱动，而不是重新使用冗长 Bootstrap Prompt。

## 21.1 第一条任务指令

```text
执行 SaaS Hub Phase 2 的前置准备任务。

目标规格：SPEC-000A-api-foundation。

按照 AGENTS.md、docs/index.md、prepare-task Skill 和现有 Development Workflow 执行。

读取 Phase 0、Phase 1 及 Phase 2 设计资产，完成以下工作：

1. 检查当前 Phase 1 工程基线及验证结果。
2. 建立 Phase 2 API 基础设施 Spec、Technical Plan 和 Tasks。
3. 核对已有领域规则、API 设计和架构决策。
4. 识别设计冲突、版本兼容性问题和未决事项。
5. 明确每个任务的修改范围、依赖及验收标准。

本次只完成 P2-001 至 P2-003，不实现业务页面，不自动进入后续任务。

完成后记录实际验证结果、需要人工确认的架构决策，以及下一项 READY 任务。
```

## 21.2 OpenAPI Contract 建设指令

```text
执行 SPEC-000A-api-foundation 中的 P2-004、P2-005、P2-006。

基于已有领域模型、Business Rules、Feature Specifications 和 API Standards，建立 SaaS Hub 正式 OpenAPI 3.1 契约。

要求覆盖客户及套餐的全部 13 个接口，明确请求参数、请求体、成功响应、错误响应、字段约束、状态枚举及示例。

不得引入未定义的业务功能，不得擅自修改已确认的领域规则。

完成契约后运行当前可用的契约检查，输出 Operation 清单、兼容性分析、遗留问题和实际验证证据。

不提前实现业务 UI。
```

## 21.3 Mock 开发指令

```text
执行 SPEC-000A-api-foundation 中的 Mock Service 相关 READY 任务。

以 contracts/openapi.yaml 为唯一 HTTP API 协议来源，以 docs/domain/business-rules.md 为业务规则依据。

按照项目 Mock Architecture 建立 Handler、Service、Repository 和确定性数据环境。

确保请求经过真实 HTTP Client 和 MSW 网络边界，禁止业务组件直接读取 Mock Data Store。

实现并验证当前 MVP 的全部客户及套餐 CRUD 和生命周期规则。

运行相关契约测试、业务规则测试及质量检查，记录实际结果，更新任务状态与 Handoff。
```

## 21.4 独立 Agent Review 指令

```text
对 SaaS Hub Phase 2 的 API Contract、HTTP Client 和 Mock 基础设施进行独立工程审查。

读取相关 Spec、Business Rules、OpenAPI Contract、架构规范及当前 Git Diff。

重点检查：

- 契约与生成类型是否一致。
- Mock 是否真实遵循 HTTP 请求响应协议。
- 业务规则及套餐状态迁移是否正确。
- 错误模型、请求取消和 204 响应是否正确处理。
- 是否存在 UI 或 Feature 绕过统一请求层的设计。
- 测试是否覆盖负面场景、数据副作用及隔离。
- 是否存在通过弱化约束使测试通过的问题。

先输出问题清单及风险等级，不直接修改尚未获得确认的接口协议。

执行必要验证并记录真实命令结果。
```

任务指令不再承担所有项目知识，而是通过任务编号、工作流及知识索引引用已有资产。

# 二十二、Phase 2 Harness Evaluation

Phase 1 验证项目理解及标准任务执行；Phase 2 验证遵守接口协议、协作及契约变化处理。

## 22.1 Evaluation Cases

| 编号 | 场景 | 目标 |
|---|---|---|
| EVAL-P2-001 | 查询客户创建协议 | 找到真实契约 |
| EVAL-P2-002 | 调用不存在接口 | 类型或运行时拦截 |
| EVAL-P2-003 | 修改契约未生成类型 | Drift Check 拦截 |
| EVAL-P2-004 | Mock 返回非法响应 | Contract Test 拦截 |
| EVAL-P2-005 | 非法套餐迁移 | Business Test 拦截 |
| EVAL-P2-006 | 修改查询参数 | 识别完整影响链 |
| EVAL-P2-007 | 前后端 Agent 独立开发 | 正确协作 |
| EVAL-P2-008 | Mock / Real 切换 | 无需修改业务代码 |
| EVAL-P2-009 | 跨 Agent 交接 | 无需旧会话继续 |

## 22.2 错误 API 拦截

| 错误 | 拦截层 |
|---|---|
| 请求不存在的 /users | openapi-fetch 类型检查 |
| 客户状态 DISABLED | TypeScript / Schema |
| priceMinor 为小数 | Runtime Schema Validation |

TypeScript number 不区分整数与小数，不能替代运行时验证。

## 22.3 Drift 修复闭环

```mermaid
flowchart TD
 A[修改契约但不生成] --> B[api:check 失败] --> C[返回文件不一致证据] --> D[Agent 分析 Contract Change] --> E[api:generate] --> F[更新消费者] --> G[重新运行完整检查]
```

演示工程环境能够发现、定位、帮助修复错误，而非仅展示使用了 OpenAPI。

## 22.4 并行协作验证

```mermaid
flowchart TD
 A[Approved Contract Commit] --> B[Claude Code / Worktree A: Mock Provider / Handler / Domain Behavior]
 A --> C[Codex / Worktree B: API Consumer / Typed Requests / Integration Test]
 B --> D[Merge + Contract Verification]
 C --> D
```

使用同一 Spec、OpenAPI 和 Business Rules。可先选择独立客户查询接口，不要求并发完成整个项目。

## 22.5 双 Agent 验证矩阵

| 能力 | Claude Code | Codex |
|---|---|---|
| 发现 API 规范 | 待验证 | 待验证 |
| 读取 OpenAPI 契约 | 待验证 | 待验证 |
| 正确使用生成类型 | 待验证 | 待验证 |
| 遵循统一 HTTP Client | 待验证 | 待验证 |
| 理解业务规则 | 待验证 | 待验证 |
| 实现契约兼容的 Mock | 待验证 | 待验证 |
| 识别契约变更影响 | 待验证 | 待验证 |
| 执行契约验证 | 待验证 | 待验证 |
| 修复契约漂移 | 待验证 | 待验证 |
| 跨 Agent 任务交接 | 待验证 | 待验证 |

初始 0/20 通过（尚未执行）。可填写待验证、通过、失败、部分通过；必须根据真实实验更新。

# 二十三、Phase 2 Definition of Done

完成标准是前后端协作工程体系实际支撑后续业务开发，而非仅创建文件或安装依赖。

## 23.1 阶段验收 Checklist

### A. API Contract

- [ ] OpenAPI 契约包含全部 13 个接口
- [ ] 所有 Operation ID 唯一
- [ ] 通用请求、分页及错误模型完整
- [ ] 请求响应示例符合契约
- [ ] 业务规则与契约关联明确
- [ ] API Standards 已落盘

### B. Type Generation

- [ ] API 类型能够自动生成
- [ ] 生成类型与契约一致
- [ ] 漂移检查通过正反例验证
- [ ] HTTP Client 使用生成类型

### C. HTTP Infrastructure

- [ ] 统一 API Client 可用
- [ ] 环境配置正确
- [ ] 统一 ApiError 模型可用
- [ ] 正确处理 HTTP 204
- [ ] 正确处理业务错误及网络异常
- [ ] 请求取消机制可用
- [ ] 金额转换及精度测试通过

### D. Mock Infrastructure

- [ ] MSW 浏览器环境可用
- [ ] MSW 测试环境可用
- [ ] 30 个客户 Seed 可用
- [ ] 6 个套餐 Seed 可用
- [ ] 客户 CRUD 行为完整
- [ ] 套餐 CRUD 及状态迁移完整
- [ ] 数据持久化及重置可用
- [ ] 异常场景可确定性触发
- [ ] 未匹配业务接口能够失败

### E. Query Integration

- [ ] QueryClient 配置完成
- [ ] Query Key 规范明确
- [ ] 查询参数规范化可用
- [ ] Mutation 缓存策略已验证
- [ ] 请求取消及错误场景已验证

### F. Contract Verification

- [ ] 契约文档 Lint 通过
- [ ] 请求响应校验可用
- [ ] 客户契约测试通过
- [ ] 套餐契约测试通过
- [ ] 非法响应能够被检测
- [ ] 关键业务副作用经过验证
- [ ] 测试数据及 Handler 相互隔离

### G. Harness Engineering

- [ ] API 知识资产已建立
- [ ] AGENTS.md API 规则已更新
- [ ] design-api-contract Skill 可用
- [ ] verify-delivery Skill 已升级
- [ ] API Development Workflow 已建立
- [ ] 双 Agent Skills 已同步
- [ ] API 质量门禁进入 CI

### H. 阶段交付

- [ ] Claude Code API 任务验证通过
- [ ] Codex API 任务验证通过
- [ ] 跨 Agent 契约协作验证通过
- [ ] Mock / Real Mode 切换机制已验证
- [ ] 完整质量检查通过
- [ ] 阶段交付报告及 Git 基线已固化

初始工程完成度：0/51（未实际实施验证）。

## 23.2 最终交付物

| 编号 | 交付物 | 形式 |
|---|---|---|
| DEL-P2-001 | API Engineering Standards | Markdown |
| DEL-P2-002 | API 架构决策 | ADR |
| DEL-P2-003 | 完整 OpenAPI Contract | YAML |
| DEL-P2-004 | API 类型生成体系 | Types / Scripts |
| DEL-P2-005 | 统一 HTTP Client | Source Code |
| DEL-P2-006 | API 错误处理体系 | Source Code |
| DEL-P2-007 | 数据模型及转换规范 | Docs / Utilities |
| DEL-P2-008 | MSW Mock Runtime | Source Code |
| DEL-P2-009 | Mock Business Services | Source Code |
| DEL-P2-010 | Repository、Seed、Storage | Source Code |
| DEL-P2-011 | Query Integration 规范及验证 | Docs / Tests |
| DEL-P2-012 | Contract Validator | Utilities |
| DEL-P2-013 | Contract Test Suite | Tests |
| DEL-P2-014 | API Skill 与 Workflow | Harness Assets |
| DEL-P2-015 | API Quality Gates | Scripts / CI |
| DEL-P2-016 | 双 Agent 协作验证报告 | Evaluation Report |
| DEL-P2-017 | Phase 2 工程基线 | Git Commit / Tag |

完成后建议创建 Git Tag：`phase-2-api-foundation`，作为客户模块开发、接口变更实验及 Harness 对照实验基线。

# 二十四、Phase 2 实施时间及优先级

## 24.1 时间预算

个人面试项目建议预留 8—12 小时有效工作时间。从零建设 OpenAPI 3.1 校验器与完整 Mock 业务测试可能超出预算。

| 内容 | 10 小时规划基准 |
|---|---:|
| API Standards 与契约建设 | 2 h |
| 类型生成与 HTTP Client | 1.5 h |
| MSW Runtime 与 Mock Services | 2.5 h |
| Query Integration | 0.5 h |
| 契约及业务测试 | 2 h |
| API Harness 与 CI | 1 h |
| 双 Agent 验证及交付 | 0.5 h |
| 合计 | 10 h |

仅范围规划，非实际测量。双 Agent 验证按实际执行增加时间，不因预算省略。

## 24.2 优先级

| 优先级 | 建设内容 |
|---|---|
| P0 必须完成 | 13 个接口契约、类型生成、HTTP Client、MSW、CRUD Mock、核心业务规则、契约测试、双 Agent 协作 |
| P1 重点建设 | API Skill、Workflow、生成漂移检查、异常场景、契约 CI、数据持久化 |
| P2 时间充足 | API 文档站、oasdiff 自动化、浏览器预编译校验器、多 Worktree 对照实验 |

紧张时先保证最小完整协作闭环，不建设精美文档站或复杂 Mock 管理平台。漂移检查及 CI 即便极简，也具有高工程价值。

# 二十五、Phase 2 与 AI Coding 五个成熟度阶段的映射

| 层级 | 名称 | Phase 2 能力 |
|---|---|---|
| L5 | Harness-driven Engineering | 契约硬约束、运行时校验、漂移检查、CI、反馈 |
| L4 | Workflow-driven Coding | Contract-first Workflow、API Skill、跨 Agent 协作 |
| L3 | Spec-driven Coding | API Specification、OpenAPI、Acceptance Criteria |
| L2 | Context-driven Coding | 领域模型、业务规则、契约知识、错误模型 |
| L1 | Prompt-driven Coding | API Instructions、任务指令、变更模板 |

API Contract 同时具有四种工程资产属性：

| 属性 | 价值 |
|---|---|
| Knowledge Asset | 告诉 Agent 接口是什么 |
| Specification Asset | 明确协作协议 |
| Generation Asset | 生成类型及派生资产 |
| Verification Asset | 提供机器可读验证依据 |

良好的 OpenAPI 是 Context、Spec、Harness Engineering 的交叉基础设施。AI Coding 时代，成熟的 API Contract、Schema、类型系统及自动化测试变得更加重要。

# 二十六、Phase 2 最终工程架构蓝图

```mermaid
flowchart TD
 H[Human] --> S[Shared Harness Core]
 CC[Claude Code] --> S
 CX[Codex] --> S
 S --> O[API Contract System / OpenAPI Single Source of Truth]
 O --> T[Type Generation / Schema Validation / Contract Governance]
 T --> F[Frontend: Generated Types / Client / Feature API / Query / React]
 T --> M[Mock: MSW / Handlers / Services / Repositories / Store]
 F <--> P[Shared HTTP Protocol]
 M <--> P
 P --> V[Deterministic Verification System]
 V --> W[Verified Contract-first Delivery]
 W --> I[Continuous Harness Improvement]
 I --> S
```

Shared Harness Core 包含 Instructions、Context、Skills、Workflow、Spec、State。未来真实 Backend 可替换 Mock Provider。Verification 包括 Type Check、Contract Lint、Runtime Validation、Business Tests、Integration Tests、CI / Guardrails。交付目标是可并行、可独立验证、可替换后端、可持续迭代。

这不是单纯的请求或 Mock 架构，而是围绕 API Contract 的多 Coding Agent 研发协作体系。

# 二十七、参考资料

| 资料 | 借鉴内容 |
|---|---|
| [OpenAPI Specification 3.1](https://spec.openapis.org/oas/v3.1.html) | HTTP API 契约及 Schema |
| [openapi-typescript](https://openapi-ts.dev/introduction) | API 类型生成 |
| [openapi-fetch](https://openapi-ts.dev/openapi-fetch/) | 类型安全 HTTP Client |
| [Redocly CLI](https://redocly.com/docs/cli) | Lint、Bundle、治理 |
| [Ajv JSON Schema](https://ajv.js.org/json-schema.html) | 运行时 Schema Validation |
| [MSW Documentation](https://mswjs.io/docs/) | 浏览器及 Node.js 网络 Mock |
| [TanStack Query — Query Keys](https://tanstack.com/query/latest/docs/framework/react/guides/query-keys) | 缓存标识 |
| [TanStack Query — Query Invalidation](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation) | 缓存失效 |
| [TanStack Query — Query Cancellation](https://tanstack.com/query/latest/docs/framework/react/guides/query-cancellation) | 请求取消 |
| [oasdiff — Breaking Changes](https://www.oasdiff.com/docs/breaking-changes) | 兼容性检查 |
| [OpenAI — Harness Engineering](https://openai.com/index/harness-engineering/) | 工程环境及自动化约束 |
| [Anthropic — Effective Harnesses for Long-running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) | 跨会话协作与持久化状态 |

# 二十八、阶段总结与下一步

## 28.1 建设成果规划

| 指标 | 数量 |
|---|---:|
| 工程实施步骤 | 12 |
| 核心 API | 13（客户 6、套餐 7） |
| 新增 ADR | 8（013—020） |
| API 工程约束 | 16 |
| 初始测试场景 | 51 |
| 正式工程任务 | 29 |
| Harness Evaluation Cases | 9 |
| 最终工程交付物 | 17 |

## 28.2 最重要的工程思想

结合前端工程效能、业务架构及大型项目协作经验，AI Coding 时代前后端协作的基本单位从人与人的信息沟通进一步转向不同主体共同消费的工程协议。

```mermaid
flowchart TD
 A[Human Communication: 口头沟通 / 文档] --> B[Structured Specification: 业务及接口规格]
 B --> C[Machine-readable Contract: OpenAPI / Schema / Types]
 C --> D[Agent-operable Infrastructure: Generation / Mock / Skills / Workflow]
 D --> E[Executable Verification: Contract / Tests / CI]
 E --> F[Reliable Parallel Development]
```

**模型能力越强、代码生成速度越快，开发主体之间的协议一致性、业务约束和确定性验证就越重要。** AI 降低代码编写成本，但不会自动消除系统协作复杂度。Harness 将复杂度转化为显式知识、标准协议、自动化工具及反馈机制。

## 28.3 整体进度

| 阶段 | 内容 | 状态 |
|---|---|---|
| Phase 0 | 产品需求与前端架构 | 设计方案完成 |
| Phase 1 | 基础工程与最小 Harness | 建设方案完成 |
| Phase 2 | API Contract 与 Mock | 本次建设方案完成 |
| Phase 3 | Customers | 下一阶段 |
| Phase 4 | 公共组件模式及 Skills | 待开始 |
| Phase 5 | Plans | 待开始 |
| Phase 6 | Harness 强化及质量工程 | 待开始 |
| Phase 7 | 持续迭代与 Harness Evals | 待开始 |
| Phase 8 | 最终交付及面试演示 | 待开始 |

**当前阶段说明：** 本次完成详细设计，未实际创建完整 OpenAPI、安装依赖、编写 Mock、执行测试或运行 CI。Phase 0、1 亦以设计成果为依据，未获得仓库验收证据。openapi-fetch、Redocly、Ajv、版本治理、29 项任务及时间预算为建议性决策。实施须验证 OpenAPI 3.1 方言、运行时验证器、MSW 主版本及浏览器兼容性，并确认 PATCH 清空语义和金额最大值。

## 下一阶段：Phase 3 — 使用 Claude Code 完成第一个业务模块 Customers

第一次真正意义上的 Harness-driven Feature Development，集中验证前面三个阶段的工程能力。

| 步骤 | 内容 |
|---|---|
| 01 | 客户模块 Requirement Engineering |
| 02 | SPEC-001 正式规格建设 |
| 03 | 任务分析与 Context Discovery |
| 04 | 客户模块 Technical Design |
| 05 | DataTable、FormModal 公共组件初版 |
| 06 | Customer API 与 Query Hooks |
| 07 | 完整客户 CRUD |
| 08 | 领域规则与交互状态 |
| 09 | 单元、组件、集成与 E2E 测试 |
| 10 | Code Review 与 Quality Gates |
| 11 | 交付证据与 Harness Retrospective |

**Requirement → Context → Spec → Contract → Plan → Implementation → Verification → Review → Delivery → Harness Improvement。**

真实交付发现的问题、公共组件、成熟研发模式和可复用流程，成为 Phase 4 `create-crud-feature` Skill 的生产资料。由此走通传统软件工程设计、AI 工程环境建设、真实业务交付和 Harness 持续进化的完整路径。

---

## 归档说明

本文按照原问答 28 个章节整理，保留主要设计内容、编号、任务矩阵、配置及契约示例、四份执行指令、参考资料和下一阶段规划。部分重复叙述及表格措辞进行了压缩、合并，非逐字复刻。原交互组件转换为静态说明、表格或清单，架构图转换为 Mermaid；视觉样式和平台引用标记未复刻。Mermaid 未逐图渲染验证，参考链接未重新核验。本归档不代表实施或测试已完成。
