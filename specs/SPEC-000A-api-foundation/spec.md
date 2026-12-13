# SPEC-000A：API Foundation

本轮验收追踪见 [51项映射](acceptance.md)，实际执行证据见 [verification](verification.md)。

状态：IN_PROGRESS；日期：2026-12-12。用户已授权将Phase2指导整体落地。输入基线eaf2651；Phase1外部验收仍保留，不错误关闭。

## 范围

13个OpenAPI3.1操作、API生成与漂移检查、运行时Schema/HTTP验证、openapi-fetch Client、ApiError、MSW浏览器及Node运行时、可隔离内存/持久化仓储、客户套餐服务、Query集成、51项初始契约场景、API Skill与CI增量门禁。

## 非目标

不实现CRUD页面、不实现邮箱搜索示例（须未来独立Spec）、不涉及订阅关联、认证、真实后台、支付或部署。API/Mock不从业务UI读取状态；生产Feature不直接导入Mock。

## 明确设计取舍

Phase2指导取代旧设计中PATCH用空字符串清空的约定：缺失不修改，phone/remark/description的null清空，响应可空。该变更记录ADR-021。示例100万美元上限不是已确认需求，沿用非负安全整数分，最大Number.MAX_SAFE_INTEGER；不凭空设置业务价格上限。Query参数目前只开放createdAt排序，P1价格排序不提前实现。

## 验收

依据原文CT-CUS-001—018、CT-PLN-001—018、CT-INF-001—015及29项任务。运行contract:check、verify:all；漂移/非法响应/非法迁移必须有反例。Mock/Real切换不改Feature；取消不被误报网络失败；只重试读操作的网络/5xx一次。

## 外部验收

真实Claude/Codex协作、远程CI与阶段tag缺少证据时保留未完成。不自动提交推送，不把当前会话自检当独立双Agent实测。

输入SHA-256：`691493fb23365ddcb09dfe8484151a598918c4b2890aa74cbdaeeeac59fca57f`。
