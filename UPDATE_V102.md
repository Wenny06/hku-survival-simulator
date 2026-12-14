# HKU 游戏更新 V102

本包可合并到 V91 或之后的源码项目，包含此前已确认的更新，并以本次变更覆盖旧快捷键设置。只需应用本包。

## 本次更新

- 移除 F10、F11、F12 的功能和全部页面标注。语言、声音仍可通过原有按钮切换。
- 单按左侧或右侧任一 Shift 并松开，即可切换左右手。按钮下方标注 Shift。
- Shift＋Tab、Shift＋其他键等组合操作不会误切换；长按不会反复切换。
- 游戏库进入点名或 Boss 前，选人物页面新增“选择惯用手”：右手／左手两项及对应按键。
- 默认沿用本浏览器已保存的选择；点击选项后会保存，并带入本次挑战。游戏中仍可随时按 Shift 切换。
- 其他游戏的选人页不显示惯用手选项。Boss 原有技能选择保持可用。
- 保留手形图标内的“左／右、Left／Right”，表示要切换到的模式。Space 开始挑战和糖饼 Space 重试也保留。

## Mac 更新步骤

1. 下载并解压本 ZIP，得到 Downloads 下的 hku-update-v102 文件夹，里面直接包含 src、tests 和本说明。
2. GitHub Desktop 选择游戏仓库 hku-survival-simulator 和 main 分支，先 Fetch origin；若出现 Pull origin，先拉取。
3. Repository → Open in Terminal，执行以下命令（保留最后的英文句点）：

```bash
ditto "$HOME/Downloads/hku-update-v102" .
```

请使用合并方式，不要用 Finder 替换整个 src 文件夹。

4. 回 GitHub Desktop：Commit to main → Push origin。
5. 等待 Publish HKU Game 部署成功，网页按 Command + Shift + R 刷新。

无需单独应用 V100 或 V101；本包会移除旧 F 键功能。无需修改 Supabase、环境配置、素材或部署设置，也无需清除浏览器数据。

## 验证

888 项自动测试通过；TypeScript、生产构建和 1664 个运行素材地址验证通过。浏览器已验证游戏库点名和 Boss 的惯用手选择、选择带入游戏、左右 Shift 单键切换、Shift＋Tab 不误切换，以及切换时 BGM 播放源保持不变。
