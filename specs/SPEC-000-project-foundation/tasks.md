# SPEC-000 工程任务台账

状态唯一来源。2026-12-11：**18 DONE、2 IN_REVIEW、4 BLOCKED**。本地工程验收通过不等于24项全部完成。保留原始依赖，先行实现的资产在上游验收缺失时不标DONE。完整证据见 [verification](verification.md)。

| ID     | 任务                                  | 前置依赖              | 原始验收      | 状态      | 实际范围 / 证据                                                  |
| ------ | ------------------------------------- | --------------------- | ------------- | --------- | ---------------------------------------------------------------- |
| P1-001 | Phase 0 知识基线整理及最初 Agent 指令 | Phase 0               | 文档评审      | DONE      | 既有9项设计资产、AGENTS、任务索引与上下文检索                    |
| P1-002 | Git、Node、pnpm 工程初始化            | P1-001                | 运行时检查    | DONE      | .nvmrc / engines / packageManager / lockfile；冻结安装通过       |
| P1-003 | React、Vite、TS 初始化                | P1-002                | 启动及构建    | DONE      | Vite启动、生产构建及Chromium启动通过                             |
| P1-004 | TypeScript、ESLint、Prettier          | P1-003                | 静态检查      | DONE      | 严格TS、ESLint10、Prettier均通过                                 |
| P1-005 | Application Shell                     | P1-004                | 页面运行      | DONE      | 1280×800截图已实际观察；E2E布局可见                              |
| P1-006 | Router 与 Feature 骨架                | P1-005                | 导航测试      | DONE      | 首页、双导航、404、刷新，P1-T02—06                               |
| P1-007 | Provider 与 ErrorBoundary             | P1-005                | 组件测试      | DONE      | 真实App挂载、独立QueryClient、P1-T07异常边界                     |
| P1-008 | 架构依赖硬约束                        | P1-006                | 正反例检查    | DONE      | 8项架构正反例：别名、相对路径、重导出、循环及领域React依赖       |
| P1-009 | Vitest、Testing Library               | P1-007                | 测试执行      | DONE      | 6项Vitest组件/集成；覆盖率命令可用                               |
| P1-010 | Playwright                            | P1-006                | 浏览器测试    | DONE      | 2项Chromium测试，覆盖P1-T06/08及键盘/窄屏                        |
| P1-011 | 完善 Context Index                    | P1-001、006           | 知识检索验证  | DONE      | 任务路由及独立Codex定位STATE-001                                 |
| P1-012 | 完善 AGENTS.md、CLAUDE.md             | P1-011                | 双 Agent 读取 | BLOCKED   | 指令已实现、Codex读取通过；Claude读取尚缺真实环境                |
| P1-013 | Spec 与任务模板                       | P1-001                | 模板评审      | DONE      | 7种模板，引用和必需文件校验通过                                  |
| P1-014 | Development Workflow                  | P1-013                | 流程评审      | DONE      | S/M/L/XL工作流、失败闭环、任务状态机已审查                       |
| P1-015 | prepare-task Skill                    | P1-011、014           | Skill 验证    | DONE      | prepare-task源与reference，独立Codex实际读取并按其准备任务       |
| P1-016 | verify-delivery Skill                 | P1-009、010、019      | Skill 验证    | DONE      | verify-delivery源与reference；主会话按其运行verify:all及记录失败 |
| P1-017 | Skill 双 Agent 同步机制               | P1-015、016           | 一致性检查    | DONE      | 双目录同步、资源一致、陈旧文件检测和清理正反例通过               |
| P1-018 | State 与 Handoff                      | P1-013                | 跨会话恢复    | IN_REVIEW | 状态及handoff已落盘；独立Codex只读恢复部分通过，真实续作待验收   |
| P1-019 | 统一 Verification Commands            | P1-004、008、009、010 | 命令执行      | DONE      | verify与verify:all退出0，各子检查及浏览器通过                    |
| P1-020 | Harness Consistency Check             | P1-012、017、018、019 | 正反例检查    | IN_REVIEW | HC-001—010及正反例本地通过；上游P1-012/018仍待完整验收           |
| P1-021 | GitHub Actions CI                     | P1-019、020           | CI 执行       | BLOCKED   | CI YAML已落盘；远程运行与保护策略未验证                          |
| P1-022 | Feedback 初始机制                     | P1-014                | 模板评审      | DONE      | 反馈模板、归因分类、索引及实际HI-001记录                         |
| P1-023 | 双 Agent Smoke Test                   | P1-021、022           | 实际任务验证  | BLOCKED   | 独立Codex只读部分通过，Claude/同基线编码/跨Agent交接未执行       |
| P1-024 | 阶段交付与基线固化                    | P1-023                | 最终验收      | BLOCKED   | 交付文档与报告已写入；依赖023未通过，不创建完成标记或tag         |
