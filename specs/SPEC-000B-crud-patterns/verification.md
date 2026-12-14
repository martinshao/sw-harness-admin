# Phase 4 重点与 Phase 5—8 最小落地：Verification

日期：2026-12-14。输入Git基线 b3da378 / main。当前是未提交工作区；保留上轮Codex指南与导航变更。执行环境 Node24.15.0 / pnpm11.5.2，主Codex独占写入，两次独立只读Codex（发现与Review）。

## 实际范围

- Phase4主体：7个公共组件的文档/行为和第二调用；组件目录、CRUD/Query/表单/测试四模式；create-crud-feature/create-spec/write-tests/review-code四项新Skill（共享合计7项）、双适配生成、独立发现dry-run、正反例与Review。
- Phase5最小完整P0：Plans PLN-001—009、精确整数金额/权益、增改详情、发布归档删除、查询/URL/末页、异常及缓存；复用既有7 API、Mock和DTO，不改HTTP或pnpm锁文件。
- Phase6最小：BugFix/Refactor/Release工作流、动态Skill/合法任务状态、fixture合法输入、产物隔离。原门禁/契约不弱化。
- Phase7最小：SPEC007复制邮箱和真实分页模块隔离Eval；不是完整订阅、导出或效率实验。
- Phase8最小：范围地图、演示、报告与交接；不是Release或fresh clone。

## 命令与结果

| 检查                                | 结果          | 实际证据/边界                                                                                                                |
| ----------------------------------- | ------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| 首轮基线 pnpm verify:all            | 失败          | 已有指南新增合法链接未复制进guard fixture，31应用通过后在守卫失败，后续未运行；不声称基线全通过                              |
| 修复后的 test:guardrails            | 通过，0       | 原10项保持，新extra Skill错名/SUCCESSISH状态与漂移断言有效                                                                   |
| 新公共行为定向                      | 通过，0       | 7项；分页受控、显式搜索、dirty/pending、确认、状态/错误、刷新保留数据                                                        |
| 新模型/应用/缓存                    | 通过，0       | 完整门禁实际58项；Plans缓存3项分别验证Mutation/options、刷新失败resolve、迟到GET不覆盖                                       |
| 新套餐/复制浏览器定向               | 通过，0       | 5项，真实Client+MSW；不是adapter mock                                                                                        |
| pnpm harness:sync / harness:check   | 通过，0       | 7项Skill源与两适配目录一致；链接/frontmatter/状态检查                                                                        |
| Skill通用Python quick_validate.py   | 未运行成功，1 | 4次均缺PyYAML；不安装新依赖、不伪造成功。项目现有yaml校验/独立发现结果另列                                                   |
| pnpm verify:all 完整运行            | 通过，0       | 58应用、10守卫、107契约、18Chromium；格式/Lint/严格类型/架构/生成漂移/构建/Harness全部通过，另含Eval                         |
| Playwright/Eval产物隔离后的最终复验 | 通过，0       | 最终verify:all 58/10/107/18均通过；随后独立读取Eval JSON确认passed、SHA256匹配、exitCodes=0/1/0；浏览器专属.last-run为passed |
| git diff --check                    | 通过，0       | 未发现空白错误；最终资产变更后仍复核                                                                                         |
| 独立Review与补证复核                | 无剩余阻碍    | [Review](review.md)，不替代测试或人验                                                                                        |

## AC与实际可重现入口

| AC            | 证据                                                                                                                                                                                                                                                                                |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-P4-001     | [Shared7项](../../tests/integration/shared-patterns.test.tsx)、客户原13项E2E；容器不持业务API，调用方控制数据/分页/领域规则                                                                                                                                                         |
| AC-P4-002/003 | [组件目录](../../docs/components/catalog.md)、4模式、[独立新上下文发现](../../harness/evals/phase-4-discovery.md)；路径实际可从.agents使用，不假装自动发现/Claude已验证                                                                                                             |
| AC-P4-004     | [真实证据归集](evidence.md)、[复盘](retrospective.md)、[Review](review.md)，未编造修正次数或速度提升                                                                                                                                                                                |
| AC-P5-001     | [Plans模型15项](../../src/features/plans/model/plan-model.test.ts)、[Hook3项](../../tests/integration/plan-cache.test.tsx)、[浏览器4项](../../tests/e2e/plans.spec.ts)、既有直接HTTP非法状态测试107套件；金额/权益上下界与精度、生命周期、周期锁、只读、取消删除、失败输入、末页URL |
| AC-P6-001     | [守卫正反例](../../harness/scripts/tests/harness.test.mjs)：合法起点，额外Skill错名/任务非法状态/坏链接/漂移拒绝；架构原8项保留                                                                                                                                                     |
| AC-P7-001     | [复制组件2项](../../tests/integration/copy-email.test.tsx)、[浏览器1项](../../tests/e2e/customer-copy.spec.ts)，复制当前原文、不改变URL、拒绝反馈与防并发                                                                                                                           |
| AC-P7-002     | [脚本](../../harness/scripts/run-evals.mjs)、[边界与复现](../../harness/evals/phase-7-minimal.md)；实际模块副本四个行为用例，baseline0/injected1/restored0                                                                                                                          |
| AC-P8-001     | [交付地图](../../docs/delivery/phase-4-8-scope.md)、[演示](../../docs/delivery/interview-demo.md)、README/Harness/指南与实际命令一致                                                                                                                                                |

测试隔离：Hook每项新QueryClient，局部保留未观察缓存用于断言并clear；HTTP reset handlers/store/场景；浏览器独立context/固定Seed。单纯Hook mock不能冒充HTTP测试。组件关闭动画的测试不代替浏览器焦点/可见性。

## 产物与复现

- `pnpm test:evals` / `pnpm verify:all`：test-results/harness-evals/report.json及3份日志，含实际状态、时间、当前URL源码SHA256和子进程退出码。不是固定打印成功、也不是注入UI端到端。真实UI末页由正常版E2E验证。
- Playwright结果位于test-results/playwright，HTML报告playwright-report；专属outputDir不再清理Eval证据。CI现有递归artifact配置覆盖根目录，无新增依赖或忽略范围。
- 桌面与375px套餐截图经主Agent目视；最终窄屏截图等待aria-busy结束，表格容器内滚动、页面不横向溢出。截图不是人工业务签收。
- dist为本地构建；Vite保留约1.39MB主包（gzip约417kB）提示。没有做性能或专业安全审计，不声称NFR全面通过。

## 失败、修复与审查闭环

1. 基线guard fixture缺少.github/.nvmrc/.env.example/Playwright配置 → 补合法输入，不放松检查；[HI003](../../harness/improvements/HI-003-fixture-and-skills.md)。
2. 新组件测试Next Page本地化标题定位差异 → 改为真实页码意图；套餐required标签星号 → 稳定aria名称/范围匹配，未删行为断言。
3. options在gcTime0下回收 → 仅测试保留并clear；QueryObserver异步通知 → waitFor实际结果，不使用立即快照/任意延迟。
4. Python校验器缺yaml → 未通过如实记录；既有工程yaml校验与真实Skill发现不冒充该工具。
5. Eval指纹import未写report导致Lint失败 → 实际写入SHA256，并记录每次running/passed/failed，修复后门禁复验。
6. 完整verify:all后Playwright清理Eval报告 → 专属输出子目录，完整执行后再核实文件仍在；[HI004](../../harness/improvements/HI-004-artifact-isolation.md)。

## 外部缺口与状态

本地工作完成不等于整套Phase4—8都DONE。任务唯一状态见 [tasks](tasks.md)，人工签收前保留IN_REVIEW；真实Claude发现/执行和远程CI缺口单列BLOCKED。未发现Claude CLI；只发现Codex路径，未读取凭证。两次独立Codex不冒充两个Runtime。

没有候选提交/fresh clone/Release Tag、远程CI/保护策略、部署、人工签收；不自动执行这些操作。历史Phase1/2/3外部缺口不被本轮关闭。订阅/CSV导出/新删除政策、P1价格排序、严格对照实验和ROI延期。下一步先核查工作区，再在授权下完成候选提交与外部验收，而不是重新生成已落地业务。

## 最终交接结论

已完成本轮授权的本地范围，最终全套退出0，证据产物校验通过。22项任务为20 IN_REVIEW / 2 BLOCKED，原因见唯一台账。所有新增/修改生成适配均来自harness:sync；无协议/Mock/锁文件变更，无新依赖。后续只在真实外部验收具备后再推进DONE/发布基线。
