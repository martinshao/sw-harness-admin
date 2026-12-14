# Phase 3 客户管理计划

基线 aed99d7 / main；风险 L；输入 [Phase 3](../../ref/SaaS-Hub-Phase-3.md)。

## 范围与实施

CUS-001—009 与现有创建时间排序；日期范围、邮箱搜索、导出、套餐 CRUD、订阅关联规则延期。遵循 ARCH 层级、STATE 状态归属和 BR-CUS-001/002；不新增依赖，不改 HTTP、生成类型或 Mock。

1. 验证基线与六个客户 API。
2. 表单规则 / DTO 映射、URL 归一化、Query 与 Mutation 缓存协作。
3. Shared 公共候选与客户列表、详情、表单、启停、删除。
4. 边界单元、组件、真实 Client+MSW 集成、浏览器回归、独立只读审查及修复。
5. verify:all、证据、交接与 Phase 4 输入。

写入不乐观提交、不自动重试。刷新失败不改报保存失败；不确定结果需先核实。编辑加载详情后挂载表单，后台更新不覆盖草稿。URL 负责已提交搜索与分页，表单保留草稿。

## 验收与回退

按 [acceptance](acceptance.md) 保留原 AC 并追加 P3 专用编号。人工验收、远程 CI、Claude Code 证据单列，不能以本地 Codex 结果替代。
回退为撤销本阶段 Feature / Shared 与文档，保留 API 基线；不自动提交或执行回退。
