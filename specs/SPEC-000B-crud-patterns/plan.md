# 实施计划（L）

基线 b3da378 / main；已有未提交 HARNESS/docs/index/Codex 指南保留。先跑基线 verify:all。

1. Phase 4：先组件行为回归，再小步完善候选接口与客户调用；编写可从两个适配目录使用的 Skill、模式、组件目录。
2. Phase 4 dry-run：新只读 Codex 从原始材料发现组件并规划任务；独立 Review。未发现 Claude CLI 则只记缺证据。
3. Phase 5：复用候选实现套餐 Schema/金额转换/URL/API/Query/页面/详情/状态及测试；不动 API/Mock。
4. Phase 6：将 Skill frontmatter/任务合法状态与资源链接纳入已有 Harness 检查，独立临时 fixture 验证拒绝行为；不扩大忽略或网络权限。
5. Phase 7：复制邮箱的小增量及受控分页故障演练，报告预期失败和恢复后的通过；不在主工程注入缺陷。
6. Phase 8：整理交付地图、演示与最终证据，完整 verify:all、Review 与交接。

不增加依赖。公共 API 使用向后兼容可选参数；同时更新调用与测试。回退按本轮 Diff 撤销（保留既有指南和旧业务），不自动执行 git reset/提交/推送/Tag。
