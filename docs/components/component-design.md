# Component Design

> 交付物：DEL-006 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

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

| 组件          | 职责                       | 优先级 |
| ------------- | -------------------------- | ------ |
| AdminLayout   | 后台应用布局               | P0     |
| PageHeader    | 页面标题及主要操作         | P0     |
| DataTable     | 通用数据表格模式           | P0     |
| SearchForm    | 查询表单容器               | P0     |
| FormModal     | 通用表单弹窗及提交生命周期 | P0     |
| StatusTag     | 状态映射及统一展示         | P0     |
| ConfirmDialog | 危险操作确认               | P0     |
| ErrorState    | 错误及重试                 | P0     |
| DetailDrawer  | 实体详情容器               | P1     |
| EmptyState    | 统一空状态                 | P1     |

## 11.3 DataTable 组件设计

DataTable 是本项目最重要的复用资产之一。

### 职责设计

| 应该负责         | 不应该负责             |
| ---------------- | ---------------------- |
| 表格基础布局     | 请求客户列表 API       |
| 分页展示         | 管理业务 Query Key     |
| Loading 展示     | 判断套餐是否能够删除   |
| 空状态处理       | 处理客户状态迁移       |
| 统一 rowKey 约定 | 控制全局业务状态       |
| 排序及分页事件   | 决定具体业务字段       |
| 错误及重试入口   | 自行维护服务端数据缓存 |

### 组件接口规格

仅定义设计层面的输入输出，不编写组件代码。

| 输入属性         | 职责                     |
| ---------------- | ------------------------ |
| columns          | 业务模块提供的列配置     |
| rows             | 当前列表数据             |
| rowKey           | 实体唯一标识             |
| loading          | 首次加载状态             |
| refreshing       | 后台刷新状态             |
| error            | 查询错误                 |
| pagination       | 当前页码、每页数量、总量 |
| onPageChange     | 分页变化回调             |
| onSortChange     | 排序变化回调             |
| onRetry          | 请求重试回调             |
| emptyDescription | 空状态提示               |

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

| 行为     | 设计要求                 |
| -------- | ------------------------ |
| 打开     | 根据当前任务初始化数据   |
| 关闭     | 未保存修改时提示确认     |
| 提交     | 先执行字段验证           |
| 请求中   | 禁止重复提交             |
| 提交成功 | 关闭弹窗、更新业务数据   |
| 提交失败 | 保留字段值并提示错误     |
| 字段错误 | 支持服务端字段级错误     |
| 再次打开 | 不保留上一实体的编辑状态 |

公共组件不应直接调用某个具体领域的 Mutation，而是由业务模块传入提交行为和提交状态。

## 11.5 SearchForm 组件设计

SearchForm 负责统一查询表单的布局、搜索和重置按钮，但不负责具体查询字段。客户模块提供企业名称、客户状态等字段；套餐模块提供套餐名称、套餐状态及计费周期等字段。查询提交时，将有效参数同步到 URL，并重置页码为 1。

## 11.6 组件抽象原则

这次不建设万能 CRUD Engine，不建设低代码 JSON Schema 渲染器，不建设全自动页面生成平台。

| 原则                    | 含义                       |
| ----------------------- | -------------------------- |
| Composition First       | 优先组件组合               |
| Domain Independence     | 公共组件不依赖具体业务     |
| Controlled Interfaces   | 关键状态由调用方管理       |
| Explicit over Implicit  | 明确输入输出，减少隐藏行为 |
| Progressive Abstraction | 从真实复用场景中提炼抽象   |
| Minimal Wrapper         | 不无意义包装整个 UI 组件库 |
| Testable Behavior       | 公共行为可独立测试         |

第一版公共组件在客户模块中形成候选实现，在套餐模块开发中验证其抽象是否合理。

## 整理补充：接口与责任边界

以下接口为设计规格，不是已实现组件 API：

| 组件          | 输入 / 输出                                                                 | 边界                                               |
| ------------- | --------------------------------------------------------------------------- | -------------------------------------------------- |
| AdminLayout   | menu、activeKey、children；导航事件                                         | 由 App 组装，不应迫使 Shared 反向依赖 App          |
| PageHeader    | title、description、actions                                                 | 不决定业务按钮权限                                 |
| SearchForm    | children、submitting、onSearch、onReset                                     | URL 写入由 Feature / 公共 Hook 负责                |
| FormModal     | open、title、initialValues、submitting、dirty、children；onSubmit、onCancel | 字段、Mutation 和服务端错误映射由 Feature 提供     |
| StatusTag     | label、tone                                                                 | Customer / Plan 状态映射在 Feature，不内置领域枚举 |
| ConfirmDialog | open、title、description、pending；onConfirm、onCancel                      | 业务确认规则由调用方决定                           |
| ErrorState    | message、retrying；onRetry                                                  | 不发送网络请求                                     |
| DetailDrawer  | open、title、children；onClose                                              | P1 抽象，P0 详情可直接组合原生 Drawer              |
| EmptyState    | description、action                                                         | P1 抽象，首版可复用原生 Empty                      |

FormModal 的表单校验由领域表单提供，容器管理提交生命周期而不复制整套字段状态。DataTable 与 FormModal 必须在两个模块实际复用，不能只使用两个独立组件的相同名字作为复用证据。

## Phase 3 实现入口

现有客户模块公共候选与实际调用约束见 [Customers 模式](customer-patterns.md)。历史设计表不代表每个组件已实现；第二模块复用仍待验证。

当前可发现公开入口、限制、测试与成熟度见 [组件目录](catalog.md)；历史设计清单不代表所有候选均应实现。
