# Phase 4—8 实际交付地图

输入 [合订本](../../ref/SaaS-Hub-Phase-4-8-Complete.md)，本轮按用户要求重点Phase4、其他最小化。基线b3da378；已有未提交Codex指南保留并更新入口。主任务唯一状态：[SPEC-000B](../../specs/SPEC-000B-crud-patterns/tasks.md)。

| 阶段         | 本轮落地                                                                 | 证据入口                                                                                                                      | 不宣称完成                                              |
| ------------ | ------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------- |
| 4 主体       | 组件行为测试、目录/4模式、四项新Skill、同步、独立发现/Review             | [组件](../components/catalog.md)、[发现](../../harness/evals/phase-4-discovery.md)、主报告                                    | Claude发现、人类签收、阶段Tag                           |
| 5 最小完整P0 | Plans列表/查询/分页URL、增改详情、权益/金额、发布归档删除；7组件第二调用 | [SPEC-002](../../specs/SPEC-002-plans/plan.md)、双模块E2E                                                                     | P1价格排序、Claude独立实现/Review、真实订阅             |
| 6 最小增量   | BugFix/Refactor/Release工作流、动态Skill/任务状态检查、fixture误报修复   | [SPEC-000C](../../specs/SPEC-000C-quality-harness/spec.md)、[HI-003](../../harness/improvements/HI-003-fixture-and-skills.md) | 远程保护、专业秘密扫描、生产安全审计                    |
| 7 最小迭代   | SPEC-007客户复制邮箱、纯逻辑隔离缺陷注入0→1→0                            | [增量](../../specs/SPEC-007-customer-contact-copy/spec.md)、[Evaluation](../../harness/evals/phase-7-minimal.md)              | 订阅、CSV导出、删除政策、严格对照ROI、跨Runtime交接     |
| 8 最小交付   | 本地图、演示脚本、核验命令、真实最终报告                                 | [SPEC-000D](../../specs/SPEC-000D-final-delivery/spec.md)、[演示](interview-demo.md)                                          | fresh clone、Release commit/Tag、部署地址、远程CI、人验 |

## 核心体系图

```mermaid
flowchart TD
  H[人：目标与签收] --> A[Codex / 可替换Runtime]
  A --> I[AGENTS + docs索引]
  I --> S[Spec / AC / tasks]
  S --> P[共享Skills与模式]
  P --> F[Customers / Plans领域实现]
  F --> U[Shared UI + Query + Typed Client]
  U --> C[OpenAPI / Generated / MSW]
  F --> V[verify:all / Review]
  V --> E[验证报告 / Handoff / Feedback]
  E --> P
```

模式与Skill是软约束；TS、解析型架构、契约运行时验证、测试、CLI退出码和CI是确定性反馈。没有配置好的远程保护，不能声称“无法跳过”。本地通过不能替代后端、远程、双Runtime或人工验收。

## 本地复现与外部验收

当前工作区：锁定版本安装 → pnpm verify:all → pnpm dev；详细使用 [Codex指南](../engineering/codex-development-guide.md)。不创建.env或读取密钥。

真正fresh clone必须等候选提交明确后，在新目录检出该提交、frozen安装、浏览器安装、启动与verify:all，并检查同commit CI。当前有未提交内容，不能用git archive旧HEAD或共享node_modules副本冒充fresh clone。没有用户授权不提交/推送/Tag/部署。

交付前核对：代码/测试/生成资产/Skills同步；本地结果；独立Review；AC对应；风险/外部缺口；人工签收。实际完成以主报告与代码为准，不因本文件存在就通过验收。
