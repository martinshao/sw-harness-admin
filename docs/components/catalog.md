# 公共组件目录

版本：Phase4/1。接口唯一来源是源码，示例链接到真实调用。当前接口按 Documented 管理；成熟度 Documented 仅代表接口、限制和测试明确；Reused 需第二模块实际渲染证据，Stable 不在本轮承诺。

| 组件 / 公开入口                                                | 文档                                                          | 业务调用               | 行为测试                                                   |
| -------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------- | ---------------------------------------------------------- |
| [DataTable](../../src/shared/components/DataTable.tsx)         | [受控表格](data-table.md)                                     | Customers / Plans 页面 | [Shared](../../tests/integration/shared-patterns.test.tsx) |
| [SearchForm](../../src/shared/components/SearchForm.tsx)       | [搜索](search-form.md)                                        | Customers / Plans 查询 | Shared                                                     |
| [FormModal](../../src/shared/components/FormModal.tsx)         | [表单](form-modal.md)                                         | Customer / Plan 编辑   | Shared、客户表单                                           |
| [StatusTag](../../src/shared/components/StatusTag.tsx)         | active 是兼容参数，tone 可表达领域颜色；children 必须提供文字 | 两模块状态展示         | Shared                                                     |
| [ConfirmDialog](../../src/shared/components/ConfirmDialog.tsx) | pending 保护关闭；confirmDisabled 表达结果不确定；无业务请求  | 删除、启停、发布/归档  | Shared、E2E                                                |
| [ErrorState](../../src/shared/components/ErrorState.tsx)       | message/onRetry；只发意图，不自行请求                         | 查询和详情             | Shared、E2E                                                |
| [PageHeader](../../src/shared/components/PageHeader.tsx)       | title/description/actions；h2 置于 App h1 下，不含领域权限    | 两模块页面             | 双模块E2E                                                  |

不新增无第二调用点支撑的 DetailDrawer 包装；领域详情暂直接组合 Ant Drawer。Shared 不包含状态迁移、金额、客户/套餐字段。复用证据见 [本轮验证](../../specs/SPEC-000B-crud-patterns/verification.md)。

第二调用点已接入 [PlansPage](../../src/features/plans/pages/PlansPage.tsx) 与 [PlanFormDialog](../../src/features/plans/components/PlanFormDialog.tsx)。套餐生命周期和客户回归均已实际通过，七个组件的双模块调用可标记 Reused；不因此标记Stable。最终证据见主报告。

## 后台视觉基础（SPEC-008）

[Icon](../../src/shared/components/Icon.tsx) 为无依赖线性SVG，默认aria-hidden并允许className/style转发，以兼容Ant Menu/Button；它是视觉原语，不新增业务模式。查询区与数据区独立布局，PageHeader保持原公开输入；DataTable默认small并支持调用方受控舒适密度，SearchForm提供保留草稿的折叠。详情和业务状态仍由Feature决定。
