# Phase 3 Customers 模式与候选组件

运行入口 [CustomersPage](../../src/features/customers/pages/CustomersPage.tsx)，协议复用 [Feature API](../../src/features/customers/api/customers.api.ts)，所有模型实体复用生成 DTO。这里只验证 Customers 一个业务模块，**不代表跨模块抽象已定型**。

| 候选                                                           | 当前职责                                | 调用约束                                                  |
| -------------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------- |
| [DataTable](../../src/shared/components/DataTable.tsx)         | Ant Table 中等密度和内部横向滚动        | 受控数据、列、分页、加载；不请求 API                      |
| [SearchForm](../../src/shared/components/SearchForm.tsx)       | 查询表单布局和提交                      | Feature 提供字段，草稿不写 URL，提交后重置 page           |
| [FormModal](../../src/shared/components/FormModal.tsx)         | 保存/取消、pending 关闭保护、脏数据确认 | Feature 提供校验与 onSubmit；pending 应覆盖校验及异步保存 |
| [ConfirmDialog](../../src/shared/components/ConfirmDialog.tsx) | 危险操作确认、pending 和不可重试状态    | 文案与领域规则由 Feature 提供                             |
| [StatusTag](../../src/shared/components/StatusTag.tsx)         | 文字与颜色共同表达状态                  | 不硬编码客户枚举                                          |
| [ErrorState](../../src/shared/components/ErrorState.tsx)       | 显式错误与查询重试入口                  | 不自动重试 Mutation                                       |

## 状态与缓存

[Hook](../../src/features/customers/hooks/use-customers.ts) 使用既有 Query Keys 和带 signal 的 API。URL 解析和规范输出见 [url-query](../../src/features/customers/model/url-query.ts)：默认参数省略、无效整数回退、仅支持 createdAt 排序。关键词按名称匹配，不搜索邮箱。

写成功先取消迟到详情请求并缓存完整服务端实体，再使列表和 options 失效；删除取消并移除详情。列表刷新失败与写失败分开反馈。网络、超时或响应契约异常的写入结果可能不确定，不自动重复提交。列表页码修正只能使用真实、已结束、非 placeholder 查询的 total。

编辑详情首次成功后挂载独立表单，初始值只初始化一次；后台失败显示警告，不卸载表单或覆盖草稿。字段与 DTO 转换见 [customer-form](../../src/features/customers/model/customer-form.ts)，编辑不发送 status，空 phone/remark 为 null。

## Phase 4 提取前的要求

- 第二业务模块实际使用前，不宣称 AC-COM-001/002 已通过。
- DataTable/SearchForm 当前为薄候选，先从真实第二调用点确定 API，而非提前添加列配置 DSL。
- 如提取 create-crud-feature Skill，应记录草稿保护、取消迟到详情、写/刷新失败分离、Query Client 隔离、URL 规范化和错误焦点回归。
- 组件测试关闭动画以稳定验证状态，浏览器仍使用真实动画并验证聚焦和可见性。

## Phase4后继入口

当前维护接口和成熟度查 [组件目录](catalog.md) 与 [CRUD模式](../patterns/crud-feature.md)。本文件保留Phase3来源；已新增四项共享Skill及套餐第二调用，不再把后继能力当未落地假设。
