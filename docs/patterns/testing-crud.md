# CRUD 风险驱动测试

按 AC→风险→断言选择测试，不追求数量。不为可逆文案修改机械加测试。

1. 纯模型：长度下界/上界/越界、Unicode、金额安全范围、URL非法参数/默认值、合法非法状态。
2. 组件：初始化、pending、dirty取消、字段错误/焦点、失败草稿、切实体；[Shared例](../../tests/integration/shared-patterns.test.tsx)。
3. Hook：每项 QueryClient；创建/更新/状态/删除后的详情与列表/options；刷新失败不能使成功写 rejected。[缓存例](../../tests/integration/customer-cache.test.tsx)。
4. HTTP：真实 Client+MSW，reset handlers/store/scenario/cache，未知业务请求必须失败。[契约例](../../tests/contract/plans.test.ts)。
5. E2E：隔离 context/Seed，CRUD/状态/URL恢复/末页/失败/窄屏/键盘；生产预览由 Playwright 管理，不复用端口。

测试编写时运行对应失败/成功路径，交付按影响 verify 或 verify:all；contract:check 已在 verify 中，不重复整套。静态/契约/守卫不能覆盖业务全部语义，Review补盲区。修测试定位/动画等待不弱化行为断言，不手改生成资产或扩大 ignore。
