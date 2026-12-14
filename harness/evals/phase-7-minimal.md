# Phase 7 最小 Evaluation

## 实际范围

采用 SPEC-007 复制邮箱增量（非订阅/导出/删除政策），以及已有客户分页逻辑的隔离故障演练。无对照组、无真实Claude Runtime，不报告ROI/效率提升或双Runtime兼容结论。

## 可复现命令

`pnpm test:evals`：脚本读取实际 customer URL 模块并转译到 test-results 下临时副本，运行4条真实行为测试；注入 stale total 的 +1 偏移；恢复原副本。期望真实退出码 baseline=0、injected=1、restored=0，任何不符使命令失败。临时模块最终清理，交付源码不改。

产物：test-results/harness-evals/report.json 和三个日志；包含时间、源码指纹、预期/实际退出码。已加入verify，CI统一调用同一入口。该演练仅覆盖真实模块的纯逻辑与URL参数保留，不是注入版本的完整浏览器点击删除测试；正常版本的客户/套餐末页浏览器用例另跑。

首轮实测：0→1→0，整体退出0。原始日志由命令可重建，最终结果见 [验证](../../specs/SPEC-000B-crud-patterns/verification.md)。不得将预期失败算成应用缺陷，也不把功能已修好后重新破坏主工程。

## 留待外部与完整阶段

跨Runtime交接、订阅、导出、新删除政策、严格Baseline/Harness实验延期。独立Codex发现/Review是本轮有证据的子集，不冒充完整Phase7。
