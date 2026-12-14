# 最小套餐 P0 实施计划

本轮用户授权 Phase4重点、Phase5最小完整P0。沿用7个套餐API/Mock，未变更协议。任务唯一状态见 [主台账](../SPEC-000B-crud-patterns/tasks.md) 的P5-MIN，不复制状态。

PLN-001—009：列表、名称/状态/周期筛选、分页URL、增改详情、权益、发布/归档/删除；P1价格排序、订阅/计费/多租户延期。字段和状态以既有Spec/OpenAPI为准；表单权益按行输入，空行忽略、trim，不去重；金额通过已有money十进制转整数分。

复用 DataTable/SearchForm/FormModal/StatusTag/ConfirmDialog/ErrorState/PageHeader。领域UI/Schema/Hooks留在Plans；无跨Feature依赖。先纯规则/URL，再Hooks与组件，再页面与真实MSW浏览器。发布后周期不提交，归档只读，删除204修正页码；未知写入结果禁止重复提交。

验证：模型边界、表单生命周期、既有直接API非法迁移、双模块E2E与verify:all；复用和真实Claude/新会话缺口分别报告。回退只撤本轮新增套餐UI，不动协议；不自动执行回退。
