---
name: review-code
description: Review SaaS Hub changes against Spec, contracts and actual diffs, reporting evidence-backed defects and validation gaps. Read-only unless fixes are explicitly in scope.
metadata:
  version: '1.0'
---

# review-code

输入：Spec/AC、Git基线、真实Diff/新文件、实际验证和已知限制。审查默认只读；修复仅在任务已授权范围进行。

1. 先核查工作区和实现，而非仅复述作者总结。按需求/BR/协议、层级边界、状态归属、缓存竞态、草稿/错误、可访问性及测试强度审查。
2. 优先报告可复现正确性/数据/安全/回归问题：严重度、文件与行、触发条件、影响和建议。不把个人风格偏好当阻塞缺陷。
3. 已有明确通过的检查不无理由重跑；缺证据写unknown/notRun；独立Review不替代测试、人审或第二Runtime。
4. 按 [Review模板](../../../harness/templates/review.md) 输出发现或明确未发现阻碍，保留未验证风险；修复后要求对应回归和复审关闭。

输出：有证据的问题清单、验证来源和适用验收缺口；不声称自动拥有提交/推送/合并权限。
