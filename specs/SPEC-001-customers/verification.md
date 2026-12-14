# SPEC-001 Verification Report

- 日期：2026-12-13；Git 输入基线 aed99d7 / main；当前本轮变更未提交。
- Runtime：Codex 本地实施 + 独立 Codex 只读审查。Node v24.15.0 / pnpm11.5.2。
- 范围：客户 CUS-001—009、创建时间双向排序、六个 Shared 候选、测试、文档及 Harness 状态；未修改 HTTP 契约、生成类型、Mock、依赖和门禁。
- 总体状态：本地功能及最终完整门禁通过；人工验收待签收，不标 DONE。

## 验证命令与结果

| 检查                                 | 实际结果       | 退出码 / 说明                                      |
| ------------------------------------ | -------------- | -------------------------------------------------- |
| 实施前 pnpm verify:all               | 通过           | 0；UI6、契约107、守卫10、浏览器4                   |
| 本轮 pnpm verify:all（完整一次）     | 通过           | 0；UI31、契约107、守卫10、浏览器13                 |
| 最后导航测试隔离和窄屏遮挡修复后复验 | 进行中         | 最终结果待回填                                     |
| pnpm harness:sync                    | 通过           | 0；适配器一致，无共享 Skill 变更                   |
| 独立只读 Review / 复审               | 已关闭全部发现 | [审查记录](review.md)，不是 Claude 或人工验收      |
| 环境检查                             | 实际执行       | command -v claude 无输出；仅发现 codex，不读取凭证 |
| 远程 CI                              | 未执行         | 未推送/触发远程流水线，不以本地 verify 当 CI       |
| 人工验收、阶段 Git Tag               | 未执行         | 不自动创建 phase-3-customers Tag 或提交            |

最终完整复验已覆盖最后的测试隔离和窄屏样式修正，退出 0。桌面和 375px 窄屏截图经目视检查，菜单触发器不再遮挡标题；表格在容器内横向滚动，页面不横向溢出。失败历史保留如下。

## 自动验收追踪

| 需求 / AC                       | 实际证据                                                                                                         |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| CUS-001/002/003，AC-CUS-004     | 浏览器列表/搜索与 URL；纯 URL 非法参数、默认值、pageSize、keyword 边界                                           |
| CUS-004，AC-CUS-007             | 浏览器状态选择先保留草稿、查询提交、重置、分页条件和刷新恢复                                                     |
| CUS-005，AC-CUS-001/002/010/011 | 浏览器创建/邮箱大小写冲突/修正重试；纯 Schema 长度、Unicode、邮箱、枚举；既有真实契约唯一性测试                  |
| CUS-006，AC-CUS-003             | 浏览器编辑/服务器失败保留草稿；Hook 更新列表及详情；update DTO 不包含 status                                     |
| CUS-007，AC-CUS-005/012         | 删除取消、失败保留、重试成功、最后一页唯一记录删除后 URL 修正；契约 204/404                                      |
| CUS-008，AC-CUS-008             | 浏览器只读全字段详情、404 与恢复                                                                                 |
| CUS-009，AC-CUS-006/009         | 浏览器双向启停；Hook detail/list 更新；既有非法状态契约测试                                                      |
| CUS-010                         | 默认降序点击切升序，URL 与排序结果一致                                                                           |
| P3-AC-007—014                   | [追加验收](acceptance.md)：分页、详情、失败恢复、刷新、启用、防重复、草稿、页码                                  |
| AC-COM-003—010                  | loading/empty/error/retry、pending、脏数据确认、失败输入、写成功与刷新失败分离、键盘跳转与关闭焦点、窄屏内部滚动 |
| AC-COM-001/002                  | 暂不适用；第二模块未实现，不能宣称跨模块复用已证明                                                               |

## 测试层级与复现入口

- [纯模型与 URL](../../src/features/customers/model/customer-model.test.ts)：17 项。
- [表单组件](../../tests/integration/customer-form.test.tsx)：6 项；组件测试关闭 motion，不减弱可见性断言；浏览器保持真实动画。
- [缓存 Hook](../../tests/integration/customer-cache.test.tsx)：2 项，显式 mock Feature 适配器、每项新 QueryClient；保留未观察详情仅用于断言，结束清理。覆盖四种 Mutation 与写成功/刷新失败分离，不冒充真实 HTTP 测试。
- 原应用/导航/ErrorBoundary 6 项；壳层导航隔离列表，任何意外网络请求使测试失败。
- [真实 UI + Client + MSW 浏览器](../../tests/e2e/customers.spec.ts)：新增 9 项；每项全新浏览器 context/固定 seed，保留原 4 项回归。
- 既有 [契约测试](../../tests/contract/)：107 项；reset handlers/store，不对生成资产做手工修改。
- 本地产物 playwright-report/index.html、test-results/：可由 pnpm test:e2e 重建，已忽略 Git；不把截图当人工签收。

## 失败历史与修复

- 严格类型：动态字段名未收窄、getFieldsValue 返回 any、exact optional null 映射；已修正类型与纯转换，无禁用规则。
- 组件可访问名称与动画：Ant 中文按钮插空格、动画中的可见断言；关闭自动插空格、仅组件测试关闭动画，真实浏览器确认焦点与可见性。
- 测试定位：搜索与编辑同名 label、Table 测量行、虚拟 Select 选项；搜索标签区分、按真实行定位、三项状态使用非虚拟列表。
- 缓存测试：gcTime=0 即时回收未观察详情；局部保留测试缓存并显式清理，不改生产配置。
- 独立审查：草稿卸载、排序空态、边界、禁用期间焦点、不确定响应；全部修复，另补同步校验聚焦回归。
- 增量格式与导航隔离 Lint 曾失败；已格式化，改用 Promise.resolve 与显式 Request/URL 标识，不关闭门禁。
- 窄屏截图发现默认侧栏触发器遮挡标题；移动至 header 区并让出 header 留白，新增几何不重叠断言。

## 已知风险与未执行

Vite 主包约 1.37 MB（gzip 约 414kB），保留大包提示，未为消除提示扩大构建改造。HTTP/Mock 已是本地底座，没有生产后端或真实客户数据。日期范围、邮箱搜索、导出、套餐 CRUD、订阅 BR-CUS-003/004 不在本轮。

Claude CLI 未发现，真实 Claude Code 执行及双 Runtime 交接没有证据；远程 CI、人工验收、阶段 Git 基线待外部完成。历史 Phase 1/2 外部验收保留。没有自动提交、推送、部署或 Tag。

人工验收按 [acceptance](acceptance.md) 执行，结果回填本报告后再调整 DONE。后续模式见 [复盘](retrospective.md) 与 [组件候选说明](../../docs/components/customer-patterns.md)。

## 交付状态

21 项任务均已落盘：20 IN_REVIEW（本地工作及证据已具备，等待人工验收）、1 BLOCKED（P3-020 的远程 CI 部分未执行，本地完整门禁已通过）。状态以 [tasks](tasks.md) 为唯一来源，项目状态文件只保存入口及摘要。无剩余已知本地失败；独立复审没有剩余阻碍。

人工签收和获授权的提交/Tag 是下一步，不在本轮伪造完成。既有 Phase 1/2 外部缺口和真实 Claude Code 运行记录继续待补。
