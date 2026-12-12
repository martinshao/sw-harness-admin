# SPEC-000：Project Foundation

状态：IN_PROGRESS。来源：[Phase 1 归档](../../ref/SaaS-Hub-Phase-1.md)，2026-12-11 用户明确授权实施全部24项工程任务。基线输入为已提交的 Phase 0（83a9108）。

## 目标与范围

建立 React / Vite / TypeScript 可运行应用外壳，含客户与套餐占位页、路由、Provider、ErrorBoundary；构建静态检查、测试、真实架构约束、最小共享 Harness、CI、状态交接与兼容性评估。

## 非目标

不实现客户 / 套餐 CRUD，不注册订阅，不实现 API、OpenAPI 或 MSW；不引入 Zustand、不部署、不推送远程、不降低既有架构和质量标准。

## 验收

P1-001—024 的原始依赖与验收保持不变，详见 [任务台账](tasks.md)。P1-T01—08 覆盖应用渲染、重定向、双模块导航、404、刷新、异常边界和 Chromium 启动。架构与 Harness 检查必须有合法正例、非法反例；pnpm verify 与 verify:all 必须非交互且失败返回非零，不自动修复文件。

## 限制

静态适配不等于双 Agent 实测。远程 CI、分支保护、两种真实 Agent 的同基线任务和交接缺少证据时保留未完成状态。依赖精确版本以安装锁文件为准。

## 输入指纹

Phase 1归档 SHA-256：`6b1a1f0e6588c6c8c7fb0a6c1c3f905e8d44fd44a19f0b2675dbf9a27db0cfc4`。本轮正式设计与实施以本Spec、plan、tasks和verification为活动资产，ref归档保留不改。
