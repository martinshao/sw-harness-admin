# SaaS Hub：Codex 开发实战指南

> 版本：v2 · 更新日期：2026-12-14 · 核对工程基线：`8b92128`。
>
> 用途：工程体系搭建完成后，指导日常新模块、增量、缺陷、重构和交付。
>
> 本文不重新定义业务规则或提升工具权限；约束以 [AGENTS.md](../../AGENTS.md)、协议以 [OpenAPI](../../contracts/openapi.yaml)、命令以 [package.json](../../package.json)、状态以所属任务台账为准。

## 0. 最短使用方式

**简单增量一句话，新模块给模型和搜索字段即可开始；完整需求由 AI 推导并沉淀到本地，不由你填写长问卷。**

例如直接发：

```text
客户列表新增邮箱搜索能力。
```

或者：

```text
新增“模型管理”模块，数据模型/数据库设计见附带文件，搜索字段：name、provider、status。
需要前后端联调；已有后端位置或接口资料见项目上下文（如有额外路径可直接附上）。
```

Codex 自行检索已有规格、代码、协议和组件，补齐范围、字段用途、交互/异常、AC及接口影响，写入本地需求资产，再沿用原研发流程。普通约定采用工程已有模式并标注推导依据，不逐条等待批准；只有无法从上下文可靠决定的业务规则或必要联调条件才集中问最少问题。说“开发/新增”即可在明确范围内推进；如只想看方案则说“只做方案”。不自动提交、推送或部署。

数据库设计不是 HTTP 契约，也不证明后端已经存在。AI 先发现后端/协议/环境，缺少时只问必要信息；本仓库目前是前端与 MSW，不能把 Mock 验收当作真实联调成功。具体推导规则由 [create-spec](../../harness/skills/create-spec/SKILL.md) 维护。

| 你想了解                            | 本文位置  |
| ----------------------------------- | --------- |
| 我需要准备什么，哪些让 Codex 自己查 | 第 2 节   |
| 七项 Skill 分别什么时候用           | 第 3 节   |
| 从开始到结束做哪些操作、产生什么    | 第 4—6 节 |
| 一个真正“新模块”的完整例子          | 第 7 节   |
| 验收工具、门禁与报告在哪里          | 第 8—9 节 |
| 依靠什么体系保障质量                | 第 10 节  |
| 中断后如何继续、如何维护能力        | 第 11 节  |

## 1. 当前可复用能力与事实边界

本仓库是 React / TypeScript / Vite 单应用，不是多 Agent 管理平台。总体设计来源为 [建设方案](../../ref/AI-Coding-SaaS-Harness-Engineering.md)，但日常任务按正式知识索引发现上下文，不必反复通读参考归档。

| 已落地能力                                                                                       | 可以直接复用的入口                                                                                      |
| ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| 客户模块：CRUD、详情、启停、查询/分页/排序 URL、复制邮箱                                         | [Customers](../../src/features/customers/)                                                              |
| 套餐模块：P0 CRUD、权益、精确金额、发布/归档、周期锁、查询 URL                                   | [Plans](../../src/features/plans/)                                                                      |
| 七个公共组件：DataTable、SearchForm、FormModal、StatusTag、ConfirmDialog、ErrorState、PageHeader | [组件目录](../components/catalog.md)；两模块已有真实调用，不因此认定接口永久 Stable                     |
| 四类模式：CRUD、查询写入、表单错误、风险测试                                                     | [CRUD 模式入口](../patterns/crud-feature.md)                                                            |
| 七项共享 Skill，两个 Agent 适配目录                                                              | [唯一源](../../harness/skills/)；源修改后同步，不手改适配副本                                           |
| 正式协议、生成 DTO/校验器、统一 Client、ApiError、MSW 业务模拟                                   | [OpenAPI](../../contracts/openapi.yaml)、[shared/api](../../src/shared/api/)、[mocks](../../src/mocks/) |
| 标准研发、API、缺陷、重构、发布工作流                                                            | [workflows](../../harness/workflows/)                                                                   |
| 静态/架构/契约/应用/浏览器/Harness 门禁与隔离故障演练                                            | [工程命令](../../package.json)、[CI](../../.github/workflows/ci.yml)                                    |

最近阶段 [验证报告](../../specs/SPEC-000B-crud-patterns/verification.md) 记录了 **58 应用、107 契约、10 守卫、18 Chromium** 通过，以及隔离分页演练 **0→1→0**。这是该次工作区的历史证据，不是新变更的免检证明或固定测试数量目标。报告中的“未提交”是执行当时状态；当前版本看 Git。

“本地开发完成”不自动关闭旧台账的 IN_REVIEW/BLOCKED。人工签收、远程 CI、保护策略、fresh clone、真实 Claude Code/双 Runtime、发布 Tag 和部署均需要各自执行证据。当前不包含订阅、导出、新删除政策、真实支付、认证/RBAC 或多租户；下一任务需要这些能力时必须明确新范围，不能因有目录就当作已实现。

## 2. 需求输入：你提供什么，Codex 自己发现什么

### 2.1 用户轻输入，AI 补齐并落盘

| 场景         | 你提供                                            | AI 自行完成                                                                                  |
| ------------ | ------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 已有模块增量 | 一句话，如“客户列表新增邮箱搜索能力”              | 查现有字段/协议/筛选模式，补原 Spec 的需求/AC/接口影响；不要求你补背景或测试方案             |
| 新业务模块   | 模块名 + 模型/DDL/模型文件 + 搜索字段             | 解析字段约束，形成展示/编辑/搜索/只读/敏感字段矩阵、最小管理范围、交互/异常和验收资产        |
| 前后端联调   | 上述输入即可启动；后端位置/接口资料若有可一并给出 | 先检索可访问后端/契约/环境，整理数据与协议映射；缺项只补问必要位置或条件，不索取完整需求文档 |

AI 将“用户明确、仓库事实、AI推导、待决”区分记录在所属 requirement/spec/acceptance；小增量补已有文档，新模块按原分级产出计划和任务。不增加独立需求平台、强制问卷或统一审批步骤。

沿用现有分页、URL、表单、错误态等常规约定即可继续；DDL 无法证明的删除限制、状态流转、权限/关联副作用和破坏性兼容不能擅自决定。最小管理范围可推导列表/详情/新增/编辑和导航，删除与状态操作只在有依据时加入；额外业务问题集中澄清，不阻塞无关准备。默认不扩展附件、支付等未要求能力。

**邮箱搜索例子**：AI查当前查询契约有无邮箱参数；没有则记录必要协议变更并沿原 API 流程处理，不仅过滤当前页，也不把已有姓名关键词字段擅自解释为邮箱搜索。

**模型管理例子**：name/provider/status 作为指定搜索字段；字段类型、可空和约束从模型提取，敏感字段不直接展示。后端仓库/环境找不到时明确联调缺口；能做本地准备不等于可声称真实后端已完成。用户无需预先给出 React 组件、Query Key、API 路径或全套 AC。

### 2.2 Codex 负责发现工程上下文

推荐顺序：

1. [项目指令](../../AGENTS.md)、Git/环境和未提交改动。
2. [知识索引](../index.md)、[当前任务入口](../../harness/state/active-task.md)、所属 Spec 的任务/验收/验证；新任务不能因旧入口存在就误做旧任务。
3. 适用 [PRD](../product/prd.md)、[领域 BR](../domain/domain-design.md)、[架构与 STATE](../architecture/frontend-architecture.md)、[工程标准](standards.md)。
4. 对应 OpenAPI operation、Feature API/Keys、现有 UI、[组件目录](../components/catalog.md) 和模式。
5. 相关 [ADR](../architecture/adr/README.md)、实际测试和复盘，不凭聊天记忆重建知识。

来源有冲突时：参考文章说明设计意图；正式 Spec/BR 说明预期；OpenAPI 是 HTTP 唯一源；代码/Git/命令证明是否实现。影响行为的差异应记录并协调，不能静默选择有利于“通过”的版本。

## 3. 七项 Skill：什么时候用、给什么、得到什么

Skill 是可复用操作协议，**不是终端命令，也不是运行后自动完成的生成器**。可以用自然语言要求 Codex 使用它；需要确保执行时，明确给出下列 SKILL.md 路径并要求读取。不要依赖某个界面一定存在同名斜杠命令。

| Skill / 唯一源                                                           | 触发时机                            | 输入 → 产物                                                              |
| ------------------------------------------------------------------------ | ----------------------------------- | ------------------------------------------------------------------------ |
| [prepare-task](../../harness/skills/prepare-task/SKILL.md)               | 非平凡任务开始或恢复                | 意图/现状 → 基线、上下文、范围、风险、验收与计划                         |
| [create-spec](../../harness/skills/create-spec/SKILL.md)                 | 需求还不能直接验收，或需更新规格    | 需求/现有规则 → Spec、AC、任务草案和待决问题；不直接实现                 |
| [create-crud-feature](../../harness/skills/create-crud-feature/SKILL.md) | 有明确范围的 CRUD 实施              | Spec/AC/契约/目录 → Feature、复用证据、测试和交接                        |
| [design-api-contract](../../harness/skills/design-api-contract/SKILL.md) | 新增/修改 HTTP 操作、字段或错误语义 | 协议缺口 → 兼容性、OpenAPI、生成资产、消费方/Mock 与测试；普通 UI 不触发 |
| [write-tests](../../harness/skills/write-tests/SKILL.md)                 | 行为变化或验收证据缺失              | AC/风险 → 分层测试、实际结果和未覆盖项                                   |
| [review-code](../../harness/skills/review-code/SKILL.md)                 | 实施后或明确安排独立审查            | Spec、基线、Diff、证据 → 严重度/位置/复现/影响；默认只读                 |
| [verify-delivery](../../harness/skills/verify-delivery/SKILL.md)         | 实施完成后准备交付                  | 实际改动/AC → 适用检查、命令/退出码、结论和状态；不能代替实现            |

不是所有任务都机械调用七项：小文案不需要 CRUD/API Skill；协议已足够不重复生成；原有有力测试已经覆盖的行为不机械加同义测试。

## 4. 从开始到交付：阶段、动作、命令与产物

新模块通常是 L 级：完整 Spec/任务/门禁。S 级文案或局部样式采用直接修改及针对性验证；M 级列简要计划；XL 架构/依赖/数据重构还需要 ADR、评审与回退。分级见 [研发工作流](../../harness/workflows/development.md)，不按代码行数机械决定。

| 阶段         | 你 / Codex 做什么                          | 工具或命令                                      | 必须产生的可审阅结果                                |
| ------------ | ------------------------------------------ | ----------------------------------------------- | --------------------------------------------------- |
| ① 基线与发现 | 你给目标；Codex 查现状、已有改动、相关规则 | Git、文件检索、prepare-task；必要的基线验证     | Git 基线、范围/非目标、依赖、风险和已有失败         |
| ② 规格与验收 | Codex 结构化需求；你决定关键业务取舍       | create-spec、Spec 模板                          | requirement/spec/acceptance，需求→BR→AC             |
| ③ 实施计划   | 拆分可独立验证任务，列复用与影响面         | prepare-task、组件目录、ADR                     | plan、tasks、测试策略、必要决策/回退方案            |
| ④ 协议准备   | 优先复用；确有缺口才走变更分支             | design-api-contract、lint/generate/check        | 协议差异、兼容性、生成 DTO/清单/校验器、Mock/消费方 |
| ⑤ 小步实现   | 纯规则→数据链路→组件→页面；局部测试        | create-crud-feature、write-tests、dev、定向检查 | 可运行增量、测试、文档及每项任务进度                |
| ⑥ 本地验收   | 对 AC 检查正反路径；失败先归因修复         | verify 或 verify:all、浏览器/日志/截图          | 实际命令、退出码、AC 证据、构建与失败产物           |
| ⑦ 独立审查   | 审查者读真实代码而非仅听总结；修复后复核   | review-code、Git Diff、定向回归                 | review 问题清单、修复/关闭证据和剩余风险            |
| ⑧ 签收与交付 | 人按 AC 体验；在明确授权下提交/PR/发布     | 人工操作、Git、对应提交的 CI                    | 人验/CI 结果、verification、合法任务状态、交接      |
| ⑨ 复盘       | 将真实重复问题转成模式、测试或门禁         | 改进模板、必要 Skill 同步                       | retrospective/HI 及回归，不编造收益                 |

明确授权实施时，Codex 应在范围内持续推进，不每一步都停下要求“允许继续”。如果你希望先看方案再实施，可明确说“本次只做 Spec/计划，不写代码”，之后再授权执行；这是可选协作方式，不是所有任务的强制二次审批。

### 4.1 开始前的命令

在项目根目录执行：

```bash
pwd
git status --short --branch
git log -3 --oneline
node --version
pnpm --version
```

当前锁定 Node `24.15.0`、pnpm `11.5.2`，依据 [.nvmrc](../../.nvmrc) 和 [packageManager](../../package.json)。使用 nvm 的终端可先 `nvm use`；不假设每台机器都已安装 nvm。

首次环境、依赖缺失或锁文件变化时：

```bash
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
```

浏览器已安装就不重复下载；Linux 缺系统依赖时按 CI 使用 `pnpm exec playwright install --with-deps chromium`。不要擅自升级已有依赖，新依赖需说明理由及替代方案；下载/系统操作服从实际运行时权限。

默认开发：

```bash
pnpm dev
```

默认 MSW，无需真实后端和账户；变量见 [.env.example](../../.env.example)。不要习惯性创建 `.env` 或保存密钥，本项目有相应基础文件策略。获授权连接真实服务时可用进程变量，例如：

```bash
VITE_API_MODE=real VITE_API_BASE_URL=https://your-authorized-api.example/api/v1 pnpm dev
```

这是占位地址，必须替换成真实授权地址；切换开关不会创建后端，也不会解决跨域或认证。

新模块一般用 `pnpm verify:all` 确认基线；已有当前版本明确证据时避免重复。基线失败要先记录，区分已有问题与新增回归，不顺手修无关业务。未提交改动必须保护；同目录只有一个写入者，必要时用独立 worktree。Worktree 是工作区隔离，不是权限沙箱。

### 4.2 规格阶段的文件

先查 [规格索引](../../specs/README.md)，复用已存在的 Spec，不占用已有或预留编号。模板在 [harness/templates](../../harness/templates/)。下面只是结构示意，不能原样创建占位目录：

```text
specs/SPEC-NNN-module/
├── requirement.md    # 谁、为什么、范围/非目标、来源
├── spec.md           # 行为、字段、BR、异常与协议引用
├── acceptance.md     # 编号化 Given/When/Then、需求追踪
├── plan.md           # 结构、复用、状态/API影响、验证与回退
├── tasks.md          # 唯一状态：任务、依赖、范围、AC、命令、证据
├── verification.md   # 真实版本、执行环境、结果、未执行项和结论
├── review.md         # 发现、严重度、修复和复审；按任务需要
└── retrospective.md  # 有实际经验再记录，不机械制造“经验”
```

独立新模块推荐自有台账；若明确归并到一个主台账，子 Spec 只链接对应任务，不双写状态。当前 SPEC-002/007 归并 SPEC-000B 是阶段组织方式，不是所有未来模块必须复制的结构。

最小追踪链：**需求 → BR/架构约束 → AC → 任务 → 实际测试/审查 → 验证结论**。

## 5. API：复用和变更分开处理

### A. 已有协议足够

读取 operation、生成类型、错误码、Mock Service 和现有 Feature API/Keys，直接复用。不要为了加页面再建 Client、复制 DTO、手改生成类型或重建 Mock；普通 UI 不必触发 api:generate。

### B. 确有缺口且在新任务授权内

按 [API 工作流](../../harness/workflows/api-development.md) 和 [变更模板](../../harness/templates/api-change.md)：

1. 列出新增/变化的操作、字段、状态/错误语义、消费者及兼容性；未知业务问题先处理。
2. 修改 [唯一 OpenAPI 源](../../contracts/openapi.yaml)；破坏已发布消费者或超出授权时先明确决策与迁移。
3. 生成资产，分别实现 Feature API/消费者和 Mock Service/Handler。
4. 增补真实请求/响应及业务规则测试，同步受影响文档和调用方。

```bash
pnpm contract:lint
pnpm api:generate
pnpm contract:check
```

产物包括生成类型、操作清单、预编译校验器及其声明；实际生成目标由工程脚本管理。生成资产不手改。`contract:check` 已包含在 `verify`，最终聚合验收不要无理由再重复整套。

Schema 不能代替唯一性/状态机/删除条件等规则；编译通过不能证明响应合法；MSW 通过也不能替代真实后端联调。接真实后端仍需要同一协议和业务 AC 的验证。

## 6. 实现：代码放哪、怎么推进

### 6.1 顺序与阶段产物

| 顺序 | 产物                                       | 首要验证                                               |
| ---- | ------------------------------------------ | ------------------------------------------------------ |
| 1    | 领域纯逻辑、表单模型、DTO Mapper、URL 解析 | 上下界、Unicode/金额/状态、空值、非法参数              |
| 2    | 复用/补齐 Feature API 和 Query Key         | 请求参数、signal、错误码、查询隔离                     |
| 3    | Query/Mutation Hooks                       | 详情/列表/options 一致性、删除清理、迟到响应、刷新失败 |
| 4    | 领域查询/表格/表单/详情组件                | 初始化、切实体、dirty、pending、失败保留及焦点         |
| 5    | 页面、公开出口、App 路由与导航             | 关键流程、刷新/404、URL、空错态与窄屏                  |
| 6    | 分层测试、文档、Review/verification        | AC 正反场景和受影响旧模块回归                          |

Feature 内按复杂度组织 `api/`、`model/`、`hooks/`、`components/`、`pages/`、`index.ts`，不机械拆空文件。参考 [客户](../../src/features/customers/) 和 [套餐](../../src/features/plans/)，通用展示查 [组件目录](../components/catalog.md)。

### 6.2 必须保持的工程分工

- App 通过 Feature 公开 `index.ts` 组装；Shared 不依赖 App/Feature；Feature 不依赖 App/其他 Feature。真正跨模块公开依赖先有 ADR，不先放宽全部门禁。
- Query 拥有服务端状态；URL 保存**已提交**筛选/分页/排序；表单持未提交草稿；局部 UI 标识靠近使用者。不复制 Query 数据到 Store。
- Query signal 传到 Client；Mutation 不自动重试。写成功后正确更新/失效详情、列表及相关选项，先取消可能覆盖新数据的旧详情请求。
- 写成功但列表刷新失败必须分开报告，不能诱导再次保存。网络/超时/响应契约异常可能已写入，应先核实，不能直接重写。
- 有缓存时后台详情错误不能卸载正在编辑的表单；新实体不能带入旧草稿；详情未就绪不开放提交。
- Loading/Empty/Error/Retry、危险确认、pending 防重复/误关闭、字段标签、错误定位、关闭后焦点和窄屏都属于行为，不是末尾装饰。
- Shared 是公共生命周期/展示，不包含“客户能否停用”“套餐能否归档”等领域判断；少量领域结构重复优于错误抽象。

细节按需读 [查询写入](../patterns/query-and-mutation.md)、[表单错误](../patterns/form-errors.md)、[测试模式](../patterns/testing-crud.md)，不再复制一套规则。

## 7. 完整例子：新增“工单管理”模块

**这是教学用的假想需求，不是现有功能、既有 BR 或当前实施授权。本文只更新指南，不创建工单代码、Spec 或接口。** 下次真正实施时，先核对编号并明确新模块及必要 HTTP 变更范围；当前阶段的限制不会因示例自动解除。

### 7.1 可选的详细需求示例（不是必填输入）

```text
下一项任务开发工单管理，面向内部运营。
P0：列表、名称搜索、状态筛选、分页、创建、详情、编辑、关闭、删除。
示例字段：标题2—80字符、说明可空且最多2000字符；初始状态OPEN。
OPEN允许编辑/关闭/删除；CLOSED只读，不能恢复或删除。
创建不允许手填状态；关闭是独立业务命令，不混入基本资料PATCH。
不做文件附件、分配处理人、评论、通知、权限系统、订阅关联或导出。
页面沿用当前后台风格，复用公共组件与统一Client。

先核查现有契约是否支持；若没有，提出工单契约、错误和Mock方案，
不要把示例中的字段/路径当作现有协议。
关键业务或兼容性不明确时先列出待决事项；
在本次明确授权的模块与接口范围内实施并完成本地验收。
未授权提交、推送或部署。
```

详细文字用于展示最终需求资产的内容；用户也可以只给模块意图和模型，由 AI 推导常规内容、集中澄清关键规则并落盘。示例数字和状态不是适用于所有模块的默认值，实际业务规则以输入与正式依据为准。不要从此模板推导所有资源都能删除或都支持恢复。

### 7.2 Codex 应给出的中间结果

| 步骤   | 可审阅的中间结果                                               | 你主要检查什么                              |
| ------ | -------------------------------------------------------------- | ------------------------------------------- |
| 准备   | 找到现有 Customers/Plans、七组件、七 Skill；列工单协议是否缺失 | 是否复用已有工程，而非新建另一套后台        |
| 规格   | 假想模块自己的 Spec/BR候选、非目标、AC、待决问题               | 状态、字段、删除语义是否符合真实意图        |
| 计划   | 文件范围、复用表、协议影响、任务依赖、验证/回退                | 是否提前扩展附件、权限、通知等非目标        |
| 契约   | 授权后的 OpenAPI 操作/Schema/错误、生成资产、Mock/消费方       | 是否编造现有端点或只改前端不改协议          |
| 纯逻辑 | 工单 Schema、Mapper、URL/状态规则及测试                        | 是否把领域规则藏进 Shared，是否手写重复 DTO |
| 页面   | 查询/表格、表单/详情、关闭/删除确认与缓存协作                  | 操作是否与状态一致，失败是否保留草稿        |
| 验证   | AC映射、实际命令/退出码、Review与修复                          | 是否只有“页面能打开”而缺少非法/异常路径     |
| 交付   | verification、tasks、handoff、必要知识更新                     | 未执行项是否真实、授权边界是否遵守          |

### 7.3 至少应有哪些验收例子

| AC 示意    | Given / When / Then                                                      | 主要测试层      |
| ---------- | ------------------------------------------------------------------------ | --------------- |
| TKT-AC-001 | 合法字段 / 创建 / 返回服务端ID与OPEN，列表更新，表单关闭                 | Mapper/HTTP/E2E |
| TKT-AC-002 | 标题过短/超长 / 提交 / 字段错误且不发送无效写请求                        | 纯模型/组件     |
| TKT-AC-003 | OPEN / 编辑 / 列表和详情一致；写失败仍保留输入                           | Hook/组件/E2E   |
| TKT-AC-004 | OPEN / 确认关闭 / CLOSED；编辑和删除受限，直接API也拒绝                  | HTTP/状态/E2E   |
| TKT-AC-005 | 已提交搜索筛选 / 翻页、刷新 / URL与结果一致，搜索回第1页                 | URL/浏览器      |
| TKT-AC-006 | 最后一页唯一记录 / 删除成功 / 合法页码，筛选排序保留                     | URL/HTTP/E2E    |
| TKT-AC-007 | pending/500/网络不确定 / 重复点击或失败 / 不重复写、不丢输入、不伪造成功 | 组件/Hook/E2E   |
| TKT-AC-008 | 有旧详情请求 / 成功编辑后旧响应晚到 / 不覆盖新实体                       | Hook            |

这是风险清单示例，不要求把每条在所有层重复测试。新模块落地后回归客户/套餐，尤其共享组件有变时。

### 7.4 开发到一半如何让 Codex 继续

```text
继续当前工单任务。先核对所属Spec/tasks/verification和Git实际状态，
仅执行剩余READY任务，沿用已确认规格和当前授权。
保留已有正确实现，不重建Client/Mock/组件；失败如实修复和验证。
收口前按review-code/verify-delivery输出证据与未完成项。
```

不必每个步骤都重新粘贴需求；关键决定写入仓库后，通过引用恢复，而非依赖很长的聊天历史。

## 8. 命令速查：什么时候运行、产物是什么

命令均在项目根目录执行；尖括号是占位路径，必须替换成真实文件，不能直接复制执行。

| 命令                                       | 时机                        | 结果/产物                                                |
| ------------------------------------------ | --------------------------- | -------------------------------------------------------- |
| `pnpm dev`                                 | 开发与人工体验              | Vite开发服务；不是质量通过证明                           |
| `pnpm exec prettier --write <文件路径>`    | 显式格式化本次修改          | 改写指定文件                                             |
| `pnpm format:check`                        | 交付格式检查                | 格式差异和退出码，不修源码                               |
| `pnpm lint` / `pnpm typecheck`             | 实施中的快速检查            | 规范/Hook/严格类型问题；typecheck不输出JS                |
| `pnpm exec vitest run <测试文件>`          | 风险点的定向验证            | 对应纯逻辑/组件/Hook结果                                 |
| `pnpm test`                                | 应用层回归                  | src及tests/integration测试结果                           |
| `pnpm test:contract`                       | Node HTTP/业务层定向回归    | 独立Vitest配置下的契约用例                               |
| `pnpm contract:lint` / `pnpm api:generate` | 修改正式HTTP协议后          | 协议问题、生成类型/操作清单/校验器                       |
| `pnpm contract:check`                      | API变化局部收口             | lint、生成漂移/示例、静态API正反例及HTTP/业务测试        |
| `pnpm architecture:check`                  | 分层/导入/公开接口变更      | 解析型依赖与循环问题                                     |
| `pnpm test:guardrails`                     | 守卫变更及整体验收          | 合法起点和隔离负例，证明违规被拒绝                       |
| `pnpm test:evals`                          | 独立故障演练或整体验收      | 实际客户分页模块副本：baseline0、注入1、恢复0；JSON/日志 |
| `pnpm build` / `pnpm preview`              | 构建与人工检查产物          | build先typecheck再输出dist；preview需已有dist            |
| `pnpm test:e2e`                            | 页面/路由/交互验收          | Chromium用例、HTML报告、失败时截图/trace                 |
| `pnpm harness:sync` / `pnpm harness:check` | 工程资产修改后，尤其Skill   | 双适配同步；链接/frontmatter/状态/漂移等检查             |
| `pnpm verify`                              | 常规工程交付                | 标准聚合门禁，含contract和eval                           |
| `pnpm verify:all`                          | 新模块、路由/布局、阶段交付 | verify加真实浏览器                                       |
| `git diff --check`                         | 最终差异审查                | 空白错误，不替代代码Review                               |

现有测试的真实定向例子：

```bash
pnpm exec vitest run src/features/plans/model/plan-model.test.ts
pnpm exec vitest run tests/integration/plan-cache.test.tsx
pnpm exec playwright test tests/e2e/plans.spec.ts
```

新模块替换成自己的实际路径。不要用定向测试代替必要最终门禁；没有新变化/失败/风险时，也不要反复跑全套。`pnpm test:coverage` 已存在，但当前不能据此宣称有固定覆盖率阻断阈值；数量和覆盖率不能代替有力断言。

## 9. 最终质量验收：逐关走完才交付

### 9.1 第一关：业务与测试映射

对每个适用 AC 明确“靠什么证明”，不是只检查代码文件存在。

| 层级          | 工具                                            | 证明什么 / 关键要求                                                          |
| ------------- | ----------------------------------------------- | ---------------------------------------------------------------------------- |
| 纯逻辑        | Vitest、领域函数/Zod                            | 上下界、金额、状态、Mapper、URL合法性                                        |
| 组件/Hook     | Testing Library、user-event、jsdom、QueryClient | 用户动作、pending/dirty、错误/焦点、缓存一致性；每项隔离实例                 |
| HTTP/业务     | 真实统一 Client + MSW、固定Seed                 | 请求/响应合法及业务不变量；reset handlers/store/场景/cache；未知业务请求失败 |
| 浏览器        | Playwright Chromium、生产预览                   | CRUD/命令、URL/末页、失败恢复、键盘/窄屏、真实可见性                         |
| 守卫/故障演练 | Node脚本、隔离fixture/模块副本                  | 违规会被拒绝，已覆盖风险的故障能被检测                                       |
| 语义/视觉     | 独立Review、人类、浏览器/日志/截图              | 自动工具未覆盖的业务含义、可维护性及使用体验                                 |

Hook里的adapter mock只能证明缓存协作，不冒充HTTP；组件测试关闭动画不替代真实浏览器焦点；截图存在不等于看过。Schema不能代替业务规则，UI隐藏按钮不能代替API拒绝非法操作。

### 9.2 第二关：确定性聚合门禁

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

新模块最终一般执行 `pnpm verify:all`。聚合遇到失败会停止，不能把前面通过推断成后面通过。禁止删除失败用例、放松断言、关闭strict、扩大忽略或手改生成文件来过门禁。

当前 Playwright 自行构建并启动 `4173` 生产预览，`reuseExistingServer=false`；不要先占端口或跳过webServer。配置见 [playwright.config.ts](../../playwright.config.ts)。

### 9.3 第三关：Review与修复回归

提供 Spec/AC、基线、真实Diff（包含新文件）、命令结果和未验证项。检查范围、领域/协议、架构、缓存竞态、草稿、错误、可访问性、依赖、测试强度与敏感内容。

新模块建议安排未参与实现者只读审查；可由另一位工程师或明确安排的独立Codex会话/Agent执行。同目录不并发写入，不将作者总结当审查。问题记录严重度、位置、复现与影响；修复后定向回归，必要时整套复验并复审关闭。没有发现问题不等于证明无缺陷，独立Codex也不等于第二Runtime。

### 9.4 第四关：人工签收、Git与CI

1. 用dev或构建预览按AC实际操作；确认业务语义、异常恢复、文案和可用性，记录验收人/版本/结果。
2. 按明确授权提交/推送/PR；提交、推送、合并、Tag、部署分别遵守范围，不能由“功能完成”自动推导。已授权不反复确认。
3. [现有CI](../../.github/workflows/ci.yml) 在PR或main push触发：`quality`运行verify，`e2e`运行浏览器。检查同一候选commit的两项结果；本地绿不等于远程绿。
4. 目前失败artifact上传配置在e2e job；quality失败时不能凭目录名假定报告已上传，应保留实际日志/可用产物。CI文件存在也不代表已启用required checks或分支保护。
5. 需要发布/fresh clone时，候选commit必须明确；在新目录冻结安装、启动、verify:all。共享已安装依赖的副本或旧HEAD归档不冒充fresh clone。

任务状态：`BACKLOG → READY → IN_PROGRESS → VERIFYING → IN_REVIEW → DONE`；失败回实施，真实阻塞用BLOCKED。按 [DoD](definition-of-done.md)，所有适用验收有证据才DONE；需要人工/远程证据但尚缺时，保留真实状态。测试绿、人验、CI和发布是不同结论。

### 9.5 第五关：确认产物真的存在并归档

| 产物                     | 当前位置                                       | 说明                                                                          |
| ------------------------ | ---------------------------------------------- | ----------------------------------------------------------------------------- |
| 规格/任务/验收/审查/结论 | 所属Spec及harness/state                        | 随源码进入版本管理；台账唯一，不靠聊天记忆                                    |
| 生产构建                 | `dist/`                                        | 可重建、按现有忽略策略管理，不等于已部署                                      |
| 浏览器运行/失败文件      | `test-results/playwright/`                     | 独立outputDir，避免清掉Eval；按实际失败策略产生截图/trace                     |
| 浏览器HTML报告           | `playwright-report/`                           | `pnpm exec playwright show-report`查看                                        |
| 分页Eval原始记录         | `test-results/harness-evals/report.json`及日志 | status、当前源码SHA256、实际子进程退出码0/1/0；开始running、结束passed/failed |
| Knowledge/复盘           | docs及harness/improvements                     | 真实问题→根因→改进→回归，不填虚构收益                                         |

隔离Eval只覆盖当前客户分页模块的纯逻辑/URL副本，不证明新模块或全部UI故障都会被发现。命令打印成功路径不代表文件最后仍在；完整运行后要核对报告状态、源指纹和日志。若有trace，用 `pnpm exec playwright show-trace <真实trace.zip路径>`分析，不编造缺失文件。

### 9.6 最终交付报告模板

```text
任务/Spec：
输入基线 / 当前commit或未提交范围：
日期、执行Agent/runtime、Node/pnpm、Mock或真实服务：
完成范围 / 非目标：
需求/BR/AC → 测试文件/用例/Review证据：
命令 | 退出码 | passed/failed/notRun及原因：
Review发现、修复与复核：
构建/报告/截图/trace的实际位置与核对结果：
人工验收 / 同commit远程CI / fresh clone：
剩余风险、任务状态、下一步：
提交/推送/部署等实际执行与授权范围：
```

交付物不是一句“已完成”，而是**可运行代码＋可追踪规格＋真实验证＋审查结果＋可恢复状态**。不需要为了文档改字重复跑业务全套；检查要与本次影响匹配。

## 10. 质量靠什么体系保障

| Harness子系统 | 权威资产与作用                                                      | 自动或人工反馈                            | 边界                              |
| ------------- | ------------------------------------------------------------------- | ----------------------------------------- | --------------------------------- |
| 指令          | [AGENTS](../../AGENTS.md)：范围、架构、操作边界                     | Agent遵循＋Review                         | 文本不是权限沙箱                  |
| 上下文        | [知识索引](../index.md)、PRD/BR/ADR：按需找到事实                   | 引用检查＋语义核对                        | 文件存在不证明理解正确            |
| 规格          | [Specs](../../specs/)、模板：预期可验收、差异可追踪                 | AC→测试→证据                              | 测试计划不是通过证据              |
| Skills        | [七项共享能力](../../harness/skills/)：标准化执行协议               | frontmatter/路径/同步检查、真实发现与使用 | 不是万能生成器，不自带新授权      |
| 工作流        | [development/API/BugFix/Refactor/Release](../../harness/workflows/) | 按风险选择流程并处理失败                  | Markdown不等于强制执行引擎        |
| 状态与记忆    | 所属tasks、[state](../../harness/state/)：进度/交接/阻塞            | 合法状态检查、Git和命令核验               | 旧日志不替代当前版本验证          |
| 确定性质量    | TS/ESLint、架构、契约、测试、Eval、构建、CI                         | 真实退出码及正反例                        | 不覆盖所有业务/视觉/性能/安全问题 |
| 反馈改进      | [improvements](../../harness/improvements/)、真实复盘               | 修复后回归、后续任务验证                  | 无对照实验不报效率或ROI增益       |

当前架构检查覆盖可解析的导入、别名、重导出、字面量动态import和循环等；复杂动态依赖、绕行网络与业务语义仍需Review。Harness检查含链接、命令、Skill frontmatter/同步、任务状态和基础文件策略，不是专业Secret Scanning。构建通过不是性能证明，也没有“测试数量足够就质量合格”的规则。

**人决定目标和业务正确性，Spec固化预期，Codex执行，工具提供确定性反馈，Review补盲区，CI复验，状态与反馈让经验跨会话保留。** 不重造Agent Runtime/工作流平台，也不承诺AI不会犯错。

## 11. 其他常见任务、恢复和能力维护

| 场景                | 使用方式                                                                       | 最小输出                                        |
| ------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------- |
| 已有模块加字段/动作 | 补原Spec/AC，核查协议影响；有变化同步调用与Mock                                | 增量任务、必要实现/测试/证据，不重建整个模块    |
| 修复缺陷            | [Bug Fix](../../harness/workflows/bug-fix.md)：复现→合理时先失败回归→最小修复  | 版本/复现、前后结果、受影响回归                 |
| 重构                | [Refactor](../../harness/workflows/refactor.md)：行为基线→小步改动→回归/Review | 行为不变证据，必要ADR，不夹带新需求             |
| 发布                | [Release](../../harness/workflows/release.md)：候选commit→独立验收→授权操作    | 真实构建/CI/签收/Smoke/回退准备，未执行不报完成 |
| 文档/小样式         | 按S/M级处理，选适用格式/链接/针对性验证                                        | 精确Diff与结果，不机械新建整套Spec或测试        |

### 11.1 中断之前与新会话恢复

更新所属tasks、verification、[handoff](../../harness/state/handoff.md)，记录真实Git、改动、命令/失败/下一步；[active-task](../../harness/state/active-task.md)只指向唯一台账。主台账子任务和独立Spec之间不要双写状态。

```text
请接手当前仓库任务，不假设旧聊天可靠。
从AGENTS、docs/index、active-task、所属Spec/tasks/verification和handoff进入，
先核对Git、环境、实际改动和遗留失败，区分已实现/待验收/未执行。
只在原授权范围继续剩余任务，不重做已有当前版本证据的工作。
```

### 11.2 如何更新Skill和工程经验

重复操作提炼Skill，稳定规则写权威知识，可确定检测的违规增加门禁，缺行为证据则补测试；不是每次失败都追加一条全局指令。按 [改进模板](../../harness/improvements/template.md)记录任务/问题/证据、根因、即时修复、Harness改进与回归。

只编辑 [harness/skills](../../harness/skills/) 唯一源，格式化后：

```bash
pnpm harness:sync
pnpm harness:check
```

不要手改 [.agents/skills](../../.agents/skills/) 或 [.claude/skills](../../.claude/skills/)。共享引用必须在同步后的目录仍可达，新增Skill也需要实际发现/使用验证。原Python辅助校验器曾缺PyYAML未成功运行，不能把工程现有YAML/Harness检查冒充该工具的执行结果；以当次真实可用工具和退出码为准。

## 12. 开工与交付速查

### 开工前

- [ ] 目标/范围/非目标明确，至少有成功和失败验收例子。
- [ ] Git/环境核对，未提交工作受保护；新编号不与旧规格冲突。
- [ ] 知识、组件、协议先发现后复用；关键业务/兼容性缺口已处理。
- [ ] Spec/AC/计划/任务与授权匹配，小改不机械做大流程。

### 交付前

- [ ] 实际行为与AC一致，领域状态/错误/缓存/草稿/焦点有适用证据。
- [ ] 适用verify或verify:all真实通过；失败修复有必要回归，未弱化门禁。
- [ ] Review发现已处理或清晰记录；人验/CI/发布结论互不冒充。
- [ ] 报告、日志等最终产物确实存在，任务/交接/知识入口一致。
- [ ] 未执行/阻塞/风险真实；DONE满足适用DoD。
- [ ] 提交、推送、Tag、部署等均按明确授权执行。

本版是基于`8b92128`的操作手册更新；本次仅改文档，不创建示例模块、不更改历史验收状态，也不为编辑指南重跑业务测试或远程CI。日常入口见 [知识索引](../index.md) 与 [Harness手册](../../HARNESS.md)，阶段范围与原始证据另见 [交付地图](../delivery/phase-4-8-scope.md) 和 [验证报告](../../specs/SPEC-000B-crud-patterns/verification.md)。
