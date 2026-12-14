# HKU Survival Simulator 更新 V109

## 本次修改

- 总排行榜、个人前十、待同步预览、我的当前排名均按实际最终通关方式标注：辅助通关 / Assisted clear，或无辅助 / Unassisted。
- 地狱 DDL 单独标注，可与辅助通关同时出现（辅助只可能用于此前章节）。普通 Boss 难度不再显示容易误解的“标准”。
- 总榜的旧辅助成绩会从服务器已经保存的 kind 字段读取标记，不需要重新游玩。旧接口如果暂未带回标记，显示“已通关”，不猜测为无辅助。
- 评分、折算、排名顺序、玩家昵称及原有记录不变；提交成绩的 JSON 格式保持不变。
- 包含 V91 至 V109 的累计代码更新及原 workflow，包含 V108 的 SQL 运算顺序修复，无需下载其他更新包。此包不含原有素材，必须合并到现有游戏仓库。

## 更新顺序：合并文件 → Supabase SQL → 部署函数 → GitHub 发布

### 1. 合并文件（Mac）

下载并解压，确认文件夹名为 hku-update-v109，放在“下载”中。若自动命名为 hku-update-v109 2，可先改回 hku-update-v109。

GitHub Desktop 选择 hku-survival-simulator、main，Fetch origin，如有 Pull origin 先拉取，再点击 Repository → Open in Terminal。

```bash
ditto "$HOME/Downloads/hku-update-v109" .
```

不要用 Finder 整个替换 src；本包是用于合并的累计更新。

### 2. 更新 Supabase 总榜显示字段

你已完成 V107 更新及 V108 在线修复，本次只需运行新增的 003 脚本。

在同一个仓库 Terminal 执行：

```bash
pbcopy < supabase/migrations/202612140003_hku_leaderboard_clear_mode.sql
```

打开 https://supabase.com/dashboard/project/ssxgdghqgykwtakoabpd ，SQL Editor → 新建查询，Command + V 粘贴全文，点击 Run，等待 Success。

此脚本只更新公开成绩视图，带回已保存的通关方式，不修改成绩、积分、排名顺序或昵称，不清空任何表。

若以后需要在旧数据库首次安装 V107，请使用本包中已修正的 001 脚本，再依序运行 002、003；不要重建原始表。

### 3. 重新部署排行榜函数

函数与网页共用成绩解析模块。更新 SQL 后，仍需部署函数以保留返回的通关方式字段。

```bash
npx supabase@v2.stable functions deploy hku-leaderboard --project-ref ssxgdghqgykwtakoabpd --use-api
```

询问安装时输入 y。若提示尚未登录，再运行以下命令并按引导登录，然后重新执行部署命令：

```bash
npx supabase@v2.stable login
```

不需要更改现有 secrets、允许来源域名或排行榜地址。

### 4. 发布网页

GitHub Desktop：Summary 填 Update V109 leaderboard clear mode → Commit to main → Push origin。

等最新 Publish HKU Game 变绿后，打开 https://wenny06.github.io/hku-survival-simulator/ ，Command + Shift + R 刷新，再查看排行榜。

### 5. 核对

- 之前已提交的辅助成绩应显示“辅助通关”，不再出现“标准”。
- 个人前十也显示真实通关方式。
- 无辅助 + 地狱 Boss 显示“无辅助”“地狱DDL”；此前章节有辅助 + 地狱 Boss 显示“辅助通关”“地狱DDL”。
- 原来的 2.4 星 / 49 分等成绩保持不变，无需重新游玩。

## 验证及上线状态

912 项自动检查通过；TypeScript、生产构建通过；1664 条运行时素材 URL 已验证。
新增检查覆盖所有榜单展示位置、中英文、旧接口兼容、旧记录格式不变及服务端公开字段保留。新增 SQL 按原有视图结构编写，未在这里连接你的真实 Supabase 执行。

尚未推送到你的 GitHub，尚未部署到你的 Supabase。完成以上步骤后才会在线上生效。
