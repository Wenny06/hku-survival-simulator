# HKU Survival Simulator 更新 V107

这是 V91 至 V107 的累计更新，已包含 V106 及原发布 workflow。无需先安装旧更新包。

本次同时修改前端和 Supabase 排行榜规则。先合并本地文件，再更新数据库及 Edge Function，最后 Push GitHub。GitHub Pages 的发布流程只构建网页，不会自动更新 Supabase。

## 本次规则

- 普通关卡第一次失败即同时出现“带点帮助，再来一次”和“跳过该关卡”。地狱 Boss 保留不可辅助、不可跳过的规则。
- 辅助通关可以进入总排行榜、个人前十和人物历史最佳。每个最终通过时启用辅助的章节，得分按原分数六折计算，星级最高 3 星。页面仅简短标记“辅助成绩已折算”。没有使用辅助通过的章节不受影响。
- 若误触辅助，后来以原难度重新通过该章，按最终通过方式计分；失败重试本身不会重复扣辅助分。
- 跳过任何一章的整局记录仍不能进入排行榜或人物最佳，但保留游玩记录、人物通关详情和游戏库解锁。
- 正常通过地狱 Boss 后，该章直接 5 星、100 分；完整整局再加 1 星、10 分，封顶仍为 5 星、100 分。可与其他章节的辅助折算同时生效。
- 旧完整辅助记录会自动折算后参与符合条件的最佳及排名；旧合法地狱成绩转换到新规则。刷新不会重复扣分或重复加成。
- 保留此前的 5 天全商店限免、消消乐提示、第 4 次跑酷碰撞失败、按钮与左右手等功能。

## 第一步：合并文件（Mac）

1. 下载并解压，得到 hku-update-v107 文件夹，将其放在“下载”中。
2. GitHub Desktop 选择 hku-survival-simulator 仓库、main 分支。先 Fetch origin，如有 Pull origin，先拉取。
3. 点击 Repository → Open in Terminal。在游戏仓库终端执行：

```bash
ditto "$HOME/Downloads/hku-update-v107" .
```

现在先完成下面的 Supabase 两步，再 Commit / Push 发布网页。请合并文件，不要用 Finder 整个替换 src 文件夹。

## 第二步：在现有 Supabase 项目更新数据库规则

项目：ssxgdghqgykwtakoabpd

1. 打开 https://supabase.com/dashboard/project/ssxgdghqgykwtakoabpd ，进入 SQL Editor，新建一个查询。
2. 回到上一步的游戏仓库终端，执行此命令，将新增 SQL 脚本全文复制到剪贴板：

```bash
pbcopy < supabase/migrations/202612140001_hku_leaderboard_assisted_scoring.sql
```

3. 返回 SQL Editor，粘贴，点击 Run。等它显示成功后再进行下一步。

只执行这份新脚本，不需要重跑原来的建表脚本，也不需要新建项目。它会升级原有提交校验、转换合法旧地狱成绩并重新选择各玩家最佳，不清空玩家或记录。脚本支持重复运行。

本次沿用之前的 SQL Editor 更新方式；不要在此流程额外执行 db push 或 db reset。若 Run 报错，保留完整报错，先处理它再更新后续步骤。

## 第三步：重新部署排行榜函数

仍在游戏仓库终端执行：

```bash
npx supabase@v2.stable functions deploy hku-leaderboard --project-ref ssxgdghqgykwtakoabpd --use-api
```

函数名仍为 hku-leaderboard。虽然函数入口本身未变，它引用的共享评分与校验模块已更新，所以必须重新部署。若 CLI 要求确认目标，请核对项目 ssxgdghqgykwtakoabpd 及函数 hku-leaderboard 后确认。

若提示尚未登录，先执行下面这行并按终端引导登录自己的 Supabase，再重新运行部署命令：

```bash
npx supabase@v2.stable login
```

原有 secrets、允许来源域名和网页中的排行榜 API 地址保持不变，不需要重填或向别人提供密钥。

## 第四步：发布网页

1. 回 GitHub Desktop，填写更新说明，Commit to main → Push origin。
2. 等 Actions 的 Publish HKU Game 变绿。
3. 刷新游戏网页（Mac：Command + Shift + R）。不要清空浏览器存档。

本包包含 .github/workflows/deploy.yml，可以恢复原来的发布流程，不需要另建第二个 workflow。若 Actions 红叉，请保留该次运行，查看第一个标红步骤的具体 error。

## 第五步：核对效果

- 普通关卡首次失败：辅助和跳过同时出现。
- 辅助通过的章节：最高 3 星，显示折算提示；完成未跳过的整局后可进入人物最佳和个人榜。
- 地狱 Boss：本关 5 星、100 分；总成绩显示地狱加成，并遵守 5 星 / 100 分封顶。
- 跳过记录：能查看及解锁练习，但不占人物最佳、不进入排行榜。

## 本次验证及上线状态

- 903 项自动测试通过，包含 14 人物辅助历史恢复、个人榜／总榜提交、扣分幂等、旧地狱迁移兼容、地狱封顶、首次失败及此前功能。
- TypeScript 检查、生产构建通过；1664 条运行时素材 URL 验证通过。专用测试入口不进入生产构建。
- 浏览器实测首次失败辅助按钮；全辅助整局为 3 星 / 60 分，能够保存人物最佳并进入个人榜。
- 浏览器实测前四章辅助、地狱 Boss 正常通过：Boss 5 星 / 100 分，整局 4.4 星 / 78 分（已加 1 星 / 10 分）。
- HTTP 及共享协议经过自动测试；SQL 经过静态及独立复核，未连接你的真实数据库执行。

此包尚未推送到你的 GitHub，也尚未部署到线上 Supabase。完成以上数据库、函数和网页三个部分后，新规则才会在线上完整生效。
