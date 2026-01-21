# CI 自动发布到微信小程序（说明）

此 CI 工作流演示如何在 GitHub Actions 中构建并自动上传 UniApp 项目到微信小程序后台（使用 `miniprogram-ci`）。

主要文件：
- `.github/workflows/ci-publish-wx.yml`：工作流定义。
- `scripts/ci/upload-wx.js`：使用 `miniprogram-ci` 的上传脚本。

必要的 GitHub Secrets：
- `WX_APPID`：小程序 AppID。
- `WX_PRIVATE_KEY`：小程序后台生成的私钥内容（PEM 格式），请将完整内容作为 Secret 保存。

可选环境变量（在工作流中可通过 `env` 覆盖）：
- `WX_PROJECT_PATH`：构建产物路径（默认 `dist/build/mp-weixin`）。
- `WX_VERSION`：上传版本号（默认使用 Git tag 或 commit SHA）。
- `WX_DESC`：上传描述。

注意事项：
- 本仓库已内置基于 Vue CLI 的构建脚本：`npm run build:mp-weixin`（见 `scripts/ci/build-mp-weixin.js`），默认输出到 `dist/build/mp-weixin`。
- 如果你的项目依赖 HBuilderX 才能编译，请改用自托管 runner（Windows）并替换构建脚本。

使用方法：
1. 在仓库 `Settings -> Secrets` 中新增 `WX_APPID` 与 `WX_PRIVATE_KEY`。
2. 推送到 `main` 分支或打 `vX.Y.Z` 标签触发 CI，工作流会在构建成功后调用 `miniprogram-ci` 上传代码。
