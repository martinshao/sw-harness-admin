# Release Verification

候选commit明确 → 干净检出并冻结安装 → verify:all与必要业务人工验收 → 同commit远程CI/Review → 获明确授权后提交/发布/Tag → Smoke/回退准备。没有授权不部署，不用本地工作区代替fresh clone。外部缺口记录阻塞，配置存在不代表保护已启用。
