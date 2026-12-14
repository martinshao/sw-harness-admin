# HI-003：知识链接 fixture 与 Skill 治理

任务：P4-001 / P6-MIN。实际证据：本轮基线verify:all在守卫第10项失败；指南新增链接指向.github/.nvmrc/.env.example/playwright配置，而临时fixture未复制这些合法输入。

根因：Verification / Context fixture 与真实仓库资产不同步，不是正文链接错误。即时修复：扩展合法fixture复制，不放松broken-link检查；修复后原10项守卫通过。

额外已授权改进：frontmatter从硬编码3项扩展到必需7项及所有新增目录；Spec任务表校验允许状态枚举。隔离负例加入额外Skill错名与SUCCESSISH，确保不是只检查已知Skill或active-task路径。漂移与坏链接旧断言保留。

回归：合法fixture起点通过；非法Skill名、任务状态、链接、命令和适配器漂移拒绝；完整门禁最终见 [报告](../../specs/SPEC-000B-crud-patterns/verification.md)。该改进不代表专业Secret Scanning或所有语义可自动验证。
