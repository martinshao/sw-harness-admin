# SearchForm：提交语义（Documented v1）

公开入口：[源码](../../src/shared/components/SearchForm.tsx)。children 是领域查询字段与操作；onSubmit 只表示显式提交，内部 preventDefault，不发请求。受控草稿由 Feature 持有，输入不立即更新 URL；提交/重置 page=1，翻页保留已经提交的全部条件。

示例：[CustomerSearchForm](../../src/features/customers/components/CustomerSearchForm.tsx)。已提交条件变更时同步草稿，不因翻页无故丢弃未提交输入；使用 label/aria-label，简单三项 Select 不需虚拟化。测试：[Shared](../../tests/integration/shared-patterns.test.tsx) 与浏览器。禁止固定 name/status 字段在 Shared 中，禁止自动请求。

## SPEC-008 交互

查询区独立卡片、桌面横向标签/窄屏纵向字段；收起按钮使用aria-expanded/controls与hidden fieldset，只隐藏不卸载字段，不提交、不清草稿。展开后保留输入；本地折叠状态不进入URL或Query。
