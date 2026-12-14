# HKU 游戏更新 V101

本包包含 V96 至 V100 已确认的更新，可直接合并到 V91 或之后的源码仓库。

## 本次调整

- 手形图标中央显示小字：中文为“左／右”，英文为 Left／Right，文字不超出图标范围。
- 图标下方不再单独显示左右手文字；F12 标注与 F10、F11 对齐。
- 保持“按钮显示切换目标”的逻辑：当前右手显示“左／Left”，当前左手显示“右／Right”。
- 左右手切换范围、F10/F11/F12 功能、Space 快捷键与所有游戏规则均沿用上一版。

## Mac 更新

1. 下载并解压本 ZIP，得到 Downloads 下的 hku-update-v101 文件夹。
2. GitHub Desktop 选择游戏仓库 hku-survival-simulator 和 main 分支，先 Fetch／Pull origin。
3. Repository → Open in Terminal，然后执行（保留最后的句点）：

```bash
ditto "$HOME/Downloads/hku-update-v101" .
```

请勿用 Finder 替换整个 src 文件夹；本包仅包含更新文件，需要合并。

4. 回到 GitHub Desktop：Commit to main → Push origin。
5. 等待 Publish HKU Game 部署成功，再在游戏网页按 Command + Shift + R 刷新。

无需修改 Supabase、环境配置、素材或部署设置。

验证：TypeScript 检查和生产构建通过；浏览器核对中英文文字在图标内，以及 F12 与其余快捷键标注对齐。
