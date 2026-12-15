---
name: prepare-task
description: Prepare non-trivial SaaS Hub engineering tasks by discovering canonical context, scope, dependencies and acceptance before implementation. Excludes trivial copy edits.
---

# prepare-task

1. 接受一句话增量需求，或“新模块名 + 数据模型/DDL/模型文件 + 搜索字段”；先接收原始输入，不要求用户填写完整需求模板。读取当前指令、Git 状态及任务所属 Spec；不要覆盖已有未提交工作。
2. 从知识索引按任务类别找到权威资料，列出适用的 BR / ARCH / STATE / AC 编号，而非泛泛回答。
3. 按 [create-spec 的需求推导规则](../create-spec/SKILL.md) 自动补齐并落盘范围、规则、AC 与接口影响；常规约定沿用工程，仅关键业务歧义或真实联调缺少必要环境时集中询问，不因资料篇幅短而阻塞。核对依赖和可执行验收，标出实际可运行命令与尚未落地能力。
4. 按风险选择 S / M / L / XL 流程；给出有限文件范围、验证和回退路径，更新任务台账。
5. 在已授权范围开始工作；不因安装了本 Skill 而获得部署、发送或扩大权限的授权。

输出：目标、上下文路径、范围与非目标、依赖、验收及验证计划。复杂任务按需读取 [计划指南](references/task-planning-guide.md)。
