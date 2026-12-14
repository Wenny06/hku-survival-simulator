# 恢复 HKU 游戏发布流程

适用于 Wenny06/hku-survival-simulator 游戏仓库。

1. 将 ZIP 解压，得到 hku-workflow-restore 文件夹，放在“下载”目录。
2. 打开 GitHub Desktop，选择 hku-survival-simulator 仓库的 main 分支。先 Fetch origin，如有 Pull origin，先完成拉取。
3. 选择 Repository → Open in Terminal。在游戏仓库终端运行：

```bash
ditto "$HOME/Downloads/hku-workflow-restore" .
```

4. 回到 GitHub Desktop，填写 Restore game deployment，点击 Commit to main，再点击 Push origin。
5. GitHub 游戏仓库 → Settings → Pages → Build and deployment → Source 应为 GitHub Actions。
6. 打开 Actions，查看最新的 Publish HKU Game 是否成功。如果没有自动运行，进入 Publish HKU Game → Run workflow → main → Run workflow。

恢复后的文件路径是 .github/workflows/deploy.yml。以点开头的目录可能不会在 Finder 中显示，上面的 ditto 命令会正常合并它。

本包只恢复发布流程，不修改游戏、素材、Supabase、环境变量或浏览器记录。V106 更新包本身也已包含同一份 workflow。

如果你删除的只是 Actions 中的一条运行记录，而非 .github/workflows/deploy.yml，原 workflow 可能仍然存在；恢复相同内容不会新建第二个发布流程。

此文件与 V106 中的发布配置完全一致，已核对 Node 22、npm 锁文件、构建命令、dist 目录及 Pages 权限。原先红叉的具体原因仍需那次运行的报错日志判断；恢复流程不能保证之前的失败原因已经解决。若再次红叉，请点进最新运行，展开第一个标红步骤，提供最后的 error 报错原文或截图。
