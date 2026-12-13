# SPEC-000A 实施计划

按P2-001→规范与ADR→契约13操作→生成/Validator→Client→Store/Service/Handler→Query与契约测试→Harness/门禁→实际验证顺序执行。

修改范围：contracts、src/shared/api与lib、src/mocks、src/app启动与环境/QueryClient、tests/contract与基础设施测试、harness脚本/Skill/Workflow、API知识与CI。客户套餐页面保持占位。

Schema唯一源OpenAPI；通过Ajv2020编译独立校验函数及小型HTTP操作清单供浏览器使用，避免运行时解析YAML。只支持本工程实际用到的13操作和JSON媒体，不自建通用OpenAPI平台。生成资产统一只读漂移检查。

测试从归档的HTTP/业务验收矩阵编写，验证写入副作用、隔离、非法状态、重置、异常、取消、timeout及读重试。增加浏览器MSW启动和持久化验证；真实后端仅在受控本地HTTP服务器测试中验证Client切换，不声称生产接入。

回退：限本轮变更，不清理用户参考文档，不reset已有历史；浏览器持久化只保存虚构数据，版本冲突恢复Seed并明确提示。未引入数据库或真实外部服务。Phase1未完成外部验收由本轮授权允许继续工程实施，不伪造其结果。
