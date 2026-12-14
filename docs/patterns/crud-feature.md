# CRUD Feature Pattern

入口：[create-crud-feature](../../harness/skills/create-crud-feature/SKILL.md)、[组件目录](../components/catalog.md)。依据已实现 Customers 及真实 [Phase3审查](../../specs/SPEC-001-customers/review.md)，不是理想化生成器。

不变量：App h1 + Feature PageHeader、受控查询/分页、pending 保护、错误保留草稿、缓存一致性、验收证据。
变化点：字段、状态机、过滤、排序、DTO、命令、错误码、允许条件均在 Feature。Customers 的 ACTIVE/INACTIVE 不能抽象成 Plans 的发布/归档。

顺序：Spec/BR/AC → 发现契约与组件 → 纯规则/Mapper/URL → Feature API/Keys/Hooks → UI组装 → 边界与HTTP/浏览器 → Review/验证。复用生成实体，不复制 DTO；不新增通用 CRUD Engine。边界与状态仍以 [AGENTS](../../AGENTS.md) 及正式规范为准。

[查询与写入](query-and-mutation.md)、[表单错误](form-errors.md)、[测试](testing-crud.md) 只在相应任务读取。第二模块适配不是把客户文件名和文字机械替换。
