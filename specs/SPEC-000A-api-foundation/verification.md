# SPEC-000A 实际验证报告

## 环境与范围

2026-12-12，macOS，Node24.15.0 / pnpm11.5.2。输入基线eaf2651，本轮Phase2为未提交工作区。先执行Phase1原有verify:all并通过，其外部验收缺口继续保留；本轮用户明确授权推进API工程。

原始Phase2指导保留不改；用户新增的Phase3参考文件未修改或实施。当前51项验收映射见 [acceptance](acceptance.md)，29项任务状态见 [tasks](tasks.md)。

## 最终实际结果

执行pnpm format、pnpm harness:sync、pnpm install --frozen-lockfile后，最终 **pnpm verify:all退出0**。

| 检查                                        | 结果                                                       |
| ------------------------------------------- | ---------------------------------------------------------- |
| Frozen install                              | 锁文件一致，同机可安装；不冒充全新机器验证                 |
| Format / ESLint / TypeScript / Architecture | 全部通过，没有关闭strict或弱化普通源码规则                 |
| App Vitest                                  | 6项通过                                                    |
| Guardrails                                  | 10项通过，覆盖架构/Harness正反例                           |
| Redocly lint                                | OpenAPI3.1、13操作通过                                     |
| api:check                                   | 类型、预编译JS/声明、操作清单4项资产一致；Schema示例通过   |
| test:api-types                              | 合法调用通过；未知路径、非法枚举编译失败                   |
| test:contract                               | 4个文件、107项通过，覆盖全部51项初始场景及额外边界         |
| Production build                            | 退出0                                                      |
| harness:check                               | HC-001—010及第三Skill同步/引用通过                         |
| Chromium                                    | 4项通过：原2项应用测试及2项API运行时、刷新持久化、重置场景 |

最后更新台账/报告后仅复核格式、引用与守卫，不声称又运行了一遍未变更的整套API测试。

## 证据含义

测试通过真实Fetch与MSW边界，不使用页面静态数组代替服务。创建、编辑、删除均有查询副作用断言；冲突测试核对错误码和数据快照不变。Node测试隔离Store、Clock、ID；浏览器刷新保留LocalStorage，Reset恢复Seed及场景。

同一个typed consumer可以切换到受控本地HTTP服务器；real初始化跳过Worker。此测试不代表生产后端、CORS、认证或计费系统已接入。Query集成使用真实QueryObserver/MutationObserver验证取消、重试、失效及写入成功后刷新失败不重复提交；完整业务Hooks与UI未提前实现。

## 已发现并修复的问题

- MSW3使用onUnhandledFrame，按实际安装类型适配。未知API不漏到真实网络，Node清理阶段再次断言未匹配记录，避免只收到500却让测试错误通过。
- 示例验证加入生成流程后，预编译函数顺序变化触发漂移；正式重新生成，不手改产物，反例仍只读。
- 独立审查发现邮箱可通过请求pattern却不满足规范化响应格式；现在先验证完整Customer再持久化，400前后数据快照不变。
- 正常响应漂移原被误报为输入400；现分类为500并补反例。故意INVALID_RESPONSE仍用于验证Client的contract错误。
- 畸形URI编码现转为路径ContractViolation，验证HTTP400与Client contract分类。
- Client以独立截止时间覆盖不响应AbortSignal的传输；取消/超时单独分类并清理监听器，不伪造HTTP状态。
- 异步Worker启动后键盘测试原先过早按Tab；现在先等应用可见再保留原焦点断言。
- 严格未知请求策略原先挡住页面刷新；现在区分非API导航/静态资源，API优先拒绝，原刷新和持久化测试均通过。
- Harness正例fixture补齐新增源码、测试、资源链接，仍执行破坏引用/Frontmatter/命令/同步等反例。

## 独立审查与未完成验收

独立Codex只读会话发现并复查三项修复，未修改文件、未宣称自己跑过整套测试，详见 [审查与Evaluation](../../harness/evals/phase-2-review.md)。最终命令由主会话实际运行；这不代表Claude/Codex两个Runtime已协作。

**26 DONE、1 IN_REVIEW、2 BLOCKED**。P2-027为IN_REVIEW（本地CI命令链通过，远程Actions尚未执行）；P2-028/029为BLOCKED。当前命令查询只发现Codex CLI，未发现Claude Code CLI；真实双Runtime独立实现、跨Runtime交接没有证据。远程保护策略和阶段Git固化同样未完成，未自动提交、推送、部署或打完成tag。

Phase1的旧外部缺口没有被本轮改成通过；本轮没有进入业务页面或实施邮箱搜索示例。

## 真实限制

主JS约893.06kB/gzip264.94kB，浏览器Mock分包约416.53kB/gzip161.05kB，保留Vite包体提示作为基线，不提高阈值隐藏。未做生产负载、多浏览器和真实后台验证；Mock持久化仅用于虚构数据，不具备生产级隔离/并发一致性。

新增版本以package及lockfile为准：openapi-fetch0.17.0、Ajv8.20.0、ajv-formats3.0.1、MSW3.0.10、Zod4.6.7、Redocly CLI2.90.0、openapi-typescript7.13.0。
