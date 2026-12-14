# SaaS Hub：Codex 开发实战指南

> 适用对象：使用 Codex 在本仓库开发、审查或接手续作的工程师。  
> 编写日期：2026-12-14；输入基线：`b3da378`；已按本轮 Phase4—8最小落地更新，实际证据见 SPEC-000B。  
> 本文是操作指南，不是新增业务授权，也不创建另一套规范。命令以 [package.json](../../package.json)、约束以 [AGENTS.md](../../AGENTS.md)、任务以所属 Spec 的 tasks.md 为准。

## 1. 先理解这套体系

核心不是“给 Codex 一句话，让它写完代码”，而是：

**提供业务意图 → 找到权威上下文 → 明确可验收规格 → 拆分任务 → 实现与局部验证 → 自动门禁 → 独立审查 → 人工验收 → 授权提交与交接 → 反馈沉淀。**

总体依据 [建设方案](../../ref/AI-Coding-SaaS-Harness-Engineering.md) 第四至七章、第九章；实际文件和执行方式以当前工程为准，不机械复制参考文档中的计划文件名。

```mermaid
flowchart TD
  A[人提供目标、范围、业务规则] --> B[Codex 读取指令与任务上下文]
  B --> C[Spec、验收、计划与任务台账]
  C --> D{已有契约是否足够}
  D -->|足够| F[复用 API、组件和工程模式]
  D -->|不足且已获授权| E[契约设计、生成资产、Mock 与消费方同步]
  E --> F
  F --> G[小步实现与针对性测试]
  G --> H[verify 或 verify:all]
  H -->|失败| I[归因、修复、受影响回归]
  I --> G
  H -->|通过| J[独立审查、人工业务验收]
  J -->|发现问题| I
  J --> K[证据归档、授权提交或 PR、交接与复盘]
```

### 1.1 当前已经有的能力

| 能力           | 当前落地                                                                                                       | 使用入口                                                                                       |
| -------------- | -------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| 应用底座       | React / TypeScript / Vite、Ant Design、路由与布局                                                              | [src/app](../../src/app/)                                                                      |
| 第一个业务模块 | 客户 P0 CRUD、详情、启停、查询状态及异常保护                                                                   | [Customers](../../src/features/customers/)、[SPEC-001](../../specs/SPEC-001-customers/spec.md) |
| API 底座       | OpenAPI、生成类型、统一 Client、请求/响应校验、ApiError                                                        | [contracts](../../contracts/)、[shared/api](../../src/shared/api/)                             |
| Mock           | MSW、业务 Service、确定性 Seed、状态规则、内存/浏览器持久化                                                    | [mocks](../../src/mocks/)                                                                      |
| 组件候选       | DataTable、SearchForm、FormModal、StatusTag、ConfirmDialog、ErrorState                                         | [使用约束和案例](../components/customer-patterns.md)                                           |
| 项目 Skills    | prepare-task、design-api-contract、verify-delivery、create-crud-feature、create-spec、write-tests、review-code | [唯一源](../../harness/skills/)                                                                |
| 自动门禁       | 格式、Lint、严格类型、架构、契约、测试、构建、Harness 一致性                                                   | [工程脚本](../../package.json)、[CI 配置](../../.github/workflows/ci.yml)                      |

### 1.2 不能当成“已经完成”的能力

- 套餐P0页面已落地；订阅、导出、认证、RBAC、支付、多租户不因有目录或设计稿就已经实现。
- `create-crud-feature`、`create-spec`、`write-tests`、`review-code` 已落地；harness-retrospective仍采用工作流/模板，不冒充现成Skill。
- 公共组件已接入套餐第二调用点；复用验收以本轮双模块实际测试为准，不直接宣称Stable。
- CI 文件存在不等于远程 CI 已运行或分支保护已启用；独立 Codex 审查不等于 Claude Code / Codex 双 Runtime 验证。
- Phase 3 的 [验证报告](../../specs/SPEC-001-customers/verification.md) 记录过 31 应用、107 契约、10 守卫、13 浏览器测试通过。这是历史证据，不是新任务免检证明；新变更以当次实际输出为准。

## 2. 开发新模块，首先要提供什么

### 2.1 你需要明确的业务输入

| 输入           | 应说明的问题                                 | 示例：套餐管理                                  |
| -------------- | -------------------------------------------- | ----------------------------------------------- |
| 目标与用户     | 谁遇到什么问题，完成后有什么收益             | 运营人员管理可售套餐及生命周期                  |
| 范围与优先级   | 本轮必须完成什么，什么不做                   | P0 列表/增改/详情/发布/归档/删除；不做支付      |
| 业务规则       | 合法与非法行为、字段、状态、唯一性、金额     | DRAFT 可发布，PUBLISHED 不可删除，ARCHIVED 只读 |
| 交互入口       | 页面、导航、关键流程或参考设计               | 在已有 `/plans` 占位页落地，优先复用现有风格    |
| 验收例子       | Given / When / Then，含异常和边界            | 发布后不能删除；编辑失败保留输入                |
| 接口与环境约束 | 复用哪个协议；是否有真实服务；允许变更的范围 | 先复用现有套餐 API 和 MSW，不擅自改协议         |
| 交付边界       | 是仅做设计，还是实现、验收、提交、发布       | 实现与本地验收；提交/推送另按明确授权执行       |

**不要求你自己先写好所有文件。** 可以先描述目标，让 Codex 从已有 PRD/Spec 补齐草案。已有材料不必复制粘贴；给出路径和要调整的部分即可。缺少实现细节时可由 Agent 按现有模式决定；缺少会改变业务含义、范围或兼容性的关键决定时，应集中澄清，不猜测。

### 2.2 应由 Codex 自己发现的工程上下文

依次读取：

1. [AGENTS.md](../../AGENTS.md) 和工作区/Git 状态：避免覆盖未完成工作。
2. [知识索引](../index.md)、[任务入口](../../harness/state/active-task.md)、所属 Spec 的任务和验证文件。
3. 任务相关的 [PRD](../product/prd.md)、[领域 BR](../domain/domain-design.md)、[架构与 STATE](../architecture/frontend-architecture.md)、[ARCH/TS/React 标准](standards.md)。
4. [OpenAPI](../../contracts/openapi.yaml)、现有 Feature API、相邻实现和 [公共候选组件](../components/customer-patterns.md)。
5. 适用 [ADR](../architecture/adr/README.md)、测试和历史问题，而不是通读全部参考归档。

出现差异时：参考文章是设计来源；HTTP 协议查 OpenAPI；规范和决策查正式文档；“做到了没有”查实际代码、Git 和验证证据。差异影响行为时先记录并协调规格，不静默选一个版本。

### 2.3 可以直接复制的任务输入模板

```text
请在本仓库开发【模块/功能名】。
目标用户与目的：【……】
本轮范围：【……】；明确不做：【……】。
依据：【现有 Spec / PRD / 设计路径】；新增规则：【……】。
关键验收：【成功路径、失败路径、边界、权限或状态限制】。
接口策略：【复用现有契约；或明确授权的接口变更范围】。
交付范围：【设计/实现/本地验收；是否包含明确授权的提交或推送】。

先按 prepare-task 读取上下文并核查 Git 和真实实现，
完善 Spec、acceptance、plan、tasks，然后在上述授权范围内实施。
复用现有工程模式；如发现范围或关键业务缺口，集中说明。
按 verify-delivery 运行适用检查，记录命令、退出码、审查及未执行项。
不要因自动检查通过就声称人工验收或远程 CI 已通过。
```

这些 Skill 名是任务说明，不是终端命令或保证可用的斜杠命令。可以明确要求 Codex 读取对应的共享 SKILL.md 执行；不要仅依赖工具自动发现。

## 3. 开始工作：环境、基线与权限

在项目根目录操作：

```bash
pwd
git status --short --branch
git log -3 --oneline
node --version
pnpm --version
```

预期 Node `24.15.0`、pnpm `11.5.2`，依据 [.nvmrc](../../.nvmrc) 和 [packageManager](../../package.json)。使用 nvm 的环境可先执行 `nvm use`；这不是所有终端都预装的命令。

首次安装、换机器或锁文件变化时：

```bash
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

不要每项任务重复安装或升级依赖。Playwright 浏览器已安装则跳过下载；Linux 环境缺系统依赖时按 CI 使用 `pnpm exec playwright install --with-deps chromium`。下载和系统操作服从当前环境权限。

```bash
pnpm dev
```

默认使用 Mock，无需真实后端或账户。变量参考 [.env.example](../../.env.example)。本项目基础文件策略会拒绝部分本地敏感配置文件，不要习惯性创建或提交 `.env`。确需真实服务时可在获授权环境使用进程变量，例如：

```bash
VITE_API_MODE=real VITE_API_BASE_URL=https://your-authorized-api.example/api/v1 pnpm dev
```

上面域名只是占位，必须换成真实授权地址；Mock 切换不提供真实后端，也不解决后端认证或跨域。不要读取、粘贴或上传敏感凭证。

新模块通常先跑一次 `pnpm verify:all` 确认基线。已有明确的当前版本检查证据可避免无意义重复，但必须核对版本和工作区。若基线失败，记录已有问题，区分新增回归，不顺手改无关业务。

**Git 操作与权限：** 不覆盖已有改动。需要隔离时使用当前环境支持的独立工作区/worktree；同一目录只由一个 Agent 写入。项目文档不能提升工具权限，工具也不能替代业务验收。提交、推送、部署、远程保护策略变更都不能由“实现完成”自动推导授权。

## 4. 全流程：谁执行、执行什么、产出什么

| 阶段         | 人的职责                            | Codex 的操作与工具                        | 必须留下的产物 / 出口                        |
| ------------ | ----------------------------------- | ----------------------------------------- | -------------------------------------------- |
| ① 准备       | 给出目标、范围和关键规则            | Git/文件发现；执行 prepare-task           | 基线、已有改动、上下文引用、风险级别和缺口   |
| ② 规格       | 决定影响业务含义的取舍              | 把输入整理成行为、BR、AC 和非目标         | requirement、spec、acceptance；需求→验收追踪 |
| ③ 方案与任务 | 审阅关键方案；已有授权不重复申请    | 按依赖拆任务，确定复用、测试与回退        | plan、tasks；必要的 ADR 和影响分析           |
| ④ 契约       | 明确需要的兼容性决策                | 先发现现有协议；必要时执行 API 工作流     | 契约差异、生成资产、Mock/消费方、契约测试    |
| ⑤ 实现       | 补充有业务意义的反馈                | 按小步依赖实现、局部检查、开发预览        | Feature、Shared 复用、测试、文档与可运行增量 |
| ⑥ 自动验收   | 无需代替机器执行每条命令            | Shell 执行 verify 或 verify:all，失败修复 | 实际退出码、用例结果、构建和失败证据         |
| ⑦ 审查       | 必要时指定独立审查者                | Diff 审查、只读复审；按问题修复和回归     | review 问题清单、严重度、修复与关闭证据      |
| ⑧ 人工与交付 | 按 AC 体验、签收；明确提交/发布授权 | 汇总证据、待验收项；按明确授权交付        | verification、任务状态、handoff、变更记录    |
| ⑨ 复盘       | 判断改进是否值得固化                | 从真实问题更新上下文/模式/测试            | retrospective 或 HI 改进记录及回归结果       |

不是每个小修改都要新建一整套 Spec：S 级文案/局部样式直接改并针对性验证；M 级列简要计划；新业务模块通常是 L 级，完整规格和任务拆分；XL 架构/依赖/数据重构还需 ADR、评审与回退。依据 [开发工作流](../../harness/workflows/development.md)，不把流程变成机械审批。

## 5. 规格阶段会产生哪些文件

模板位于 [harness/templates](../../harness/templates/)。新模块先查 [规格索引](../../specs/README.md)：已存在 Spec 就完善，不重复创建同一个业务规格；新编号不得占用已有或预留编号。

下面是结构示意，`SPEC-NNN-module` 是占位符，不是应创建的真实目录：

```text
specs/SPEC-NNN-module/
├── requirement.md    # 目标、用户、范围、非目标、来源
├── spec.md           # 页面行为、字段、BR、异常、协议引用
├── acceptance.md     # 带编号的 Given/When/Then 与需求追踪
├── plan.md           # 结构、复用、状态、API影响、测试、回退
├── tasks.md          # 唯一任务状态，含依赖/范围/验收/命令/证据
├── verification.md   # 实际执行版本、命令、退出码、结果、剩余项
├── review.md         # 新模块建议记录；名称可按所属Spec约定
└── retrospective.md  # 有实际经验时记录，不机械制造“改进”
```

最小追踪链：**需求 ID → BR/架构约束 → AC 编号 → 任务 → 实际测试/审查 → 验证证据**。不要用“测试计划”冒充已存在测试，也不要因为测试文件存在就填写“通过”。

任务状态沿用：`BACKLOG → READY → IN_PROGRESS → VERIFYING → IN_REVIEW → DONE`；失败回到实施，真实阻塞进入 `BLOCKED`。只有验收满足才 DONE；阶段明确要求人工验收时，本地通过仍保留 IN_REVIEW。

涉及 API 兼容性、架构边界或跨模块公开接口的决策，按现有流程补 ADR；普通同层内部实现不必滥建 ADR。台账示例字段见 [tasks 模板](../../harness/templates/tasks.md)，验证字段见 [verification 模板](../../harness/templates/verification.md)。

## 6. 契约阶段：复用与变更走两条路径

### 路径 A：现有契约足够

读对应 operation、DTO、错误码和 Mock，再复用现有 Feature API / Query Key。**不为了写新页面重新生成无变化的类型，不另建 Client，不在页面直接 fetch，也不复制一套 Mock。**

### 路径 B：确实需要新增或调整协议

按 [design-api-contract](../../harness/skills/design-api-contract/SKILL.md) 和 [API 工作流](../../harness/workflows/api-development.md)：

1. 在 Spec 写清缺口，列受影响操作、消费者、兼容性、业务规则和回退；可用 [API 变更模板](../../harness/templates/api-change.md)。
2. 在已有授权内改 [OpenAPI 唯一源](../../contracts/openapi.yaml)；超范围或破坏已发布消费者的变更先处理关键决策。
3. 生成类型、操作清单及运行时校验资产。
4. 同步 Feature API、Mock Service/Handler、消费者和真实请求/响应测试。
5. 验证字段结构，也验证唯一性、状态迁移、关联限制等业务语义。

```bash
pnpm contract:lint
pnpm api:generate
pnpm contract:check
```

生成产物不手改。`contract:check` 实际聚合 OpenAPI lint、生成漂移/示例、静态 API 类型正反例及 Node 契约测试；它已经包含于 `verify`，最终验收不必再重复整套运行。

Schema 不能证明业务规则成立，MSW 通过不能证明真实后端符合协议；接入真实后端时仍须针对同一契约及业务 AC 做联调验证。

## 7. 实现阶段：建议怎么做

### 7.1 建议实现顺序与产物

| 顺序 | 产物                                  | 对应验证                                        |
| ---- | ------------------------------------- | ----------------------------------------------- |
| 1    | 表单/领域纯函数、DTO 映射、URL 解析   | 长度上下界、金额、状态、空值、无效 URL 单元测试 |
| 2    | 复用或补充 Feature API、Query Key     | 参数、signal、错误映射、不同查询键隔离          |
| 3    | Query/Mutation Hooks                  | 列表/详情/选项失效、迟到响应、失败、删除缓存    |
| 4    | 表格、搜索、表单、详情等 Feature 组件 | 初始化、脏数据、pending、字段错误、焦点         |
| 5    | 页面与 App 集成                       | 路由、菜单、URL、刷新、404、布局和窄屏          |
| 6    | 真实 Client + MSW 集成、浏览器用例    | 成功/失败/边界路径、键盘及可见性                |

有依赖时按顺序推进，独立检查可批量执行。确需多 Agent 时先明确授权与责任；同目录只留一个写入者，其余只读审查；隔离开发不能替代集成后的回归。

### 7.2 代码位置与边界

Feature 内通常包含 `api/`、`model/`、`hooks/`、`components/`、`pages/` 和公开 `index.ts`，按实际复杂度组织，不要求机械拆空文件。可参考 [客户实现](../../src/features/customers/)；通用候选在 [shared/components](../../src/shared/components/)；应用组装在 [app](../../src/app/)。

- App 通过 Feature 的 `index.ts` 访问；Shared 不依赖 App/Feature，Feature 不依赖 App/其他 Feature。新跨模块方案先设计，不绕过现有门禁。
- Query 管服务端数据；URL 管已提交筛选/分页/排序；表单管草稿；局部 UI 状态靠近使用者，不再复制一份 Query 数据到 Store。
- Query 的 AbortSignal 传到 API/Client；Mutation 不自动重试、不乐观伪造成功。
- 写入成功后刷新失败，应报告“保存成功、刷新失败”；网络/超时/响应契约异常可能结果不确定，先核实，不诱导重写。
- 编辑详情初始化与后台刷新分开，不能把失败时有缓存的状态当成无数据而卸载草稿；切换实体不能串值。
- UI 显示 Loading、Empty、Error、Retry；危险操作确认；pending 禁重复/误关闭；关闭恢复合理焦点；颜色不能是唯一状态提示。
- 组件复用先查案例，再按第二个真实调用点检验抽象；不提前建设“万能 CRUD 引擎”。

## 8. 常用命令：何时执行、产生什么

以下命令在项目根目录执行，以当前 scripts 为准。

| 命令                                    | 使用时机                        | 主要结果 / 产物                                    |
| --------------------------------------- | ------------------------------- | -------------------------------------------------- |
| `pnpm dev`                              | 人工交互、开发调试              | 本地 Vite 服务与浏览器行为；不是验收结论           |
| `pnpm exec prettier --write <文件路径>` | 明确格式化本次修改              | 修改对应文件；占位路径须替换成真实路径             |
| `pnpm format:check`                     | 只读检查格式                    | 退出码与格式差异                                   |
| `pnpm lint`                             | 代码规范/类型感知/Hook 检查     | ESLint 问题，零警告要求                            |
| `pnpm typecheck`                        | 类型或 API 消费变更             | 严格 TS 检查，无编译输出                           |
| `pnpm exec vitest run <测试文件>`       | 开发时定向单元/组件/Hook 验证   | 用例结果；路径按真实文件填写                       |
| `pnpm test`                             | 应用测试层回归                  | src 单元与 tests/integration 下的测试              |
| `pnpm test:contract`                    | Node HTTP/业务契约层            | contracts 相关测试，独立配置避免浏览器解析条件影响 |
| `pnpm architecture:check`               | 导入/分层/公开接口变化          | 解析型架构检查                                     |
| `pnpm test:guardrails`                  | 守卫变化或整体验收              | 架构/Harness 正反例；证明违规会失败                |
| `pnpm contract:check`                   | API 任务局部收口                | 协议、生成、静态类型、运行时/业务测试              |
| `pnpm build`                            | 验证可构建                      | 先 typecheck，再生成 dist；不等于浏览器行为通过    |
| `pnpm preview`                          | 人工检查已有构建                | 预览 dist，需先构建                                |
| `pnpm test:e2e`                         | 页面/路由/交互验收              | Playwright 浏览器结果与报告                        |
| `pnpm harness:sync`                     | 资产修改后，尤其共享 Skill 变更 | 从唯一 Skill 源同步两个适配目录                    |
| `pnpm harness:check`                    | 文档/Skill/指令/任务资产变化    | 链接、模板、命令、Skill 同步等 HC 检查             |
| `pnpm verify`                           | 常规工程交付                    | 聚合本地标准检查                                   |
| `pnpm verify:all`                       | 新模块、路由/布局、阶段交付     | verify + Chromium E2E                              |

不要执行示例占位路径。定向客户回归的真实例子：

```bash
pnpm exec vitest run src/features/customers/model/customer-model.test.ts
pnpm exec vitest run tests/integration/customer-form.test.tsx
pnpm exec playwright test tests/e2e/customers.spec.ts
```

这些只是定向调试，不替代适用的最终聚合门禁。测试全部通过后，没有新变更、失败或风险，不无理由重复整套执行。`pnpm test:coverage` 已有脚本，但不能用覆盖率数字替代业务断言；如当前工具链未配置明确阈值，不能宣称存在覆盖率硬门禁。

## 9. 最终质量验收到底怎么走

### 9.1 先证明“业务对了”

按 acceptance 的每个适用 AC 对照实际用例：正常 CRUD、非法输入、重复/冲突、非法状态、资源消失、空态、网络/服务端异常、重复提交、刷新失败、URL 恢复、末页删除、焦点、窄屏。范围不同则调整，不机械套用所有场景。

- 单元：Vitest，验证领域纯函数和 Schema 边界。
- 组件/Hook：Testing Library + user-event + jsdom；每项新 QueryClient，避免共享缓存污染。
- HTTP/业务：真实统一 Client + MSW，重置 handlers、store、场景与 Query 缓存；未知业务请求必须失败。
- 端到端：Playwright Chromium、生产预览、独立 context/固定 Seed；路径与错误恢复都断言。
- 视觉与可用性：浏览器/截图、控制台/网络错误、键盘和窄屏；截图存在不等于已经检查。

纯适配器 mock 的 Hook 测试只能证明缓存协作，不冒充真实 HTTP 验证。组件测试可以关闭动画稳定状态断言，但真实浏览器仍验证实际可见性和聚焦。不要为通过检查删除失败用例、放松断言、扩大忽略或关闭 strict。

### 9.2 再执行确定性的聚合门禁

```text
pnpm verify
 ├─ format:check
 ├─ lint
 ├─ typecheck
 ├─ architecture:check
 ├─ test
 ├─ test:guardrails
 ├─ contract:check
 │   ├─ contract:lint
 │   ├─ api:check
 │   ├─ test:api-types
 │   └─ test:contract
 ├─ test:evals
 ├─ build
 └─ harness:check

pnpm verify:all
 ├─ verify
 └─ test:e2e
```

聚合命令遇到失败会停止；不能把前面通过推断成后续也通过。Playwright 配置会自己构建并启动 `4173` 生产预览，不复用开发服务器；不要先占住该端口，或为了跑过而跳过 webServer。实际配置见 [playwright.config.ts](../../playwright.config.ts)。

### 9.3 自动通过之后仍需要审查

审查至少检查：需求/非目标是否遵守、BR 与状态是否正确、是否绕过 Client/公开入口、是否重复抽象、缓存竞态与草稿保护、测试是否验证真实行为、是否新增敏感内容、依赖及门禁变更是否有依据。

新模块建议让未参与实现的审查者进行只读 Review；可以是另一位工程师，或在明确安排下由独立 Codex 会话/Agent 审查。提供 Spec/AC、基线、Diff、实际测试与已知限制，不让实现者的总结替代审查。

发现问题后：记录文件位置、影响、严重度 → 修复 → 跑针对性回归 → 影响范围需要时重跑整套 → 复审关闭。Review 本身不替代测试，也不能自动授予合并权限。

### 9.4 人工验收、远程 CI 与交付

1. 用 `pnpm dev` 或构建预览按 AC 实际操作，确认业务语义、文案、危险确认、异常恢复与可用性；记录验收人、版本、结果、未通过项。
2. 用户明确授权提交/推送/PR 后才进行对应 Git/远程操作；授权已经明确时不反复确认。业务验收通过不等于授权部署。
3. [GitHub Actions](../../.github/workflows/ci.yml) 在 PR 或 main push 上分别运行 `verify` 和浏览器 job；Linux 安装冻结锁定依赖。失败时上传 Playwright 报告/截图/trace。
4. 检查对应提交的两项 job 结果及失败记录；“本地绿”不代表“远程绿”，YAML 也不证明已开启必须通过才可合并的保护策略。
5. 满足适用 DoD 才更新 DONE；缺人工/外部证据时记录 IN_REVIEW 或实际 BLOCKED，不把全部阶段宣布完成。

验收应是可审阅结果的最终签收，不是每做一步都向人请求权限；明确授权范围内由 Codex 持续推进，关键业务/兼容性决定和高风险操作另按约束处理。

### 9.5 验收报告应写什么

填写所属 Spec 的 verification.md：

```text
输入基线 / 当前提交或未提交范围：
日期、Agent/runtime、Node/pnpm、Mock或真实后端：
变更范围与明确非目标：
需求/BR/AC → 测试文件/用例/审查证据：
命令 | 退出码 | 结果 | 适用验收：
审查发现、修复、复审结果：
失败/未执行项及原因：
人工验收 / 远程 CI / 外部证据：
剩余风险、任务状态与下一步：
```

本地产物包括 `dist/`、`playwright-report/`、`test-results/`，按当前 Git 忽略策略管理；代码、测试、Spec、验证结论随交付进入版本管理。`pnpm exec playwright show-report` 可查看最近报告；trace 路径存在时可用 `pnpm exec playwright show-trace <实际 trace.zip 路径>` 定位失败，不能将缺失产物写成“已归档”。

## 10. 示例：如果现在要用 Codex 开发套餐模块

**这是已落地任务的实施示例，恢复时先核对现状，只补实际缺口，不重建模块或跳过既有验收。**

已有 [SPEC-002 需求](../../specs/SPEC-002-plans/requirement.md)、[规格](../../specs/SPEC-002-plans/spec.md)、[验收](../../specs/SPEC-002-plans/acceptance.md)，以及 [套餐 API](../../src/features/plans/api/plans.api.ts)、[Query Keys](../../src/features/plans/model/query-keys.ts)、Mock 与客户组件候选。套餐P0已在本轮实施；本节保留为初次实施示例，恢复任务必须先核对现状，不能照抄重做。

可直接发给 Codex：

```text
先核查已落地的 SPEC-002 套餐管理 P0（PLN-001—009），只补实际差距，
在已有 /plans 页面落地；沿用正式 OpenAPI、现有套餐 API 和 MSW。
先核查 Phase 3 实际代码、未完成验收与复盘，再完善 SPEC-002 的
plan/tasks/verification 和 AC 追踪，不将旧阶段外部阻塞改报通过。

复用当前 DataTable、FormModal 等候选，记录第二调用点发现的差异；
不为复用修改客户业务含义，不做订阅、真实计费、认证或新协议。
重点验证整数分金额转换、状态机、发布后周期锁定、归档只读、
非法发布/归档/删除、失败草稿保留和写成功/刷新失败分离。

按 prepare-task 推进；如复用现有契约即可，不修改协议。
完成局部测试、真实 Client/MSW 集成、Playwright、独立审查，
按 verify-delivery 运行 pnpm verify:all，归档命令和退出码。
本轮不提交、推送或部署；最终输出验收入口和真实未完成项。
```

中途预期产生：

| 进度点       | 可检查产物                                                                                   |
| ------------ | -------------------------------------------------------------------------------------------- |
| 规格清晰     | SPEC-002 补充后的计划、任务及验收矩阵，明确 P0 与延期项                                      |
| 纯逻辑就绪   | 金额/权益/状态/URL 规则与边界测试；复用 [金额工具](../../src/shared/lib/money.ts) 前核查行为 |
| 数据链路就绪 | 套餐 Hook、Mutation 缓存与错误协作、测试；协议无需变则生成资产不变                           |
| 页面就绪     | 表格、查询、表单、详情、发布/归档/删除和 URL 恢复                                            |
| 复用验证     | 两个模块实际调用候选组件，必要调整及双模块回归；而非只写“已复用”                             |
| 本地收口     | verify:all 结果、review、verification、人工验收入口和剩余项                                  |
| 恢复与交接   | 所属 tasks 更新，active-task 只指向它；handoff 写基线、范围与下一步                          |

套餐规则不是把客户“启用/停用”替换文字：DRAFT → PUBLISHED → ARCHIVED 的合法迁移、周期锁定和删除约束必须按正式规格/协议验证。创建状态由服务端决定，表单不能发明 status 字段；订阅关联限制属于后续范围，不编造本轮覆盖。

## 11. 质量到底靠什么体系保障

| 子系统     | 当前权威资产                                                                                             | 实际保障                         | 不能保证什么                             |
| ---------- | -------------------------------------------------------------------------------------------------------- | -------------------------------- | ---------------------------------------- |
| 指令       | [AGENTS](../../AGENTS.md)                                                                                | 范围、边界、完成标准、读取路线   | 文本不能阻止所有违规，也不提升运行时权限 |
| 上下文     | [知识索引](../index.md)、PRD/BR/ADR                                                                      | 减少猜字段、猜规则、重复设计     | 文件存在不代表 Agent 已正确理解          |
| 规格       | [Specs](../../specs/)、模板                                                                              | 可验证范围、可追踪 AC、变更依据  | 没有执行结果不能叫通过                   |
| Skills     | [共享 Skills](../../harness/skills/)                                                                     | 可重复的准备、API、验收步骤      | 不是脚本自动执行器，也不保证调用即成功   |
| 工作流     | [development](../../harness/workflows/development.md)、[API](../../harness/workflows/api-development.md) | 明确顺序、风险分级、失败闭环     | Markdown 不是不可绕过的强制流水线        |
| 状态与记忆 | 所属 Spec tasks、[state](../../harness/state/)                                                           | 跨会话恢复、真实阻塞与交接       | 旧日志不能替代当前版本复验               |
| 确定性质量 | TS/ESLint/解析型架构检查、契约、测试、构建、CI                                                           | 自动发现可编码的不一致与回归     | 不覆盖全部领域语义、性能、安全和视觉问题 |
| 反馈改进   | [improvements](../../harness/improvements/)、[客户复盘](../../specs/SPEC-001-customers/retrospective.md) | 把真实失败沉淀成可复用约束与回归 | 不能把未经执行的假设当成效果证明         |

当前架构守卫覆盖解析得到的导入、别名、重导出、字面量动态导入和循环等；复杂动态路径、绕行网络、业务语义仍需 Review。Harness HC-001—010 检查链接、命令、模板、同步与基础文件策略，不是专业 Secret Scanning。构建成功不证明性能达标，测试数量也不是质量评分。

质量来自多层互补：**人确定业务正确性，Spec 固化预期，Agent 实现，工具给出确定性证据，Review 补语义盲区，CI 在统一环境复验，交接与反馈让经验跨会话复用。** 不承诺“AI 不会犯错”。

## 12. 中断、交接、缺陷与复盘

### 中断之前

所属 tasks 写当前状态；verification 记录已执行与未执行；[handoff](../../harness/state/handoff.md) 记录基线、实际改动、失败、下一步；[active-task](../../harness/state/active-task.md) 只保存索引。不要在多个文件维护相互冲突的详细任务列表。

恢复提示词：

```text
请接手当前仓库任务，不假设历史聊天可靠。
先核对 Git 和环境，从 docs/index.md、harness/state/active-task.md、
所属 Spec 的 tasks/verification 和 handoff 找到真实进度。
检查未提交改动与遗留失败，说明已完成、待验证和下一步，
随后在原授权范围内继续；不要重做已经有当前版本证据的工作。
```

### 缺陷修复与重构

缺陷先记录复现步骤、期望/实际、版本与相关 AC，再定位、修复并加入必要回归。重构先定义不应变化的行为和影响面；涉及架构/公开边界先记录 ADR。两者都按影响选择验证，不借机扩展业务或降低门禁。

### 真实经验沉淀

按 [改进模板](../../harness/improvements/template.md) 写：任务/问题/证据 → 根因（规格、上下文、指令、Skill、守卫、验证、环境等）→ 即时修复 → Harness 改进 → 回归证据。不是每个偶发错误都值得追加全局规则。

需要更新项目 Skill 时，只编辑 [harness/skills](../../harness/skills/)，格式化源后执行：

```bash
pnpm harness:sync
pnpm harness:check
```

不要直接改 [.agents/skills](../../.agents/skills/) 或 [.claude/skills](../../.claude/skills/)。新 Skill 先在真实任务中证明价值，并按项目同步/检查机制接入；不会仅因本文提到名字就成为可发现能力。

## 13. 开始下一项任务前的速查表

- [ ] 输入有目标、范围、非目标和至少一条可验收结果；已有材料已给路径。
- [ ] Git/环境与当前 Spec 核对；没有覆盖他人工作。
- [ ] Spec/AC/任务足以执行，关键业务缺口已处理。
- [ ] API 与组件先发现后复用；真正的协议变更同步所有受影响资产。
- [ ] 小步实现，测试覆盖风险与失败，不机械追求数量。
- [ ] 适用 verify/verify:all 真实通过，失败已修复并有回归。
- [ ] Review、人工验收、远程 CI 分开记录；未执行不写通过。
- [ ] tasks、verification、handoff、知识入口与变更说明一致。
- [ ] 提交/推送/部署有明确授权；DONE 有适用验收证据。

## 14. 本指南的维护与核验边界

本指南最初是独立文档交付；现已随Phase4重点工程更新，工程实施与验证以SPEC-000B报告为准，不替代Phase3或本轮人工验收。核对依据为仓库规划、正式工作流、命令脚本、CI、当前客户实现和阶段验证文档；没有为了撰写文档重跑业务测试或远程 CI。

指南、命令或模式随工程变化时，应在同次变更更新；本文不复制完整 BR、API Schema 或规范，避免形成第二事实源。文档质量由格式、链接/Harness 检查和对真实脚本的人工比对验证，实际执行结果见本次交付说明。

### 本轮更新

新增 [Phase4—8范围地图](../delivery/phase-4-8-scope.md)、组件目录/四类模式及四项Skill；test:evals已纳入verify。第三方quick_validate.py因缺PyYAML未运行成功，不掩盖失败；本工程的yaml解析/同步/引用与正反例用于本轮确定性验证。
