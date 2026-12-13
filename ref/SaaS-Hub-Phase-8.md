# Phase 8：最终项目交付与面试演示

> 文档性质：新增交付设计。未创建真实项目发布、Git Tag、部署、测试报告或 Agent 实测结果。须以实际仓库和验证记录为准。

## 一、交付目标

最终交付不能只是一份可以启动的 React 后台，也不能只是一堆 AI 文档。面试题明确要求两个 CRUD 模块、公共组件、快速高质量迭代、前后端协作、兼容 Claude Code/Codex 的 Harness、可运行项目。Phase 8 的任务是将这些要求转化为面试官可以独立复现的证据。规格建议 `SPEC-000D-final-delivery`。

```mermaid
flowchart TD
 A[Verified product code] --> D[Delivery repository]
 B[Harness assets] --> D
 C[Real tests and eval evidence] --> D
 D --> R[Fresh clone verification]
 R --> P[Optional preview deployment]
 R --> M[Interview demo and handover]
 P --> M
 M --> E[Human acceptance and release tag]
```

前置条件：至少 Phase 5 双模块真实完成，必要质量门禁及双 Agent 验证有证据。Phase 6/7 的未完成能力需作为限制披露；不能因交付压力虚构结果。Phase 7 完整实验是高价值加分项，不是原题明确要求的第三个 CRUD。

## 二、面试题要求与交付证据矩阵

| 原始要求 | 实现 | 可复现证据 |
|---|---|---|
| React SaaS 后台 | Vite SPA + React + TS + Ant Design | README 启动、浏览器演示 |
| 至少两个 CRUD 模块 | Customers、Plans | SPEC-001/002、E2E、实际操作 |
| 公共表格表单复用 | DataTable、FormModal、SearchForm | 真实跨 Feature import 与测试 |
| 快速迭代 | Skills、Context、Spec、Workflow | 增量需求交付记录、实际时间 |
| 高质量 | 类型、架构、契约、业务及 E2E | 必需 CI、正反例、独立 Review |
| 前后端快速协作 | OpenAPI、生成 DTO、Client、MSW | 契约检查及 provider/consumer 实验 |
| Claude Code / Codex 兼容 | 共享指令、Skills 适配、Handoff | 新会话实测、真实命令记录 |
| 可运行项目及 Harness | 仓库、锁文件、文档、脚本 | fresh clone 验证 |

## 三、最终仓库资产地图

```text
saas-hub/
├── README.md                     # 最短启动和项目介绍
├── HARNESS.md                    # Agent 使用与维护入口
├── AGENTS.md                     # 共享项目指令
├── CLAUDE.md                     # Claude Code 入口
├── CHANGELOG.md
├── package.json
├── pnpm-lock.yaml
├── .nvmrc
├── .env.example
├── src/                          # 业务及基础设施
│   ├── app/
│   ├── features/customers/
│   ├── features/plans/
│   ├── features/subscriptions/   # 如实际完成
│   ├── shared/
│   └── mocks/
├── contracts/openapi.yaml
├── contracts/generated/api.d.ts
├── docs/                         # 当前权威工程知识
│   ├── index.md
│   ├── product/
│   ├── domain/
│   ├── architecture/
│   ├── components/
│   ├── patterns/
│   └── engineering/
├── specs/                        # 已实施及计划任务区分
├── harness/
│   ├── skills/
│   ├── templates/
│   ├── workflows/
│   ├── state/
│   ├── scripts/
│   ├── improvements/
│   └── evals/
├── .claude/skills/
├── .agents/skills/
├── .github/workflows/ci.yml
├── tests/
└── delivery/                     # 建议新增
    ├── acceptance-report.md
    ├── architecture-overview.md
    ├── agent-compatibility.md
    ├── evaluation-report.md
    ├── demo-script.md
    └── known-limitations.md
```

不将 node_modules、缓存、真实凭证、个人配置、包含秘密的完整 Agent 日志提交。生成 API types 与 Skills 适配目录按前序 ADR 随仓库提交。大型测试 Trace 可作为受控 CI artifact，报告中记录路径、运行 ID 和保留期限。

## 四、README：五分钟理解项目

建议 README 结构：项目目标、实际功能截图（如有）、已完成范围、运行环境、快速启动、工程命令、目录地图、API/Mock 切换、Harness 入口、质量证据、限制。截图和部署链接必须由真实运行生成，不预填不存在的地址。

### 4.1 快速启动示例

```bash
# 使用实际仓库 URL，不使用不存在的示例地址
# git clone <repository-url>
cd saas-hub
# 确认 Node 与 pnpm 版本符合仓库要求
node --version
pnpm --version
pnpm install --frozen-lockfile
# 按 .env.example 配置 Mock 模式（如项目需要）
pnpm dev
```

精确命令、Node 版本、端口及环境变量取自真实仓库。提供浏览器数据重置步骤；不能假定 CLI 能直接清除浏览器 LocalStorage。若 MSW Service Worker 未初始化、浏览器不支持或部署路径错误，README 提供诊断步骤。

### 4.2 验证入口

```bash
pnpm verify
pnpm contract:check
pnpm harness:check
pnpm test:e2e
pnpm verify:all
```

命令以实际 scripts 为准；若 Playwright 需要浏览器安装，提供真实安装指令和依赖说明。`verify:all` 已聚合某些命令时，不必让用户重复执行。所有必要命令在 fresh clone 实际运行确认。

## 五、HARNESS.md：Agent 使用手册

| 章节 | 内容 |
|---|---|
| Overview | Harness 范围、八大子系统及设计边界 |
| Quick Start | Claude Code / Codex 启动及项目根目录 |
| Context Discovery | AGENTS.md、docs/index.md 路由 |
| Specification | Spec、任务状态和验收 |
| Skills | 名称、触发条件、实际发现目录 |
| Workflow | 功能、API、Bug Fix、Refactor、Release |
| Verification | 命令、失败反馈、证据要求 |
| Handoff | 跨会话状态恢复及 Worktree |
| Governance | 权限、规则修改审批、生成资产同步 |
| Improvement | HI 记录、Evals、何时新增或删除规则 |

共享工程资产是核心，工具专属设置是适配器。说明 Codex 通过 AGENTS.md、Claude Code 通过 CLAUDE.md 引入共享指令的设计，并记录锁定版本上的实际测试结果。不要宣称所有工具、所有版本和所有运行模式均兼容。

### 5.1 面试官可直接尝试的任务指令

```text
从当前仓库根目录开始，读取项目指令与知识索引。
说明 Customers 和 Plans 分别如何使用 DataTable、FormModal，
指出实际源码及对应工程约束。不要修改任何文件。
```

```text
执行一项已批准的小型增量任务（以 specs 中 READY 任务为准）。
先发现上下文及适用 Skill，说明影响范围和验收标准。
完成最小修改，运行必要验证，记录实际结果和交接状态。
不要修改无关代码或降低质量门禁。
```

## 六、Fresh Clone 验收流程

在独立目录或干净工作树中检出候选 release commit，而不是使用已积累大量缓存与未提交文件的开发目录。

| 编号 | 检查 | 通过条件 |
|---|---|---|
| REL-001 | Git 状态 | 候选 commit 明确，工作区干净 |
| REL-002 | 依赖安装 | frozen-lockfile 成功 |
| REL-003 | 环境配置 | 示例完整，不依赖个人秘密 |
| REL-004 | 本地启动 | App Shell 与导航正常 |
| REL-005 | Customers CRUD | P0 验收通过 |
| REL-006 | Plans CRUD | P0 及状态规则通过 |
| REL-007 | 共享组件 | 两模块真实复用 |
| REL-008 | Mock | Seed、持久化、重置、错误场景可用 |
| REL-009 | 生成资产 | API types 和 Skills 一致 |
| REL-010 | verify:all | 真实退出码为 0 |
| REL-011 | CI | 候选 commit 的必需检查通过 |
| REL-012 | 双 Agent | 两个新会话真实执行记录 |
| REL-013 | 交接 | 新 Agent 无需旧聊天恢复任务 |
| REL-014 | 文档 | 链接、命令和功能范围准确 |
| REL-015 | 安全 | 无秘密、真实客户数据和未批准危险配置 |

不能在报告中将“未运行”标为通过；如缺浏览器、网络、Agent 账户权限或 GitHub 分支保护能力，应记录阻塞、影响和替代验证证据。

## 七、最终验证报告与 Release 管理

```markdown
# Final Acceptance Report
- Candidate commit:
- Tag:
- Date / environment / runtime:
- Included scope:
- Excluded or deferred scope:
- Fresh clone results:
- AC mapping and actual test results:
- Contract and architecture checks:
- CI run reference:
- Claude Code version and evidence:
- Codex version and evidence:
- Review findings / resolutions:
- Evaluation sample size and results:
- Failed / skipped / blocked checks:
- Known limitations and accepted risks:
- Human acceptance:
```

建议 Tag `v0.1.0-interview`；若已实现 V1.1 订阅及增量内容，可根据实际版本策略调整。仅在候选 commit 通过实际验收后创建。CHANGELOG 按 Added/Changed/Fixed/Limitations 记录真实功能和工程改动，不写尚未实现的能力。必要时准备回退到上一验收 Tag；不擅自 force push 或覆盖已有发布。

## 八、可选在线演示部署

Vite SPA 可部署至静态站点托管（例如 Vercel 或等价平台），但不是原题必需项。正式选择平台前确认账户、预算和真实配置。部署 Mock 版本须明确标注“演示环境 / 虚构数据”，不要把 Mock 伪装为生产服务。

```mermaid
flowchart LR
 C[Approved commit] --> B[Production build]
 B --> P[Preview deployment]
 P --> S[Smoke test]
 S --> A[Approved demo link]
 S -->|failed| R[Rollback or fix]
 R --> B
```

重点检查 SPA 路由 fallback、资源 base path、Service Worker 路径/作用域、HTTPS 或 localhost 安全上下文、构建阶段 VITE_API_MODE、直接刷新 `/customers` 和 `/plans`。真实后端未接入时不要把 `real` 模式标为可用生产环境；只能验证不会启动 Mock、请求按指定 base URL 发送等已实际验证行为。无需登录的 Mock 演示只允许虚构数据。

## 九、最终架构蓝图

```mermaid
flowchart TD
 H[Human engineer] --> E[Claude Code / Codex]
 E --> I[Agent instructions and adapters]
 I --> K[Context / Spec / Skills / Workflow / State]
 K --> O[Engineering control interface]
 O --> A[React application]
 O --> V[Verification gates]
 A --> F[Customers / Plans / optional Subscriptions]
 F --> U[Shared UI and typed HTTP client]
 U --> N[HTTP boundary]
 N --> M[MSW provider]
 K --> C[OpenAPI contract]
 C --> U
 C --> M
 C --> V
 V --> D[Verified delivery evidence]
 D --> R[Human review and improvement]
 R --> K
```

最重要的区分：Product System 是 SaaS Hub；Harness System 是项目级 AI 研发环境；Claude Code/Codex 是既有 Agent Runtime；CI、测试与静态分析提供确定性验证。没有自研 Agent loop，也没有企业级调度平台。

## 十、15 分钟面试演示脚本

| 时间 | 内容 | 关键证据 |
|---|---|---|
| 0–1 min | 介绍题目、范围及架构决策 | 产品定位和非目标 |
| 1–3 min | Customers、Plans 两个 CRUD | 真实操作、公共组件 |
| 3–6 min | Harness 架构及知识资产 | AGENTS、Spec、Skill、Workflow |
| 6–10 min | Agent 小任务或受控增量 | Context discovery、计划、Diff |
| 10–12 min | 质量门禁与故障注入 | 非法依赖或契约漂移被拦截 |
| 12–14 min | 双 Agent 交接 | 新会话、任务状态、证据 |
| 14–15 min | 评估结论及局限 | 实测报告、演进方向 |

不要现场让 Agent 完成规模不可控的新模块。准备一个小而独立的 READY 任务，并提前确认依赖、Agent 权限和浏览器环境；演示时使用隔离分支。若现场网络或 Agent 不可用，使用事先真实录制的过程、commit 和报告作为替代，并说明这是录制证据而非现场执行。

### 10.1 建议开场陈述

“我将题目拆成两个交付系统：一个是可运行的 React SaaS 管理后台，另一个是与项目共同演进的 AI Coding Harness。先确定领域模型和工程约束，再建设契约、Mock、测试与 Agent 可操作的研发环境。Customers 用于形成第一份工程经验，Plans 用于验证复用和工具可移植性。最终以实际质量门禁和增量任务证据说明效果，而不是仅以生成代码速度证明质量。”

实际陈述时只使用已经完成的内容；未实现的能力表述为设计方案或未来方向。

## 十一、面试现场可控演示案例

### Demo A：业务闭环（必做）

创建客户、尝试重复邮箱、编辑、删除；创建草稿套餐、发布、尝试删除限制、归档。根据当前最终规则展示归档后的操作，不混淆 SPEC-005 前后的行为。展示列表 URL、分页及失败反馈，说明公共组件职责和服务端独立校验。

### Demo B：Contract-first（必做）

展示 OpenAPI 中一个 operation、生成类型、Feature API、Mock Handler 与契约测试之间的对应关系。使用隔离负例：修改生成类型或返回非法枚举，运行实际检查得到非零退出码，然后恢复并再次验证。避免破坏主分支。

### Demo C：Agent Context/Skill（必做）

从全新会话输入任务编号，让 Agent 找到知识索引、相关规则、Spec 和公共组件。显示真实引用和计划，不要求它重复解释整个项目。若使用已有实测记录，清楚标明运行环境和日期。

### Demo D：Handoff（重点）

展示 Claude Code 的任务记录、commit 和部分工作；Codex 从新会话定位剩余任务，核实 Diff 与验证，再继续完成。重点证明跨工具复用的是仓库工程资产而非聊天内容。

### Demo E：Evaluation（加分）

展示 Phase 7 原始记录、指标定义和实际结果。若只有一次小样本，明确不确定性；若没有严格对照实验，只展示完成的复用、门禁、交接证据，不给出未经测量的百分比。

## 十二、面试问题与回答思路

| 可能问题 | 回答重点 |
|---|---|
| 为什么不用 Next.js？ | 内部后台无 SSR/SEO 要求；Vite 更简洁 |
| 为什么不用 Zustand 保存列表？ | 服务端状态由 Query 管理，URL/Form/Local 各自拥有状态 |
| 为什么要 OpenAPI？ | 消除跨主体接口猜测，生成类型并提供校验依据 |
| TypeScript 能否保证接口正确？ | 不能替代运行时 Schema 和业务约束 |
| MSW 与静态 Mock 区别？ | 网络层拦截，真实请求、错误、缓存和副作用 |
| 公共组件如何避免过度抽象？ | 公共生命周期与领域字段分离，以第二模块验证 |
| Harness 与 Prompt 区别？ | Harness 包含知识、工具、状态、权限、门禁与反馈 |
| 如何兼容不同 Agent？ | 共享权威资产、轻量原生适配、真实新会话测试 |
| 如何确保 AI 不绕过规范？ | 自动化检查、独立审核、权限及必要合并检查 |
| 如何证明效率提升？ | 相同条件对照实验、质量约束、原始证据及维护成本 |
| 是否支持真实多租户？ | 当前是运营后台演示，不包含生产级隔离或认证 |
| 如何推广到企业？ | Enterprise Core + Project Profile + Project Context + Adapter |

## 十三、企业级推广路线

```mermaid
flowchart TD
 Core[Enterprise Core: security, CI, common governance] --> P1[Project Profile: C-end]
 Core --> P2[Project Profile: B-end]
 P1 --> C1[Project context and domain rules]
 P2 --> C2[SaaS Hub style CRUD patterns]
 C1 --> A1[Agent adapters]
 C2 --> A2[Agent adapters]
 A1 --> V[Shared evidence and feedback metrics]
 A2 --> V
```

公司级共享安全规范、基础工具、质量指标及通用工作流；项目级维护架构、领域规则、组件、API 和测试；不同项目类型通过 Profile 选择适用规则；Agent Adapter 只处理发现、配置及运行差异。通过版本化发布与升级兼容性治理，不将 SaaS Hub 的 Ant Design/CRUD 模式强制用于所有 C 端项目。

演进顺序：单项目验证 → 第二项目复用 → 提取共享 Core → 建立 Profile 与版本治理 → 企业试点及度量 → 再考虑平台化编排。避免直接根据小型面试项目推导大规模企业收益。

## 十四、工程任务拆分

| ID | 任务 | 依赖 | 验收 |
|---|---|---|---|
| P8-001 | 核对真实完成范围和基线 | Phase 5–7 | 证据清单 |
| P8-002 | 面试题要求追踪矩阵 | 001 | 评审 |
| P8-003 | 清理仓库及敏感资产 | 001 | Git/安全检查 |
| P8-004 | README 与启动流程 | 003 | 文档 |
| P8-005 | HARNESS.md 与知识索引 | 003 | 链接检查 |
| P8-006 | Spec/任务/交接状态核对 | 001 | 状态一致性 |
| P8-007 | Fresh clone 验证 | 004–006 | 实际运行报告 |
| P8-008 | 双模块完整验收 | 007 | AC/E2E |
| P8-009 | 双 Agent 证据整理 | 001、007 | 实际记录 |
| P8-010 | 质量及 Evaluation 报告 | 001、008 | 原始数据 |
| P8-011 | 可选预览部署 | 008 | Smoke Test |
| P8-012 | 架构图和技术说明 | 002、005 | 一致性 |
| P8-013 | 15 分钟演示脚本 | 008–012 | 演示核对 |
| P8-014 | 独立最终 Review | 007–013 | 问题及修复 |
| P8-015 | 人工验收与 Tag | 014 | Release 基线 |
| P8-016 | 提交链接及交付包 | 015 | 可访问、可复现 |

P8-011 可跳过并记录不影响本地交付；任务编号与依赖为建议性设计。

## 十五、Agent 执行指令

```text
执行 SPEC-000D-final-delivery 的 P8-001 至 P8-006。
以真实仓库、Git commit、测试及 CI 记录为唯一完成证据。
建立面试题要求追踪矩阵，整理 README、HARNESS.md 与限制说明。
未实施能力不得标记完成，不生成虚构部署地址、报告或指标。
```

```text
在干净工作目录验证候选 release commit。
按 README 安装锁定依赖、启动应用、运行必要检查及关键 E2E。
记录环境、命令、退出码、实际结果和失败 artifact。
若发现问题，建立修复任务并重新验证，不擅自放宽门禁。
```

```text
独立审查最终项目交付包与面试材料。
核对业务功能、双 Agent、API 契约、质量门禁、实验结论是否有证据。
检查敏感数据、未提交依赖、错误链接和夸大陈述。
输出阻塞问题、剩余风险和建议验收结论，最终发布由人类批准。
```

## 十六、最终交付 Checklist

- [ ] Git 仓库链接真实可访问
- [ ] 全新环境可按 README 安装及启动
- [ ] Customers、Plans 的 P0 CRUD 验收通过
- [ ] DataTable、FormModal 等真实复用
- [ ] OpenAPI、生成类型、Client、MSW 一致
- [ ] 核心业务、异常与架构负例测试有效
- [ ] 本地必要检查和 CI 实际通过
- [ ] CLAUDE.md、AGENTS.md、Skills 可实际发现
- [ ] Claude Code 与 Codex 真实验证记录完整
- [ ] Spec、Workflow、State、Handoff 和反馈资产可用
- [ ] HARNESS.md 说明准确且命令可执行
- [ ] 增量开发和评估报告如实记录完成范围
- [ ] 没有虚构测试结果、效率数据或部署地址
- [ ] 不包含秘密和真实客户数据
- [ ] 未实施能力、环境限制及已知风险明确
- [ ] 架构图和演示脚本与实际版本一致
- [ ] 预览部署可用或明确未部署
- [ ] 人工验收及 Release Tag 完成

## 十七、最终交付物清单

| 交付物 | 优先级 | 形式 |
|---|---|---|
| 可运行源码仓库 | P0 | Git URL / commit |
| 两个业务模块 | P0 | React Source |
| 公共组件及测试 | P0 | Source / Tests |
| API 与 Mock 基础设施 | P0 | OpenAPI / Code |
| 双 Agent 项目 Harness | P0 | Instructions / Skills / Workflows |
| README、HARNESS.md | P0 | Markdown |
| 真实质量与验收报告 | P0 | Report / CI links |
| 双 Agent 验证证据 | P0 | Compatibility Report |
| 架构图与面试脚本 | P1 | Markdown / Mermaid |
| 增量迭代与评估 | P1 | Actual Evals and metrics |
| 订阅第三模块 | P2 | 可选实际功能 |
| 在线演示 | P2 | 已验证 URL |

## 十八、总结：从项目到工程化能力

| 阶段 | 工程能力 |
|---|---|
| Phase 0 | 将业务与架构知识显式化 |
| Phase 1 | 建立最小可运行工程及 Harness |
| Phase 2 | 建立可机器验证的接口协议 |
| Phase 3 | 首次完整业务交付 |
| Phase 4 | 从真实实现沉淀模式和 Skills |
| Phase 5 | 跨 Agent 与跨业务复用 |
| Phase 6 | 确定性质量约束及反馈闭环 |
| Phase 7 | 持续迭代与投入产出验证 |
| Phase 8 | 可复现、可审查、可演示的交付 |

整个实践覆盖此前讨论的 L1 Prompt、L2 Context、L3 Spec、L4 Workflow、L5 Harness 五层成熟度模型。这是本项目的分析框架，不是行业认证。真正的成果不是资产数量，而是需求能被正确理解、工程约束能被执行、错误能够被发现、工作能够跨会话恢复、交付能够被独立复现。

最终项目仍是个人面试验证项目，不具备生产级多租户、支付计费、真实认证或企业级 Agent 调度平台能力。所有设计建议需要通过实际仓库实施及验收才能转化为完成成果。
