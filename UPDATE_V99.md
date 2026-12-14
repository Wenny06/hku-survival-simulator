# HKU 游戏更新 V99

本包包含 V96、V97、V98 已确认的改动，可直接合并到 V91 或之后的源码项目。

## 本次更新

- 糖饼碎裂后，按 Space 或点击“再来一块”即可换新的一块；按钮旁标注 Space，中英文提示同步。
- 糖饼未碎时，Space 不会重置描线进度；暂停期间也不会重试。
- 左右手切换只在点名、Boss 和它们的介绍演示页出现；从游戏与章节进入这两个关卡同样支持。
- 与语言按钮一致，显示的是切换目标：当前右手显示“左手”，当前左手显示“右手”。
- 所有五个关卡的介绍页继续支持 Space 开始挑战，并显示 Space 标注。
- 右手键位：Q 技能，Z 睡觉／醒来，E 吃东西／放下。左手键位：P 技能，M 睡觉／醒来，I 吃东西／放下。选择自动保存在本浏览器。

## Mac 更新步骤

1. 下载并解压本 ZIP，得到 Downloads 下的 hku-update-v99 文件夹；文件夹中直接包含 src、tests 和本说明。
2. GitHub Desktop 选择 hku-survival-simulator 仓库与 main 分支。先 Fetch origin；若显示 Pull origin，先拉取。
3. Repository → Open in Terminal，然后执行（最后的句点必须保留）：

```bash
ditto "$HOME/Downloads/hku-update-v99" .
```

请勿用 Finder 替换整个 src 文件夹；本包仅包含更新文件，需要合并。

4. 回 GitHub Desktop：Commit to main → Push origin。
5. 等待 GitHub Actions 的 Publish HKU Game 出现绿色成功标识。
6. 打开游戏，按 Command + Shift + R 刷新。

无需修改 Supabase、环境配置、图片音乐或部署工作流；不要清除浏览器记录。

## 验证

876 项自动测试通过，TypeScript 与生产构建通过，1664 个运行素材地址验证通过。浏览器已验证碎裂后的 Space 重试、暂停保护、未碎时不重置，以及演示与游戏库点名关卡的按钮显示与左右手切换。
