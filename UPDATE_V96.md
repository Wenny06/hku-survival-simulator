# V96 游戏增量更新

适用：此前发布的 hku-github-project-v91 / hku-github-light-v91 源码。

本包包含29个改动或新增的代码/测试文件。请合并到原有游戏仓库；不是完整项目。
无需更新Supabase、图片、音频文件或GitHub Pages设置。

包含：首次必填昵称并自动同步合规整局最佳；商店提示分别已读；暂停按钮Esc和内嵌双竖线；双校区成就记录恢复；主动定时技能6秒冷却及就绪发光和提示音。蚁人和意大利炮保留无冷却。

## Mac 更新

1. 解压到下载目录，得到 hku-update-v96 文件夹。内部应直接看到src和tests。
2. GitHub Desktop选择hku-survival-simulator仓库和main分支，Fetch origin，需要时Pull origin。
3. 使用Repository→Open in Terminal，或Control加反引号打开此仓库的终端。
4. 输入pwd并回车，确认当前目录最后是/hku-survival-simulator。
5. 执行：

   ditto "$HOME/Downloads/hku-update-v96" .

   如果更新包存放在别处，将源路径改为实际解压目录。末尾的点代表当前游戏仓库。
   ditto会合并目录、替换同名文件并保留未包含的其它文件。
6. 回GitHub Desktop检查30个更改（29个代码/测试文件加本说明）。应没有大量删除文件。
7. Summary填入“Update nickname entry, achievements and skill cooldown”，Commit to main，Push origin。
8. 在GitHub仓库Actions等待Publish HKU Game绿色勾。
9. 打开原游戏网址，Command+Shift+R强制刷新。

若浏览器此前已经绑定昵称，不会重复弹窗。可用无痕窗口测试首次昵称，但需要连接Supabase登记；正式版没有预览工具条、测试玩家或假成绩。
冷却提示在技能效果结束后6秒触发，不会因暂停恢复重复播放。
旧存档的双校区恢复以同一网站保存的完整游玩记录为依据，不会从其它域名自动搬迁存档。

验证：861项测试通过，TypeScript与生产构建通过，1,664个资源URL检查通过。
