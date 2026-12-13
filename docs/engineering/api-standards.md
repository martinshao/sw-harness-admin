# API Engineering Standards

状态：Phase2活动规范。来源：[Phase2指导](../../ref/SaaS-Hub-Phase-2.md)，实现见 [SPEC-000A](../../specs/SPEC-000A-api-foundation/spec.md)。HTTP协议唯一来源为 [OpenAPI](../../contracts/openapi.yaml)，领域不变量继续以 [Domain Design](../domain/domain-design.md) 为准。

# 五、Step 2.1：API Standards 接口规范体系

文件：`docs/engineering/api-standards.md`。

## 5.1 基础协议

| 规范项        | 标准                     |
| ------------- | ------------------------ |
| API 风格      | RESTful HTTP API         |
| Base Path     | `/api/v1`                |
| 格式          | JSON                     |
| URL           | 小写、复数资源名         |
| JSON 字段     | camelCase                |
| ID            | UUID                     |
| 时间          | ISO 8601，UTC            |
| 金额          | 整数最小货币单位         |
| 默认分页      | page=1、pageSize=20      |
| 最大 pageSize | 100                      |
| 排序          | asc / desc               |
| 状态          | 字符串枚举               |
| 错误          | HTTP Status + Error Code |
| 文档          | OpenAPI 3.1              |
| Operation ID  | 全局唯一且具有业务语义   |

## 5.2 HTTP Method

| Method | 场景               | 示例           |
| ------ | ------------------ | -------------- |
| GET    | 查询               | 客户列表       |
| POST   | 创建资源或领域命令 | 创建、发布套餐 |
| PATCH  | 部分更新           | 编辑客户       |
| DELETE | 删除               | 删除草稿套餐   |
| PUT    | 完整替换           | 暂不使用       |

资源更新与领域命令不同，不应允许任意修改 status 来绕过生命周期。

## 5.3 HTTP 状态码

| 状态码 | 含义       | 场景                 |
| ------ | ---------- | -------------------- |
| 200    | 成功       | 查询、编辑、状态变更 |
| 201    | 创建成功   | 创建客户、套餐       |
| 204    | 无响应体   | 删除                 |
| 400    | 请求不合法 | 参数或字段错误       |
| 404    | 不存在     | 客户、套餐不存在     |
| 409    | 状态冲突   | 邮箱重复、非法迁移   |
| 500    | 服务异常   | Mock 异常            |

401、403、429 等在认证、权限、限流引入后扩展。

## 5.4 字段语义

| 场景           | 约定                   |
| -------------- | ---------------------- |
| Required       | 必须提供               |
| Optional       | 可不提供               |
| Nullable       | 允许显式 null          |
| PATCH 缺失字段 | 保持原值               |
| PATCH null     | 清空允许清空的字段     |
| 空字符串       | 按字段规则拒绝或规范化 |
| 空数组         | 没有元素               |
| 服务端生成字段 | 客户端不得赋值         |
| 未定义字段     | 请求体拒绝未知字段     |

phone 缺失表示不修改，null 表示清空，非空字符串表示更新。

## 5.5 分页排序

| 参数      | 类型    | 约束         |
| --------- | ------- | ------------ |
| page      | integer | >=1          |
| pageSize  | integer | 1–100        |
| keyword   | string  | 可选、trim   |
| status    | enum    | 对应资源状态 |
| sortBy    | enum    | 指定字段     |
| sortOrder | enum    | asc / desc   |

```mermaid
flowchart TD
 A[原始集合] --> B[关键词过滤] --> C[条件筛选] --> D[稳定排序] --> E[计算过滤后总量] --> F[分页切片] --> G[响应]
```

总条数为过滤后数据总量；排序相同则按 ID 等稳定字段次级排序。超出最大页码返回空列表及实际总量，由前端决定是否修正 URL。

## 5.6 API 工程约束

| 编号    | 规则                             |
| ------- | -------------------------------- |
| API-001 | 所有业务接口必须存在于 OpenAPI   |
| API-002 | Operation ID 全局唯一            |
| API-003 | API 类型从契约生成               |
| API-004 | 禁止手改生成类型                 |
| API-005 | 请求通过统一 HTTP Client         |
| API-006 | DTO 不含 UI 专属状态             |
| API-007 | Mock 遵循 HTTP 协议              |
| API-008 | HTTP 失败不得伪装成成功          |
| API-009 | 以稳定 Error Code 处理错误       |
| API-010 | 金额使用整数最小货币单位         |
| API-011 | 列表遵循分页语义                 |
| API-012 | API 变更同步类型及测试           |
| API-013 | 破坏性变更需要确认               |
| API-014 | 测试未匹配业务请求必须失败       |
| API-015 | UI 禁止直接访问 Mock Repository  |
| API-016 | 请求、响应及业务规则具备验证证据 |

## 本工程确定的补充语义

- 所有请求拒绝未知字段；PATCH至少一个字段。id和时间由服务端生成，状态只能通过领域命令更新（客户创建允许指定初始状态）。
- phone、remark、description允许null清空；缺失不修改。创建时可省略，响应按实际是否有值返回可空字段。该首版协议以ADR-021取代旧Phase0“仅空字符串清空”的建议。
- 请求邮箱允许外层空白，Service规范化后以Customer响应Schema的真正email格式校验；持久化前完成校验，任何输入400不得留下脏写。
- USD价格为0至Number.MAX_SAFE_INTEGER的整数分；没有采纳示例100万美元上限。表单十进制输入不得通过浮点乘100转换。
- 当前sortBy仅createdAt，关键词只搜索名称；邮箱搜索、价格自定义排序和订阅仍需后续Spec。
- HTTP204没有JSON体；响应结构错误属于契约/服务端错误，不归为用户400。响应错误必须含稳定code、message，字段错误和requestId可选。
- 请求取消不作为普通失败；Client统一截止时间，Query仅对GET网络/5xx最多重试一次，Mutation不自动重试。
- 生成的类型、操作清单和预编译校验器属于确定性资产，通过api:check管理；不直接编辑。
