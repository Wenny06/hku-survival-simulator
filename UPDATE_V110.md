# HKU Survival Simulator 更新 V110

## 本次修改

1. 取消点名关卡“精力不足100，最高只能4星”的额外限制。五个关卡的新结算统一按得分评定基础星级：90–100分5星，75–89分4星，55–74分3星，35–54分2星，0–34分1星。精力与体力仍参与课堂分项计分，不再另行限制最高星级。截图对应的40+20+23.7+15=98.7分，显示99分、5星。
2. 辅助通关依然按最终成功的那一次判定，应用原有六折计分及单关最高3星；地狱Boss成功仍为本关5星100分，完整整局加1星10分并封顶5星100分。
3. 地狱DDL从45秒调整为40秒。实际挑战、倒计时、难度选择、介绍演示及游戏库均使用同一个时长来源。普通Boss仍为35秒。
4. 清除中英文提示中旧的“必须满精力才能五星”说明。新整局记录版本为11.0。

旧历史记录保留当时实际保存的星级、分数及Boss时长，不追溯改写已提交的成绩；新结算从本版本开始使用新规则。

## 更新方法（Mac）

这是V91至V110的累计代码更新，包含V109辅助通关标记、V108 SQL修复及原workflow，不含原有素材。请合并到已有的 hku-survival-simulator 仓库。

1. 下载并解压，将文件夹放在“下载”中，名称保持 hku-update-v110。若自动命名带有“2”，先把文件夹改回这个名称。
2. GitHub Desktop 选中 hku-survival-simulator、main，先 Fetch origin；如有 Pull origin，先拉取。点击 Repository → Open in Terminal。
3. 完整执行：

```bash
cd "$HOME/Documents/GitHub/hku-survival-simulator" &&
ditto "$HOME/Downloads/hku-update-v110" .
```

4. 回到 GitHub Desktop，Summary 填 Update V110 scoring and Hell duration → Commit to main → Push origin。
5. 等最新 Publish HKU Game 运行变绿后，打开 https://wenny06.github.io/hku-survival-simulator/ ，按 Command + Shift + R 刷新。

如果已按V109说明完成数据库视图和排行榜函数更新，本次无需执行SQL，也无需重新部署Supabase函数。本次没有新增数据库脚本，现有接口可接受新成绩。

如果尚未完成V109的排行榜标记更新，先按包内 UPDATE_V109.md 完成其SQL003和函数部署步骤，再发布本包网页；不用重复建立数据库或清空记录。

## 验证与上线状态

915项自动检查通过，TypeScript及生产构建通过，1664条运行时素材URL已验证。
新增验证覆盖截图99分对应5星、五关统一分数区间、辅助最高3星、40秒地狱通关及原有加成、旧45秒历史兼容。地狱模型40秒边界、演示、暂停重来与相关技能检查通过。

此包尚未推送到你的GitHub，未修改你的线上Supabase；按上述方法发布后生效。
