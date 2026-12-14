# HKU Survival Simulator 更新 V104

本包包含 V91 至 V104 的累计代码更新，可直接使用，不需要先安装 V100、V101、V102 或 V103。

## 本次调整

- 取消 Shift 切换左右手，移除所有相关快捷键提示。
- 左手／右手文字恢复到手形图标下方；英文为 Left／Right。
- 按钮继续显示点击后将切换到的模式，点击按钮切换。
- 手形按钮仍只在点名、Boss 及它们的介绍页面出现，游戏库进入也适用。
- 保留游戏库进入点名或 Boss 前的“选择惯用手”，选择会保存并带入游戏。
- F10、F11、F12 功能与标注继续保持取消。
- 保留 Space 开始挑战、糖饼碎裂后 Space 换一块、6 秒技能冷却等此前已确认功能。

## Mac 更新方法

1. 下载并解压此 ZIP，得到 hku-update-v104 文件夹，放在“下载”中。
2. 打开 GitHub Desktop，选择 hku-survival-simulator 仓库和 main 分支，先 Fetch origin；如有 Pull origin，先完成拉取。
3. 选择 Repository → Open in Terminal，确认终端位于游戏仓库。
4. 执行：

```bash
ditto "$HOME/Downloads/hku-update-v104" .
```

5. 回到 GitHub Desktop，填写更新说明后点击 Commit to main，再点击 Push origin。
6. 等待 GitHub Actions 中 Publish HKU Game 成功变绿，刷新游戏页面（Mac：Command + Shift + R）。

请用上述命令合并文件，不要用 Finder 整个替换 src 文件夹。本包只包含需要更新的文件。

包含现有 .github/workflows/deploy.yml，用于恢复原有发布流程；无需另外创建第二个 workflow。不需要调整 Supabase、环境变量或素材文件，也不要清空浏览器存档。

## 已验证

- 883 项测试通过。
- TypeScript 检查和生产构建通过，1664 条运行时素材 URL 已验证。
- 浏览器验证：左右 Shift 均不切换；点击可切换；中英文文字在手形图标下方，未超出按钮。

此文件包尚未上传到你的 GitHub 仓库，完成 Commit 和 Push 后才会更新公开网站。
