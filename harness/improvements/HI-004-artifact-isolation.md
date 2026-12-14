# HI-004：Evaluation 与浏览器产物隔离

任务：P6-MIN/P7-MIN。实际现象：完整verify:all命令均成功，但最后读取test-results/harness-evals/report.json不存在；Playwright默认会清理整个test-results，删除了前一verify步骤生成的Eval证据。

根因：Verification artifact ownership，不是Eval未执行。修复：Playwright outputDir收敛到test-results/playwright，Eval保留test-results/harness-evals；CI已有test-results递归上传覆盖两者，无新增忽略、依赖或权限。截图等待查询aria-busy结束，避免把加载中画面当最终布局。

Eval另记录源码SHA256并在每次开始写running、结束写passed/failed，避免保留旧成功报告。验收：完整verify:all后JSON仍存在，status=passed、源指纹匹配当前模块、三个实际exitCode为0/1/0，浏览器.last-run在专属子目录显示passed。结果见主报告，不能只凭命令曾打印路径推断文件仍存在。
