# 套餐管理功能规格

> 交付物：DEL-009 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

## 规格行为

- 列表展示名称、格式化价格、计费周期、状态与操作，支持分页、名称搜索、状态和周期筛选，提交条件同步 URL 并回到第一页；默认 createdAt desc，价格自定义排序为 P1。
- 创建表单遵循 PRD 字段边界：名称、USD、MONTHLY / YEARLY、非负金额，权益最多 20 项且每项最多 100 字符。状态由服务端固定 DRAFT，客户端不能自行指定。
- 表单金额最多两位小数，转换为整数 USD 分；拒绝负数、超过两位小数、非有限值和安全整数范围外输入，不采用静默截断或四舍五入。展示将 priceMinor 转回两位小数。
- DRAFT 可编辑和发布；PUBLISHED 可编辑但不能改 billingCycle，不可删除，可归档；ARCHIVED 只读，不可编辑、发布或恢复。拒绝非法迁移而不是依赖按钮隐藏。
- 发布与归档通过独立 Command Endpoint，先确认再请求。DRAFT 不直接归档，ARCHIVED 不能重新发布；这些请求返回 409 / PLAN_INVALID_TRANSITION。
- 删除仅允许无关联记录的 DRAFT 或 ARCHIVED；PUBLISHED 返回 409 / PLAN_DELETE_FORBIDDEN。V1.1 再启用订阅关联删除规则。
- 详情包含全部权益和时间信息；新增 / 编辑复用 FormModal，列表复用 DataTable。只读详情可使用原生 Drawer。
- 发布、归档后失效详情、列表、可用套餐选项缓存；创建、编辑与删除采用相应列表 / 详情刷新规则，不把套餐状态放进全局 Store。

## 数据与异常

使用 [API 设计](../../docs/architecture/api-mock-design.md) 的 7 个端点。错误码 PLAN_BILLING_CYCLE_LOCKED、PLAN_UPDATE_FORBIDDEN、PLAN_INVALID_TRANSITION 应明确提示；字段校验返回 400，资源不存在返回 404。直接调用接口也必须获得同样约束。

## 边界和非目标

权益编辑属于普通创建 / 编辑字段，不增加独立权益服务。Mutation 失败保留输入，查询失败可重试，写入成功但缓存刷新失败不重复写入。没有真实计费、税、折扣、多币种或套餐复制能力。

关联：[验收与完整 P0 追踪](acceptance.md)、[通用 AC](../README.md)。

## Phase2协议对齐

套餐description采用缺失不修改、null清空语义（ADR-021）。HTTP字段、状态及错误以正式OpenAPI为准；不改变本文件的业务范围和需求编号。

## 本轮实施

Phase4优先任务同时授权最小套餐P0；当前方案见 [计划](plan.md)、[台账入口](tasks.md)、[验证](verification.md)。头部“未实现”保留为Phase0历史状态，不代表当前结论。
