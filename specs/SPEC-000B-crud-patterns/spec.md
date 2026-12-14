# SPEC-000B CRUD Patterns

输入 [合订本](../../ref/SaaS-Hub-Phase-4-8-Complete.md)。本轮主规格；任务状态唯一来源 [tasks](tasks.md)。

## 范围

Phase 4：真实证据索引、不变量/变化点、公共组件文档与行为测试、CRUD/Query/表单/测试模式；create-crud-feature、create-spec、write-tests、review-code 四项新 Skill；同步适配器与可执行发现/漂移验证。复用现有 API，不建设 CRUD Engine。
Phase 5 最小完整套餐 P0 页面（SPEC-002），验证双模块复用，不实现 P1 排序。
Phase 6 最小补齐 Bug Fix/Refactor/Release 工作流、Skill/任务状态检查与正反例。
Phase 7 用 SPEC-007 客户详情复制邮箱作为小增量；隔离分页缺陷注入验证已有回归。订阅、导出、新删除政策和效率对照实验延期，不引入新协议。
Phase 8 交付地图、演示脚本、真实本地验证；fresh clone/远程 CI/Claude Code/人工签收/Tag/部署保留缺口。

## 约束与验收

ARCH-001—010、STATE 分工、现有 BR-CUS/BR-PLN 与 HTTP 契约不变；Shared 不承载领域规则。所有生成文件从源同步，不手改。每项能力对应 [acceptance](acceptance.md)，无执行证据不能标 DONE。
