# Query / Mutation Pattern

示例：[客户 Hooks](../../src/features/customers/hooks/use-customers.ts)、[Query 协作权威约定](../architecture/query-integration.md)。

服务端状态归 Query，已提交筛选/分页/排序归 URL，未提交字段归表单，本地 UI 标识归组件。规范参数必须同时进 Query Key 和真实请求。Query signal 一直传到 Client；取消安静处理，不能让旧筛选结果覆盖新查询。

写成功：先 cancel 对应旧详情查询，再以服务端实体更新 detail，失效 lists/options；删除先取消并移除 detail。刷新失败与写失败分离，不能诱导重复写。网络、超时、响应契约异常可能已经写入，禁止直接重试；先关闭/查询核实。Mutation 无自动重试。GET 重试策略沿用 Shared，不在每个模块重新定义。

只有最新成功且非 placeholder、非 fetching 的 total 能修正页码；保留筛选/排序并 replace URL。详情存在缓存时即使后台错误也保留编辑器及草稿。测试必须区分 mock adapter 的缓存验证和真实 Client/MSW HTTP 验证。
