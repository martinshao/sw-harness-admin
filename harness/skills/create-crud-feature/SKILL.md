---
name: create-crud-feature
description: Implement or extend a SaaS Hub CRUD feature from a scoped specification, reusing the contract, components and engineering patterns. Not for product discovery or generic scaffolding.
metadata:
  version: '1.0'
---

# create-crud-feature

1. 先读取任务 Spec/AC、[CRUD 模式](../../../docs/patterns/crud-feature.md) 与 [组件目录](../../../docs/components/catalog.md)，按 prepare-task 核对基线、未提交工作和授权范围。
2. 区分领域变化点和公共不变量；输出复用计划、规则/契约影响、任务依赖和测试映射。缺关键业务或协议决定时只暂停受影响部分，不虚构路径/规则。
3. 复用生成 DTO、Feature API/Keys 和统一 Client；协议足够则不动生成文件。确需变更按 design-api-contract，Shared 不包含业务字段/状态机。
4. 实现纯规则/Mapper、URL、Query/Mutation、领域 UI；按 [查询写入](../../../docs/patterns/query-and-mutation.md) 和 [表单错误](../../../docs/patterns/form-errors.md) 处理取消、缓存、草稿、pending与不确定写入。
5. 按 [风险测试](../../../docs/patterns/testing-crud.md) 验证正反路径，执行 verify-delivery，记录真实命令、退出码、复用证据与例外、剩余风险和交接。不是运行该 Skill 就自动通过验收。

输出：计划/任务、实现和受影响文件、AC证据、复用差异、未验证项。不得扩大授权、弱化门禁、改写生成类型或创建万能CRUD引擎。
