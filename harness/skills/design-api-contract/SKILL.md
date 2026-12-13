---
name: design-api-contract
description: Design or update SaaS Hub HTTP API operations, parameters, schemas or error contracts and coordinate generated types, consumers, mocks and tests. Use for API changes, not ordinary UI-only edits.
---

# Design API Contract

1. 读取任务Spec、领域BR和OpenAPI对应操作，先判断能否复用，不发明新路径或字段。
2. 按 [设计指南](references/contract-design-guide.md) 核对方法、operationId、请求/成功/错误/空值语义及Schema不能表达的业务约束。
3. 使用 [兼容性指南](references/compatibility-guide.md) 判断调用方与数据迁移影响。在当前任务已授权范围更新；超范围或破坏已发布消费者的变更先确认，不重复请求已有授权。
4. 编辑唯一契约源，运行pnpm contract:lint和pnpm api:generate，禁止手改任何生成类型、操作清单或校验器。
5. 同步Feature API、Mock Service/Handler、负面契约测试和文档。错误处理按 [错误指南](references/error-design-guide.md)。
6. 运行pnpm contract:check；按受影响范围运行verify或verify:all，记录命令、结果及未验证项，完成当前Spec交接。

输出Contract Diff、影响操作/Schema、兼容性、生成结果、消费和Mock测试证据、遗留风险。不因Skill存在取得发布、推送或读取凭证的授权。模板见 [API变更](assets/api-change-template.md)。
