# Phase 1 工程说明

输入：[Phase 1 规划](../../ref/SaaS-Hub-Phase-1.md)，正式执行规格：[SPEC-000](../../specs/SPEC-000-project-foundation/spec.md)。现有合并知识资产继续使用，不按示例目录复制出另一套规范。

## 自动化映射

ARCH-001—005、008、010 由模块解析检查覆盖（含相对路径、别名、静态重导出及字面量动态导入）；ARCH-006/007 用 ESLint 限制页面全局 fetch、window.fetch、globalThis.fetch、XMLHttpRequest，其他绕行网络方式需语义审查；ARCH-009 未来由契约生成一致性落地，Phase 1 没有生成类型。核心规范仍见 [standards](standards.md)。

严格 TS、类型感知 ESLint 与 Hooks、稳定 QueryClient 已落实；exactOptionalPropertyTypes 开启，依赖兼容以实际 typecheck 为证据。不依赖正则匹配别名判断架构。非常量动态导入不能静态解析，应在 Review 中拒绝无法解释的跨模块加载。

## 运行时与依赖

Node / pnpm 精确版本见根配置，依赖来自 Phase 1 既定工具集。TypeScript 5.9 是兼容性保守选择，不盲目采用新主版本；实际包版本以锁文件为准。CI 使用相同命令且安装时冻结锁文件。

## 知识维护 CTX-001—008

唯一来源、BR / ADR 编号引用、不重复规则、行为变更同步文档、历史归档与有效规范区分、不存密钥或真实客户数据、自动检查链接。按任务阅读索引，不强制读取所有文档。

## 浏览器验收服务

Playwright 使用独立端口4173的生产构建预览，不复用开发服务器。这样既验证构建制品，也避免Vite 8的同项目开发进程锁与本地预览并存冲突；reuseExistingServer保持false，不跳过测试。
