# SPEC-000A acceptance trace

All 51 initial requirements were exercised locally. Parameterized boundary and review regressions increase the actual contract test count to 107. See [verification](verification.md).

| ID         | Requirement                     | Expected                 | Test                                                                  |
| ---------- | ------------------------------- | ------------------------ | --------------------------------------------------------------------- |
| CT-CUS-001 | 默认列表                        | 200，分页结构正确        | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-002 | 指定页码                        | 200，数据范围正确        | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-003 | 企业名称搜索                    | 200，符合条件            | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-004 | 状态筛选                        | 200，状态正确            | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-005 | 非法分页参数                    | 400                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-006 | 存在客户                        | 200，Customer Schema     | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-007 | 不存在客户                      | 404                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-008 | 创建合法客户                    | 201，真实写入            | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-009 | 缺失字段                        | 400                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-010 | 非法邮箱                        | 400                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-011 | 重复邮箱                        | 409                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-012 | 邮箱大小写及空格重复            | 409                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-013 | 编辑信息                        | 200，真实更新            | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-014 | 编辑保留自身邮箱                | 200                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-015 | 编辑为其他客户邮箱              | 409                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-016 | 停用客户                        | 200，INACTIVE            | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-017 | 删除客户                        | 204，无响应体            | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-CUS-018 | 删除不存在客户                  | 404                      | [customers.test.ts](../../tests/contract/customers.test.ts)           |
| CT-PLN-001 | 查询列表                        | 200                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-002 | 查询详情                        | 200                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-003 | 创建草稿                        | 201，DRAFT               | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-004 | 负数价格                        | 400                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-005 | 非整数最小货币金额              | 400                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-006 | 非法计费周期                    | 400                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-007 | 编辑草稿                        | 200                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-008 | 发布草稿                        | 200，PUBLISHED           | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-009 | 重复发布                        | 409                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-010 | 修改已发布价格                  | 200                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-011 | 修改已发布计费周期              | 409                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-012 | 删除已发布套餐                  | 409                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-013 | 归档已发布套餐                  | 200，ARCHIVED            | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-014 | 归档草稿                        | 409                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-015 | 编辑归档套餐                    | 409                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-016 | 重新发布归档套餐                | 409                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-017 | 删除草稿                        | 204                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-PLN-018 | 删除归档套餐                    | 204                      | [plans.test.ts](../../tests/contract/plans.test.ts)                   |
| CT-INF-001 | OpenAPI 能加载及校验            | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-002 | Operation ID 唯一               | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-003 | 示例符合 Schema                 | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-004 | 生成类型与契约一致              | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-005 | Client 正确处理 204             | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-006 | 正确处理 400 字段错误           | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-007 | 正确处理 409 业务错误           | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-008 | 正确处理 500                    | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-009 | 正确处理网络失败                | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-010 | AbortSignal 正确传递            | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-011 | 非法响应触发 Contract Error     | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-012 | 未定义业务请求失败              | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-013 | 数据重置恢复 Seed               | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-014 | Handler Override 不污染其他测试 | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |
| CT-INF-015 | Mock / Real Mode 配置正确       | Infrastructure invariant | [infrastructure.test.ts](../../tests/contract/infrastructure.test.ts) |

Additional coverage: [Query integration](../../tests/contract/query-integration.test.ts), [Browser runtime](../../tests/e2e/api-runtime.spec.ts), [Static API types](../../harness/scripts/check-api-types.mjs).
