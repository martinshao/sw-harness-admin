# SPEC-000A task status

2026-12-12: **26 DONE, 1 IN_REVIEW, 2 BLOCKED**. Local implementation is verified; remote CI and cross-runtime acceptance are not claimed. Evidence: [verification](verification.md).

| ID     | Task                          | Dependencies          | Acceptance   | Status    | Evidence                                                                          |
| ------ | ----------------------------- | --------------------- | ------------ | --------- | --------------------------------------------------------------------------------- |
| P2-001 | 检查 Phase 1 基线             | Phase 1               | verify:all   | DONE      | Phase 1 verify:all passed on eaf2651; historical external gaps retained           |
| P2-002 | 建立 API Standards            | P2-001                | 文档评审     | DONE      | API-001 through API-016 standards and normalized/null semantics                   |
| P2-003 | 完善 API 相关 ADR             | P2-002                | ADR 评审     | DONE      | ADR-013 through ADR-021 recorded                                                  |
| P2-004 | 定义通用 Schema 及错误模型    | P2-002                | 契约评审     | DONE      | Canonical schemas, errors, field constraints and examples                         |
| P2-005 | 客户六个接口契约              | P2-004                | OpenAPI Lint | DONE      | 6 customer operations passed OpenAPI lint                                         |
| P2-006 | 套餐七个接口契约              | P2-004                | OpenAPI Lint | DONE      | 7 plan operations passed OpenAPI lint                                             |
| P2-007 | 契约工具链初始化              | P2-003                | 工具执行     | DONE      | Pinned Redocly, openapi-typescript, Ajv and MSW toolchain                         |
| P2-008 | API 类型自动生成              | P2-005、006、007      | 类型检查     | DONE      | Generated API DTOs passed strict typecheck                                        |
| P2-009 | 生成资产漂移检查              | P2-008                | 正反例验证   | DONE      | 4 generated assets checked with read-only positive/negative drift tests           |
| P2-010 | Runtime Validator 技术验证    | P2-005、006、007      | Schema 验证  | DONE      | Precompiled schemas and UUID/email/date-time/HTTP validation tested               |
| P2-011 | API 环境配置                  | P2-003                | 配置测试     | DONE      | API mode/base URL/delay configuration tests                                       |
| P2-012 | 统一 HTTP Client              | P2-008、011           | Client Test  | DONE      | openapi-fetch client and typed feature adapters                                   |
| P2-013 | ApiError 及响应处理           | P2-012                | 错误场景测试 | DONE      | 204, field errors, conflicts, network/timeout/abort/contract tests                |
| P2-014 | DTO 与金额转换规范            | P2-008                | 转换测试     | DONE      | Zod plus BigInt decimal conversion and safe-integer boundaries                    |
| P2-015 | MSW Runtime 初始化            | P2-011                | 网络拦截验证 | DONE      | Browser and Node MSW interception; await startup                                  |
| P2-016 | Seed 与 Storage Adapter       | P2-015                | 数据重置测试 | DONE      | 30 customers / 6 plans; isolated memory, persistence, reset, clock/ID tests       |
| P2-017 | Customer Repository / Service | P2-005、016           | 业务规则测试 | DONE      | Customer CRUD, uniqueness, normalization and no dirty writes on 400               |
| P2-018 | Plan Repository / Service     | P2-006、016           | 状态机测试   | DONE      | Plan lifecycle matrix, error codes and unchanged state on conflicts               |
| P2-019 | Customer / Plan Handlers      | P2-010、017、018      | HTTP 验证    | DONE      | 13 HTTP operations with separate request/response error classification            |
| P2-020 | Mock 异常场景                 | P2-019                | 场景测试     | DONE      | Explicit scenario, unknown request, reset and handler isolation tests             |
| P2-021 | Query Integration 验证        | P2-013、014、019      | 集成测试     | DONE      | Query/Mutation observers, cache invalidation, abort, retry and refresh failure    |
| P2-022 | Customer Contract Tests       | P2-013、019           | 契约测试     | DONE      | CT-CUS-001 through CT-CUS-018 plus side-effect and boundary regressions           |
| P2-023 | Plan Contract Tests           | P2-013、019           | 契约测试     | DONE      | CT-PLN-001 through CT-PLN-018 plus error-code/state matrix                        |
| P2-024 | Infrastructure Contract Tests | P2-009、010、020、021 | 基础设施测试 | DONE      | CT-INF-001 through CT-INF-015, static types, drift and real HTTP fixture          |
| P2-025 | API 知识及指令更新            | P2-002、003、021      | 知识检索     | DONE      | API standards, architecture/model/query docs and task-aware context               |
| P2-026 | API Skill 与 Workflow         | P2-025                | Skill 执行   | DONE      | Third Skill with references/assets, API workflow and template synced              |
| P2-027 | API 质量门禁及 CI             | P2-022、023、024、026 | CI 验证      | IN_REVIEW | contract:check integrated into verify/CI; local verify:all passed, remote not run |
| P2-028 | 双 Agent 协作 Evaluation      | P2-027                | 实际任务验证 | BLOCKED   | Independent Codex review fixed 3 findings; cross-runtime execution not run        |
| P2-029 | 最终验收与基线固化            | P2-028                | 完整交付报告 | BLOCKED   | Delivery report written; external evaluation and Git baseline still pending       |
