# Engineering Standards

> 交付物：DEL-008 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

### 架构约束清单

| 规则编号 | 约束 | 后续执行机制 |
|---|---|---|
| ARCH-001 | Shared 不得依赖 Features 或 App | ESLint |
| ARCH-002 | Features 不得依赖 App | ESLint |
| ARCH-003 | Feature 不得直接引用其他 Feature 内部实现 | ESLint |
| ARCH-004 | 跨模块依赖必须经过公开接口并经过设计评审 | ESLint + Review |
| ARCH-005 | 禁止循环依赖 | 依赖分析工具 |
| ARCH-006 | 页面不得直接调用 fetch | ESLint / Review |
| ARCH-007 | API 请求必须通过统一 Client | ESLint / Review |
| ARCH-008 | 生产业务代码不得直接依赖 Mock 数据 | ESLint |
| ARCH-009 | 自动生成的 API 类型不得手工修改 | CI |
| ARCH-010 | 领域纯逻辑不得依赖 React | ESLint / Review |

订阅模块在未来可以通过 Customers 和 Plans 的公开 API 查询客户及套餐选项，但不能直接访问其页面组件、私有状态和内部缓存实现。这份约束清单就是未来 Harness Guardrails 的初始设计依据。

# 十二、工程质量基线设计（Quality Baseline）

这一部分虽然属于后续 Harness Engineering 的核心建设内容，但质量标准必须在 Phase 0 就进行定义。否则 Agent 只能通过「功能是否能够运行」来判断任务完成，而无法理解项目真正的质量要求。

## 12.1 软件质量模型

```mermaid
flowchart TD
 Q[Engineering Quality] --- C[功能正确性 Correctness]
 Q --- M[可维护性 Maintainability]
 Q --- T[可测试性 Testability]
 Q --- A[架构一致性 Architecture]
 Q --- R[可复用性 Reusability]
 Q --- B[健壮性 Reliability]
```

| 质量维度 | 衡量标准 |
|---|---|
| 功能正确性 | 所有 P0 业务验收条件通过 |
| 可维护性 | 职责明确、类型安全、命名清晰 |
| 可测试性 | 核心业务规则可以独立验证 |
| 架构一致性 | 不存在非法依赖及架构违规 |
| 可复用性 | 两个模块真实复用公共表格和表单 |
| 健壮性 | 正确处理请求失败、非法操作及边界场景 |
| 安全性 | 无敏感凭证泄露、不执行不可信内容 |
| 可访问性 | 表单标签、键盘交互、焦点行为及状态提示可用 |

## 12.2 TypeScript 规范基线

| 编号 | 规范 |
|---|---|
| TS-001 | 开启 TypeScript strict 模式 |
| TS-002 | 禁止无合理依据使用 any |
| TS-003 | 外部不确定数据使用 unknown，并进行类型收窄 |
| TS-004 | 禁止通过类型断言掩盖真实类型错误 |
| TS-005 | API 类型通过统一契约生成 |
| TS-006 | 领域状态使用明确的联合类型或枚举 |
| TS-007 | 对重要状态分支进行穷尽性检查 |
| TS-008 | 类型定义与使用领域保持合理内聚 |
| TS-009 | 不使用 ts-ignore 随意绕过类型检查 |
| TS-010 | 边界数据必须考虑运行时校验 |

## 12.3 React 组件规范基线

| 编号 | 规范 |
|---|---|
| REACT-001 | 组件应具有明确的主要职责 |
| REACT-002 | 渲染过程保持纯净 |
| REACT-003 | 不在组件渲染过程中执行网络请求 |
| REACT-004 | 不直接修改 Props 和 State |
| REACT-005 | 遵循 Rules of Hooks |
| REACT-006 | Effect 用于与外部系统同步，而非任意业务编排 |
| REACT-007 | 复杂业务逻辑优先提取至纯函数或领域模块 |
| REACT-008 | 列表渲染使用稳定业务 ID 作为 Key |
| REACT-009 | 不无依据地使用 memo 及其他性能优化 |
| REACT-010 | 所有数据页面考虑 Loading、Empty、Error |
| REACT-011 | 不在组件内部声明需要保持身份稳定的子组件 |
| REACT-012 | 优先通过组合实现组件复用 |

这些约束后续需要分别映射到 ESLint、TypeScript、Review Skill、测试以及项目规范文档。

## 12.4 测试策略

采用分层测试策略，而不是为了增加测试数量而对所有组件进行机械式测试。

```text
                       /\
                      / E2E \
                     /_______\
                    / Integration \
                   / Feature / API \
                  /    Components   \
                 /____________________\
                /       Unit Tests     \
               / Domain Rules / Schema  \
              /      Pure Functions     \
             /____________________________\
```

优先覆盖业务行为和风险，测试金字塔仅作为组织思路，不机械要求固定测试比例。

### 单元测试

| 测试对象 | 重点 |
|---|---|
| Customer Schema | 邮箱格式、必填项、字符长度 |
| Customer Rules | 客户状态及删除条件 |
| Plan Schema | 金额范围、权益字段 |
| Plan Rules | 合法和非法状态迁移 |
| Currency Formatter | 金额格式化、整数转换 |
| Pagination Utilities | 页码范围和边界 |
| Query Parameter Parser | URL 参数合法性 |

### 组件及集成测试

| 测试对象 | 重点 |
|---|---|
| DataTable | 数据、分页、空状态、异常状态 |
| FormModal | 初始化、提交、取消、失败处理 |
| CustomerForm | 字段验证及服务端错误 |
| PlanForm | 金额输入及状态限制 |
| Customers Feature | 查询与 CRUD 协作 |
| Plans Feature | 查询、发布、归档及删除 |

### E2E 测试

| 编号 | 业务路径 |
|---|---|
| E2E-001 | 创建客户 → 搜索客户 → 编辑 → 删除 |
| E2E-002 | 创建重复邮箱客户 → 展示错误 → 修正后提交 |
| E2E-003 | 客户查询 → 分页 → 筛选 → URL 恢复 |
| E2E-004 | 创建套餐 → 编辑 → 发布 → 归档 |
| E2E-005 | 已发布套餐无法删除 |
| E2E-006 | 已归档套餐无法编辑或重新发布 |
| E2E-007 | 请求失败 → 重试 → 恢复正常 |
| E2E-008 | 删除当前页最后一条记录 → 页码修正 |
| E2E-009 | 页面重新加载后保留有效查询条件 |

## 12.5 自动化质量门禁

Phase 0 先定义这些门禁，Phase 1 开始逐步实现。

| Gate | 检查内容 | 阻塞合并 |
|---|---|:---:|
| GATE-001 | ESLint | ✓ |
| GATE-002 | TypeScript Check | ✓ |
| GATE-003 | Unit / Integration Tests | ✓ |
| GATE-004 | Production Build | ✓ |
| GATE-005 | Architecture Check | ✓ |
| GATE-006 | Contract Check | ✓ |
| GATE-007 | Critical E2E Tests | ✓ |
| GATE-008 | Harness Asset Consistency | ✓ |
| GATE-009 | Code Review | 人工审核 |

核心领域规则要求覆盖全部已定义的合法状态迁移、非法迁移和重要输入边界。不设置一个缺乏业务依据的全仓库 100% 测试覆盖率目标。

## 完成标准与证据约定

### Phase 0 设计交付

九项资产可导航，原始编号保留，全部 P0 需求关联验收和计划测试，新增设计约定有标识；未决事项和下游阶段明确。本轮文档自检不等价于人工评审、技术验证或 Phase 0 最终批准。

### 后续功能交付 DoD

P0 验收全部有实际证据；合法和非法状态迁移及边界已覆盖；无非法层间依赖；两个模块实际复用公共表格、表单；文档、Spec、契约和实现一致；已启用门禁通过并保存命令与结果，未启用项不能报通过；代码审查结论和已知限制可追踪。

质量门禁按实施阶段落地：Phase 1 建立 lint、类型、构建及基础 Harness 检查；Phase 2 加入契约与 Mock 验证；业务实现阶段补齐集成及关键 E2E；架构和其他门禁随工具链增强。进入正式业务交付前须满足适用的全部门禁。上述均为目标，没有现成可执行命令，不启用空成功检查。

### 规范补充

组件 PascalCase、Hooks 使用 use 前缀、领域和 API 文件随 Feature 内聚；避免只为目录对称而拆分空文件。格式由后续 Prettier 配置统一，约束冲突通过 ADR 留痕。修改生成类型必须从契约重新生成；不提交真实客户数据、密钥和本地环境变量。

性能预算与 NFR 以 [PRD](../product/prd.md) 为准，正式测量需记录硬件、浏览器、缓存状态和被测版本。本次没有运行应用或测试。
