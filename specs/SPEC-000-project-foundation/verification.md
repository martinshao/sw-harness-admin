# SPEC-000 实际验证报告

## 环境与被测范围

日期：2026-12-11，macOS，Node v24.15.0，pnpm 11.5.2。输入Git基线83a9108；本轮为未提交工作区，不冒充新的commit。原始Phase1输入SHA-256：`6b1a1f0e6588c6c8c7fb0a6c1c3f905e8d44fd44a19f0b2675dbf9a27db0cfc4`。

## 最终本地结果

| 命令 / 操作                     | 结果             | 证据范围                                                            |
| ------------------------------- | ---------------- | ------------------------------------------------------------------- |
| pnpm install --frozen-lockfile  | 退出0            | 锁文件可复现安装（同机验证，不等同全新机器）                        |
| pnpm verify:all                 | 退出0            | 最终应用代码通过完整聚合门禁                                        |
| format:check / lint / typecheck | 均通过           | 严格TS、类型感知Lint、Hooks、Prettier                               |
| architecture:check              | 通过             | 真实TypeScript解析、依赖边界与循环                                  |
| pnpm test                       | 6项通过、2个文件 | App入口、重定向、导航、404、Query隔离、异常边界                     |
| pnpm test:guardrails            | 10项通过         | 8项架构正反例与2项Harness正反例                                     |
| pnpm build                      | 退出0            | 生成dist；无构建错误                                                |
| pnpm harness:check              | 通过             | HC-001—010，两个Skill源及生成资源一致                               |
| pnpm test:e2e                   | 2项Chromium通过  | 生产预览：导航、刷新、404恢复、无pageerror、键盘和375px无横向溢出   |
| pnpm test:coverage              | 退出0            | 补App入口测试前执行，5项测试通过；当时行覆盖72%，不是最终覆盖率指标 |
| 开发启动与视觉观察              | 通过             | Vite就绪，客户页1280×800截图实际检查；开发进程未作为E2E复用         |

最终聚合检查在21:56—21:57左右执行；更新台账后仅做文档格式及Harness引用复核，不声称重新跑过未变更的业务代码。

## 已发现问题及修复

- 初始Hooks规则缺少插件注册：已补注册，Lint通过；未禁用规则。
- 错误兜底重复alert角色：删除外层冗余语义，保留Ant Design Alert，原断言通过。
- 环境变量默认any：以unknown接收并收窄，不用类型断言掩盖。
- Harness反例fixture缺少CHANGELOG：补齐合法fixture后验证先通过，再注入多种失败，未降低反例断言。
- Prettier对测试初始化文件首次格式化后仍有差异：再次格式化并确认format:check通过。
- 本地已有Vite开发进程导致新开发测试服务器锁冲突：Playwright改为构建后生产预览；不复用不明进程、不绕过锁、不跳过测试。
- Skill Creator自带Python quick_validate脚本因环境缺PyYAML未运行成功；未安装全局Python依赖。项目自带yaml解析、Frontmatter及同步正反例已通过，但不宣称该Python验证器通过。

## 非阻断限制

构建JS单包约777.90kB、gzip250.85kB，触发500kB提示；未调高阈值隐藏提示。当前仅记录体积基线，不代表达到未定义的性能预算。尚未做真实API、Mock、CRUD、跨浏览器及生产托管验证。

## 独立Agent与外部验收

[兼容性报告](../../harness/evals/phase-1-compatibility.md) 记录独立Codex只读发现和恢复。该会话命令审批被拒绝，未重试，不能提供独立执行通过证据。主会话的本地运行不替代独立Agent测试。

Claude Code CLI未发现；真实双Agent同基线版本号编码和Claude→Codex续作未执行。远程GitHub Actions、分支保护未执行 / 确认；没有自动提交、推送或打phase-1-foundation标签。

结论：18项任务DONE，P1-012/018/020/021/023/024未全部满足验收。应用底座与最小Harness可本地运行，**Phase 1未最终关闭**。具备Claude环境及远程操作授权后，按eval案例补证据，再审查上游依赖、固化基线，不提前进入Phase2。

## 实际锁定的主要依赖

- @tanstack/react-query: 5.108.7
- antd: 6.7.3
- react: 19.3.1
- react-dom: 19.3.1
- react-router-dom: 7.18.7
- @eslint/js: ^10.0.1
- @playwright/test: 1.65.2
- @testing-library/jest-dom: 8.0.0
- @testing-library/react: 16.3.3
- @testing-library/user-event: 14.6.15
- @types/node: 24.19.5
- @types/react: 19.3.3
- @types/react-dom: 19.3.0
- @vitejs/plugin-react: 6.3.1
- @vitest/coverage-v8: 5.1.2
- eslint: ^10.16.0
- eslint-config-prettier: 10.2.0
- eslint-plugin-react-hooks: 7.1.1
- eslint-plugin-react-refresh: 0.5.8
- jsdom: 31.1.0
- prettier: 3.10.2
- typescript: ~5.9.3
- typescript-eslint: 8.75.0
- vite: 8.4.2
- vitest: 5.1.2
- yaml: 2.9.1
