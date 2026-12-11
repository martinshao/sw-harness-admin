# 统一 Agent 指令入口

## 当前阶段

当前项目仅为目录与文档骨架。未经新的实现任务，不添加业务代码、安装依赖或启用自动化。不得将占位资产描述为已实现或已验证的能力。

## 上下文入口

1. 阅读 [README.md](README.md) 了解项目状态。
2. 阅读 [docs/index.md](docs/index.md) 获取知识索引。
3. 阅读 [HARNESS.md](HARNESS.md) 了解共享核心与 Agent 适配边界。
4. 按任务读取 `specs/` 中对应规格；当前规格目录尚无正文。

## 资产边界

- 业务模块位于 `src/features/`，通用能力位于 `src/shared/`。
- 接口契约位于 `contracts/`；生成目录不作为手工维护源。
- Skills 唯一源为 `harness/skills/`；适配目录未来由同步流程生成。
- 后续仅报告实际运行的验证命令及结果；当前没有可执行检查。
