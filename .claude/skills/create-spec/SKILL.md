---
name: create-spec
description: Turn SaaS Hub requirements into scoped engineering specifications and testable acceptance criteria. Extend an existing Spec for small changes; not an implementation skill.
metadata:
  version: '1.0'
---

# create-spec

输入：用户目标、已有规格、PRD/BR/架构及协议。先检索 [规格索引](../../../specs/README.md)，避免重复编号。

1. 分离已知事实、假设与待决问题；复用已有输入，不要求用户重复提供仓库已知内容。
2. 按 [模板](../../../harness/templates/) 输出范围/非目标、行为与异常、BR/AC、协议影响、依赖和实施验收边界；简单变更补原 Spec，不机械新建。
3. AC用Given/When/Then，映射需求→任务→测试；边界、失败及副作用同样可验收。
4. 关键业务/兼容性未知不能当既定规则；保留待决事项，已授权且明确范围不反复审批。规格不代表代码已实现或人已验收。

输出：requirement/spec/acceptance 与必要 plan/tasks 草案、引用、待决清单；更新所属任务入口，不修改其他未完成台账。
