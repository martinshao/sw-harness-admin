# SaaS Hub — 统一 Agent 指令

## 项目与阶段

React / TypeScript / Vite 单应用后台；当前执行 SPEC-008 参考图驱动的后台视觉与交互优化。Customers/Plans已复用SPEC-000A API底座；本轮仅界面、导航及局部展示交互，不扩展订阅、导出、删除政策或HTTP协议。Phase 0为设计来源，实际状态以证据为准。

## 上下文发现

- 从 [知识索引](docs/index.md) 的任务路由按需加载，不强制通读参考归档。
- 当前任务见 [任务入口](harness/state/active-task.md)，状态唯一来源为所属 Spec 的 tasks.md。
- 基础工程见 [SPEC-000](specs/SPEC-000-project-foundation/spec.md)；业务规格见 [规格索引](specs/README.md)。

需求入口接受一句话增量，或“模块名 + 数据模型/DDL + 搜索字段”；AI按 [create-spec](harness/skills/create-spec/SKILL.md) 自行发现上下文、推导并落盘，不要求用户填写长需求。常规约定沿用工程，仅关键业务歧义/必要联调条件集中提问；推导标注来源，不伪造后端或已确认规则。后续研发、实现及验收流程不变。

## 架构与状态

App 组装 Features / Shared；App 通过 Feature 的 index 公开入口访问。Shared 不依赖 App 或 Features；Feature 不依赖 App 或其他 Feature。跨模块接口变更先记录 ADR，不绕过检查。

统一 API Client 是未来网络入口；页面不直接请求。生产业务不导入 Mock。生成类型不手改。领域纯逻辑不依赖 React。

TanStack Query 拥有服务端状态，URL 管理已提交筛选与分页，表单管理字段，局部 UI 状态尽量靠近使用者。不重复复制 Query 数据到全局 Store。

## 工作流与 Skills

遵循 [development](harness/workflows/development.md)。S 级直接修改及针对性验证；M 级简要计划；L 级完整 Spec 与任务拆分；XL 级需 ADR、评审及回退方案。

按需读取共享 [prepare-task](harness/skills/prepare-task/SKILL.md) 和 [verify-delivery](harness/skills/verify-delivery/SKILL.md)。唯一可编辑源在 harness/skills；.agents/skills 与 .claude/skills 由 pnpm harness:sync 生成，不直接修改。

## 工程命令

- 开发：pnpm dev；生产构建：pnpm build。
- 快速验证：pnpm lint、pnpm typecheck、pnpm test。
- 常规交付：pnpm verify；路由、布局或阶段交付：pnpm verify:all。
- 单独运行浏览器：pnpm test:e2e；守卫正反例：pnpm test:guardrails。
- 资产修改后：pnpm harness:sync、pnpm harness:check。

使用 Node .nvmrc 与 packageManager 锁定的 pnpm；pnpm install --frozen-lockfile。新依赖说明理由及替代方案；不擅自升级已有依赖。

## 边界与完成

不为通过检查关闭 strict、扩大忽略范围、删除失败测试或弱化断言。变更架构和门禁需有明确任务授权；不覆盖其他未完成工作，不自动提交、推送、部署或更改远程分支保护。不得读取或上传敏感凭证。

只有适用验收有证据才更新 DONE。失败如实报告，阻塞不得报完成；参考 [工程标准](docs/engineering/standards.md) 与 [交付 DoD](docs/engineering/definition-of-done.md)。

## 交接

结束未完工作前更新所属 Spec 的任务台账、verification 与 [handoff](harness/state/handoff.md)。记录当前 Git 基线、修改范围、命令和结果、已知失败及下一步。新 Agent 先核查工作区与环境，不只相信历史“通过”。同一工作目录一次只由一个 Agent 修改。

## 模式与Skills

CRUD优先查 [模式](docs/patterns/crud-feature.md) 与 [组件目录](docs/components/catalog.md)。已落地 create-crud-feature、create-spec、write-tests、review-code；源均在harness/skills，适配目录仅同步。不把独立Codex验证当Claude/双Runtime证据。

## API Engineering

[OpenAPI](contracts/openapi.yaml) 是唯一HTTP协议源。使用生成类型与统一Client，不发明路径或字段，不手改生成DTO、操作清单和校验器。变更同步Service/Handler、调用方与测试，并按 [API规范](docs/engineering/api-standards.md) 和 [API工作流](harness/workflows/api-development.md) 进行兼容性判断。

API任务使用 [design-api-contract](harness/skills/design-api-contract/SKILL.md)；pnpm contract:check已纳入verify。生产Feature不导入Mock；Schema不能代替业务规则，未知测试业务请求必须失败。取消和超时独立处理，Mutation不自动重试。
