# Frontend Architecture

> 交付物：DEL-004 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

## 6.1 技术栈最终设计基线

延续上一阶段的技术选型，并进一步明确每项技术的使用边界。

| 技术领域            | 技术选型              | 使用职责               |
| ------------------- | --------------------- | ---------------------- |
| UI Framework        | React                 | 组件化 UI              |
| Language            | TypeScript            | 静态类型系统           |
| Build Tool          | Vite                  | 开发及构建             |
| Package Manager     | pnpm                  | 依赖管理               |
| Router              | React Router          | 路由、URL 状态         |
| UI Library          | Ant Design            | 中后台基础组件         |
| Server State        | TanStack Query        | 服务端数据及缓存       |
| Client State        | React State / Context | 局部及少量全局状态     |
| Global Store        | Zustand（按需）       | 跨组件共享客户端状态   |
| Form                | Ant Design Form       | 表单状态与交互         |
| Schema Validation   | Zod                   | 边界数据及领域输入校验 |
| HTTP Client         | Fetch-based Client    | 统一网络请求           |
| API Contract        | OpenAPI 3.1           | 前后端接口契约         |
| API Type Generation | openapi-typescript    | 接口类型生成           |
| Mock                | MSW                   | 网络层模拟             |
| Unit Test           | Vitest                | 单元测试               |
| Component Test      | Testing Library       | 组件行为测试           |
| E2E Test            | Playwright            | 浏览器业务流程测试     |
| Lint                | ESLint                | 代码及架构约束         |
| Formatter           | Prettier              | 格式化                 |
| CI                  | GitHub Actions        | 自动化质量门禁         |

这里不在 Phase 0 锁定所有依赖的精确版本，Phase 1 初始化时再进行兼容性确认，通过 lockfile 固定实际安装版本。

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

| 内部模块   | 职责                     | 不应该负责           |
| ---------- | ------------------------ | -------------------- |
| pages      | 业务页面组装             | 直接实现 HTTP 请求   |
| components | 领域业务组件             | 直接操作其他领域数据 |
| hooks      | 查询、Mutation、交互编排 | 复杂纯领域计算       |
| api        | 客户接口调用             | 页面及弹窗逻辑       |
| model      | 类型、Schema、状态规则   | React UI             |
| utils      | 纯函数及数据转换         | 副作用和网络请求     |
| tests      | 当前领域测试             | 无关模块测试         |
| index.ts   | Feature Public API       | 暴露全部内部实现     |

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

ARCH-001—010 的唯一维护位置为 [Engineering Standards](../engineering/standards.md)。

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

| 状态分类            | 示例                           | 工具                      |
| ------------------- | ------------------------------ | ------------------------- |
| Server State        | 客户列表、套餐列表、实体详情   | TanStack Query            |
| URL State           | 页码、关键词、筛选、排序       | React Router              |
| Form State          | 字段值、校验、Dirty 状态       | Ant Design Form           |
| Local UI State      | 弹窗、Drawer、当前编辑对象 ID  | React useState            |
| Global Client State | 侧边栏、主题、全局用户偏好     | Zustand / Context（按需） |
| Derived State       | 按钮可用性、状态标签、计算结果 | Render-time Computation   |

React 官方文档强调，应避免冗余、重复及相互矛盾的状态；TanStack Query 则通过 Query Key 和缓存失效机制管理服务端数据。React Router 可以使用 URL Search Params 表达可导航的页面状态。

## 8.2 具体业务状态归属

| 状态                 | 所有者                       |
| -------------------- | ---------------------------- |
| 客户列表数据         | TanStack Query               |
| 客户详情数据         | TanStack Query               |
| 套餐列表数据         | TanStack Query               |
| 列表请求 Loading     | TanStack Query               |
| 列表请求 Error       | TanStack Query               |
| 创建请求 Pending     | Mutation                     |
| 当前页码             | URL Search Params            |
| 当前筛选状态         | URL Search Params            |
| 已提交搜索关键词     | URL Search Params            |
| 正在输入的搜索关键词 | SearchForm                   |
| 新增弹窗是否打开     | 页面局部状态                 |
| 当前编辑客户 ID      | 页面局部状态                 |
| 客户表单字段值       | Ant Design Form              |
| 表单校验错误         | Ant Design Form              |
| 套餐能否删除         | 领域规则计算                 |
| 侧边栏是否折叠       | Layout State，必要时 Zustand |
| 全局主题             | Context 或 Zustand           |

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

| 查询场景         | Query Key 逻辑结构                   |
| ---------------- | ------------------------------------ |
| 所有客户相关查询 | customers                            |
| 客户列表         | customers / lists / normalizedParams |
| 客户详情         | customers / details / customerId     |
| 所有套餐相关查询 | plans                                |
| 套餐列表         | plans / lists / normalizedParams     |
| 套餐详情         | plans / details / planId             |
| 可用套餐选项     | plans / options / published          |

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

| 业务操作       | 缓存策略                         |
| -------------- | -------------------------------- |
| 创建客户       | 失效客户列表查询                 |
| 编辑客户       | 更新或失效客户详情、客户列表     |
| 删除客户       | 清理对应详情缓存、失效客户列表   |
| 启用或停用客户 | 失效详情、列表及相关选项         |
| 发布套餐       | 失效套餐详情、列表及可用套餐选项 |
| 归档套餐       | 失效套餐详情、列表及可用套餐选项 |

如果删除的是当前页最后一条记录，需要根据最新总条数调整有效页码并重新查询。

## 8.6 React 状态与 Hooks 约束

| 规则编号  | 规范                                             |
| --------- | ------------------------------------------------ |
| STATE-001 | 禁止将 Query 数据重复复制到 Zustand              |
| STATE-002 | 禁止将表单完整字段值复制到全局 Store             |
| STATE-003 | 派生数据优先计算，不通过 Effect 同步             |
| STATE-004 | URL 管理已提交的列表查询参数                     |
| STATE-005 | 不使用 Effect 处理可以直接由用户事件处理的操作   |
| STATE-006 | 不提前使用 useMemo、useCallback 进行无依据的优化 |
| STATE-007 | 自定义 Hooks 必须具有明确的可复用职责            |
| STATE-008 | 复杂纯业务逻辑从 Hooks 中提取为纯函数            |
| STATE-009 | Mutation 执行期间防止重复提交                    |
| STATE-010 | 状态应尽可能接近其使用位置                       |

这些不是全部 React 最佳实践，而是 SaaS Hub 最应该优先落实的状态管理约束。

## 交接与约束来源

架构决策参见 [ADR Collection](adr/README.md)，规则见 [Engineering Standards](../engineering/standards.md)。Mock 是可替换网络边界，不是 Shared HTTP Client 对 Mock 模块的直接依赖；由应用启动阶段按环境决定是否启用拦截。生产 Feature 不导入 Mock。

目标源码目录只定义职责，不在本阶段创建源码文件。具体依赖版本、Node / pnpm 版本、构建和检测工具兼容性待 Phase 1 确认并锁定。

Phase2已实现的Query参数、键与重试细节见 [Query协作](query-integration.md)，后续实现以该活动文档及代码为准。
