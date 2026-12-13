# DTO / Domain / Form / View

HTTP DTO唯一来源：[OpenAPI](../../contracts/openapi.yaml) → [生成类型](../../contracts/generated/api.d.ts)。[别名](../../src/shared/api/types.ts) 复用生成定义，不在Feature手写完整CustomerResponse。

DTO与领域相同不机械复制，状态规则在Mock Service、未来真实后端；表单模型在Phase3/5再落地。UI专属Pending、Dirty、Modal状态不进入DTO。

金额工具：[money](../../src/shared/lib/money.ts)。用Zod验证十进制字符串，然后BigInt计算整数分，拒绝负数、科学计数法、三位小数与安全整数越界；按整数分拆分格式化USD，不通过浮点乘100。0和最大安全整数都有往返测试。演示100万美元不是正式上限。

PATCH缺失保留，nullable字段null清空。邮箱允许原始外层空格，Service存储前规范化并校验规范化Customer，唯一性排除自身；响应邮箱始终是合法规范格式。表单将来引入Zod字段规则时必须对齐契约长度并附测试，不能形成第二协议来源。
