---
name: write-tests
description: Add risk-driven SaaS Hub tests for changed behavior or missing acceptance evidence using existing Vitest, MSW and Playwright infrastructure. Not for cosmetic changes or test-count targets.
metadata:
  version: '1.0'
---

# write-tests

读取当前 Spec/AC、实际实现和 [测试模式](../../../docs/patterns/testing-crud.md)。

1. 按业务风险选择纯函数/组件/Hook/HTTP/E2E，列正常、非法、边界及数据副作用。先复用已有有力用例，不重复测试实现细节。
2. 每项隔离 QueryClient/Seed；reset handlers+store+scenario+cache。未知业务请求失败；mock adapter测试不冒充HTTP。
3. 合理的缺陷回归先展示真实失败，再最小修复；不在交付工作区人为制造缺陷。测试使用用户行为和可观察结果，不以源码关键词存在替代行为。
4. 跑定向命令，再按影响 verify/verify:all；如缺环境/依赖据实记录，不把not run写passed，不重复无理由全套。

输出：AC→测试映射、实际命令/退出码、失败修复证据、未覆盖风险。不删除失败用例、放宽断言、扩大忽略或关闭strict来过门禁。
