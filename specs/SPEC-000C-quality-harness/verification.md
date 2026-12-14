# Phase 6 最小验证

真实问题：新增指南目标不在Harness隔离副本导致基线误报，补齐.github/.nvmrc/.env.example/playwright配置后原10项守卫通过。新动态Skill/状态检查正在验证；结果见 [主报告](../SPEC-000B-crud-patterns/verification.md)。

新增动态frontmatter/任务合法状态负例与原守卫全10项通过；没有删除旧负例。隔离Eval纳入verify，Playwright独立outputDir保护原始证据。参见HI003/004及主报告，不把配置存在当远程保护或专业Secret Scanning。
