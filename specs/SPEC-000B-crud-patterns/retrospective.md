# Phase 4 优先交付复盘

真实输入：b3da378客户实现/审查/复盘，本轮新Skill只读准备、第二业务调用、基线与最终检查；无严格对照实验，不报生产率提升。

- 新上下文从索引/Skill找到组件、7个套餐API、BigInt金额与状态约束，指出SPEC002缺任务入口及旧文案；补计划/入口并保持主台账唯一。
- 组件抽象保持薄容器，新增PageHeader共享展示，StatusTag增tone而不定义通用业务状态；不包装无收益DetailDrawer，不抽CRUD Engine。
- 本轮真实fixture误报根因与确定性修复见 [HI-003](../../harness/improvements/HI-003-fixture-and-skills.md)。
- Plans保留独立领域表单/URL/Hooks，重复少量结构优于状态机泛化。两模块实际调用和浏览器验证后才将组件标Reused，不升级Stable。
- 新缓存测试的未观察options被gcTime=0回收；只在该测试保留cache并clear。QueryObserver异步通知需要waitFor真实状态，而非立即快照；断言未削弱。
- Python通用Skill校验器缺PyYAML：记录not run，未装额外依赖；仓库yaml/frontmatter/路径/漂移与独立发现验证另列，不伪造该工具成功。
- Eval报告加入源码指纹和每次运行状态，故障只发生在临时副本；不将3步0→1→0说成浏览器注入或效率证据。

后续：获授权并签收后固定候选commit、fresh clone、远程CI、真实Claude/Codex交接；有新业务变化后再判断哪些候选可晋级Stable。订阅/导出/政策/严格实验延期，不机械补空Skill。

最终发现与修复：Playwright默认清理test-results导致前一步Eval报告丢失，配置专属子目录后完整verify:all再通过，并校验JSON指纹与0/1/0及浏览器passed；见HI004。命令打印成功路径不能代替读取最终产物。
