---
name: prepare-task
description: Prepare non-trivial SaaS Hub engineering tasks by discovering canonical context, scope, dependencies and acceptance before implementation. Excludes trivial copy edits.
---

# prepare-task

1. 读取当前指令、Git 状态及任务所属 Spec；不要覆盖已有未提交工作。
2. 从知识索引按任务类别找到权威资料，列出适用的 BR / ARCH / STATE / AC 编号，而非泛泛回答。
3. 核对依赖和可执行验收，标出实际可运行命令与尚未落地能力。
4. 按风险选择 S / M / L / XL 流程；给出有限文件范围、验证和回退路径，更新任务台账。
5. 在已授权范围开始工作；不因安装了本 Skill 而获得部署、发送或扩大权限的授权。

输出：目标、上下文路径、范围与非目标、依赖、验收及验证计划。复杂任务按需读取 [计划指南](references/task-planning-guide.md)。
