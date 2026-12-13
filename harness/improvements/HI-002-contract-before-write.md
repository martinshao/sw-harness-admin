# HI-002：规范化实体必须在持久化前验证

Task：P2-017/019/022。独立审查用a@b..com复现请求与响应格式约束差异，原实现可能返回400却留脏写。

Root Cause：Verification/Guardrail Gap，输入校验与输出规范边界不同，验证顺序影响副作用。

Fix：规范化后的完整Customer在insert/update前验证；正常响应漂移归为500；URI解码归为400。新增独立负例断言存储快照不变，避免仅检查status的虚假通过。

结果以SPEC-000A验证报告为准；不扩大AGENTS或降低协议/测试。
