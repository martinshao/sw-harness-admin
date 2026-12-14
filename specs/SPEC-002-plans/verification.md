# 套餐最小P0验证

2026-12-14，基线b3da378 / main，当前未提交。完整verify:all已经通过58应用/107契约/10守卫/18浏览器；产物隔离后的最终复验及报告留存校验亦通过。

直接证据：[领域模型15项](../../src/features/plans/model/plan-model.test.ts)、[缓存3项](../../tests/integration/plan-cache.test.tsx)、[真实Client/MSW浏览器4项](../../tests/e2e/plans.spec.ts)、[原直接HTTP规则](../../tests/contract/plans.test.ts)。PLN-001—009对应原AC001—014；P1价格排序与订阅关联不包含。

实际复用DataTable、SearchForm、FormModal、StatusTag、ConfirmDialog、ErrorState、PageHeader；调用来自PlansPage/PlanSearchForm/PlanFormDialog，Customers回归保留。归档删除仍按原协议合法，没有擅自实施新删除政策。

首次浏览器17项中1项仅required标签定位失败，修正后新增5项定向通过、随后18项全套通过。没有Claude独立Review/新会话实现/远程CI或人工签收证据。任务状态唯一来源 [主台账](../SPEC-000B-crud-patterns/tasks.md) P5-MIN，最终结果见 [主报告](../SPEC-000B-crud-patterns/verification.md)。
