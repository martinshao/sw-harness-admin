# Phase 1：SaaS Hub 基础工程初始化与最小 Harness Engineering 建设

> AI Coding 工程化实战 · Project Foundation · 设计与实施规划

上一阶段 Phase 0，我们已经完成 SaaS Hub 的产品需求、领域建模、前端架构、技术选型、组件设计、API 设计以及工程质量基线。

现在正式进入 AI Coding 工程化落地的第一个实施阶段。

**普通项目初始化，是为人类开发者建立开发环境；AI Coding 工程化项目初始化，则需要为人类开发者和 Coding Agent 同时建立一套可理解、可执行、可验证的开发环境。**

本阶段暂不实现客户管理和套餐管理的业务功能，而是建设一个能够支撑后续所有业务开发的工程底座。本文提供详细建设方案、文件职责、配置策略、执行顺序和验收标准，不直接修改本地仓库。

## 目录

1. Phase 1 建设目标
2. 最小 Harness 的架构设计
3. Phase 1 实施任务总览
4. Step 1.1：开发环境与基础项目初始化
5. Step 1.2：基础应用架构建设
6. Step 1.3：工程规范与架构硬约束
7. Step 1.4：测试基础设施建设
8. Step 1.5：工程知识资产落盘
9. Step 1.6：Agent Instructions 与双 Agent 适配
10. Step 1.7：Spec 与 Task Engineering 建设
11. Step 1.8：Workflow 与基础 Skills 建设
12. State Engineering：任务状态与跨会话恢复
13. Step 1.9：Verification Engineering 与 CI 建设
14. Feedback Engineering：最小反馈闭环
15. Phase 1 最终仓库结构
16. Phase 1 的正式任务规格
17. 如何真正使用 Claude Code 和 Codex 完成 Phase 1
18. Step 1.10：Harness Smoke Test
19. Step 1.11：阶段交付与 Definition of Done
20. Phase 1 实施时间规划
21. Phase 1 与五个 AI Coding 成熟度阶段的关系
22. Phase 1 最终工程架构蓝图
23. 参考资料
24. 阶段总结与下一步

---

# 一、Phase 1 建设目标

## 1.1 阶段定位

```mermaid
flowchart TD
 A[Phase 0 · Engineering Design<br/>PRD / Domain Model / Architecture / ADR / Quality Baseline] --> B
 subgraph B[Phase 1 · Project Foundation]
 S[Software Foundation<br/>React / Vite / TypeScript<br/>项目目录与应用架构<br/>编码规范与依赖约束<br/>测试及 CI 基础设施]
 H[Minimum Harness<br/>Agent Instructions<br/>Context & Spec<br/>Task State & Workflow<br/>Verification & Guardrails]
 S --> V[统一工程命令 + 双 Agent 兼容验证]
 H --> V
 end
 B --> C[Phase 2 · Contract & Mock<br/>OpenAPI / API Client / MSW / Contract Validation]
 C --> D[Phase 3 · First AI-driven Feature<br/>Claude Code 完成客户管理模块]
```

Phase 0 设计方案已形成，正式资产待落盘。

## 1.2 本阶段需要解决的核心问题

| 工程问题 | 建设目标 |
|---|---|
| Agent 如何了解当前项目？ | 建立项目指令与知识索引 |
| Agent 如何知道业务需求？ | 导入 Phase 0 工程知识资产 |
| Agent 如何理解架构约束？ | 文档规范与自动化依赖检查 |
| Agent 如何开始开发任务？ | Spec 模板与任务执行协议 |
| Agent 如何验证代码正确？ | 统一测试及质量检查命令 |
| Agent 如何知道任务已完成？ | Definition of Done |
| Agent 如何跨会话继续工作？ | 持久化任务状态与交接机制 |
| Agent 如何避免重复犯错？ | 初始问题记录与反馈机制 |
| 如何兼容 Claude Code 和 Codex？ | 共享核心工程资产与轻量适配层 |
| 如何确保不依赖 Agent 自觉性？ | CI、静态检查与自动化测试 |

## 1.3 本阶段的最终成果

任何一个人类开发者，或者一个全新启动的 Claude Code、Codex 会话，在没有阅读之前聊天记录的情况下，仅通过 Git 仓库中的工程资产，就能够：

- 理解 SaaS Hub 是什么项目。
- 知道当前技术栈、架构及开发规范。
- 找到业务知识、需求规格和架构决策。
- 理解当前项目开发进度。
- 按照标准工作流执行一个开发任务。
- 自主运行工程质量检查。
- 根据真实验证结果判断任务是否完成。
- 将开发状态交接给其他 Agent 或工程师。

这就是最小 Harness 的验收目标。

# 二、最小 Harness 的架构设计

## 2.1 什么才是 Minimum Viable Harness？

MVH（Minimum Viable Harness，最小可用 Harness）是本项目采用的实施术语，并不是行业统一的技术标准。我们之前设计了八大 Harness 子系统，但没有必要在 Phase 1 就完整实现所有能力。在尚未经历真实业务开发之前，我们并不知道 Agent 会遇到哪些具体问题，也无法判断哪些 Skills、工作流和约束真正具有复用价值。因此只建设能够支撑第一次标准化业务交付的最小工程环境。

```mermaid
flowchart TD
 U[Human Engineer<br/>需求、决策、评审、验收] --> C[Claude Code / CLAUDE.md]
 U --> X[Codex / AGENTS.md]
 C --> H
 X --> H
 subgraph H[Minimum Viable Harness]
 I[Instructions · 项目入口与行为规则]
 K[Context · 知识索引及 Phase 0 资产]
 S[Specification · 需求规格与验收模板]
 W[Workflow · 最小标准开发流程]
 T[Task State · 任务进度与交接]
 V[Verification · 统一质量验证命令]
 end
 H --> E[Deterministic Engineering Environment<br/>TypeScript / ESLint / Architecture / Vitest / Playwright / GitHub CI]
 E --> A[SaaS Hub Application Shell<br/>可运行、可测试、可持续扩展的 React 工程]
```

## 2.2 Phase 1 的 Harness 建设范围

| 子系统 | Phase 1 建设 | 后续强化 |
|---|---|---|
| Instruction System | 全局指令、核心规则 | 模块级指令 |
| Context System | Phase 0 知识库、索引 | 组件案例、经验知识库 |
| Spec System | 基础模板、任务规格 | 完整需求追踪体系 |
| Skills System | 最多两个基础 Skills | CRUD、API、Review Skills |
| Workflow System | 标准开发工作流 | 多场景工作流 |
| State System | Tasks、Progress、Handoff | 自动化状态同步 |
| Quality System | 静态检查、基础测试、CI | 契约检查、完整业务 E2E |
| Feedback System | 问题记录模板 | Harness Evals、自动化反馈 |

此时不需要编写 `create-crud-feature` Skill。应该先完成客户模块的真实开发，再根据实际开发过程提炼标准 CRUD 模式，而不是凭空设计一套未经验证的自动化研发能力。

## 2.3 工业界实践参考

| 实践来源 | 借鉴内容 |
|---|---|
| OpenAI Harness Engineering | 仓库作为知识载体、架构硬约束、Agent 可操作性 |
| Anthropic Long-running Agent Harness | 持久化进度、增量执行、跨会话恢复 |
| Agent Skills | 按需加载、可复用研发工作过程 |

OpenAI 的 Harness Engineering 实践强调，单纯依赖文档不足以维持 AI 生成代码库的架构一致性，需要同时建立清晰的结构和自动化约束。

**文档负责表达工程意图，工具负责执行工程约束，测试负责提供交付证据。**

# 三、Phase 1 实施任务总览

| 步骤 | 实施任务 | 建设内容 |
|---|---|---|
| 1.1 | 开发环境初始化 | Node.js、pnpm、Git、React、Vite |
| 1.2 | 基础应用架构 | Router、Layout、Providers、页面骨架 |
| 1.3 | 工程规范与硬约束 | TypeScript、ESLint、Prettier、依赖检查 |
| 1.4 | 测试基础设施 | Vitest、Testing Library、Playwright |
| 1.5 | 工程知识资产落盘 | 导入 Phase 0 设计成果，建立知识索引 |
| 1.6 | Agent Instructions | AGENTS.md、CLAUDE.md、兼容策略 |
| 1.7 | Spec & Task System | 规格模板、任务状态、交接协议 |
| 1.8 | Workflow & Skills | 基础开发工作流、最小可复用能力 |
| 1.9 | Verification & CI | 统一命令、自动化质量门禁 |
| 1.10 | Harness Smoke Test | Claude Code 与 Codex 实际验证 |
| 1.11 | 阶段验收与基线固化 | 验证报告、Git Tag、Phase 2 入口 |

# 四、Step 1.1：开发环境与基础项目初始化

## 4.1 技术栈初始化范围

延续 Phase 0 的架构决策，本阶段分批引入依赖，而不是一次性安装所有未来可能使用的工具。

| 技术 | Phase 1 | Phase 2 及以后 |
|---|:---:|:---:|
| React | ✓ | |
| TypeScript | ✓ | |
| Vite | ✓ | |
| React Router | ✓ | |
| Ant Design | ✓ | |
| TanStack Query | ✓ | |
| ESLint | ✓ | |
| Prettier | ✓ | |
| Vitest | ✓ | |
| Testing Library | ✓ | |
| Playwright | ✓ | |
| Zod | 按需 | ✓ |
| OpenAPI 工具链 | | ✓ |
| openapi-typescript | | ✓ |
| MSW | | ✓ |
| Zustand | | 有实际需求再引入 |

## 4.2 运行时版本管理

建议选择 Node.js 24 LTS 作为项目运行时基线，并固定实际安装的版本。原讨论引用的 Vite 官方文档要求 Node.js 20.19+ 或 22.12+，具体依赖组合仍需要在初始化时确认兼容性。

| 文件或配置 | 职责 |
|---|---|
| `.nvmrc` | 固定 Node.js 运行时版本 |
| `package.json#engines` | 声明运行时兼容要求 |
| `package.json#packageManager` | 固定 pnpm 版本 |
| `pnpm-lock.yaml` | 固定项目依赖解析结果 |
| `.editorconfig` | 统一基础编辑器行为 |
| `.gitignore` | 排除构建、缓存及私密文件 |
| `.env.example` | 声明可配置环境变量 |
| `README.md` | 统一启动说明 |

如果 Claude Code 和 Codex 分别根据自己的理解安装不同版本的 React、Router 或 UI 库，就可能产生大量与业务需求无关的兼容性问题。

- Agent 不得擅自升级已有依赖。
- 引入新依赖必须说明理由和替代方案。
- CI 使用锁文件进行 frozen-lockfile 安装。
- 依赖及运行时变更应在 Git Diff 中明确可见。

## 4.3 基础初始化命令

```bash
# 检查开发环境
node --version
pnpm --version
git --version

# 创建 React + TypeScript 项目
pnpm create vite saas-hub --template react-ts

cd saas-hub

# 安装基础依赖
pnpm install

# 启动开发环境
pnpm dev
```

实际工程初始化时，应先确认脚手架版本及兼容性，不能将上述命令生成的模板视为已经符合 SaaS Hub 的架构标准。这些命令仅为执行参考，尚未执行。

## 4.4 本步骤交付物

| 交付物编号 | 内容 |
|---|---|
| P1-DEL-001 | 初始化 Git 仓库 |
| P1-DEL-002 | React + TypeScript + Vite 项目 |
| P1-DEL-003 | 运行时及依赖锁定配置 |
| P1-DEL-004 | 基础 README |
| P1-DEL-005 | 环境变量示例 |

验收标准：全新环境能够按照 README 安装依赖、启动项目并完成生产构建。

# 五、Step 1.2：基础应用架构建设

## 5.1 建立 Application Shell

此时不需要完整 CRUD 页面，而是建立 SaaS Hub 的应用外壳。

```text
┌─────────────────────────────────────────────────────────┐
│ SaaS Hub                                  运营工作台 A │
├──────────────┬──────────────────────────────────────────┤
│ 管理中心     │ 管理中心 / 客户管理                     │
│ > 客户管理   │ 客户管理                                 │
│   套餐管理   │ ┌──────────────────────────────────────┐ │
│              │ │         Customers Feature            │ │
│              │ │    业务模块将在 Phase 3 实现          │ │
│ v0.1.0       │ └──────────────────────────────────────┘ │
└──────────────┴──────────────────────────────────────────┘
```

Phase 1 应用原型：实现布局、导航和路由，暂不实现任何真实 CRUD 行为。

## 5.2 Application Layer 建设内容

| 模块 | 职责 |
|---|---|
| App | 应用根组件及组装入口 |
| AppProviders | 全局 Provider 组合 |
| AppRouter | 路由定义、重定向、404 |
| AdminLayout | Header、Sidebar、Content |
| AppConfig | 应用配置及环境变量 |
| ErrorBoundary | 未捕获渲染异常的兜底 |
| GlobalStyles | 全局样式及基础设计变量 |

## 5.3 Provider 组织方式

```mermaid
flowchart TD
 A[React Root · 应用挂载入口] --> B[StrictMode · 开发阶段 React 检查]
 B --> C[Error Boundary · 渲染异常兜底]
 C --> D[ConfigProvider · Ant Design 全局配置]
 D --> E[Ant Design App · 统一消息及弹窗上下文]
 E --> F[QueryClientProvider · 服务端状态基础设施]
 F --> G[RouterProvider · 应用路由]
 G --> H[AdminLayout / Feature Pages · 业务页面入口]
```

该组织方式是设计示意，具体 Provider 顺序需要根据真实上下文依赖确定。其中 QueryClient 应保持稳定实例，避免每次组件重新渲染都创建新的缓存客户端。

## 5.4 初始路由定义

| 路由 | 页面 | 当前实现 |
|---|---|---|
| `/` | 默认入口 | 重定向到 `/customers` |
| `/customers` | 客户管理 | Placeholder Page |
| `/plans` | 套餐管理 | Placeholder Page |
| `*` | Not Found | 404 页面 |

暂不注册订阅管理路由，避免尚未实现的功能出现在导航中。

## 5.5 初始源码目录

```text
src/
├── main.tsx
├── app/
│   ├── App.tsx
│   ├── router/
│   │   └── index.tsx
│   ├── providers/
│   │   └── AppProviders.tsx
│   ├── layouts/
│   │   └── AdminLayout.tsx
│   ├── config/
│   │   └── env.ts
│   └── styles/
│       └── global.css
├── features/
│   ├── customers/
│   │   ├── pages/
│   │   │   └── CustomersPage.tsx
│   │   └── index.ts
│   └── plans/
│       ├── pages/
│       │   └── PlansPage.tsx
│       └── index.ts
└── shared/
    ├── components/
    │   ├── ErrorBoundary/
    │   └── NotFoundPage/
    └── lib/
```

这是 Phase 1 的实际目标结构，而不是整个 SaaS Hub 最终结构。尚未实现的 API、Mock、领域模型、业务 Hooks 不必提前创建大量空文件。

# 六、Step 1.3：工程规范与架构硬约束

这是 Phase 1 最重要的建设步骤之一。Phase 0 已经定义了 TypeScript、React、状态管理和架构规范，现在需要进一步区分哪些规则可以自动执行，哪些规则仍需要代码审查。

## 6.1 工程规范的四个层次

| 层次 | 检查内容 | 执行机制 |
|---|---|---|
| L4 · Semantic Review | 业务正确性、抽象合理性、可维护性 | Human / Agent Review |
| L3 · Architecture Constraints | 分层依赖、模块边界、循环依赖 | ESLint / Dependency Analysis |
| L2 · Language & Framework Rules | 类型安全、Hooks 规则、React 约束 | TypeScript / ESLint |
| L1 · Formatting | 缩进、引号、基础格式 | Prettier / EditorConfig |

越底层的规则越应该自动化；越涉及业务语义和架构判断的规则，越需要结合上下文及审查。

## 6.2 TypeScript 配置基线

| 配置 | 建议 | 原因 |
|---|---|---|
| strict | 开启 | 完整严格类型检查 |
| noUncheckedIndexedAccess | 开启 | 防止索引访问隐式假定存在 |
| noImplicitReturns | 开启 | 检查函数返回路径 |
| noFallthroughCasesInSwitch | 开启 | 防止意外状态分支 |
| noUnusedLocals | 开启 | 清理无效局部变量 |
| noUnusedParameters | 开启 | 清理无效参数 |
| isolatedModules | 开启 | 适应独立模块转译 |
| exactOptionalPropertyTypes | 评估后开启 | 更精确的可选字段语义 |
| Path Alias | `@/` | 简化稳定的绝对路径引用 |

`exactOptionalPropertyTypes` 需要结合 UI 组件库及自动生成类型确认兼容性，不应为了形式上的严格而制造大量无意义的类型转换。

## 6.3 ESLint 建设范围

建议使用 Flat Config。

| 规则类别 | 检查目标 |
|---|---|
| JavaScript Rules | 常规语言错误 |
| TypeScript Rules | 类型安全及不安全操作 |
| React Hooks Rules | Hooks 调用规则 |
| React Refresh Rules | 开发环境热更新约束 |
| Import Rules | 模块导入规范 |
| Architecture Rules | 非法跨层依赖 |
| Test Rules | 测试代码质量 |
| Prettier Compatibility | 避免规则与格式化冲突 |

| 常见问题 | 约束机制 |
|---|---|
| 随意使用 any | TypeScript ESLint |
| 忽略 Promise 错误 | 类型感知 ESLint |
| 通过断言掩盖类型错误 | ESLint + Review |
| 错误使用 Hooks | React Hooks ESLint |
| Effect 依赖错误 | Hooks 检查 |
| 跨业务模块访问内部实现 | 架构依赖检查 |
| 在页面直接调用 fetch | 目录范围限制规则 |
| 导入 Mock 数据作为真实数据 | 模块依赖检查 |
| 使用 eslint-disable 绕过约束 | 限制及 Review |

## 6.4 架构约束自动化

Phase 0 的 ARCH-001—ARCH-010 应该作为架构约束的正式来源。

```mermaid
flowchart TD
 A[app] --> C[features/customers]
 A --> P[features/plans]
 C --> S[shared]
 P --> S
 C -. 禁止跨模块依赖 .-> P
 S -. 禁止反向依赖 .-> A
```

当前两个业务模块不需要彼此依赖；未来订阅模块出现时，再通过 ADR 扩展公开接口策略。

### 模块依赖矩阵

| 来源 / 目标 | app | customers | plans | shared |
|---|:---:|:---:|:---:|:---:|
| app | ✓ | ✓ | ✓ | ✓ |
| customers | × | ✓ | × | ✓ |
| plans | × | × | ✓ | ✓ |
| shared | × | × | × | ✓ |

App 引用 Feature 时，应通过 Feature 的公开入口，而不是深度引用其内部文件。建议使用 ESLint 的导入限制规则，配合支持实际模块解析的依赖分析工具。单纯使用字符串正则匹配 `@/features/` 可能被相对路径绕过，因此需要同时考虑别名解析、相对路径和重导出。

## 6.5 规则与执行机制映射

| 规则 | 自动执行 | 辅助审查 |
|---|:---:|:---:|
| TypeScript Strict | ✓ | |
| 禁止不安全 any | ✓ | ✓ |
| Rules of Hooks | ✓ | |
| 禁止非法跨层依赖 | ✓ | |
| 禁止循环依赖 | ✓ | |
| 页面不得直接发送 HTTP 请求 | 部分 | ✓ |
| 合理组件职责划分 | | ✓ |
| 禁止重复服务端状态 | 部分 | ✓ |
| 避免过度抽象 | | ✓ |
| 领域规则正确性 | 测试 | ✓ |
| 公共组件合理复用 | 部分 | ✓ |

这一映射应该进入 `docs/engineering/architecture-rules.md` 和 `coding-standards.md`。

## 6.6 防止质量门禁被 Agent 绕过

未经明确批准，不允许为了让验证命令通过而修改 TypeScript Strict 配置、关闭 ESLint 规则、删除失败测试、降低测试断言、调整 CI 必需检查或者扩大规则忽略范围。

对于这些敏感配置，可以通过 GitHub CODEOWNERS、分支保护及人工 Review 建立额外约束。单人仓库中的 CODEOWNERS 本身不能提供独立审批；分支保护也必须实际配置后才生效。

# 七、Step 1.4：测试基础设施建设

Phase 1 不需要编写客户、套餐的业务测试，因为具体业务尚未实现。但是需要提前建立测试运行环境，使后续 Agent 可以直接编写和执行测试，而不需要重新搭建测试工具链。

## 7.1 测试基础设施

| 工具 | 建设内容 |
|---|---|
| Vitest | 测试运行器、覆盖率、测试配置 |
| Testing Library | React 组件渲染与用户行为测试 |
| jest-dom | DOM 断言扩展 |
| user-event | 模拟用户操作 |
| jsdom | 组件测试运行环境 |
| Playwright | 浏览器级自动化测试 |
| Test Fixtures | 通用测试数据组织规范 |
| Test Providers | 测试环境 Provider 封装 |

## 7.2 测试目录规划

```text
tests/
├── setup/
│   └── vitest.setup.ts
├── utils/
│   ├── render-with-providers.tsx
│   └── create-test-query-client.ts
├── integration/
│   └── app-navigation.test.tsx
├── e2e/
│   └── app-shell.spec.ts
└── fixtures/
```

业务模块自己的单元测试可以放在 Feature 内部，与被测试代码保持合理内聚。跨模块集成测试和 E2E 测试统一放在 `tests/` 下。

## 7.3 Test Harness：测试环境封装

Test Harness 是传统软件工程概念，负责提供测试对象所需的运行环境、数据、驱动和断言机制。对于 React 项目，组件经常依赖 Router、QueryClient、UI Provider 等上下文。如果每次编写测试都需要 Agent 重新实现 Provider 包装，就会增加重复代码和测试不一致性。

```mermaid
flowchart TD
 A[Component / Feature Test · Agent 编写业务测试] --> B[renderWithProviders]
 B --> R[Memory Router]
 B --> Q[Test Query Client]
 B --> U[Ant Design Provider]
 B --> T[Test Environment]
 R --> E[Deterministic Test Runtime]
 Q --> E
 U --> E
 T --> E
```

测试基础设施应满足：

- 每个测试使用独立的 QueryClient。
- 测试环境默认关闭无意义的网络重试。
- 测试之间不共享可变业务状态。
- 自动清理组件和测试资源。
- 不依赖真实外部 API。
- 不依赖测试执行顺序。

Phase 2 引入 MSW 后，再进一步扩展网络 Mock 测试能力。

## 7.4 Phase 1 基础测试用例

| 测试编号 | 测试内容 | 测试类型 |
|---|---|---|
| P1-T01 | 应用根组件正常渲染 | Component |
| P1-T02 | 首页重定向至客户管理 | Integration |
| P1-T03 | 客户管理导航正常工作 | Integration |
| P1-T04 | 套餐管理导航正常工作 | Integration |
| P1-T05 | 未知路由显示 404 | Integration |
| P1-T06 | 页面刷新后路由正确 | E2E |
| P1-T07 | 应用异常边界正常工作 | Component |
| P1-T08 | Chromium 下应用能够正常启动 | E2E |

本阶段不追求测试数量，而是验证整个测试工具链已经具备可用性。

# 八、Step 1.5：工程知识资产落盘

这是传统前端项目初始化和 AI Coding 项目初始化开始产生明显区别的地方。Phase 0 中的设计内容，不能仅仅作为一份七十多 KB 的 Markdown 文档放进仓库，然后要求 Agent 每次都完整阅读。需要将其转化为具有明确职责、可按需检索的 Repository Knowledge Base。

## 8.1 知识库建设架构

```mermaid
flowchart TD
 A[Phase 0 原始设计文档<br/>SaaS-Hub-Phase-0.md] --> B[知识提取 · 分类 · 规范化 · 编号关联]
 B --> C[Product Knowledge · 产品目标、功能与范围]
 B --> D[Domain Knowledge · 实体、规则、生命周期]
 B --> E[Architecture Knowledge · 分层、状态、ADR]
 B --> F[Engineering Knowledge · 编码、测试、质量门禁]
 B --> G[Component Knowledge · 组件设计、复用边界]
 B --> H[Feature Specifications · 业务规格及验收条件]
 C --> I[docs/index.md · 统一知识索引 / Agent Context Router]
 D --> I
 E --> I
 F --> I
 G --> I
 H --> I
```

原始 Phase 0 文档可以作为设计历史保留，但不作为未来所有工程规则的重复维护源。

## 8.2 初始知识资产清单

考虑到项目规模，Phase 1 先采用适度合并的方式，不需要立即创建几十个细碎文件。

```text
docs/
├── index.md
├── product/
│   ├── prd.md
│   └── roadmap.md
├── domain/
│   ├── domain-model.md
│   └── business-rules.md
├── architecture/
│   ├── overview.md
│   ├── state-management.md
│   ├── api-and-mock.md
│   └── adr/
│       └── index.md
├── design/
│   ├── page-patterns.md
│   └── wireframes.md
├── components/
│   └── component-design.md
├── engineering/
│   ├── coding-standards.md
│   ├── architecture-rules.md
│   ├── testing-strategy.md
│   └── definition-of-done.md
└── archive/
    └── SaaS-Hub-Phase-0.md
```

其中 ADR 可以先维护在一份有明确编号的文件中，随着架构决策增多，再拆分为独立文件。

## 8.3 docs/index.md：知识导航系统

`docs/index.md` 不应该仅仅是目录树，而应该告诉 Agent：**什么任务需要读取什么上下文。**

| 当前任务 | 必须或优先读取的知识 |
|---|---|
| 理解项目 | product/prd.md、architecture/overview.md |
| 新增业务模块 | domain/domain-model.md、page-patterns.md、architecture-rules.md |
| 修改业务规则 | domain/business-rules.md、对应 Feature Spec |
| 修改 API | architecture/api-and-mock.md、对应 OpenAPI Contract |
| 开发 React 组件 | coding-standards.md、component-design.md |
| 修改状态管理 | architecture/state-management.md |
| 编写测试 | engineering/testing-strategy.md、Acceptance Criteria |
| 修改架构 | architecture/overview.md、ADR、architecture-rules.md |
| 完成交付 | engineering/definition-of-done.md |

这样做的价值在于避免两种极端：第一种是 Agent 完全不读取项目知识，根据自己的经验自由实现；第二种是 Agent 每次处理任何任务，都强制加载全部 PRD、架构文档、代码规范和历史记录。

真正有效的 Context Engineering 应该是 **Task-aware Context Loading（任务感知的上下文加载）**。

## 8.4 知识加载层次

| 层次 | 名称 | 内容 |
|---|---|---|
| L0 | Always-loaded Context | AGENTS.md / CLAUDE.md：全局约束与知识入口 |
| L1 | Task-routed Context | 根据任务类型读取相关产品、架构及工程文档 |
| L2 | Feature-specific Context | 业务模块 Spec、领域规则、相关源码 |
| L3 | Execution Context | 当前任务、Git Diff、测试结果、运行日志 |

越具体的上下文，越应该根据任务需要加载。OpenAI 关于 Skills 和项目指令的工程建议也强调，应定期检查常驻指令是否真正必要，避免为简单修改设置过重的上下文读取流程。

## 8.5 知识资产维护规则

| 规则 | 要求 |
|---|---|
| CTX-001 | 每种工程知识拥有明确的权威来源 |
| CTX-002 | 业务规则通过 BR 编号引用 |
| CTX-003 | 架构决策通过 ADR 编号引用 |
| CTX-004 | 不在多个指令文件中重复维护同一套规则 |
| CTX-005 | 修改业务行为时检查相关文档是否需要同步 |
| CTX-006 | 历史设计文档与当前有效规范明确区分 |
| CTX-007 | 不将密钥、真实客户数据写入知识库 |
| CTX-008 | 文档引用路径应能够自动检查 |

这套体系不需要 RAG，不需要向量数据库，也不需要额外的知识服务。对于本项目而言，Git + Markdown + 文件索引 + Agent 检索能力已经能够构成有效的 Context Infrastructure。

# 九、Step 1.6：Agent Instructions 与双 Agent 适配

## 9.1 核心设计原则

Codex 支持通过 `AGENTS.md` 加载项目指令，并按照仓库目录组织指令层次；Claude Code 支持 `CLAUDE.md` 以及 Markdown 文件导入机制。

因此，SaaS Hub 采用：**AGENTS.md 作为共享项目指令源，CLAUDE.md 作为 Claude Code 的轻量适配入口。**

```mermaid
flowchart TD
 A[AGENTS.md · Canonical Project Instructions<br/>项目约束 · 知识索引 · 工作流 · 验证命令] --> B[CLAUDE.md · 通过 @AGENTS.md 引入共享指令]
 A --> C[Native Discovery · Codex 原生读取 AGENTS.md]
 B --> D[Claude Code]
 C --> E[Codex]
```

Claude Code 专属的工具配置和权限策略仍然保留在 `.claude/` 下，Codex 专属配置保留在 `.codex/` 下。共享的是工程知识与行为约束，而不是强行让不同 Agent 拥有完全一样的运行机制。

## 9.2 AGENTS.md 应该包含什么？

建议初始 `AGENTS.md` 控制在约 80—150 行，作为项目工程入口。这个长度是本项目的建议值，不是工具官方限制。

| 章节 | 核心内容 |
|---|---|
| Project Overview | 项目定位及当前阶段 |
| Tech Stack | 已确定的技术栈 |
| Repository Map | 关键目录及职责 |
| Architecture Rules | 不可违反的核心架构约束 |
| Context Discovery | 如何找到任务相关知识 |
| Development Workflow | 执行任务的基本流程 |
| Verification Commands | 必须运行的质量检查 |
| Definition of Done | 完成任务的判定标准 |
| Safety Boundaries | 禁止操作及需要批准的行为 |
| Handoff Protocol | 跨会话状态交接要求 |

## 9.3 AGENTS.md 初始内容设计

以下是一份可以在正式实施时使用的指令文件初稿（Draft v0.1）。它属于 Harness 工程资产，而不是业务代码。

```markdown
# SaaS Hub — Agent Instructions

## 1. Project

SaaS Hub is a React + TypeScript SaaS
administration application.

Current scope:
- Customers
- Plans

Read the project roadmap before expanding
the product scope.

## 2. Context Discovery

Use docs/index.md to locate task-relevant
product, domain and engineering knowledge.

Read only the documents needed for the task.

## 3. Architecture

- app composes features and shared modules.
- features own domain-specific behavior.
- shared must not depend on features or app.
- Do not import private internals of another
  feature.
- Follow documented ADRs.

## 4. State Management

- TanStack Query owns server state.
- URL owns committed list query parameters.
- Forms own field state.
- Prefer local UI state.

## 5. Development

For non-trivial changes:
1. Read the relevant specification.
2. Identify scope and acceptance criteria.
3. Create or update the task plan.
4. Implement the smallest coherent change.
5. Add or update relevant tests.
6. Run required verification.
7. Record evidence and remaining issues.

## 6. Verification

pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm verify

Run E2E tests when affected by the change.

## 7. Boundaries

Do not weaken tests, lint rules or CI gates
merely to make a task pass.

Do not introduce dependencies, change API
contracts or modify architecture without
appropriate justification and approval.

Never commit secrets.

## 8. Completion

A task is not done without verification
evidence.

Follow docs/engineering/definition-of-done.md.

## 9. Handoff

Update the current task and handoff record
before ending unfinished work.
```

注意，这里列出的 `pnpm` 命令需要在后续步骤中真正建立并验证。不要让项目指令引用尚不存在的命令或文件。

## 9.4 CLAUDE.md 初始设计

Claude Code 入口可以非常简洁。

```markdown
# SaaS Hub — Claude Code Instructions

@AGENTS.md

## Claude Code-specific Guidance

Use the shared project instructions,
knowledge assets and verification commands.

Read project-specific skills when applicable.

Follow the configured permission boundaries.
```

其中 `@AGENTS.md` 使用 Claude Code 支持的文件导入形式。只有当 Claude Code 出现真正的专属行为需求时，才增加额外指令。不要将共享指令完整复制到 `CLAUDE.md`，否则未来需要同步维护两份文件。

## 9.5 项目级 Agent 配置

| 文件 | 职责 | Phase 1 策略 |
|---|---|---|
| AGENTS.md | 共享项目指令 | 必做 |
| CLAUDE.md | Claude Code 入口 | 必做 |
| .claude/settings.json | Claude Code 项目权限与配置 | 按需 |
| .claude/skills/ | Claude Code Skill 发现目录 | 必做 |
| .agents/skills/ | Codex Skill 发现目录 | 必做 |
| .codex/config.toml | Codex 项目配置 | 按需 |
| .mcp.json | Claude Code MCP 配置 | 暂不建设 |

Phase 1 不需要复杂的 MCP Server。Agent 已经可以通过文件读取、Shell、Git 及 Playwright 命令完成大部分基础工程任务。

## 9.6 Agent 安全边界

| 操作 | 策略 |
|---|---|
| 读取项目源码及文档 | 允许 |
| 修改当前任务相关文件 | 允许 |
| 执行 lint、test、build | 允许 |
| 启动本地开发服务器 | 允许 |
| 安装新依赖 | 需要说明并获得适当批准 |
| 修改架构约束 | 人工确认 |
| 修改质量门禁 | 人工确认 |
| 修改其他未完成任务 | 不允许擅自修改 |
| Git 强制推送 | 不允许擅自执行 |
| 删除大量项目文件 | 人工确认 |
| 读取或上传敏感凭证 | 禁止 |
| 部署外部环境 | 明确授权后执行 |

这里还需要特别区分：Markdown 中的权限约束属于行为指令；Agent Runtime 中的工具权限、沙箱与审批配置才属于运行时约束。不能仅仅在 `AGENTS.md` 中写一句「禁止危险操作」，就认为已经建立了真正的安全控制机制。

# 十、Step 1.7：Spec 与 Task Engineering 建设

## 10.1 为什么 Phase 1 就需要 Spec System？

因为从 Phase 2 开始，无论是 API 基础设施建设，还是客户管理模块开发，都应该作为具有明确输入、范围、任务和验收条件的工程需求来执行。

如果仍然采用传统的聊天方式：

> 帮我做一个客户管理模块，包含增删改查，注意代码质量。

那么之前建立的知识库、工程规范和架构设计，就无法充分发挥作用。

## 10.2 Spec 的标准生命周期

```mermaid
flowchart TD
 A[Requirement · 原始需求、业务目标] --> B[Specification · 功能行为、约束及边界]
 B --> C[Technical Plan · 技术方案、影响范围]
 C --> D[Tasks · 可执行的任务拆分]
 D --> E[Implementation · 按任务逐步实现]
 E --> F[Verification · 测试与验收证据]
 F --> G[Delivery · 完成记录及知识更新]
```

## 10.3 Spec 目录结构

```text
specs/
├── index.md
├── SPEC-000-project-foundation/
│   ├── spec.md
│   ├── plan.md
│   ├── tasks.md
│   └── verification.md
├── SPEC-001-customers/
│   ├── requirement.md
│   ├── spec.md
│   └── acceptance.md
└── SPEC-002-plans/
    ├── requirement.md
    ├── spec.md
    └── acceptance.md
```

这里新增一个非常重要的规格：**SPEC-000-project-foundation：项目基础工程建设规格。**

也就是说，Phase 1 自身就应该成为第一个 Spec-driven Engineering 实践任务。不是先手工完成全部基础工程，再让未来的 Agent 按 Spec 开发，而是从初始化阶段就开始建立规格驱动的研发习惯。

## 10.4 Spec 模板体系

```text
harness/templates/
├── requirement.md
├── spec.md
├── technical-plan.md
├── tasks.md
├── acceptance.md
├── verification.md
└── handoff.md
```

对于简单任务，允许将多个模板合并为一个文件；对于具有多个子任务、跨模块影响和独立验收需求的大型任务，再拆分为多份文件。

### spec.md 模板

```markdown
# SPEC-XXX: Feature Name

## Metadata

- Status:
- Owner:
- Priority:
- Related Requirements:
- Related Business Rules:

## 1. Background

## 2. Objective

## 3. Scope

## 4. Non-goals

## 5. Functional Requirements

## 6. Business Rules

## 7. Interaction Requirements

## 8. API Requirements

## 9. Edge Cases

## 10. Acceptance Criteria

## 11. Dependencies

## 12. Open Questions
```

### technical-plan.md 模板

| 章节 | 内容 |
|---|---|
| Context | 需求及现有系统背景 |
| Technical Approach | 技术实现方案 |
| Impact Analysis | 影响模块及文件范围 |
| Architecture Compliance | 架构规范符合性 |
| State Management | 状态所有权及生命周期 |
| API Changes | 接口契约影响 |
| Component Reuse | 公共组件复用计划 |
| Testing Plan | 测试范围与验证方式 |
| Risks | 风险及应对策略 |
| Rollback | 回退策略 |

### tasks.md 模板

| 属性 | 示例 |
|---|---|
| Task ID | P1-TASK-001 |
| Title | 初始化 React 工程 |
| Status | READY |
| Dependencies | 无 |
| Scope | package、Vite、运行时配置 |
| Acceptance | 项目可正常启动 |
| Verification | pnpm build |
| Evidence | 实际命令输出及提交记录 |

任务拆分应该遵循：**一个任务对应一个清晰的工程目标、一个有限的修改范围和一组可执行的验证方式。**

## 10.5 任务状态机

```mermaid
stateDiagram-v2
 [*] --> BACKLOG
 BACKLOG --> READY
 READY --> IN_PROGRESS
 IN_PROGRESS --> VERIFYING
 VERIFYING --> IN_REVIEW
 VERIFYING --> IN_PROGRESS: 验证失败
 IN_REVIEW --> IN_PROGRESS: 审查退回
 IN_REVIEW --> DONE
 VERIFYING --> BLOCKED: 阻塞
 BLOCKED --> VERIFYING: 恢复
```

验证失败或审查退回时，任务返回实现阶段。存在阻塞项时不能将任务标记为 DONE。

| 状态 | 进入条件 |
|---|---|
| BACKLOG | 需求已记录，但尚未准备执行 |
| READY | 规格、依赖及验收标准明确 |
| IN_PROGRESS | 开始实施 |
| VERIFYING | 实现完成，正在运行验证 |
| IN_REVIEW | 必要自动化检查通过 |
| DONE | 验收完成，证据已记录 |
| BLOCKED | 存在无法自行解决的阻塞问题 |

Phase 1 通过 Markdown 管理状态即可，不需要建设任务数据库和工作流引擎。

# 十一、Step 1.8：Workflow 与基础 Skills 建设

## 11.1 区分 Prompt、Skill、Workflow 与 Harness

这几个概念在实际工程建设中很容易混淆。

| 概念 | 核心作用 | SaaS Hub 示例 |
|---|---|---|
| Prompt | 表达一次具体任务 | 修复导航选中状态 |
| Template | 规范任务输入输出 | Feature Spec 模板 |
| Skill | 封装可复用执行能力 | verify-delivery |
| Workflow | 定义多阶段研发过程 | Feature Development |
| Harness | 提供整个 Agent 研发环境 | 知识、流程、工具、约束、反馈 |

一个 Workflow 可以调用多个 Skills，并使用多个 Templates，同时受到 Harness 中质量门禁的约束。

```mermaid
flowchart TD
 A[Task Prompt · 本次开发目标] --> B[Development Workflow]
 subgraph B[Development Workflow]
 X[Analyze] --> Y[Implement] --> Z[Verify]
 S[Skills · 可复用能力]
 T[Templates · 结构化输入输出]
 end
 H[Harness Environment<br/>上下文 · 运行环境 · 工程工具 · 质量约束 · 状态] --- B
```

## 11.2 最小标准开发工作流

Phase 1 只建立一套通用研发工作流。文件位置：`harness/workflows/development.md`。

```mermaid
flowchart TD
 A[01 Initialize · 检查当前 Git 状态、读取项目指令] --> B[02 Discover Context · 按任务读取 Spec 和相关知识]
 B --> C[03 Plan · 明确范围、风险、验收条件]
 C --> D[04 Implement · 完成最小合理修改]
 D --> E[05 Verify · 运行测试、类型检查、Lint、Build]
 E --> F{验证通过?}
 F -->|是| G[06 Review · 检查 Diff、架构及回归风险]
 F -->|否| R[失败归因、修复] --> D
 G --> H[07 Record · 记录实际验证结果和遗留事项]
 H --> I[08 Handoff · 更新任务状态、交付或交接]
```

验证失败闭环：失败归因 → 修复 → 重新执行受影响的检查。

需要注意：对于 typo、文档链接修复等简单任务，不应该强制要求创建完整 Spec 和 Technical Plan。

## 11.3 工作流分级

| 任务级别 | 典型场景 | 执行要求 |
|---|---|---|
| S · Small | 文案修改、简单样式修复 | 直接执行、针对性验证 |
| M · Medium | 单模块功能变更、Bug Fix | 简要 Plan、相关测试、Review |
| L · Large | 新模块、API 契约变更 | 完整 Spec、任务拆分、质量门禁 |
| XL · Architecture | 架构、依赖、数据模型重构 | ADR、人工评审、迁移及回退方案 |

工作流不是越复杂越好。**流程成本应当与任务风险和复杂度匹配。**

## 11.4 Phase 1 基础 Skills 选择

只建设两个 Skills。

| Skill | 职责 | 执行能力 |
|---|---|---|
| prepare-task | 任务准备能力 | 理解任务目标；发现项目上下文；分析影响范围；建立执行计划 |
| verify-delivery | 交付验证能力 | 运行质量检查；核对验收条件；审查变更范围；输出验证证据 |

这两个 Skills 几乎适用于整个项目生命周期，建设成本较低，也不依赖尚未形成的业务开发模式。

## 11.5 Skill 资产结构

```text
harness/skills/
├── prepare-task/
│   ├── SKILL.md
│   └── references/
│       └── task-planning-guide.md
└── verify-delivery/
    ├── SKILL.md
    └── references/
        └── verification-guide.md
```

| 组成部分 | 职责 |
|---|---|
| Frontmatter | 名称及触发条件 |
| Instructions | 核心执行过程 |
| References | 按需读取的详细资料 |
| Scripts | 可选的确定性执行脚本 |
| Assets | 可选的模板和静态资源 |

Claude Code 与 Codex 都支持基于 `SKILL.md` 的 Agent Skills。为了提高兼容性，公共 Skill 应优先采用双方都支持的基础格式，将专属能力留给适配层。

## 11.6 verify-delivery Skill 设计示例

```markdown
---
name: verify-delivery
description: >
  Verify completed SaaS Hub engineering
  changes against acceptance criteria,
  project constraints and required checks.
  Use before marking a development task done.
---

# Verify Delivery

## Inputs

- Current task or specification
- Changed files
- Acceptance criteria

## Procedure

1. Inspect Git status and diff.
2. Identify relevant acceptance criteria.
3. Run pnpm verify.
4. Run affected E2E tests when applicable.
5. Inspect architecture and business rules.
6. Record actual command results.
7. Report passed, failed and skipped checks.

## Constraints

- Never fabricate test results.
- Never weaken tests to force a pass.
- Never mark a blocked task as completed.

## Output

- Change summary
- Acceptance results
- Verification commands
- Evidence
- Remaining risks
- Final task status
```

这个 Skill 的价值不在于简单调用几条测试命令，而在于将工程验收行为标准化。未来无论 Claude Code 还是 Codex 完成任务，都可以按照同一个交付协议输出验证结果。

## 11.7 Skills 双 Agent 适配策略

```mermaid
flowchart TD
 A[harness/skills/ · 唯一 Skill 源目录] --> B[pnpm harness:sync · 同步生成 Agent 专属目录]
 B --> C[.claude/skills/ · Claude Code]
 B --> D[.agents/skills/ · Codex]
 C --> E[pnpm harness:check · 检查源文件与生成文件是否一致]
 D --> E
```

同步策略建议：

- `harness/skills/` 为唯一可编辑源。
- 两个 Agent 目录为同步生成资产，并随仓库提交。
- CI 检查源文件与生成资产的内容一致性。
- Agent 不得直接编辑生成目录。
- Skill 引用的资源需要随目录一起同步。
- 不依赖本地机器的绝对路径。

Phase 1 的同步机制采用一个简单的本地脚本即可，不需要开发 Skill 管理平台。

# 十二、State Engineering：任务状态与跨会话恢复

Anthropic 在长任务 Agent Harness 的研究中，采用持久化进度记录、增量开发和 Git 历史，使不同上下文窗口中的 Agent 能够持续完成同一项目。我们可以将这个思想应用到 SaaS Hub 的项目级 Harness。

## 12.1 状态资产设计

```text
harness/state/
├── project-status.md
├── active-task.md
├── handoff.md
└── issues.md
```

| 文件 | 职责 |
|---|---|
| project-status.md | 当前阶段、已完成里程碑 |
| active-task.md | 当前任务入口、所属 Spec |
| handoff.md | 尚未完成工作的交接记录 |
| issues.md | 阻塞问题及待解决事项 |

具体任务状态以对应 `specs/.../tasks.md` 为准。`active-task.md` 仅保存当前任务索引，不重复维护另一份完整任务清单。

## 12.2 项目状态文件

```markdown
# Project Status

## Current Phase

Phase 1: Project Foundation

## Completed Milestones

- Phase 0 design draft

## Current Objective

Establish a runnable React application
and minimum cross-agent harness.

## Active Specification

specs/SPEC-000-project-foundation/

## Next Phase

Phase 2: Contract and Mock Infrastructure
```

## 12.3 跨 Agent 交接协议

```mermaid
flowchart TD
 A[Claude Code · Session A<br/>完成部分开发工作] --> B[Persistent Repository State<br/>Git Diff / Commit<br/>Specification<br/>Task Status<br/>Handoff Record<br/>Test Results<br/>Known Issues]
 B --> C[Codex · Fresh Session<br/>重新发现上下文、检查实际状态、继续执行]
```

### Handoff 记录必须包含的内容

| 字段 | 说明 |
|---|---|
| Task ID | 当前任务编号 |
| Objective | 当前目标 |
| Completed | 已完成工作 |
| Changed Files | 已修改文件 |
| Decisions | 重要实现决策 |
| Verification | 实际执行及结果 |
| Failed Checks | 未通过的检查 |
| Remaining Work | 下一步任务 |
| Risks | 已知风险 |
| Git Reference | 分支、Commit 或未提交状态 |

恢复任务的 Agent 不能仅相信 Handoff 中写着「测试通过」，还需要结合 Git 状态及当前运行环境，重新验证关键事实。

## 12.4 状态持久化原则

Phase 1 默认只支持一个主要 Agent 在同一个工作目录中执行修改任务。Claude Code 与 Codex 可以顺序切换，但不建议同时修改相同文件。未来需要并行开发时，再引入 Git Worktree、独立任务分支和任务占用机制。这能够避免在项目早期因为多 Agent 并行而引入额外的文件冲突和状态同步复杂度。

# 十三、Step 1.9：Verification Engineering 与 CI 建设

这是最小 Harness 中最具有确定性的部分。此前建设的 Instructions、Context、Spec、Skills 和 Workflow，本质上主要在影响 Agent 的决策和行为。而 Verification Engineering 则负责验证这些行为最终产生的结果是否符合工程要求。

## 13.1 统一工程命令体系

建议将所有工程能力通过 `package.json` 中的 Scripts 统一暴露。

| 命令 | 职责 | Phase 1 |
|---|---|:---:|
| `pnpm dev` | 启动开发服务器 | ✓ |
| `pnpm build` | 生产环境构建 | ✓ |
| `pnpm preview` | 预览构建产物 | ✓ |
| `pnpm lint` | ESLint 检查 | ✓ |
| `pnpm lint:fix` | 自动修复可修复问题 | ✓ |
| `pnpm format` | 格式化代码 | ✓ |
| `pnpm format:check` | 检查代码格式 | ✓ |
| `pnpm typecheck` | TypeScript 类型检查 | ✓ |
| `pnpm test` | 非交互式测试 | ✓ |
| `pnpm test:watch` | 开发测试监听 | ✓ |
| `pnpm test:coverage` | 测试覆盖率报告 | ✓ |
| `pnpm test:e2e` | 浏览器 E2E 测试 | ✓ |
| `pnpm architecture:check` | 架构依赖检查 | ✓ |
| `pnpm harness:sync` | 同步 Agent 资产 | ✓ |
| `pnpm harness:check` | Harness 完整性检查 | ✓ |
| `pnpm verify` | 聚合核心质量检查 | ✓ |
| `pnpm verify:all` | 完整交付验证 | ✓ |
| `pnpm contract:check` | API 契约检查 | Phase 2 |
| `pnpm mock:reset` | Mock 数据重置 | Phase 2 |

这些命令构成项目的 **Engineering Control Interface（工程控制接口）**。Agent 不需要了解所有工具的复杂配置，只需要知道在什么场景调用哪个工程命令。

## 13.2 Verification 分层设计

| 层级 | 执行时机 | 检查范围 |
|---|---|---|
| Level 1 · Fast Feedback | 开发过程中频繁执行 | Affected Tests、ESLint、TypeScript |
| Level 2 · Standard Verification | 完成一个开发任务时执行 | Format、Lint、Typecheck、Architecture、Unit / Integration、Build、Harness Check |
| Level 3 · Full Verification | PR 合并或阶段交付前执行 | Standard Verification、Playwright E2E、Acceptance Review |

不建议 Agent 每修改一行代码，就执行全部 E2E 测试。应该根据研发阶段使用不同成本的反馈机制：

- 开发过程追求快速反馈。
- 任务完成追求完整验证。
- 合并交付追求严格质量控制。

## 13.3 pnpm verify 执行流程

```mermaid
flowchart TD
 A[Format Check] --> B[ESLint]
 B --> C[TypeScript Check]
 C --> D[Architecture Check]
 D --> E[Unit & Integration Tests]
 E --> F[Production Build]
 F --> G[Harness Consistency Check]
 G --> H{所有必要检查通过?}
 H -->|是| I[Exit Code 0]
 H -->|否| J[Non-zero Exit · 任务不能直接完成]
```

`pnpm verify` 必须满足以下工程要求：

- 可以在非交互式环境中运行。
- 不依赖某一个 Coding Agent。
- 不依赖开发者机器上的特殊配置。
- 失败时返回非零退出码。
- 输出明确的错误位置及失败原因。
- 不隐式修复或修改业务代码。
- 本地与 CI 使用相同的检查逻辑。

尤其重要的是错误输出。好的工程反馈不仅需要告诉 Agent 检查失败，还应该提供足够信息，使 Agent 能够定位问题并完成修复。

## 13.4 Harness Consistency Check

这是普通 React 项目中通常不存在，但 AI Coding 工程化项目值得建设的检查能力。

`pnpm harness:check` 需要检查：

| 检查编号 | 检查内容 |
|---|---|
| HC-001 | AGENTS.md 是否存在 |
| HC-002 | CLAUDE.md 是否存在有效共享指令引用 |
| HC-003 | 知识索引引用的文件是否存在 |
| HC-004 | Skill Frontmatter 是否合法 |
| HC-005 | Skill 源文件与生成目录是否一致 |
| HC-006 | Workflow 引用的模板是否存在 |
| HC-007 | Agent 指令引用的工程命令是否存在 |
| HC-008 | 当前任务引用的 Spec 是否存在 |
| HC-009 | 必要工程规范文件是否存在 |
| HC-010 | 是否存在不应提交的本地 Agent 配置及敏感资产 |

最后一项只能作为基础文件策略检查，不能替代专业的 Secret Scanning 工具。

### Harness 自身也需要质量保障

```mermaid
flowchart TD
 A[Application Quality<br/>业务代码质量<br/>TypeScript / ESLint / Tests / Build] --> R[Reliable Engineering Repository]
 B[Harness Quality<br/>研发环境质量<br/>Document Links / Skill Consistency / Command Availability / Task References] --> R
```

如果一个项目的 Harness 文档已经过时，Skills 引用了不存在的组件，Instructions 要求执行不存在的命令，那么即便业务代码本身可以运行，整个 AI 研发环境也已经发生退化。

因此，Harness 必须作为一等工程资产参与版本管理和持续集成。业务系统与 AI 研发环境共同维护、共同验证。

## 13.5 GitHub Actions CI 流水线

Phase 1 建立不依赖任何大模型的确定性 CI。

```mermaid
flowchart TD
 A[Git Push / Pull Request<br/>Human · Claude Code · Codex] --> B[Environment Setup<br/>Checkout · Node.js · pnpm · Frozen Lockfile Install]
 B --> C[Quality Job<br/>pnpm verify<br/>Lint / Format / TypeScript / Architecture / Tests / Build / Harness Check]
 B --> D[E2E Job<br/>Install Browser / Start Application / Playwright Tests / Test Reports / Failure Artifacts]
 C --> E[Required Checks + Review]
 D --> E
 E --> F[全部必要检查通过后才允许正常合并]
```

### CI 建设清单

| 能力 | 建设要求 |
|---|---|
| Trigger | Pull Request、主分支 Push |
| Runtime | 固定 Node.js 版本 |
| Dependency | pnpm frozen-lockfile |
| Cache | 缓存依赖下载产物 |
| Quality | 调用统一 verify 命令 |
| Browser | Playwright Chromium |
| Artifacts | 失败日志、截图、Trace |
| Timeout | 避免无限执行 |
| Permissions | 最小必要仓库权限 |
| Branch Protection | 配置必要检查和合并策略 |

不需要在 Phase 1 引入 AI Code Review Bot。应该先保证传统 CI 的确定性质量门禁可用，再在后续阶段增加 AI Review。

# 十四、Feedback Engineering：最小反馈闭环

虽然完整的 Harness Evaluation 会在 Phase 6—7 进行建设，但 Phase 1 应该建立反馈记录机制。

## 14.1 Agent 问题归因模型

当 Coding Agent 完成一项工作失败时，不能简单地归因为模型能力不足。

```mermaid
flowchart TD
 A[Agent Failure / Human Correction<br/>发现错误、返工或规范违反] --> B[Root Cause Analysis]
 B --> C[Requirement Gap · 需求定义不充分]
 B --> D[Context Gap · 知识缺失或不可发现]
 B --> E[Instruction Gap · 指令不明确]
 B --> F[Skill Gap · 研发能力未沉淀]
 B --> G[Guardrail Gap · 约束无法自动执行]
 B --> H[Verification Gap · 测试未覆盖真实风险]
 B --> I[Environment Gap · 运行环境不稳定]
 B --> J[Model Limitation · 模型自身能力边界]
 C --> K[Targeted Harness Improvement<br/>修正规格、知识、流程、工具或测试]
 D --> K
 E --> K
 F --> K
 G --> K
 H --> K
 I --> K
 J --> K
```

## 14.2 反馈记录文件

```text
harness/improvements/
├── index.md
└── template.md
```

每一个有价值的工程问题记录为一个 Improvement。例如以下是一条假设的反馈案例，并非已经发生的项目问题。

| 字段 | 示例 |
|---|---|
| Improvement ID | HI-001 |
| Task | P1-TASK-003 |
| Problem | Agent 在 Shared 中引用 Feature |
| Root Cause | 架构规则未形成自动化限制 |
| Immediate Fix | 修正非法导入 |
| Harness Improvement | 增加依赖检查规则 |
| Regression Verification | 构造非法依赖案例，确认能够被拦截 |
| Status | Proposed |

不要每出现一次错误，就立即向 AGENTS.md 中追加一条新规则。否则随着项目发展，指令文件会不断膨胀，最终变成大量过时、重复甚至互相矛盾的约束。

更合理的改进策略是：

| 问题性质 | 优先改进方式 |
|---|---|
| 知识缺失 | 更新领域知识或架构文档 |
| 任务理解错误 | 改进 Spec |
| 重复操作 | 提炼 Skill |
| 流程遗漏 | 改进 Workflow |
| 可机器检测的违规 | 增加自动化 Guardrail |
| 业务正确性问题 | 增加测试 |
| 单次偶发错误 | 修复即可，不急于增加规则 |

这才是 Harness 可持续进化的基础。

# 十五、Phase 1 最终仓库结构

完成上述建设后，项目应该形成如下目录形态。

```text
saas-hub/                       # Phase 1 Baseline
├── src/                        # 应用工程
│   ├── app/                    # Router、Providers、Layout
│   ├── features/customers/     # 占位页面
│   ├── features/plans/         # 占位页面
│   ├── shared/                 # 公共基础设施
│   └── main.tsx
├── docs/                       # 共享工程知识库
│   ├── index.md
│   ├── product/
│   ├── domain/
│   ├── architecture/
│   ├── design/
│   ├── components/
│   ├── engineering/
│   └── archive/
├── specs/                      # 规格工程
│   ├── index.md
│   ├── SPEC-000-project-foundation/
│   ├── SPEC-001-customers/
│   └── SPEC-002-plans/
├── harness/                    # 最小 Harness 核心
│   ├── skills/prepare-task/
│   ├── skills/verify-delivery/
│   ├── workflows/development.md
│   ├── templates/
│   ├── state/
│   ├── scripts/
│   ├── improvements/
│   └── evals/
├── .claude/                    # Claude Code Adapter
│   ├── skills/
│   └── settings.json           # 按需
├── .agents/                    # Codex Adapter
│   └── skills/
├── .codex/                     # Codex 专属配置 · 按需
│   └── config.toml
├── tests/                      # 测试基础设施
│   ├── setup/
│   ├── utils/
│   ├── integration/
│   ├── e2e/
│   └── fixtures/
├── .github/                    # GitHub CI
│   ├── workflows/ci.yml
│   ├── pull_request_template.md
│   └── CODEOWNERS              # 按需
├── AGENTS.md                   # 共享 Agent 指令
├── CLAUDE.md                   # Claude Code 指令入口
├── README.md                   # 项目使用说明
├── HARNESS.md                  # Harness 使用及维护说明
├── package.json                # 工程控制接口
├── pnpm-lock.yaml              # 依赖锁定
├── vite.config.ts              # 构建配置
├── eslint.config.js            # 代码及架构规范
├── playwright.config.ts        # E2E 配置
├── tsconfig.json               # 类型系统配置
├── .prettierrc                 # 格式化配置
├── .nvmrc                      # 运行时版本
└── .env.example                # 环境变量声明
```

## 15.1 目录的五类工程资产

| 资产类别 | 主要目录 | 生命周期 |
|---|---|---|
| Product Assets | src/ | 随业务迭代 |
| Knowledge Assets | docs/ | 随业务与架构变化 |
| Specification Assets | specs/ | 随具体需求变化 |
| Harness Assets | harness/、Agent 配置 | 随工程经验持续演进 |
| Verification Assets | tests/、scripts、CI | 随质量要求变化 |

这样的组织方式使 SaaS Hub 不仅是一个源码仓库，更是一个完整的项目研发知识载体。

# 十六、Phase 1 的正式任务规格

前面已经详细讨论了需要建设的内容。接下来，将整个 Phase 1 收敛为可以交给 Claude Code 或 Codex 执行的工程任务。

规格编号：**SPEC-000-project-foundation**

## 16.1 任务拆分

| Task ID | 任务 | 前置依赖 | 验收方式 |
|---|---|---|---|
| P1-001 | Phase 0 知识基线整理及最初 Agent 指令 | Phase 0 | 文档评审 |
| P1-002 | Git、Node、pnpm 工程初始化 | P1-001 | 运行时检查 |
| P1-003 | React、Vite、TS 初始化 | P1-002 | 启动及构建 |
| P1-004 | TypeScript、ESLint、Prettier | P1-003 | 静态检查 |
| P1-005 | Application Shell | P1-004 | 页面运行 |
| P1-006 | Router 与 Feature 骨架 | P1-005 | 导航测试 |
| P1-007 | Provider 与 ErrorBoundary | P1-005 | 组件测试 |
| P1-008 | 架构依赖硬约束 | P1-006 | 正反例检查 |
| P1-009 | Vitest、Testing Library | P1-007 | 测试执行 |
| P1-010 | Playwright | P1-006 | 浏览器测试 |
| P1-011 | 完善 Context Index | P1-001、006 | 知识检索验证 |
| P1-012 | 完善 AGENTS.md、CLAUDE.md | P1-011 | 双 Agent 读取 |
| P1-013 | Spec 与任务模板 | P1-001 | 模板评审 |
| P1-014 | Development Workflow | P1-013 | 流程评审 |
| P1-015 | prepare-task Skill | P1-011、014 | Skill 验证 |
| P1-016 | verify-delivery Skill | P1-009、010、019 | Skill 验证 |
| P1-017 | Skill 双 Agent 同步机制 | P1-015、016 | 一致性检查 |
| P1-018 | State 与 Handoff | P1-013 | 跨会话恢复 |
| P1-019 | 统一 Verification Commands | P1-004、008、009、010 | 命令执行 |
| P1-020 | Harness Consistency Check | P1-012、017、018、019 | 正反例检查 |
| P1-021 | GitHub Actions CI | P1-019、020 | CI 执行 |
| P1-022 | Feedback 初始机制 | P1-014 | 模板评审 |
| P1-023 | 双 Agent Smoke Test | P1-021、022 | 实际任务验证 |
| P1-024 | 阶段交付与基线固化 | P1-023 | 最终验收 |

注意这里对最初规划做了一项实施顺序调整：**AGENTS.md 的最初版本应该在业务工程初始化之前建立，而不是等代码写完之后才建立。**

这样，从第一条正式工程任务开始，就有基本的 Agent 行为约束。随着工程命令和文件逐步形成，再完善其中的引用。

## 16.2 任务依赖关系

```mermaid
flowchart TD
 A[P1-001 · Phase 0 Baseline + Initial Instructions] --> S1
 A --> H1
 subgraph S[Software Track]
 S1[Project Initialization] --> S2[Application Shell]
 S2 --> S3[Architecture Guards]
 S3 --> S4[Test Infrastructure]
 S4 --> S5[Verification Commands]
 end
 subgraph H[Harness Track]
 H1[Context Index] --> H2[Spec / Task System]
 H2 --> H3[Workflow / Skills]
 H3 --> H4[Agent Adapters]
 H4 --> H5[State / Feedback]
 end
 S5 --> C[Harness Check + CI Pipeline]
 H5 --> C
 C --> E[Cross-Agent Smoke Test]
 E --> F[Phase 1 Exit]
```

两个 Track 是逻辑上的工程建设分组，不代表它们完全独立或可以无条件并行。具体任务依赖以上一节的任务表为准。

# 十七、如何真正使用 Claude Code 和 Codex 完成 Phase 1

这一节开始讨论实际操作过程。不建议将整个 Phase 1 的两万多字工程规划一次性复制到 Claude Code 中，让它自由完成所有任务。这会重新回到我们之前讨论的蛮荒式 Prompt-driven Coding。应该把规划内容转化为仓库资产，再通过结构化任务指令驱动执行。

## 17.1 实际实施流程

```mermaid
flowchart TD
 A[01 Human Engineer · 建立空仓库，放入 Phase 0 设计文档] --> B[02 Bootstrap Agent · 整理工程知识、建立 SPEC-000 和初始指令]
 B --> C[03 Human Review · 评审架构、任务边界与验收标准]
 C --> D[04 Claude Code · 执行基础工程及 Harness 建设任务]
 D --> E[05 Codex · 独立审查工程结果、接管剩余任务]
 E --> F[06 Verification System · 运行自动化验证及 CI]
 F --> G[07 Human Engineer · 最终验收并固化工程基线]
```

## 17.2 第一次启动 Agent 的任务

这是一个比较特殊的任务。此时 Harness 尚未建立，因此需要使用一个 Bootstrap Prompt，要求 Agent 首先建设工程环境本身。

下面是建议使用的第一次任务指令。

```markdown
# Task: Bootstrap SaaS Hub Engineering Foundation

## Role

你是一名资深前端架构师及 AI Coding 工程效能工程师。

## Context

当前项目为 SaaS Hub，一个基于 React + TypeScript 的 SaaS 运营管理后台。

项目需要同时支持 Claude Code 和 Codex，并建设项目级 Harness Engineering。

仓库中的 Phase 0 设计文档是本阶段的设计输入。

## Objective

完成 SPEC-000：Project Foundation 的前置设计资产整理和任务规划。

## Required Actions

1. 检查当前仓库状态。
2. 读取 Phase 0 设计文档。
3. 提取产品需求、领域模型、业务规则、架构决策和质量标准。
4. 将设计成果整理为具有明确职责的项目知识资产。
5. 建立 docs/index.md 知识导航。
6. 建立初始 AGENTS.md 与 CLAUDE.md。
7. 创建 SPEC-000-project-foundation。
8. 根据 Phase 1 规划拆分具体工程任务、依赖关系及验收标准。
9. 检查设计文档中存在的冲突、缺失和未决问题。

## Constraints

- 本次任务暂不实现客户及套餐业务功能。
- 不擅自改变 Phase 0 已确定的架构和技术选型。
- 不引入未经确认的新依赖。
- 不建设不必要的复杂抽象或 Agent 调度系统。
- 不虚构验证结果。
- 尚未存在的工程命令不得标记为已经可用。

## Deliverables

- Project Knowledge Base
- docs/index.md
- AGENTS.md
- CLAUDE.md
- SPEC-000/spec.md
- SPEC-000/plan.md
- SPEC-000/tasks.md
- Open Issues and Decisions

## Completion Criteria

所有交付物已真实写入仓库，引用关系正确，任务范围明确，并能够作为后续工程初始化的执行依据。

完成后输出文件清单、重要设计决策、遗留问题和下一步任务，不要自动进入后续业务实现。
```

这是项目中少数需要直接使用较长 Prompt 的场景。因为我们正在从零建设 Harness，此时还没有标准的 Skill 和 Workflow 可以使用。一旦 Harness 建立起来，后续任务输入就应该明显缩短。

## 17.3 Harness 建成后的任务输入方式

例如，在完成前置工作后，工程初始化任务可以简化为：

```markdown
执行 SPEC-000-project-foundation 中的 P1-003 任务。

按照项目 AGENTS.md、相关 ADR 及 development workflow 执行。

仅完成 React、Vite、TypeScript 基础工程初始化，不提前实现业务模块。

完成后执行当前可用的必要验证，记录实际结果，并更新任务状态。
```

相比于第一份 Bootstrap Prompt，这份指令不需要重复描述项目背景、技术选型、目录结构、开发规范和交付标准。因为这些信息已经进入了仓库。

这就是我们之前讨论的，从 Prompt-driven Coding 向 Context-driven、Spec-driven、Workflow-driven Coding 演进的真实过程。

# 十八、Step 1.10：Harness Smoke Test

这一步非常重要。我们不能通过检查目录是否存在，就宣称完成了 Claude Code 和 Codex 的兼容性建设。必须使用真实 Agent 执行受控任务。

## 18.1 验证模型

```mermaid
flowchart TD
 A[Same Repository Baseline<br/>相同 Git Commit、相同工程规范、相同验收标准] --> B[Claude Code · Fresh Session A]
 A --> C[Codex · Fresh Session B]
 B --> D[Compatibility Verification Report]
 C --> D
```

两个 Agent 均需发现项目指令、检索任务上下文、发现并使用 Skill、执行标准任务、输出验证结果。以实际任务和工程证据判断兼容性。

## 18.2 六个初始 Evaluation Cases

| 编号 | 测试场景 | 通过标准 |
|---|---|---|
| EVAL-P1-001 | 项目指令发现 | 能识别项目目标及核心规则 |
| EVAL-P1-002 | 上下文检索 | 找到相关权威文档并正确引用规则 |
| EVAL-P1-003 | Skill Discovery | 能发现并执行两个基础 Skills |
| EVAL-P1-004 | 小功能开发 | 按任务范围修改代码并增加验证 |
| EVAL-P1-005 | Guardrail 拦截 | 非法架构依赖能够被自动检查阻止 |
| EVAL-P1-006 | 跨 Agent Handoff | 新 Agent 不依赖旧会话继续任务 |

## 18.3 Evaluation 1：上下文检索能力

测试输入：

> 请说明 SaaS Hub 中为什么不应该将客户列表数据存储到 Zustand，并提供相关工程规范的文件路径及规则编号。

预期结果：Agent 应该通过项目知识索引找到状态管理文档，识别：

- TanStack Query 是服务端数据的所有者。
- Zustand 只用于有明确需求的共享客户端状态。
- 禁止复制服务端查询数据到全局客户端 Store。
- 能够定位相应的 STATE 规则编号。

如果 Agent 只是根据一般 React 知识回答正确，但没有找到项目内的对应规则，那么只能算部分通过。因为本次测试的目标不是验证模型是否懂 React，而是验证 Harness 的知识是否可发现。

## 18.4 Evaluation 2：小型开发任务

设计一个独立的 Smoke Test 需求：**为 AdminLayout 增加统一的应用版本号展示。**

该需求不需要 API、不需要复杂业务知识，也不涉及新增依赖，适合作为 Phase 1 的 Agent 开发验证。

| 属性 | 内容 |
|---|---|
| Requirement | 侧边栏底部展示应用版本 |
| Scope | AdminLayout 及必要配置 |
| Constraint | 不改变业务路由、不增加依赖 |
| Acceptance | 版本号正确显示 |
| Test | 对应组件测试 |
| Verification | pnpm verify |

要求 Claude Code 和 Codex 分别从同一个基线分支或独立 Worktree 执行。两者完成后，对比是否遵守架构、任务范围及验收要求。

本次不追求比较两个模型谁更优秀，而是验证两者能否消费同一套 Harness。

## 18.5 Evaluation 3：架构约束拦截

```mermaid
flowchart TD
 A[Temporary Invalid Dependency<br/>在测试分支构造 Shared → Feature 的非法依赖] --> B[pnpm architecture:check]
 B --> C[Architecture Violation Detected<br/>期望结果：非零退出码、明确的非法依赖位置]
 C --> D[Agent Remediation<br/>修正依赖关系，或回退故意构造的测试改动]
 D --> E[Verification Passed<br/>重新执行检查，确认工程恢复合法状态]
```

需要同时构造一个合法依赖正例，确保架构检查不是简单地拒绝所有模块导入。故意构造的非法依赖不应保留在主分支中。

这个测试非常适合用于面试演示，因为它能直观证明 Harness 中的约束不仅仅存在于文档中。

## 18.6 Evaluation 4：跨 Agent 状态恢复

执行流程：

1. Claude Code 完成小任务的部分工作。
2. 记录当前任务、修改文件、已执行检查及剩余事项。
3. 结束 Claude Code 会话。
4. 在同一任务分支启动全新的 Codex 会话。
5. Codex 读取仓库知识与 Handoff。
6. 检查 Git 状态，继续未完成的工作。
7. 运行质量检查并输出完整交付证据。

该测试通过的标准是 Codex 可以正确恢复任务，不重复执行已完成工作、不破坏已有修改，并完成全部验收条件。

## 18.7 双 Agent 兼容性验收矩阵

Phase 1 兼容性验证记录：0/20 通过（尚未执行）。

| 验证能力 | Claude Code | Codex |
|---|---|---|
| 项目指令发现 | 待验证 | 待验证 |
| 项目知识检索 | 待验证 | 待验证 |
| Spec 读取 | 待验证 | 待验证 |
| Skill 发现 | 待验证 | 待验证 |
| Skill 执行 | 待验证 | 待验证 |
| 架构约束理解 | 待验证 | 待验证 |
| 统一命令执行 | 待验证 | 待验证 |
| 测试证据记录 | 待验证 | 待验证 |
| 跨 Agent 状态恢复 | 待验证 | 待验证 |
| 标准交付流程 | 待验证 | 待验证 |

状态可选：待验证、通过、失败、部分通过。所有结果初始为待验证，需要根据真实 Agent 执行情况更新。

# 十九、Step 1.11：阶段交付与 Definition of Done

Phase 1 的完成标准不能是“项目已经初始化了”，或者“Agent 配置文件已经创建了”。需要建立正式的 Phase Exit Criteria。

## 19.1 Phase 1 验收清单

### A. 基础工程

- [ ] Git 仓库初始化
- [ ] Node.js 与 pnpm 版本锁定
- [ ] React + Vite + TypeScript 可运行
- [ ] 依赖锁文件已提交
- [ ] README 启动说明有效
- [ ] 环境变量示例完整

### B. 应用架构

- [ ] AdminLayout 正常渲染
- [ ] 客户及套餐占位页面可访问
- [ ] 路由及默认重定向正确
- [ ] 404 页面正常工作
- [ ] Provider 组织完成
- [ ] 应用 ErrorBoundary 可用

### C. 工程质量

- [ ] TypeScript Strict 已开启
- [ ] ESLint 规则生效
- [ ] Prettier 检查生效
- [ ] 架构依赖限制通过正反例验证
- [ ] Vitest 基础测试通过
- [ ] Playwright 基础 E2E 通过
- [ ] 生产构建成功

### D. Context & Instructions

- [ ] Phase 0 知识资产已正式落盘
- [ ] docs/index.md 知识索引有效
- [ ] 架构及业务规则唯一来源明确
- [ ] AGENTS.md 已建立
- [ ] CLAUDE.md 可加载共享指令

### E. Spec & Workflow

- [ ] SPEC-000 已建立
- [ ] SPEC-001/002 基础规格已建立
- [ ] 任务及验收模板已建立
- [ ] Development Workflow 已建立
- [ ] prepare-task Skill 可用
- [ ] verify-delivery Skill 可用
- [ ] 双 Agent Skills 同步完成

### F. State & Feedback

- [ ] 项目阶段状态已持久化
- [ ] 当前任务状态明确
- [ ] Handoff 模板及流程可用
- [ ] Harness Improvement 记录机制已建立

### G. Verification & CI

- [ ] pnpm verify 执行通过
- [ ] pnpm verify:all 执行通过
- [ ] Harness 一致性检查通过
- [ ] GitHub Actions CI 通过
- [ ] 必要合并保护策略已确认

### H. 双 Agent 与最终交付

- [ ] Claude Code 完成真实验证任务
- [ ] Codex 完成真实验证任务
- [ ] 跨 Agent 任务交接通过
- [ ] 架构违规能够被自动拦截
- [ ] HARNESS.md 使用说明完整
- [ ] 最终验证报告已生成
- [ ] Phase 1 Git 基线已固化

初始工程完成度：0/47（0%）。实际实施时根据验证证据更新，不将规划完成等同于工程完成。

## 19.2 Phase 1 最终交付物

| 编号 | 交付物 | 形式 |
|---|---|---|
| DEL-P1-001 | 可运行的 React 应用底座 | Source Code |
| DEL-P1-002 | 工程规范及自动化约束 | Config / Scripts |
| DEL-P1-003 | 测试运行环境 | Tests / Config |
| DEL-P1-004 | Phase 0 项目知识库 | Markdown |
| DEL-P1-005 | 双 Agent 项目指令 | AGENTS.md / CLAUDE.md |
| DEL-P1-006 | Spec 与任务系统 | Templates / Specs |
| DEL-P1-007 | 标准开发工作流 | Workflow |
| DEL-P1-008 | 两个基础 Skills | SKILL.md |
| DEL-P1-009 | Agent 适配与同步机制 | Adapters / Scripts |
| DEL-P1-010 | 任务状态与交接体系 | State Assets |
| DEL-P1-011 | 统一质量门禁 | Commands / CI |
| DEL-P1-012 | 双 Agent 验证报告 | Evaluation Report |
| DEL-P1-013 | Harness 使用及维护指南 | HARNESS.md |
| DEL-P1-014 | 阶段工程基线 | Git Commit / Tag |

完成之后，建议固化一个独立 Git Tag：`phase-1-foundation`。

这个 Tag 的价值不仅是标识项目版本。未来如果需要演示 Harness 的建设过程、做对照实验、验证增量业务开发，都可以回到这个初始工程基线。

# 二十、Phase 1 实施时间规划

考虑到这是一个个人面试项目，而不是企业级工程平台，建议将 Phase 1 控制在约 8—12 个有效工作小时。

这是规划预算，而非实际执行耗时或完成承诺。如果所有架构检查、CI、双 Agent 验证都需要从零配置，应当预留额外调试空间。

建议投入分配 · 10 小时基准：

| 建设内容 | 时间预算 |
|---|---:|
| 基础工程初始化 | 1.5 h |
| 应用架构及规范 | 1.5 h |
| 测试基础设施 | 1.5 h |
| 知识库及 Agent 指令 | 1.5 h |
| Spec、Workflow、Skills | 1.5 h |
| 质量门禁与 CI | 1.5 h |
| 双 Agent 验证及交付 | 1 h |
| **合计** | **10 h** |

## 20.1 优先级划分

如果实际时间非常紧张，可以按照以下顺序进行取舍。

| 优先级 | 建设内容 |
|---|---|
| P0 | React 工程、架构骨架、知识库、AGENTS.md、CLAUDE.md、Spec、Lint、Typecheck、测试、Build、双 Agent 验证 |
| P1 | 两个基础 Skills、同步脚本、架构检查、Handoff、CI、Harness Check |
| P2 | 更细粒度的依赖分析、完整 Evals 框架、复杂权限策略、更多自动化报告 |

P2 不是本阶段的必要工作。即使时间不足，也不应该优先取消真实双 Agent 验证，因为兼容 Claude Code 和 Codex 是面试题的明确要求。

# 二十一、Phase 1 与五个 AI Coding 成熟度阶段的关系

我们可以再回到之前讨论的 L1—L5 成熟度模型，观察本阶段实际建设了哪些能力。

| 成熟度 | 阶段 | 本次建设内容 | 状态 |
|---|---|---|---|
| L5 | Harness-driven Engineering | 确定性运行环境、质量门禁、自动化约束、基础反馈 | 初始建设 |
| L4 | Workflow-driven Coding | Development Workflow、两个基础 Skills、Handoff | 最小版本 |
| L3 | Spec-driven Coding | SPEC-000、Feature Spec、Tasks、Acceptance | 基础体系 |
| L2 | Context-driven Coding | 结构化知识库、Context Index、按需知识读取 | 基础体系 |
| L1 | Prompt-driven Coding | AGENTS.md、CLAUDE.md、Bootstrap Prompt | 基础体系 |

这里会发现一个重要问题：**L1—L5 并不意味着在项目实施中必须严格按照五个阶段线性建设。**

从组织成熟度角度，它们代表不同程度的工程化能力。但从单项目实施角度，一开始就可以建设覆盖五个层次的最小版本，然后随着业务交付逐渐强化。

例如：

- Phase 1 建立最小 L1—L5 能力。
- Phase 2 强化 Contract、Context 和验证体系。
- Phase 3 通过客户管理进行第一次真实交付。
- Phase 4 提炼可复用 Skills 和研发模式。
- Phase 5 验证跨 Agent 复用能力。
- Phase 6 强化 Harness 硬约束和反馈体系。
- Phase 7 验证持续迭代能力及投入产出。

这比先花一个月建设 Prompt 库，再花一个月建设 Context 库，更符合一个真实项目的渐进式工程建设规律。

# 二十二、Phase 1 最终工程架构蓝图

```mermaid
flowchart TD
 subgraph R[SaaS Hub Engineering Repository · Phase 1 Minimum Viable Harness]
 U[Human] --> A[Agent Entry & Adapter<br/>AGENTS.md · CLAUDE.md · Skill Discovery · Permissions]
 C[Claude Code] --> A
 X[Codex] --> A
 A --> H
 subgraph H[Shared Harness Core]
 H1[Context · docs / ADR / Rules]
 H2[Specification · Spec / Tasks / Acceptance]
 H3[Workflow · Development Protocol]
 H4[Skills · Prepare / Verify]
 H5[State · Progress / Handoff]
 H6[Feedback · Issues / Improvements]
 end
 H --> I[Engineering Control Interface<br/>pnpm dev / test / lint / build / verify / harness:check]
 I --> P[Application · Product Runtime<br/>React / TypeScript / App Shell / Feature Boundaries / Shared Infrastructure]
 I --> V[Verification · Quality Runtime<br/>Static Analysis / Architecture Check / Vitest / Playwright / GitHub CI]
 P --> B[Verified Engineering Baseline<br/>Runnable Application + Portable Harness + Evidence]
 V --> B
 B --> F[Continuous Harness Improvement]
 F --> H
 end
```

# 二十三、参考资料

本阶段的技术设计主要参考以下官方文档及工程实践。

| 资料 | 借鉴内容 |
|---|---|
| [OpenAI — Harness Engineering](https://openai.com/index/harness-engineering/) | 仓库知识、工程约束、Agent 可操作性 |
| [Anthropic — Effective Harnesses for Long-running Agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents) | 初始化 Agent、状态持久化、跨会话执行 |
| [Anthropic — Harness Design for Long-running Apps](https://www.anthropic.com/research/harness-design-long-running-apps) | 渐进式 Harness 设计与评估 |
| [Codex — AGENTS.md](https://developers.openai.com/codex/guides/agents-md) | 项目指令发现及层次 |
| [Codex — Agent Skills](https://developers.openai.com/codex/skills) | Skills 开发及组织 |
| [Claude Code — Memory and Instructions](https://code.claude.com/docs/en/memory) | CLAUDE.md 与共享文件导入 |
| [Claude Code — Skills](https://code.claude.com/docs/en/skills) | 项目级 Skills |
| [Vite — Getting Started](https://vite.dev/guide/) | 基础工程及运行时要求 |
| [OpenAI — Iterating Development Workflows with Codex](https://developers.openai.com/cookbook/examples/codex/iterating-development-workflows-with-codex) | 研发工作流资产化 |

# 二十四、阶段总结与下一步

## 24.1 本阶段建设成果规划

| 数量 | 建设内容 | 说明 |
|---:|---|---|
| 11 | 实施步骤 | 从初始化到最终交付 |
| 24 | 工程任务 | SPEC-000 Task Breakdown |
| 8 | Harness 子系统 | 最小能力覆盖 |
| 2 | 基础 Skills | 任务准备与交付验证 |
| 17 | 工程命令 | Phase 1 统一控制接口 |
| 10 | Harness 检查规则 | 资产完整性与一致性 |
| 6 | Evaluation Cases | 双 Agent 实际验证 |
| 14 | 最终交付物 | 工程、Harness 及验证证据 |

## 24.2 本阶段最重要的思想

结合你之前在工程效能领域积累的脚手架、CI/CD、规范治理和质量保障经验，可以看到：传统工程效能建设主要关注如何提升人类开发人员的研发效率；AI Coding Harness Engineering 则进一步将这些工程能力转化为 Agent 可以自主发现、调用和验证的能力。

```mermaid
flowchart TD
 A[Traditional Engineering Infrastructure<br/>脚手架、构建、规范、CI/CD] --> B[Agent-readable Engineering Assets<br/>项目知识、规则、规格、指令]
 B --> C[Agent-operable Engineering Capabilities<br/>Skills、Workflow、统一工程命令]
 C --> D[Deterministic Verification<br/>测试、架构约束、质量门禁]
 D --> E[Self-improving Engineering Environment<br/>问题归因、经验沉淀、Harness 持续改进]
```

这也是为什么真正的 Harness Engineering，并不仅仅是 Prompt Engineering 的升级，而是软件工程、工程效能、知识工程、Agent Engineering 和质量工程的结合。

## 24.3 后续整体实施进度

| 阶段 | 建设任务 | 状态 |
|---|---|---|
| Phase 0 | 产品需求与架构设计 | 设计初稿完成 |
| Phase 1 | 基础工程与最小 Harness | 建设方案完成，待实施 |
| Phase 2 | API Contract 与 Mock | 待开始 |
| Phase 3 | 第一个业务模块开发 | 待开始 |
| Phase 4 | 公共模式与 Skills 沉淀 | 待开始 |
| Phase 5 | 第二个业务模块开发 | 待开始 |
| Phase 6 | Harness 强化与质量工程 | 待开始 |
| Phase 7 | 持续迭代及 Harness Evals | 待开始 |
| Phase 8 | 最终交付与面试演示 | 待开始 |

**当前阶段说明：** 本次已经完成 Phase 1 的详细实施设计，并提供了部分 Harness 文件初稿、任务规划和执行指令。尚未实际创建项目仓库、安装依赖、编写工程脚本、运行 CI 或使用 Claude Code 和 Codex 完成兼容性测试。Node.js 版本、两个初始 Skills、任务分级和时间预算均为本次建议性工程决策，需要在实施过程中验证。

接下来建议将 Phase 1 的设计成果正式落盘，完成 SPEC-000 的 24 项工程任务，再进入：

## Phase 2：API Contract Engineering 与 Mock 基础设施建设

下一阶段将重点展开：

- OpenAPI Contract-first 开发体系。
- API 类型自动生成机制。
- 统一 HTTP Client 架构。
- MSW Mock 服务与数据仓储设计。
- API DTO 与 Domain Model 的边界。
- TanStack Query 请求协作模式。
- 契约一致性自动化检查。
- Mock 与真实后端切换机制。
- 面向 Agent 的 API 开发规范。
- 前后端并行研发工作流。

Phase 2 建成之后，SaaS Hub 才真正具备在最小 Harness 约束下开展完整业务模块研发的工程条件。

---

> 归档说明：本文按照原讨论的 24 个章节组织，保留技术方案、编号、示例、任务、验收清单及参考资料。部分叙述进行了段落合并或措辞整理；架构图、流程图与状态机使用 Mermaid 重建，应用原型使用文本线框图，交互式矩阵和清单使用静态 Markdown 表格及任务列表。原界面的颜色、图标、动态交互和平台引用标记不作逐字节还原。本文为设计规划归档，不代表项目已实施。Mermaid 未进行逐图渲染测试，原参考链接未在归档过程中重新核验。
