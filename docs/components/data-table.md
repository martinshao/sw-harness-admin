# DataTable：受控表格（Documented v1）

公开入口：[源码](../../src/shared/components/DataTable.tsx)。接受 Ant TableProps<T>，默认small/细边框/内部横向960与视口约束纵向滚动，允许调用方覆盖size和scroll；舒适密度由Feature局部UI状态控制；新增 refreshing、errorMessage/onRetry。dataSource/columns/rowKey/pagination/loading/onChange 完全受控；不维护第二数据源、QueryClient 或业务请求。

loading 表达初载，refreshing 保留旧数据并提供文字状态；errorMessage 与 onRetry 配对展示错误。无数据语义通过 locale.emptyText 由 Feature 决定。分页/排序仅输出意图，Feature 更新 URL；服务端分页不能配本地 sorter 冒充全量排序。受控两向排序使用不含 null 的循环，避免 desc→null→desc 卡住。

使用：[客户页面](../../src/features/customers/pages/CustomersPage.tsx)；测试：[受控分页、刷新、错误重试](../../tests/integration/shared-patterns.test.tsx)。可访问性：稳定 rowKey、文本状态、明确重试按钮、容器横向滚动。不能由 Shared 判断某客户能否删除。
