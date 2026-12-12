# HI-001：可复现的浏览器验收服务器

- Task：P1-010 / P1-019。
- Problem：Vite 8同项目开发进程锁使本地已有预览时E2E无法启动。
- Root Cause：Environment / Verification Gap，测试服务依赖开发进程互斥行为。
- Immediate Fix：测试改用4173独立生产预览，启动前构建。
- Harness Improvement：记录在工程说明，reuseExistingServer保持false，避免误用其他进程。
- Regression Verification：最终verify:all退出0，2项Chromium通过；不改断言、不禁用锁。
- Status：Implemented and locally verified，远程CI待执行。
