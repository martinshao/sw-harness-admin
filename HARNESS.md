# Harness 工程骨架

## 当前状态

已建立目录边界，并在 [知识索引](docs/index.md) 中沉淀九项 Phase 0 工程设计资产。文档属于待评审设计，尚未实现 Skill 同步、自动化脚本、工作流、评估或质量门禁。

## 共享核心

| 目录 | 用途 |
| --- | --- |
| `harness/skills/` | 唯一 Skill 源 |
| `harness/workflows/` | 研发工作流 |
| `harness/templates/` | 规格、任务、审查和交接模板 |
| `harness/scripts/` | 工程自动化脚本 |
| `harness/policies/` | 项目约束与质量策略 |
| `harness/state/` | 跨任务状态与交接 |
| `harness/evals/` | Harness 验证案例 |
| `harness/improvements/` | 复盘与改进记录 |

## Agent 适配

[AGENTS.md](AGENTS.md) 是统一指令入口；[CLAUDE.md](CLAUDE.md) 引用该入口。

未来将共享 Skills 同步到 `.claude/skills/` 与 `.agents/skills/`，不在适配目录维护独立副本。同步机制当前未实现。`.claude/settings.json` 保持空配置，`.codex/config.toml` 保持注释占位，不预设权限或运行行为。

项目级 Harness 也包括 [知识库](docs/index.md)、`specs/`、`contracts/`、`tests/` 和 `.github/`，不局限于共享核心目录。
