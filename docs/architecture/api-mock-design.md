# API & Mock Design

> 交付物：DEL-007 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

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

| 项目          | 规范                         |
| ------------- | ---------------------------- |
| Base Path     | `/api/v1`                    |
| 数据格式      | JSON                         |
| 字段命名      | camelCase                    |
| 资源标识      | UUID                         |
| 时间格式      | ISO 8601，UTC                |
| 分页模式      | Page-based Pagination        |
| 页码起点      | 1                            |
| 默认 pageSize | 20                           |
| 最大 pageSize | 100                          |
| 排序方向      | asc / desc                   |
| 金额          | 整数最小货币单位             |
| 错误处理      | HTTP Status + 结构化错误响应 |
| API 版本      | URL Versioning               |

HTTP 状态码表达请求结果，不设计所有接口都返回 HTTP 200，再通过业务字段判断成功失败的模式。

## 9.3 客户管理 API

| Method | Endpoint              | 功能         | 成功状态码 |
| ------ | --------------------- | ------------ | ---------: |
| GET    | /customers            | 获取客户列表 |        200 |
| GET    | /customers/:id        | 获取客户详情 |        200 |
| POST   | /customers            | 创建客户     |        201 |
| PATCH  | /customers/:id        | 修改客户信息 |        200 |
| PATCH  | /customers/:id/status | 修改客户状态 |        200 |
| DELETE | /customers/:id        | 删除客户     |        204 |

完整路径统一添加 `/api/v1` 前缀。

### 客户列表查询参数

| 参数      | 类型    | 默认值    | 说明         |
| --------- | ------- | --------- | ------------ |
| page      | integer | 1         | 页码         |
| pageSize  | integer | 20        | 每页数量     |
| keyword   | string  | 无        | 企业名称搜索 |
| status    | enum    | 无        | 客户状态     |
| sortBy    | enum    | createdAt | 排序字段     |
| sortOrder | enum    | desc      | 排序方向     |

在 MVP 中，客户关键词搜索仅支持企业名称，不默认搜索邮箱。后续增加邮箱搜索时，作为正式增量需求进入 Spec 流程，而不是提前实现。

### 创建与编辑 DTO 的差异

| 字段        | CreateCustomerRequest | UpdateCustomerRequest | CustomerResponse |
| ----------- | :-------------------: | :-------------------: | :--------------: |
| id          |                       |                       |        ✓         |
| name        |         必填          |         可选          |        ✓         |
| contactName |         必填          |         可选          |        ✓         |
| email       |         必填          |         可选          |        ✓         |
| phone       |         可选          |         可选          |        ✓         |
| remark      |         可选          |         可选          |        ✓         |
| status      |         可选          |                       |        ✓         |
| createdAt   |                       |                       |        ✓         |
| updatedAt   |                       |                       |        ✓         |

编辑基础信息和修改客户状态是两种不同的业务操作，因此使用不同的接口。

## 9.4 套餐管理 API

| Method | Endpoint           | 功能         | 成功状态码 |
| ------ | ------------------ | ------------ | ---------: |
| GET    | /plans             | 获取套餐列表 |        200 |
| GET    | /plans/:id         | 获取套餐详情 |        200 |
| POST   | /plans             | 创建套餐     |        201 |
| PATCH  | /plans/:id         | 编辑套餐     |        200 |
| POST   | /plans/:id/publish | 发布套餐     |        200 |
| POST   | /plans/:id/archive | 归档套餐     |        200 |
| DELETE | /plans/:id         | 删除套餐     |        204 |

套餐发布和归档属于具有明确业务含义的领域操作。采用单独的 Command Endpoint，而不是允许客户端自由修改任意 status 字段。这样能够让状态迁移约束更加明确。

## 9.5 分页响应数据模型

| 字段     | 类型     | 说明                   |
| -------- | -------- | ---------------------- |
| items    | Entity[] | 当前页数据             |
| total    | integer  | 满足查询条件的数据总量 |
| page     | integer  | 当前页码               |
| pageSize | integer  | 每页数量               |

不在响应中重复存储可以直接计算的 totalPages。

$$
totalPages=\left\lceil\frac{total}{pageSize}\right\rceil
$$

## 9.6 API 错误模型

| 字段        | 类型              | 用途                   |
| ----------- | ----------------- | ---------------------- |
| code        | string            | 稳定的机器可识别错误码 |
| message     | string            | 错误说明               |
| fieldErrors | array / optional  | 字段级校验错误         |
| requestId   | string / optional | 请求追踪标识           |

### 错误码定义

|  HTTP Status | Error Code                 | 业务场景                   |
| -----------: | -------------------------- | -------------------------- |
|          400 | VALIDATION_ERROR           | 字段格式或参数错误         |
|          404 | CUSTOMER_NOT_FOUND         | 客户不存在                 |
|          404 | PLAN_NOT_FOUND             | 套餐不存在                 |
|          409 | CUSTOMER_EMAIL_DUPLICATED  | 客户邮箱重复               |
|          409 | CUSTOMER_HAS_SUBSCRIPTIONS | 客户存在订阅记录           |
|          409 | PLAN_HAS_SUBSCRIPTIONS     | 套餐存在订阅记录           |
|          409 | PLAN_INVALID_TRANSITION    | 套餐状态迁移非法           |
|          409 | PLAN_DELETE_FORBIDDEN      | 已发布套餐不允许删除       |
|          409 | PLAN_UPDATE_FORBIDDEN      | 已归档套餐不可编辑         |
|          409 | PLAN_BILLING_CYCLE_LOCKED  | 已发布套餐计费周期不可修改 |
|          500 | INTERNAL_ERROR             | 服务端异常                 |
| 无 HTTP 响应 | NETWORK_ERROR              | 网络连接异常               |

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

| 领域数据       | 数量 | 目的                 |
| -------------- | ---: | -------------------- |
| ACTIVE 客户    |   24 | 验证分页及正常操作   |
| INACTIVE 客户  |    6 | 验证状态筛选         |
| DRAFT 套餐     |    2 | 验证编辑、发布、删除 |
| PUBLISHED 套餐 |    3 | 验证已发布规则       |
| ARCHIVED 套餐  |    1 | 验证归档限制         |
| 订阅记录       |    0 | MVP 不实现订阅       |

所有 Seed 数据应为虚构数据，使用稳定 ID 和确定性的时间字段，方便自动化测试引用。

## 10.4 Mock 场景设计

| 场景编号 | 场景                     | 验证目标      |
| -------- | ------------------------ | ------------- |
| MOCK-001 | 正常查询                 | 列表及分页    |
| MOCK-002 | 空数据                   | Empty State   |
| MOCK-003 | 固定请求延迟             | Loading State |
| MOCK-004 | 服务端异常               | Error State   |
| MOCK-005 | 邮箱重复                 | 表单业务错误  |
| MOCK-006 | 非法状态迁移             | 领域规则      |
| MOCK-007 | 资源不存在               | 404 处理      |
| MOCK-008 | 网络异常                 | 重试能力      |
| MOCK-009 | 删除最后一页最后一条数据 | 分页修正      |
| MOCK-010 | 数据重置                 | 测试可重复性  |

不建议默认随机制造请求失败，否则会导致演示和自动化测试结果不稳定。异常场景应该能够通过明确的测试设置触发。

## 10.5 不同环境下的 Mock 策略

| 环境         | 数据策略                          |
| ------------ | --------------------------------- |
| 本地开发     | MSW + 可持久化数据                |
| 在线演示     | MSW + LocalStorage                |
| 单元测试     | 纯函数及独立测试数据              |
| 组件集成测试 | MSW + 隔离内存数据                |
| E2E 测试     | MSW + 独立浏览器上下文、固定 Seed |
| 未来生产环境 | 关闭 Mock，接入真实 API           |

项目需要提供明确的数据重置能力，使面试官可以恢复到初始演示状态。

## 整理补充：接口细节约定（待评审）

- 成功查询、创建、更新返回实体或原文定义的分页对象，不增加额外 data 包装；204 无响应体。
- PATCH 只更新提供的字段，不允许修改 id、createdAt、updatedAt；空更新和未知字段返回 400。可选文本以空字符串清空，响应中的可选空字段统一省略，不混用 null。
- Customer 创建默认 ACTIVE；基础信息 PATCH 不接受 status，状态接口只接受 status。邮箱去除首尾空格后进行大小写不敏感唯一校验，编辑时排除自身。
- Plan 创建请求不接受 status，默认 DRAFT；编辑只允许名称、描述、priceMinor、currency、billingCycle、features。currency 固定 USD；priceMinor 为安全范围内的非负整数。状态变更只通过 publish / archive。
- 套餐查询与客户共享 page、pageSize、keyword、sortBy、sortOrder，增加 status、billingCycle。关键词仅匹配名称；默认 createdAt desc。MVP UI 不开放 P1 自定义排序；API 基线排序字段只允许 createdAt，price 排序待 P1 细化。
- keyword 去除首尾空格，按名称大小写不敏感包含匹配；先筛选、再排序、最后分页。同时间戳以 id 作稳定次序，防止翻页漂移。超出有效页的请求返回空 items 和真实 total，UI 根据 total 修正页码。
- 参数类型或枚举非法、page 小于 1、pageSize 超过 100 返回 400；UI URL 解析先归一化后请求。日期范围筛选属于 P1，参数格式届时补充。
- fieldErrors 的候选结构为对象数组，每项包含 field 与 message；NETWORK_ERROR 是 Client 合成的错误，不是服务端 HTTP 响应。
- Mock 默认固定延迟 300ms；失败仅通过显式场景触发。持久化采用命名空间与数据版本，重置同时清空旧数据、恢复 Seed 并失效缓存。集成测试各用例重置 handlers 与内存数据，不共享脏状态。

## OpenAPI 交接状态

本轮交付的是设计规格。[openapi.yaml](../../contracts/openapi.yaml) 仍为占位，尚未生成或验证机器可读契约。本文件在 Phase 2 契约落地前是 API 设计输入；契约落地后，机器可读协议以 OpenAPI 为唯一来源，修改必须同步本设计与验收。生成类型、运行时校验、Mock 和真实后端一致性均待实施。
