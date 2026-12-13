# API & Mock Architecture — Phase2

状态：已实现的本地工程，以 [验证报告](../../specs/SPEC-000A-api-foundation/verification.md) 为证据。协议以 [OpenAPI](../../contracts/openapi.yaml) 为唯一来源，取代原占位与Phase0建议；BR仍以 [领域设计](../domain/domain-design.md) 为准。

```mermaid
flowchart TD
 F[Feature API] --> C[openapi-fetch + Shared Client]
 C --> V[Generated operation and boundary validators]
 V --> N[HTTP boundary]
 N --> M[MSW Handler]
 N --> B[Controlled or future real backend]
 M --> S[Service: domain rules]
 S --> R[Repository]
 R --> D[Memory or LocalStorage]
 O[OpenAPI3.1] --> T[DTO + precompiled Ajv + operation manifest]
 T --> V
 T --> M
```

## Client与错误

[createApiClient](../../src/shared/api/client.ts) 只包装传输、类型、取消/超时、错误与边界校验；Feature适配器负责具体操作，不产生全局Toast。响应协议先验证，再产生ApiError：network、timeout、http、contract、cancelled，网络类没有伪造HTTP status。取消不会触发普通错误重试。400字段问题与409业务冲突由未来Feature表单处理。

错误包含kind、code、message、可选status/requestId/fieldErrors/cause。非法响应和未知状态/媒体类型被拒绝；响应契约错误不误报400。Client不重试，由Query按 [Query协作](query-integration.md) 控制。

## Mock分层

[Runtime](../../src/mocks/create-mock-runtime.ts) 创建隔离实例；Handler做HTTP结构验证和分发，Service负责规范化、邮箱唯一性和套餐状态迁移，Repository只读写Store。协议Schema不能单独代替业务规则。Customer持久化前验证完整规范化实体，失败无副作用。

Seed为30个虚构客户（24启用、6停用）与6个套餐（2草稿、3已发布、1归档），ID及时间稳定。Clock/ID可注入。内存实例互相隔离并防御性复制。LocalStorage使用saas-hub:mock:v1，损坏或版本不兼容时明确warn后恢复Seed；写失败不先改内存。不是生产级数据库、并发事务或多租户隔离。

NORMAL / EMPTY / SLOW / SERVER_ERROR / NETWORK_ERROR / DUPLICATE_EMAIL / INVALID_TRANSITION / NOT_FOUND / INVALID_RESPONSE为显式场景，不随机失败。INVALID_RESPONSE仅用于故意坏响应测试，正常响应断言失败为500。

## 启动、切换与重置

VITE_API_MODE=mock时在挂载React前await Worker启动；real时不加载Worker。VITE_API_BASE_URL默认/api/v1，VITE_MOCK_DELAY_MS默认300，变量均非密钥，构建后切换需重建。浏览器入口不导入msw/node。

安装版本MSW3.0.10使用onUnhandledFrame；未知业务请求禁止放行，Node测试在close时再次断言未匹配记录以让测试失败。浏览器页面navigate和静态资源可加载，业务API不因扩展名或导航而绕过检查。

浏览器控制：window.__saasHubMock.reset()恢复Seed、移除Handler覆盖、场景回NORMAL并发事件清空Query Cache；scenario(name)设定显式场景。只在mock模式提供。Node测试使用createMockServer的reset和每例独立实例。resetHandlers仅重置Handler，不清数据。没有伪造“Node CLI清浏览器LocalStorage”的mock:reset命令。

## 真实后端边界

同一个Feature API可换入另一个baseUrl的Client。通过受控本地HTTP服务器验证真实网络传输模式，不代表已接入生产后端、认证或计费系统。客户、套餐业务页面保持占位，完整Hooks留给后续业务阶段。
