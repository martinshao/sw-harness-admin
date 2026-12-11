# AI Coding 面试实战：SaaS 后台管理系统与 Harness Engineering 建设方案

> 原始面试题：使用 Claude Code / Codex，基于 React 实现一个 SaaS 后台管理系统，并完成项目的 harness engineering，兼容 Claude Code 和 Codex AI Agent 开发。业务场景自选，无需追求规模和视觉复杂度。1. 至少两个业务模块，包含增删改查，复用表格、表单等公共组件。2. 快速、高质量迭代。3. 快速前后端协作，后端可使用 Mock。4. 提交可运行的项目及 harness。

这道面试题非常适合作为我们之前讨论的 AI Coding 工程化落地的第一个完整实战项目。

它表面上要求实现一个 React SaaS 后台管理系统，实际上考察的是候选人能否将 AI Coding 从个人辅助编程，升级为具备规范、上下文、工作流、质量保障、知识沉淀和持续迭代能力的软件工程体系。

结合我们之前讨论的 L1—L5 AI Coding 工程成熟度模型，这道题的重点不是证明自己能够使用 Claude Code 或 Codex 快速写出代码，而是证明自己能够建设一套工程环境，使不同的 Coding Agent 都能够持续、稳定、高质量地完成软件交付。

本次只进行题目分析、架构设计、建设规划和验收标准设计，不进入代码实现阶段。

## 一、面试题深度分析

### 1.1 显性要求与隐性考察点

| 显性要求 | 背后的工程考察点 |
|---|---|
| 基于 React 实现 SaaS 后台 | 前端架构设计与技术选型能力 |
| 至少两个业务模块 | 领域建模与业务抽象能力 |
| 增删改查 | 完整业务交付能力 |
| 复用表格、表单 | 组件抽象、模式复用与一致性 |
| 快速迭代 | AI Coding 工作流与研发效率 |
| 高质量迭代 | 自动化测试、质量门禁、反馈闭环 |
| 快速前后端协作 | API Contract、Mock、契约一致性 |
| Harness Engineering | Agent 工程环境建设能力 |
| 兼容 Claude Code 和 Codex | Agent 无关的工程资产与适配设计 |
| 提交可运行项目及 Harness | 可复现性、可维护性和交付完整性 |

我认为这道题最值得拉开差距的，是后三项。

普通候选人可能使用 AI 在几个小时内完成一个后台管理系统；优秀候选人应该能够证明，**自己建设的不是一个由 AI 编写的项目，而是一个适合 AI 持续参与开发的项目。**

### 1.2 项目的两个交付主体

```mermaid
flowchart TD
 A[最终交付物] --> B[Product Engineering 业务产品工程]
 A --> C[Harness Engineering AI 研发工程环境]
 B --> D[AI Native Software Repository]
 C --> D
```

| Product Engineering | Harness Engineering |
|---|---|
| React SaaS 后台 | Agent Instructions |
| 业务模块 | Context Engineering |
| 公共组件体系 | Spec Engineering |
| API 与 Mock | Skills & Workflow |
| 自动化测试 | Quality Gates |
| 可运行应用 | Feedback Loop |

最终形成 Human、Claude Code、Codex 共同参与的可持续研发环境。

业务产品是 Harness 的验证载体，而 Harness 是本次项目最具差异化的工程成果。

两者都需要完整交付，不能只做一套看起来很完善的 AI 规范文档，却没有实际运行的业务系统；也不能只交付一个后台系统，再补充几份 Markdown 文件就宣称完成了 Harness Engineering。

## 二、项目业务场景与功能范围

### 2.1 业务场景选择

建议将项目命名为：**SaaS Hub —— 企业 SaaS 客户与订阅管理平台**。

一个面向 SaaS 企业内部运营人员的后台管理系统，用于管理企业客户、订阅套餐及客户订阅关系。

不建议选择过于简单的 Todo List，也不建议选择复杂的电商、交易所或者完整 CRM 系统。

选择 SaaS 客户管理的原因：

- 业务领域容易理解，不需要大量背景知识。
- 天然包含多个有关联的 CRUD 模块。
- 具备表格、表单、筛选、分页、状态管理等典型中后台场景。
- 具备跨模块数据依赖和业务约束，可以验证 Agent 对业务上下文的理解能力。
- 方便设计后续迭代需求，验证 Harness 的实际价值。
- 可以充分发挥你之前中后台及工程效能体系建设的经验。

### 2.2 系统功能架构

```mermaid
flowchart TD
 A[SaaS Hub 企业客户与订阅管理平台] --> B[Customers 客户管理]
 A --> C[Plans 套餐管理]
 A --> D[Subscriptions 订阅管理]
 B --> E[公共业务组件层]
 C --> E
 D --> E
 E --> F[基础设施层]
```

客户管理与套餐管理为必做模块，订阅管理作为后续迭代验证模块。

- 公共业务组件层：DataTable、SearchForm、EntityForm、StatusTag、ConfirmDialog。
- 基础设施层：Router、API Client、Query Cache、Mock、Error Handling。

### 2.3 业务模块定义

#### 模块一：客户管理 Customers

| 功能 | 说明 |
|---|---|
| 客户列表 | 分页、排序、关键词搜索 |
| 客户筛选 | 状态、创建时间 |
| 新增客户 | 企业名称、联系人、邮箱 |
| 编辑客户 | 修改企业基本信息 |
| 删除客户 | 二次确认、业务关联检查 |
| 状态管理 | Active / Inactive |
| 客户详情 | 基础信息展示 |

#### 模块二：套餐管理 Plans

| 功能 | 说明 |
|---|---|
| 套餐列表 | 分页、搜索、状态筛选 |
| 新增套餐 | 名称、价格、计费周期 |
| 编辑套餐 | 修改套餐信息 |
| 删除套餐 | 校验是否存在关联订阅 |
| 套餐状态 | Published / Draft / Archived，上下架管理 |
| 套餐详情 | 套餐权益、价格等 |

#### 模块三：订阅管理 Subscriptions（迭代验证）

这个模块不在第一版直接实现，而是在完成 Harness 基础建设和前两个模块后，作为新的需求输入给 Agent。

| 功能 | 说明 |
|---|---|
| 订阅列表 | 展示客户和套餐关联 |
| 创建订阅 | 选择客户及可用套餐 |
| 调整套餐 | 修改订阅关系 |
| 取消订阅 | 更新订阅状态 |
| 到期管理 | 展示起止时间 |
| 关联校验 | 检查客户及套餐状态 |

这样安排的目的非常重要：**不能只证明 Harness 存在，还需要证明 Harness 可以帮助 Agent 完成下一次业务迭代。**

### 2.4 领域模型

```mermaid
erDiagram
 Customer ||--o{ Subscription : owns
 Plan ||--o{ Subscription : defines
 Customer {
 UUID id
 string name
 string email
 enum status
 date createdAt
 }
 Plan {
 UUID id
 string name
 number price
 enum billingCycle
 enum status
 }
 Subscription {
 UUID id
 UUID customerId FK
 UUID planId FK
 enum status
 date startAt
 date endAt
 }
```

Customer 和 Plan 通过 Subscription 建立业务关联。

除了字段模型，还需要形成明确的业务不变量（Business Invariants）：

- 客户邮箱不能重复。
- 套餐价格不能为负数。
- 只有已发布套餐才能创建新订阅。
- 停用客户不能创建新订阅。
- 存在关联订阅记录的客户或套餐不能直接删除。

这些规则需要进入业务知识库、Spec、Mock 和自动化测试，而不仅仅存在于 Agent 的对话历史中。

### 2.5 页面原型

```text
+----------------------------------------------------------+
| SaaS Hub                                       通知  [A] |
+---------------+------------------------------------------+
| WORKSPACE     | 工作台 / 客户管理                        |
| 概览          | 客户管理                    + 新增客户  |
| > 客户管理    | [企业名称搜索] [状态筛选 v]              |
| 套餐管理      |------------------------------------------|
| 订阅管理      | 企业名称        状态       操作           |
|               | Acme Inc.       Active     编辑 · 删除   |
|               | Nova Studio     Active     编辑 · 删除   |
|               | Orbit Labs      Inactive   编辑 · 删除   |
|               | Vertex Co.      Active     编辑 · 删除   |
|               |                         共24条 < 1/3 >   |
+---------------+------------------------------------------+
```

示意原型：强调标准化 CRUD 页面与组件复用，不追求视觉复杂度。

## 三、前端工程架构与技术选型

### 3.1 技术选型

| 技术领域 | 推荐选型 | 选型原因 |
|---|---|---|
| 前端框架 | React + TypeScript | 类型安全、生态成熟 |
| 构建工具 | Vite | 启动和热更新速度快 |
| 包管理 | pnpm | 依赖管理与可复现安装 |
| 路由 | React Router | 满足典型 SPA 后台场景 |
| UI 组件库 | Ant Design | 成熟的中后台组件体系 |
| 服务端状态 | TanStack Query | 请求缓存、失效与 Mutation |
| 表单 | Ant Design Form | 与 UI 体系一致 |
| 数据校验 | Zod | 运行时数据校验 |
| API 契约 | OpenAPI 3.1 | 前后端并行协作 |
| 类型生成 | openapi-typescript | 减少手写接口类型 |
| Mock | MSW | 网络层拦截、测试复用 |
| 单元测试 | Vitest | 与 Vite 工具体系集成 |
| 组件测试 | Testing Library | 面向用户行为测试 |
| E2E 测试 | Playwright | 浏览器级业务验证 |
| 规范治理 | ESLint + Prettier | 自动化质量约束 |
| CI | GitHub Actions | 可复现的持续集成 |
| 部署 | Vercel 或静态托管 | 降低交付成本 |

本项目刻意不引入 Next.js、微前端、Monorepo、Redux、多 Agent 编排平台等非必要技术。

因为这是一个小规模中后台项目，技术选型应该服务于业务和 Harness 的验证，而不是堆叠技术复杂度。

### 3.2 应用分层架构

```mermaid
flowchart TD
 A[Application Layer: App / Router / AdminLayout] --> B[Feature Layer: Customers / Plans / Subscriptions]
 B --> C[Shared Business Layer: DataTable / EntityForm / SearchForm]
 C --> D[Infrastructure Layer: API Client / Query / Error Handler]
 D --> E[Contract and Mock Layer: OpenAPI / Generated Types / MSW]
```

采用 Feature-based Architecture，即以业务模块组织代码，以分层规则约束依赖方向。

核心架构约束：

- `app` 负责应用组装。
- `features` 负责业务逻辑，不允许随意跨模块引用内部实现。
- `shared` 不依赖任何具体业务模块。
- 页面不直接发送网络请求。
- 所有 API 调用经过统一 API Client。
- 服务端状态统一交由 TanStack Query 管理。
- Mock 与真实后端共用接口契约。
- 架构约束尽可能通过 ESLint 等工具自动校验。

最后一条尤其重要。对于 AI Coding 项目，架构约束不能完全依赖 Agent 自觉遵守。

### 3.3 公共组件建设

| 公共组件 | 核心职责 |
|---|---|
| AdminLayout | 导航、菜单、内容区域 |
| PageHeader | 页面标题、操作入口 |
| DataTable | 分页、加载态、空状态、列配置 |
| SearchForm | 搜索、筛选、重置 |
| EntityForm | 新增、编辑的公共表单容器 |
| FormModal | 表单弹窗及提交生命周期 |
| StatusTag | 统一状态展示 |
| ConfirmDialog | 删除等危险操作确认 |
| ErrorState | 请求异常及重试 |
| PermissionGuard | 权限控制扩展点（可选） |

公共组件不仅需要提供组件实现，还需要建设对应的使用规范、示例、测试及适用边界。

特别是 DataTable 和 EntityForm，应该成为后续 Agent 开发 CRUD 模块时优先复用的标准资产。

不建议为了追求复用，提前建设一套复杂的 JSON Schema 低代码表单引擎。先完成真实业务需求，再基于两个模块识别稳定的公共模式。

## 四、Harness Engineering 总体架构设计

### 4.1 明确 Harness 的建设边界

本项目不需要重新实现 Claude Code 或 Codex 的 Agent Runtime，也不需要自己实现 Agent Loop、模型调用、工具调用协议。

我们要建设的是 **Project-level Harness（项目级 Harness）**，即围绕现有 Coding Agent 构建一套项目专属的研发环境。

参考 OpenAI 的 [Harness Engineering](https://openai.com/index/harness-engineering/) 和 Anthropic 的 [Effective Harnesses for Long-running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)，重点建设 Agent 可理解、可操作、可验证、可持续改进的工程环境，并将任务状态、开发进度和工程经验沉淀到仓库中。

### 4.2 Harness 总体架构

```mermaid
flowchart TD
 H[Human Engineer: 需求定义 / 架构决策 / 风险控制 / 最终验收] --> A[Claude Code Agent Runtime A]
 H --> B[Codex Agent Runtime B]
 A --> C[CLAUDE.md / .claude/skills]
 B --> D[AGENTS.md / .agents/skills]
 C --> E[Shared Project Harness]
 D --> E
 E --> F[Engineering Toolchain]
 F --> G[SaaS Hub Application: Source Code / Tests / Contracts / Runtime]
 G --> I[Continuous Improvement Loop: 运行结果 / 失败归因 / Harness 修正 / 回归验证]
 I --> E
```

| Shared Project Harness 子系统 | 职责 |
|---|---|
| Instruction System | 项目指令与规范 |
| Context System | 架构、业务、知识库 |
| Spec System | 需求规格与验收标准 |
| Skills System | 可复用研发能力 |
| Workflow System | 标准研发流程 |
| State System | 任务进度与交接 |
| Quality System | 测试、约束与门禁 |
| Feedback System | 问题归因与持续改进 |

Engineering Toolchain：Git / CI、ESLint / TS、Vitest、Playwright、OpenAPI / MSW、Browser / Logs。

整个 Harness 分为三个层次：

| 层次 | 职责 |
|---|---|
| Agent Adapter Layer | 解决不同 Coding Agent 的接入问题 |
| Shared Project Harness | 沉淀可跨 Agent 复用的工程资产 |
| Engineering Toolchain | 提供确定性执行、检测与反馈能力 |

其中最核心的设计原则是：**Agent 可以替换，项目知识、工程规范、研发工作流和质量体系不需要重建。**

## 五、Harness 八大子系统建设规划

### 5.1 Instruction Engineering：指令体系

解决的问题：Agent 进入一个陌生项目之后，如何知道什么事情能做、什么事情不能做、应该如何做。

| 建设内容 | 产出物 |
|---|---|
| 项目全局指令 | AGENTS.md |
| Claude Code 入口 | CLAUDE.md |
| 技术栈及编码规范 | coding-standards.md |
| 架构约束 | architecture-rules.md |
| 测试规范 | testing-standards.md |
| 任务完成标准 | definition-of-done.md |
| 安全及操作边界 | security-rules.md |

全局指令应该简洁，充当项目知识的导航入口，而不是把所有内容都塞进一个上千行的 AGENTS.md 文件。

| 规则类型 | 实现方式 |
|---|---|
| 软约束 | Instructions、Skills、文档 |
| 硬约束 | ESLint、TypeScript、测试、CI、权限控制 |

例如，告诉 Agent 不允许跨层引用属于软约束；通过 ESLint 检测跨层引用并阻止合并，才属于硬约束。

### 5.2 Context Engineering：上下文体系

解决的问题：Agent 如何获得准确、完整、适量的业务和工程上下文。

| 层级 | 上下文 | 内容 |
|---|---|---|
| L0 | Global Context | 项目目标、技术栈、关键约束、知识索引 |
| L1 | Architecture Context | 架构设计、依赖关系、ADR |
| L2 | Domain Context | 领域模型、业务规则、术语 |
| L3 | Feature Context | 模块设计、组件示例、API 契约 |
| L4 | Task Context | 当前 Spec、任务状态、验收标准 |

分层组织、按需读取、渐进式上下文披露。

知识库建设内容：

| 知识资产 | 主要内容 |
|---|---|
| Product Knowledge | 产品定位、功能范围 |
| Domain Knowledge | 实体关系、业务规则 |
| Architecture Knowledge | 架构设计、分层原则 |
| Engineering Knowledge | 编码、测试、Git 规范 |
| Component Knowledge | 公共组件使用说明 |
| API Knowledge | 接口契约、异常定义 |
| Decision Knowledge | 架构决策记录 ADR |
| Experience Knowledge | 历史问题与解决方案 |

对于本项目，使用 Git 管理 Markdown 知识库即可。

不需要额外建设向量数据库、Embedding Pipeline 或 RAG 检索系统。通过清晰的目录、索引和 Agent 的文件检索能力，就能够满足当前规模的上下文需求。

### 5.3 Spec Engineering：规格驱动体系

解决的问题：如何将自然语言需求转换为 Agent 可以执行和验证的工程规格。

```mermaid
flowchart TD
 A[Requirement: 原始需求、目标、业务背景] --> B[Specification: 功能行为、边界条件、非功能要求]
 B --> C[Technical Plan: 技术方案、影响范围、组件复用、接口变更]
 C --> D[Task Breakdown: 可独立执行、可验证的任务单元]
 D --> E[Acceptance Criteria: 可测试、可追踪的验收标准]
 E --> F[Implementation and Verification: 代码实现、测试证据、完成记录]
```

建议建设一套轻量级 Spec 模板体系。

| 模板 | 职责 |
|---|---|
| requirement-template.md | 收集原始需求 |
| spec-template.md | 描述功能及边界 |
| plan-template.md | 描述技术实现方案 |
| tasks-template.md | 任务拆分及依赖 |
| acceptance-template.md | 验收条件 |
| review-template.md | 代码审查及交付检查 |

每个功能需求应该有唯一编号，例如：

- SPEC-001：客户管理。
- SPEC-002：套餐管理。
- SPEC-003：订阅管理。
- SPEC-004：客户批量导出。
- SPEC-005：套餐删除规则调整。

规格文件与代码一起进行版本管理，形成需求、设计、实现、测试之间的追踪关系。

### 5.4 Skills Engineering：研发能力体系

Skills 是本次面试中非常值得展示的一项工程成果。

它不是简单的 Prompt 收藏，而是将成熟、可重复的开发过程封装成 Agent 可以按需调用的标准能力。

建议建设以下八个项目级 Skills：

| Skill | 职责 | 产出 |
|---|---|---|
| analyze-requirement | 需求分析 | 结构化需求规格 |
| create-spec | 功能规格设计 | Spec、验收条件 |
| design-api-contract | API 契约设计 | OpenAPI、Mock 方案 |
| create-crud-feature | 标准 CRUD 模块开发 | 页面、表格、表单、API |
| write-tests | 自动化测试建设 | 单元、集成、E2E 测试 |
| review-code | 代码质量审查 | 问题清单与风险分析 |
| verify-delivery | 交付验收 | 质量检查与验收报告 |
| harness-retrospective | Harness 复盘 | 问题归因与改进提案 |

其中，优先建设 `create-crud-feature`。

这个 Skill 需要沉淀项目中标准 CRUD 模块的建设过程：

| 阶段 | Agent 应完成的工作 |
|---|---|
| Context Discovery | 读取业务规则、架构与组件文档 |
| Spec Validation | 检查需求和验收标准 |
| Contract Design | 确认 API 契约 |
| Component Discovery | 检索已有公共组件 |
| Implementation | 按照模块结构实现功能 |
| Test | 建设及运行测试 |
| Review | 检查架构、质量及安全问题 |
| Delivery | 输出验收证据 |

每个 Skill 需要定义适用条件、输入、执行步骤、参考资料、输出及完成标准。

不需要一开始建设几十个 Skills。先建设几个真正经过业务开发验证的高价值能力，再逐步增加。

### 5.5 Workflow Engineering：工作流体系

解决的问题：Agent 的研发行为如何从自由发挥变成可控制的工程过程。

本项目至少需要四套工作流。

| Workflow | 使用场景 |
|---|---|
| Feature Development | 新功能、新模块开发 |
| Bug Fix | 缺陷修复 |
| Refactoring | 架构及组件重构 |
| Release Verification | 版本发布及最终验收 |

其中最重要的是 Feature Development Workflow。

```mermaid
flowchart TD
 A[需求输入 Human / Product Requirement] --> B[需求分析与上下文检索 Requirement Analysis]
 B --> C[生成 Spec 与验收条件 Specification]
 C --> D[人工确认业务与技术方案 Human Approval Gate]
 D --> E[API Contract + Mock 前后端协同设计]
 E --> F[任务拆分 Implementation Tasks]
 F --> G[Agent 实现与局部验证 Coding + Unit Tests]
 G --> H{自动化质量门禁 Lint / Types / Test / Build}
 H -->|验证失败| I[分析、修复、重新验证]
 I --> G
 H -->|验证通过| J[Code Review + E2E 验收]
 J -->|审查不通过| G
 J -->|通过| K[Human Acceptance and Merge]
 K --> L[Knowledge Update and Retrospective: 更新知识库、任务状态、Harness 复盘]
```

注意：这里的 Workflow 首先可以由 Markdown 工作流、Skills、Git 和自动化命令共同驱动，不需要立即引入 LangGraph 或其他工作流引擎。

但是必须区分：

- 文档描述的流程，是 Agent 应遵循的流程。
- CI、测试和权限机制，是 Agent 无法仅凭自己的判断就跳过的工程约束。

不能把前者当成后者。

### 5.6 State & Memory Engineering：任务状态与记忆体系

解决的问题：Claude Code 或 Codex 关闭会话之后，如何继续之前的工作？如何实现两个 Agent 之间的任务交接？

核心原则：**项目状态不应该依赖某个 Agent 的会话历史，而应该持久化到项目仓库。**

| 文件 | 职责 |
|---|---|
| roadmap.md | 项目总体规划 |
| tasks.md | 当前功能任务清单 |
| progress.md | 进度、阻塞项、下一步 |
| handoff.md | 跨会话、跨 Agent 交接 |
| decision-log.md | 重要工程决策 |
| changelog.md | 已交付功能与变更 |
| verification.md | 实际验证结果 |

任务状态流转：

```mermaid
stateDiagram-v2
 [*] --> Backlog
 Backlog --> Specified
 Specified --> Ready
 Ready --> InProgress
 InProgress --> Verification
 Verification --> InProgress: 测试失败
 Verification --> Review
 Review --> InProgress: 审查退回
 Review --> Done: 验收
 InProgress --> Blocked: 阻塞
 Blocked --> InProgress: 恢复
```

任务状态需要以实际代码、Git 记录和验证证据为依据，而不是 Agent 自行宣称完成。

跨 Agent 协作示例：Claude Code 完成客户模块的功能开发，记录 Spec、修改范围、测试结果和遗留问题。随后关闭 Claude Code，启动一个全新的 Codex 会话，Codex 根据仓库中的状态和知识资产接管任务，完成审查、修复及最终验证。

这个场景非常适合作为面试演示。

### 5.7 Quality Engineering：质量保障体系

解决的问题：如何确保 AI 生成的代码不仅能运行，而且符合项目的工程标准。

| Quality Gate | 检查内容 |
|---|---|
| Gate 1 · Specification | 需求明确、验收标准完整 |
| Gate 2 · Static Analysis | ESLint、TypeScript、格式、架构依赖 |
| Gate 3 · Contract Validation | API 契约、生成类型、Mock 一致性 |
| Gate 4 · Automated Testing | 单元测试、组件测试、集成测试 |
| Gate 5 · Runtime Verification | Playwright、关键业务路径、异常场景 |
| Gate 6 · Code Review | 可维护性、复用性、安全及回归风险 |
| Gate 7 · Delivery | 生产构建、文档、人工验收 |

需要提供一组统一的工程命令。这里仅规划命令接口，不进行实现。

| 计划命令 | 用途 |
|---|---|
| `pnpm dev` | 启动开发环境 |
| `pnpm lint` | 代码规范检查 |
| `pnpm typecheck` | TypeScript 类型检查 |
| `pnpm test` | 单元及组件测试 |
| `pnpm test:e2e` | 浏览器 E2E 测试 |
| `pnpm contract:check` | API 契约一致性检查 |
| `pnpm architecture:check` | 架构依赖检查 |
| `pnpm build` | 生产构建 |
| `pnpm verify` | 聚合主要质量检查 |
| `pnpm harness:check` | Harness 资产完整性检查 |

Claude Code、Codex、人类开发者和 CI 都调用同一套验证命令。

这样做的好处是，无论使用什么 Agent，最终质量标准都保持一致。

还应该确保测试不能为了通过验收而被 Agent 随意弱化。涉及验收条件、质量门禁及关键测试断言的修改，应进行单独审查。

### 5.8 Feedback Engineering：反馈与持续改进体系

这一部分是区分普通 AI Coding 和 Harness-driven Engineering 的关键。

```mermaid
flowchart LR
 A[需求执行 Agent Coding] --> B[检测与验证 Quality Gates]
 B --> C[问题归因 Root Cause]
 C --> D[Harness 改进 Improve Assets]
 D --> E[回归验证 Evaluation]
 E --> A
```

当 Agent 犯错时，不应该仅仅要求 Agent 修复代码，还要分析工程环境为什么没有阻止错误发生。

| Agent 出现的问题 | Harness 改进方向 |
|---|---|
| 重复实现表格组件 | 补充组件索引、CRUD Skill |
| 错误理解订阅业务 | 补充领域知识与业务规则 |
| 编造 API 字段 | 增强 Contract 校验 |
| 违反分层架构 | 增加自动化依赖约束 |
| 忽略异常状态 | 补充 Spec 模板与测试 |
| 修改无关模块 | 增加任务范围与 Diff 审查 |
| 测试通过但页面不可用 | 增加真实浏览器 E2E |
| 会话中断后重复工作 | 完善任务状态和交接机制 |
| Claude Code 和 Codex 行为不一致 | 检查适配层及共享指令 |

最终将每次典型问题记录为 Harness Improvement，并通过后续任务验证改进效果。

这也是 OpenAI Harness Engineering 文章中非常值得借鉴的思想：将 Agent 执行中的困难视为工程环境缺失的信号。

## 六、Claude Code 与 Codex 的兼容性设计

### 6.1 核心策略：One Source of Truth

不要分别建设一套 Claude Code Harness 和一套 Codex Harness。

否则随着项目发展，会出现两份业务知识库、两份工程规范、两套 Skills 和两套质量标准，最终产生严重的维护问题。

```mermaid
flowchart TD
 A[Canonical Engineering Assets 唯一真实来源: AGENTS.md / Docs / Specs / Skills / Workflows / Scripts]
 A --> B[Claude Adapter: CLAUDE.md / .claude/skills/]
 A --> C[Codex Adapter: AGENTS.md / .agents/skills/]
 B --> D[Claude Code]
 C --> E[Codex]
```

Codex 支持仓库级 `AGENTS.md` 指令，并使用 `.agents/skills/` 作为项目级 Skill 路径。Claude Code 支持自己的项目指令和 `.claude/skills/` 路径。

为了兼容不同版本，推荐保留明确的 Claude Code 入口，并引用共享指令，而不是依赖两个工具完全相同的自动发现行为。

### 6.2 兼容性矩阵

| 工程能力 | Claude Code | Codex | 共享方案 |
|---|---|---|---|
| 全局项目指令 | CLAUDE.md | AGENTS.md | 统一指令源 |
| Skills | .claude/skills | .agents/skills | 统一 Skill 源目录 |
| 知识库 | 文件读取 | 文件读取 | docs/ |
| Spec | 文件读取 | 文件读取 | specs/ |
| Workflow | Skills、指令 | Skills、指令 | harness/workflows/ |
| 自动化验证 | Shell、工具 | Shell、工具 | pnpm scripts |
| Hooks | 原生配置 | 按版本适配 | 公共检查脚本 |
| 权限控制 | 原生配置 | 原生配置 | 共用安全原则 |
| 任务状态 | 文件、Git | 文件、Git | 持久化任务资产 |
| CI 门禁 | 无关 | 无关 | GitHub Actions |

### 6.3 Harness Adapter 的实现规划

适配层只负责以下几件事：

1. 项目指令的发现与加载。
2. Skills 的安装、同步及发现。
3. Agent 特有的配置和权限。
4. 可选的原生 Hooks 集成。
5. 兼容性检查。

建议未来提供 `pnpm harness:sync` 命令，将公共 Skill 源同步到两个 Agent 对应目录。

相较于直接使用软链接，同步生成文件的方式更容易在不同操作系统和 Git 环境中交付。生成文件应明确标识来源，并由 `harness:check` 检查是否发生内容漂移。

核心质量门禁则不依赖 Agent Hooks，统一放到项目命令及 CI 中。

### 6.4 跨 Agent 验证方案

| 验证项 | Claude Code | Codex |
|---|---|---|
| 自动识别项目指令 | 待验证 | 待验证 |
| 发现公共 Skills | 待验证 | 待验证 |
| 检索业务上下文 | 待验证 | 待验证 |
| 按 Spec 完成开发 | 待验证 | 待验证 |
| 复用已有组件 | 待验证 | 待验证 |
| 执行质量检查 | 待验证 | 待验证 |
| 跨会话恢复任务 | 待验证 | 待验证 |
| 接管另一个 Agent 的任务 | 待验证 | 待验证 |

最终兼容性不能只通过目录结构来证明，必须分别使用两个工具进行真实开发验证。

## 七、快速前后端协作体系

面试题特意强调了快速前后端协作，这一项应该单独作为工程亮点，而不是简单使用 Mock 数据来应付。

### 7.1 Contract-first Development

```mermaid
flowchart TD
 A[Product Requirement / Spec] --> B[OpenAPI Contract: 接口定义、数据模型、错误码、请求响应约束]
 B --> C[Frontend Track: 类型生成]
 C --> D[API Client]
 D --> E[React UI + Query]
 B --> F[Backend Track: Mock Handlers]
 F --> G[业务模拟逻辑]
 G --> H[未来真实后端实现]
 E --> I[Contract Validation + Integration Test]
 H --> I
```

传统前后端协作中，前端通常需要等待接口文档、等待后端开发、等待联调。

在本项目中，将 API Contract 作为双方共同遵守的接口协议。

Spec 确认后：

前端 Agent 根据 OpenAPI 生成类型和 API Client，并开发页面；另一条任务线根据同一份 OpenAPI 建设 Mock Handlers。双方不需要等待真实后端服务。

### 7.2 Mock 服务建设内容

Mock 不能仅仅返回固定的 JSON，而应该模拟足够真实的 CRUD 行为。

| Mock 能力 | 建设内容 |
|---|---|
| 数据初始化 | Seed 数据 |
| 数据查询 | 搜索、筛选、分页、排序 |
| 新增操作 | 字段验证、唯一性校验 |
| 编辑操作 | 状态更新 |
| 删除操作 | 关联数据校验 |
| 异常响应 | 400、404、409、500 |
| 延迟模拟 | 请求加载状态 |
| 数据重置 | 保证测试环境确定性 |
| 数据持久化 | 可选 LocalStorage 持久化 |
| 接口切换 | Mock / Real API |

推荐开发和演示环境使用可持久化的 Mock 数据，自动化测试使用可重置、可隔离的内存数据。

这样既能保证后台系统演示时具有真实的数据操作体验，又不会因为上一次测试残留数据影响下一次测试。

### 7.3 API 变更工作流

当接口需要变更时，执行以下流程：

```mermaid
flowchart TD
 A[更新需求 Spec] --> B[修改 OpenAPI Contract]
 B --> C[重新生成 API 类型]
 C --> D[更新 Mock Handlers]
 D --> E[更新前端业务实现]
 E --> F[契约检查 + 回归测试]
```

需要特别注意：TypeScript 类型生成只能提供编译期约束，不能自动证明 Mock 或真实后端响应符合契约。

因此还需要通过契约验证工具或者测试，对实际请求响应进行运行时检查。

这套机制能够较好地回答面试官关于 AI 时代前后端协同开发的问题。

## 八、最终项目目录结构规划

下面是建议的最终仓库形态，仅用于架构规划，不是已经创建的文件。

```text
saas-hub/
├── src/                         # 业务产品工程
│   ├── app/                     # 应用入口、路由、布局
│   ├── features/
│   │   ├── customers/           # 客户模块
│   │   ├── plans/               # 套餐模块
│   │   └── subscriptions/       # 订阅模块
│   ├── shared/
│   │   ├── components/          # 公共组件
│   │   ├── hooks/               # 公共 Hooks
│   │   └── api/                 # API Client
│   └── mocks/                   # Mock 服务
├── contracts/                   # 接口契约
│   ├── openapi.yaml
│   └── generated/
├── docs/                        # 项目知识库
│   ├── index.md                 # 知识索引
│   ├── product/                 # 产品知识
│   ├── domain/                  # 领域知识
│   ├── architecture/            # 架构知识与 ADR
│   ├── engineering/             # 工程规范
│   └── components/              # 公共组件指南
├── specs/                       # 需求规格资产
│   ├── SPEC-001-customers/
│   ├── SPEC-002-plans/
│   ├── SPEC-003-subscriptions/
│   └── SPEC-004-customer-export/
├── harness/                     # 共享 Harness 核心
│   ├── skills/                  # 唯一 Skill 源
│   ├── workflows/               # 研发工作流
│   ├── templates/               # 规格及审查模板
│   ├── scripts/                 # 工程自动化
│   ├── policies/                # 项目约束
│   ├── state/                   # 跨任务状态及交接
│   ├── evals/                   # Harness 验证案例
│   └── improvements/            # 复盘与改进
├── .claude/                     # Claude Code 适配
│   ├── skills/                  # 同步生成
│   └── settings.json
├── .agents/                     # Codex 适配
│   └── skills/                  # 同步生成
├── .codex/                      # Codex 专属配置（按需）
│   └── config.toml
├── tests/                       # 集成及端到端测试
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
├── .github/                     # 持续集成
│   ├── workflows/ci.yml
│   └── pull_request_template.md
├── AGENTS.md                    # 统一 Agent 指令入口
├── CLAUDE.md                    # Claude Code 指令入口
├── README.md                    # 项目启动与使用说明
├── HARNESS.md                   # Harness 架构及使用说明
├── CHANGELOG.md                 # 项目迭代记录
├── package.json                 # 工程命令入口
├── pnpm-lock.yaml               # 依赖锁定
└── .env.example                 # 环境变量示例
```

目录中的 Harness 资产可以划分为三种性质：

| 资产类型 | 示例 | 特征 |
|---|---|---|
| 静态工程资产 | 规范、架构、Skills | 低频变更、长期复用 |
| 动态研发资产 | Spec、Tasks、Progress | 随业务需求变化 |
| 可执行工程资产 | Scripts、Tests、CI | 确定性执行与验证 |

这些资产共同构成项目级 Harness，而不是某一个单独的 `harness/` 目录。

## 九、完整项目实施步骤

不建议先把所有业务功能全部实现，然后再补 Harness 文档。

同样，也不建议在业务尚未开始之前，就建设一套庞大的 Harness 体系。

最合理的建设方式是：

**最小 Harness → 第一个业务模块 → 工程模式沉淀 → 第二个业务模块 → Harness 强化 → 新需求验证。**

### Phase 0：项目立项与需求定义

**目标：明确做什么、不做什么，以及如何判断完成。**

| 建设内容 | 产出 |
|---|---|
| 产品场景选择 | 产品需求文档 |
| 功能范围定义 | MVP Scope |
| 领域模型设计 | Domain Model |
| 页面结构设计 | 页面原型 |
| 技术选型 | Architecture Decision |
| 验收标准 | Acceptance Criteria |

此阶段不开始业务编码。

### Phase 1：基础工程与最小 Harness

**目标：让 Agent 从第一天开始就在受控的工程环境中工作。**

| 建设内容 | 产出 |
|---|---|
| React 工程初始化 | 可启动项目骨架 |
| 基础架构 | Feature-based 目录 |
| 工程规范 | ESLint、TS、Prettier |
| Agent 指令 | AGENTS.md、CLAUDE.md |
| 知识库入口 | docs/index.md |
| Spec 模板 | 基础规格体系 |
| 基础质量门禁 | CI、verify 命令 |

完成标准：两个 Agent 均能识别项目环境，并执行基础工程检查。

### Phase 2：接口契约与前后端协作

**目标：建立不依赖真实后端的并行研发能力。**

| 建设内容 | 产出 |
|---|---|
| 客户、套餐领域接口设计 | OpenAPI Contract |
| 类型生成机制 | Generated Types |
| API Client | 统一请求层 |
| Mock 基础设施 | MSW |
| Mock 数据及业务逻辑 | Fixtures、Handlers |
| 契约检查 | Contract Tests |

完成标准：前端可以通过统一 API Client 与 Mock 服务完成网络交互。

### Phase 3：第一个业务模块开发

**目标：使用最小 Harness 完整交付客户管理模块。**

建议使用 Claude Code 完成这一阶段。

| 建设内容 | 产出 |
|---|---|
| 需求分析 | SPEC-001 |
| 技术设计 | Technical Plan |
| 任务拆分 | Task List |
| 客户模块 CRUD | Customers Feature |
| 公共组件初版 | DataTable、EntityForm |
| 测试建设 | 自动化测试 |
| 工程复盘 | Harness Improvement 记录 |

重点记录 Agent 开发过程中出现的问题，尤其是上下文缺失、组件设计不合理、接口理解偏差、测试不足等问题。

### Phase 4：工程模式提炼与 Skills 建设

**目标：将第一次开发经验转化为可复用的研发能力。**

| 建设内容 | 产出 |
|---|---|
| 公共组件抽象 | 稳定的组件接口 |
| CRUD 模式总结 | CRUD Pattern |
| CRUD 开发能力封装 | create-crud-feature Skill |
| 规格编写能力 | create-spec Skill |
| API 协作能力 | design-api-contract Skill |
| 测试及审查能力 | Testing / Review Skills |
| 双 Agent 同步机制 | Harness Adapter |

这个阶段是从个人 AI 编程走向工程化 AI Coding 的重要转折点。

### Phase 5：第二个业务模块开发

**目标：验证公共组件、Skills 和上下文体系的复用能力。**

建议切换到 Codex 开发套餐管理模块。

| 建设内容 | 产出 |
|---|---|
| 读取已有项目知识 | Context Discovery |
| 生成需求规格 | SPEC-002 |
| 调用 CRUD Skill | 标准研发过程 |
| 复用已有组件 | Plans Feature |
| 测试及验证 | Test Evidence |
| 与第一模块对比 | Iteration Report |

重点观察 Codex 是否能够在没有阅读 Claude Code 聊天历史的情况下，理解架构、复用组件并完成新业务模块。

### Phase 6：Harness 强化与质量工程

**目标：将重要工程约束从文档升级为可执行机制。**

| 建设内容 | 产出 |
|---|---|
| 架构依赖检查 | Architecture Guardrails |
| API 契约校验 | Contract Gates |
| 业务关键路径验证 | E2E Tests |
| 代码审查流程 | Review Workflow |
| 任务交接机制 | Handoff Protocol |
| 安全与权限约束 | Agent Policies |
| Harness 完整性检查 | harness:check |
| 自动化流水线 | CI Pipeline |

完成后，项目应该具备相对完整的 L1—L5 工程化能力。

### Phase 7：第三个模块及增量需求验证

**目标：证明 Harness 能够真正提升持续迭代能力。**

建议使用订阅管理作为跨模块复杂需求，并增加两个轻量级变更需求。

| 验证任务 | 验证目标 |
|---|---|
| 新增订阅管理 | 跨模块上下文、复杂 CRUD |
| 客户批量导出 | 已有模块功能扩展 |
| 修改套餐删除规则 | API、业务规则、回归测试 |
| 修复一个预设缺陷 | Bug Fix Workflow |
| Claude Code → Codex 交接 | 跨 Agent 状态恢复 |

这些任务不只是业务需求，也是 Harness 的 Evaluation Cases。

### Phase 8：最终交付与面试材料整理

**目标：形成一个能够快速启动、理解、验证和演示的项目。**

最终产出包括可运行应用、完整仓库、Harness 使用说明、架构图、开发流程图、双 Agent 验证记录、迭代报告和面试演示说明。

## 十、实施周期规划

假设本次为个人面试作业，可以投入五个工作日，每天约六小时，建议按照 30 小时的范围进行规划。

```mermaid
gantt
 title 5 天实施路线图（相对工时）
 dateFormat X
 axisFormat %s
 section 业务工程
 需求与架构 : a1, 0, 3
 基础工程 : a2, 3, 6
 API 与 Mock : a3, 6, 9
 客户模块 : a4, 9, 12
 套餐模块 : a5, 15, 18
 订阅及迭代验证 : a6, 22, 28
 section Harness 工程
 最小 Harness : b1, 2, 6
 Skills 与公共模式 : b2, 12, 15
 质量门禁强化 : b3, 18, 22
 section 验证交付
 交付与演示 : c1, 28, 30
```

| 时间 | 核心任务 | 阶段成果 |
|---|---|---|
| Day 1 | 需求、架构、基础工程、最小 Harness | 工程底座 |
| Day 2 | API、Mock、客户模块 | 第一个业务闭环 |
| Day 3 | Skills、公共组件、套餐模块 | 双模块及复用验证 |
| Day 4 | 测试、门禁、双 Agent 兼容、订阅功能 | Harness 完善 |
| Day 5 | 增量需求、复盘、部署、交付 | 最终项目 |

### 项目时间预算

可以根据面试作业实际截止时间调整投入比例。原交互组件默认总投入 30 小时，转换为如下静态预算：

| 建设内容 | 投入比例 | 默认工时 |
|---|---:|---:|
| 需求与架构 | 10% | 3.0 h |
| 业务开发与接口协作 | 30% | 9.0 h |
| Harness 体系建设 | 35% | 10.5 h |
| 质量与迭代验证 | 15% | 4.5 h |
| 交付与面试材料 | 10% | 3.0 h |

调整方式：各项工时 = 总投入时间 × 对应投入比例。

五天是建议的实施预算，不是已经验证过的实际完成时间。如果面试时间非常紧张，应优先完成双模块、基础 Harness、契约协作、CI 和双 Agent 验证，第三个模块可以缩减为一个增量需求。

## 十一、如何证明快速、高质量迭代

这是整道面试题中最容易被忽略的部分。

即使最终项目有完善的 Harness，也不能直接证明研发效率真的提高了。

因此建议设计一个轻量级 Harness Evaluation。

### 11.1 对照实验

从同一个基础工程版本创建两个独立实验分支或 Git Worktree。

| 实验 A：Baseline（普通 AI Coding） | 实验 B：Harness（工程化 AI Coding） |
|---|---|
| 相同基础代码 | 相同基础代码 |
| 相同业务需求 | 相同业务需求 |
| 提供必要业务资料 | 结构化上下文 |
| 普通自然语言指令 | Spec + Skills + Workflow |
| 不使用新增 Harness 资产 | 自动化质量门禁 |

两组分别完成同一个独立 CRUD 需求，并记录实际结果。

尽量保持 Agent、模型、初始代码、需求和最终验收条件一致，避免把 Claude Code 与 Codex 的模型能力差异误认为 Harness 带来的差异。

如果时间允许，每组重复执行多次。

### 11.2 评估指标

| 维度 | 指标 | 统计方式 |
|---|---|---|
| 效率 | 需求到交付时间 | 实际耗时 |
| 人工成本 | 人工介入次数 | 交互记录 |
| 质量 | 首次验证通过率 | 验证命令结果 |
| 正确性 | 验收条件通过率 | Acceptance Tests |
| 架构 | 架构违规数量 | 自动化检查 |
| 复用性 | 公共组件复用情况 | Diff、Code Review |
| 回归风险 | 新增回归缺陷 | 回归测试 |
| 资源成本 | Token 消耗 | 可获得的工具统计 |
| 可恢复性 | 跨会话任务恢复 | 交接验证 |
| 可移植性 | 双 Agent 任务完成情况 | 兼容性报告 |

### 11.3 最终报告示例

以下仅为未来报告的结构，不能在尚未实际执行的情况下填入虚构数据。

| 指标 | Baseline | Harness | 变化 |
|---|---:|---:|---:|
| 交付耗时 | 待测量 | 待测量 | 待计算 |
| 人工干预 | 待测量 | 待测量 | 待计算 |
| 首次验证通过率 | 待测量 | 待测量 | 待计算 |
| 架构违规 | 待测量 | 待测量 | 待计算 |
| 重复组件实现 | 待测量 | 待测量 | 待计算 |
| 回归测试通过率 | 待测量 | 待测量 | 待计算 |

效率提升率可以定义为：

$$
\text{效率提升率}=\frac{T_{\text{baseline}}-T_{\text{harness}}}{T_{\text{baseline}}}\times100\%
$$

同时也要考虑 Harness 本身的建设成本。

$$
\text{累计时间收益}=N(T_b-T_h)-T_s
$$

其中：

- $N$：使用 Harness 完成的迭代次数。
- $T_b$：普通方式平均单次迭代耗时。
- $T_h$：Harness 方式平均单次迭代耗时。
- $T_s$：Harness 建设成本。

#### Harness 投入产出模拟

以下数据为可调节的假设值，不代表实际项目测试结果。原交互组件的参数转换为静态表格：

| 参数 | 默认值 | 可调范围 | 步长 |
|---|---:|---:|---:|
| Harness 建设成本 | 10 小时 | 2–30 小时 | 1 小时 |
| 普通方式单次迭代 | 3 小时 | 0.5–8 小时 | 0.5 小时 |
| Harness 单次迭代 | 1.5 小时 | 0.5–8 小时 | 0.5 小时 |

默认值下，单次节约时间为 1.5 小时，盈亏平衡迭代次数为 7 次（向上取整）。如果单次节约时间不大于 0，则无法回收建设成本。

| 累计迭代次数 | 普通方式累计工时 | Harness 方式累计工时（含建设成本） |
|---:|---:|---:|
| 0 | 0 | 10 |
| 5 | 15 | 17.5 |
| 10 | 30 | 25 |
| 15 | 45 | 32.5 |
| 20 | 60 | 40 |

普通方式累计工时为 $NT_b$；Harness 方式累计工时为 $T_s+NT_h$。连续曲线交点为 $T_s/(T_b-T_h)$，实际盈亏平衡迭代次数取其上整。

这能够进一步体现你对 AI Coding 工程化投入产出的思考，而不只是熟悉 Agent 工具。

不过，小规模对照实验只能提供初步工程证据，不能直接推广为整个企业的研发效率提升结论。

## 十二、与 AI Coding 五个成熟度阶段的映射

按照我们此前讨论的五个成熟度阶段，本项目实际上可以完整覆盖 L1 到 L5。

```mermaid
flowchart BT
 L1[L1 Prompt-driven Coding: 项目指令、标准化任务模板] --> L2[L2 Context-driven Coding: 项目知识库、领域规则、架构上下文]
 L2 --> L3[L3 Spec-driven Coding: 需求规格、技术设计、验收标准]
 L3 --> L4[L4 Workflow-driven Coding: 研发工作流、Skills、任务状态]
 L4 --> L5[L5 Harness-driven Engineering: 工程环境、硬约束、验证、反馈闭环]
```

上层能力建立在下层工程资产的基础之上。

| 成熟度 | 本项目建设内容 |
|---|---|
| L1 | AGENTS.md、CLAUDE.md、Prompt Templates |
| L2 | docs、业务知识、架构约束、组件指南 |
| L3 | specs、API Contract、Acceptance Criteria |
| L4 | Skills、Workflows、Tasks、Handoff |
| L5 | Quality Gates、CI、Runtime Verification、Evals、Feedback |

这里的 L1—L5 是我们用于分析 AI Coding 工程化能力的成熟度框架，并非行业统一认证标准。

完成项目级 L5 的初步验证，也不代表已经具备大规模企业级 Harness 平台的全部能力。

## 十三、最终交付物与验收清单

建议将最终交付划分为 P0、P1、P2 三个优先级。

| 优先级 | 建设范围 |
|---|---|
| **P0 必须完成** | 两个 CRUD 模块、公共组件、Mock、双 Agent 指令、Spec、基础 Skills、自动化检查、运行说明 |
| **P1 重点加分** | API Contract、完整 Workflow、E2E、架构约束、跨 Agent 交接、增量需求验证、复盘报告 |
| **P2 时间充足再做** | 第三个完整模块、Harness 对照实验、浏览器日志采集、更多自动化及演示部署 |

### 项目实施 Checklist

总体完成度初始为 0/30；勾选项目可用于追踪进度。原交互组件的自动计数、复制清单和重置按钮不属于 Markdown 原生能力。

#### 业务产品交付

- [ ] 客户管理完整 CRUD
- [ ] 套餐管理完整 CRUD
- [ ] 两个模块复用表格组件
- [ ] 两个模块复用表单组件
- [ ] 加载态、空状态、异常处理
- [ ] 可正常启动及生产构建

#### Harness 核心交付

- [ ] AGENTS.md 与 CLAUDE.md
- [ ] 共享项目知识库
- [ ] Spec 与验收标准体系
- [ ] 项目级可复用 Skills
- [ ] 标准研发工作流
- [ ] 任务状态与交接机制
- [ ] Claude Code 实际开发验证
- [ ] Codex 实际开发验证

#### 前后端协作

- [ ] OpenAPI 接口契约
- [ ] API 类型生成
- [ ] 具备 CRUD 能力的 Mock
- [ ] Mock 数据重置机制
- [ ] API Contract 一致性验证

#### 质量工程

- [ ] Lint 与 TypeScript 检查
- [ ] 单元及组件测试
- [ ] 关键路径 E2E 测试
- [ ] 架构约束自动化检查
- [ ] CI 质量门禁
- [ ] 独立代码审查记录

#### 最终交付

- [ ] README 与启动说明
- [ ] Harness 架构与使用说明
- [ ] 增量需求验证记录
- [ ] 跨 Agent 交接验证
- [ ] 项目复盘及限制说明

## 十四、面试演示方案

建议将面试演示控制在 15 分钟左右，不要把大量时间花在介绍后台业务页面上。

### 15 分钟演示流程

| 时间 | 环节 | 内容 |
|---:|---|---|
| 1 min | 项目介绍 | 业务场景、系统目标 |
| 2 min | 业务功能演示 | 两个 CRUD 模块、公共组件复用 |
| 3 min | Harness 架构介绍 | 共享核心、Agent 适配、八大子系统 |
| 4 min | AI Coding 实战演示 | 输入需求、生成 Spec、执行 Skill、复用组件 |
| 2 min | 工程质量验证 | 测试、架构检查、CI、API Contract |
| 2 min | 双 Agent 协作 | 会话恢复及任务交接 |
| 1 min | 迭代评估与总结 | 实际收益、问题归因、改进方向 |

### 最有价值的三个演示场景

#### 场景一：新需求快速开发

面试官提出一个需求：客户管理页面支持按照邮箱进行搜索。

展示 Agent 如何读取现有领域知识、分析影响范围、补充 Spec、更新契约、复用现有组件、修改测试并完成质量验证。

#### 场景二：跨 Agent 协作

由 Claude Code 完成一个需求的部分开发，随后启动一个新的 Codex 会话。

Codex 不依赖原来的聊天记录，只通过项目知识库、Spec、任务清单及交接记录继续工作。

这个场景证明 Harness 不绑定于某一个 Coding Agent。

#### 场景三：工程约束拦截

预设一项违反项目规范的代码修改，例如业务模块绕过统一 API Client，或者出现非法跨层依赖。

展示自动化检查能够发现错误，并将失败信息反馈给 Agent 修复，直到质量检查通过。

这三个场景分别证明效率、兼容性和质量控制。

现场演示建议准备已经验证过的 Git 检查点和录屏作为备用，避免模型响应不确定或网络问题占用整个面试时间。

## 十五、企业级演进方向

本次项目是单项目 Harness，不需要建设完整企业级 AI Coding 工作台。

但在面试时，可以进一步解释如何从单项目演进到企业级。

```mermaid
flowchart TD
 A[Enterprise Harness Core: 企业级安全规范、研发标准、质量平台、公共 Skills]
 A --> B[B 端模板 Admin / SaaS]
 A --> C[C 端模板 Web / SSR]
 A --> D[移动端模板 App / Hybrid]
 B --> E[SaaS Hub 项目级 Harness]
 C --> F[Exchange Web 项目级 Harness]
 D --> G[Mobile App 项目级 Harness]
 E --> H[Agent Adapter Ecosystem: Claude Code / Codex / Other Coding Agents]
 F --> H
 G --> H
```

未来企业级 Harness 可以采用：

**Enterprise Core + Project Profile + Project Context + Agent Adapter**

这种模式既保证企业级工程标准一致，又允许 C 端、B 端、移动端等不同项目拥有各自的架构、工作流、业务知识和质量约束。

这也对应我们之前讨论过的不同项目架构与开发流程不一致时，如何统一 AI Coding 工程化建设的问题。

## 十六、参考资料

建议在实际建设过程中重点阅读以下官方资料。

| 资料 | 借鉴重点 |
|---|---|
| [OpenAI：Harness Engineering](https://openai.com/index/harness-engineering/) | Agent-first 工程环境、架构约束、反馈循环 |
| [Anthropic：Effective Harnesses for Long-running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) | 增量开发、进度持久化、会话恢复 |
| [Anthropic：Harness Design for Long-running Apps](https://www.anthropic.com/research/harness-design-long-running-apps) | 任务执行、验证与 Harness 复杂度控制 |
| [OpenAI：Iterating Development Workflows with Codex](https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex) | 可复用研发工作流、Skills |
| [OpenAI：Using PLANS.md](https://developers.openai.com/cookbook/articles/codex_exec_plans) | 计划驱动与长任务执行 |
| [Claude Code 官方文档](https://code.claude.com/docs/en/overview) | 项目配置、Skills、工具扩展 |
| [Codex 官方文档](https://developers.openai.com/learn/codex) | Agent 配置、项目指令与自动化 |

## 十七、最终建设路线总结

```mermaid
flowchart TD
 A[01 项目定义: 产品场景、需求、领域模型、架构设计] --> B[02 基础工程: React 工程 + 最小 Harness]
 B --> C[03 协作基础设施: OpenAPI + API Client + Mock]
 C --> D[04 第一次业务交付: Claude Code 开发客户管理]
 D --> E[05 研发资产沉淀: 公共组件、Skills、Context、Workflow]
 E --> F[06 第二次业务交付: Codex 开发套餐管理]
 F --> G[07 Harness 强化: 自动化门禁、状态恢复、反馈闭环]
 G --> H[08 持续迭代验证: 新增需求、跨 Agent、质量与效率评估]
 H --> I[09 最终交付: 可运行项目 + 完整 Harness + 验证报告]
```

**本次规划的假设与边界：** SaaS 客户与订阅管理场景、React 技术选型、五天时间预算及 Claude Code/Codex 的任务分配，均为我根据题目做出的建议性决策。暂不实现真正的多租户数据隔离、身份认证、RBAC、支付计费及生产后端。双 Agent 兼容性、质量门禁和效率提升仍需要在实施阶段进行真实验证。本次没有创建项目文件，也没有编写代码。

### 下一步应该做什么？

按照这个规划，我建议下一次正式进入：

**Phase 0：SaaS Hub 产品需求定义、领域建模与前端架构设计。**

先将产品 PRD、业务规则、技术选型、应用架构、API 协议、公共组件设计及验收标准确定下来，然后开始建设最小 Harness。

整个项目最重要的成果，不是 SaaS Hub 本身，而是一套经过真实业务迭代验证、能够迁移到其他 React 中后台项目的 **AI Coding Harness 工程化参考实现**。

这才是这道面试题真正值得投入的地方，也能够将你过去的前端架构、工程效能、脚手架、CI/CD 及质量治理经验，与当前 AI Coding 工程化方向连接起来。

---

> **归档说明：** 本文件按原回答的 17 个章节及其子章节顺序转换。原聊天的架构图、流程图、状态机转换为 Mermaid，页面原型转换为文本线框图，交互预算、投入产出模拟与验收清单转换为静态 Markdown 表格、公式及任务列表。原界面的颜色、图标、交互控件及平台专属引用标记未逐一保留；参考资料中的原始链接已保留。此为内容导向的格式转换，并非逐字节复刻原始聊天界面。Mermaid 与 LaTeX 的显示效果取决于阅读器支持情况。
