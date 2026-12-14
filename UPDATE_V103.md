# HKU V103 整合恢复包

适用于原有 hku-survival-simulator 项目。本包重新整合 V101、V102 的最终需求，并附上同名部署 workflow；不需要先安装 V101 或 V102。

## 已包含

1. 单按左右任一 Shift 并松开即可切换左右手；Shift＋Tab 等组合键不会误触。
2. 手形图标中央显示“左／右”或 Left／Right；不超出图标范围，表示点击后切换到的模式。
3. 游戏库进入点名或 Boss 前，选人物页显示“选择惯用手”；选右手／左手后保存偏好并带入游戏。
4. 旧 F10／F11／F12 功能和标注已移除。其他之前确认的更新保留。
5. 附 .github/workflows/deploy.yml：名称仍为 Publish HKU Game，支持 main 推送自动部署和手动 Run workflow。

## 按顺序更新（Mac）

1. 下载并解压 ZIP，Downloads 下应得到 hku-update-v103 文件夹，里面直接有 src、tests、UPDATE_V103.md 及部署配置。
2. GitHub Desktop 选择 hku-survival-simulator 仓库，Current Branch 为 main。先 Fetch origin；若出现 Pull origin，先拉取。
3. 点击 Repository → Open in Terminal，确认终端位于游戏仓库，然后执行（最后的英文句点必须保留）：

```bash
ditto "$HOME/Downloads/hku-update-v103" .
```

该命令合并同名文件，不会删除原有图片、音乐或其他项目文件。不要用 Finder 替换整个 src 文件夹。

4. 回 GitHub Desktop，填写提交说明，例如“更新 Shift 与惯用手选择 V103”，点击 Commit to main → Push origin。
5. 到 GitHub 的 Actions 页面，等待新的 Publish HKU Game 运行完成并出现绿色成功标识。
6. 打开 https://wenny06.github.io/hku-survival-simulator/ ，按 Command + Shift + R 刷新。

## 关于 workflow

截图中的 All workflows 是运行记录列表。删除运行记录不等于撤回游戏代码。

本包复用 .github/workflows/deploy.yml，不用点 New workflow 再建立第二个部署流程。若你此前删掉了这个部署文件，合并本包会恢复它。

如果文件已是最新，只想重新部署：Actions → 左侧 Publish HKU Game → Run workflow → 选择 main → Run workflow。这会部署当前 main 的代码，仍需先提交真正想发布的文件。

如果你另建过其他文件名的部署 workflow，保留一个用于发布游戏的流程即可，避免多个重复发布。

无需更改 Supabase、排行榜数据库、.env.production 或 GitHub Pages 的现有设置；无需清除浏览器数据。

## 已核对

本包游戏源码与通过 888 项测试、生产构建及浏览器操作验证的 V102 一致；手形文字采用 V101 的最终布局。原部署 YAML 已核对语法、Node 22、npm ci／build、dist、Pages 权限和手动触发配置。只重新整合交付，没有新增游戏规则。

GitHub 官方说明：
- 手动运行：https://docs.github.com/en/actions/how-tos/manage-workflow-runs/manually-run-a-workflow
- 删除运行记录：https://docs.github.com/en/actions/how-tos/manage-workflow-runs/delete-a-workflow-run
