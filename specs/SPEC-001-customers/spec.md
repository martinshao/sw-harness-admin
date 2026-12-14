# 客户管理功能规格

> 交付物：DEL-009 · 基线：P0-DESIGN-001 / v0.1 · 整理日期：2026-12-11
> 状态：正式设计资产已落盘，待人工评审；未实现、未进行运行验证。负责人：待指定。
> 输入：[SaaS-Hub-Phase-0.md](../../ref/SaaS-Hub-Phase-0.md)；输入 SHA-256：`c45be5356ea5c526e5df4554dca5616edfc8044e43925dbc844bf048c5eadeaf`。

## 规格行为

- 列表展示企业名、联系人、邮箱、状态及行操作。首次请求 page=1、pageSize=20；按 createdAt desc 排序。名称搜索、状态筛选、重置回第一页，翻页保留条件并同步 URL。
- 新增使用 FormModal，按 PRD 校验全部字段，status 默认 ACTIVE，允许 INACTIVE。编辑加载当前实体，id 与时间只读；基础资料编辑不提交 status。
- 邮箱创建与编辑均去除首尾空格并大小写不敏感去重；修改自己的邮箱不误报冲突。重复返回 409 / CUSTOMER_EMAIL_DUPLICATED，映射邮箱字段并保留输入。
- 详情只读展示完整资料与创建、更新时间；打开不存在资源显示 404 提示和关闭入口。
- 启用 / 停用是独立行操作，通过状态接口完成，ACTIVE 与 INACTIVE 双向转换。状态非法返回 400。停用影响新增订阅的规则仅预留给 V1.1。
- 删除先确认，取消不发请求；204 成功后清理详情缓存并刷新列表，最后一页无记录则修正页码。V1.0 无订阅数据，V1.1 再启用 BR-CUS-004 关联拒绝。
- 所有写入等待服务端成功，不乐观删除；Mutation 期间不可重复提交。写入失败保留输入和旧数据；写入成功但刷新失败单独提示并只重试查询。

## 数据与接口

通过 Feature Hooks → Query → Feature API → Shared Client 请求 6 个客户端点，见 [API 设计](../../docs/architecture/api-mock-design.md)。列表与详情缓存按领域 Query Key Factory 管理；API DTO 与领域模型一致时复用，字段差异显式转换。

## 边界和非目标

编辑时资源已被删除返回 CUSTOMER_NOT_FOUND；字段边界和邮箱格式由 UI 与 Mock 分别校验；空态、请求延迟、500、断网与重复邮箱均采用确定性场景。客户日期范围、自定义排序为 P1；名称搜索不自动扩展到邮箱。

关联：[验收与完整 P0 追踪](acceptance.md)、[通用 AC](../README.md)。

## Phase2协议对齐

可选文本phone/remark/description采用缺失不修改、null清空语义（ADR-021）。HTTP字段、状态及错误以正式OpenAPI为准；不改变本文件的业务范围和需求编号。

## Phase 3 授权实施更新

用户已授权本模块落地；历史页首“未实现”是 Phase 0 设计整理时状态。当前实现、计划和证据以 [任务](tasks.md)、[实施计划](plan.md)、[验证](verification.md) 为准。创建时间排序沿用现有契约；日期范围筛选延期。
