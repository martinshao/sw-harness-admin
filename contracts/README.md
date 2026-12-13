# API契约

[openapi.yaml](openapi.yaml) 为客户6个、套餐7个HTTP操作的唯一协议来源，覆盖请求、响应、错误、参数、状态和示例。BR语义见 [领域设计](../docs/domain/domain-design.md)，[API规范](../docs/engineering/api-standards.md) 规定使用与变更。

## 命令

- pnpm contract:lint：Redocly OpenAPI3.1语法与引用校验。
- pnpm api:generate：生成 [API类型](generated/api.d.ts) 和src/shared/api/generated下的HTTP操作清单、Ajv2020预编译校验函数及声明。
- pnpm api:check：只读重新生成到内存，逐字比较全部4项资产，检查内嵌Schema示例，不改变工作区。
- pnpm test:api-types：虚拟TypeScript调用正反例，确保合法路径可编译、未定义路径和非法枚举被拦截。
- pnpm test:contract：Vitest+MSW HTTP/业务/Query/基础设施测试，不重复运行应用组件套件。
- pnpm contract:check：上述门禁聚合，失败非零。

所有生成工具固定于package和lockfile。更改后同步契约、生成资产、服务、消费方和测试；破坏性变更需评审。示例直接维护在契约Schema中，避免再维护一套分散样例。

预编译使用实际Ajv2020和ajv-formats实现，不在浏览器动态编译Schema或加载YAML；标准JSONSchema校验与本项目13个操作的HTTP解析分离。只支持本工程JSON和标准路径参数，不是通用OpenAPI Runtime。
