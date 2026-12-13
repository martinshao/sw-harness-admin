# Query协作基线

TanStack Query拥有服务端状态，禁止复制到Zustand（STATE-001）。URL与表单仍按 [前端架构](frontend-architecture.md) 各自管理。基础QueryClient：[query](../../src/shared/api/query.ts)；每个Feature维护自己的Key Factory与typed API，Shared不导入Feature。

键结构：customers/plans → lists → normalizedParams；details → id；options为未来选项前缀。全部有效过滤、分页、排序进入键和请求，缺省与显式默认参数归一。字符串关键词trim，空字符串与缺省等价。完整Hooks不在本阶段提前实现。

默认staleTime30s、gcTime5min、关闭focus刷新；GET网络/5xx只重试一次，400/404/409、contract、cancelled、timeout不重试，Mutation不重试。测试实例关闭重试/及时清理。

Query函数signal必须传到Feature API再传Client。不同参数键隔离，取消旧查询不能覆盖新参数结果。测试中用QueryObserver/MutationObserver建立请求、创建、失效、重查的实际集成Demo，而不是增加占位业务页面。

Mutation等待服务端确认；创建/修改失效lists并写入或失效详情；状态变更、发布、归档还失效关联options；删除移除详情并失效lists/options。写失败与写成功后刷新失败分开，失效查询使用不抛刷新错误的策略并保留写入成功状态，不诱导重新提交。对应 [Query集成测试](../../tests/contract/query-integration.test.ts) 验证。

Mock Reset先清数据、Handler和场景，再通过app层事件清QueryClient；测试分别清理server、runtime、QueryCache，不能只resetHandlers。
