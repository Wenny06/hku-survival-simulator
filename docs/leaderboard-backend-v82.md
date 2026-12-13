# 排行榜后端接入准备（V8.2）

当前游戏继续作为静态网站发布。排行榜页面、浏览器身份、个人前10条和联网客户端可以先运行；未配置后端地址时，全服榜显示等待联网，不会生成虚构玩家或把本机记录当成全服排名。

当前游戏前端由Sites发布，Supabase PostgreSQL保存全服成绩，Supabase Edge Function提供读写接口。用户已创建并部署自己的Supabase项目；生产接口为`https://ssxgdghqgykwtakoabpd.supabase.co/functions/v1/hku-leaderboard`。这个公开地址保存在`.env.production`，并作为站点构建变量配置；服务器密钥只由用户在Supabase后台管理。

## 已确定的数据规则

- 每个浏览器保存一个随机身份和一个昵称。服务器公开的是另一个随机玩家ID，不会公开浏览器身份或凭据。不使用硬件指纹、IP地址或邮箱。
- 第一次成功联网注册后，昵称绑定该身份。注册响应丢失时可以安全重试，服务器仍返回第一次绑定的昵称；不会增加第二个榜单身份。不同玩家的昵称按规范化后的大小写不敏感形式检查重名。
- “总排行榜”每个身份只展示一条最佳整局成绩，跨人物、技能、地图和Boss难度合并比较。先比总星级，再比总分。相同星级和分数并列名次，并按较早完成时间优先展示（例如1、1、3）。
- 刷新个人最佳后，服务器在同一数据库事务内替换原榜单记录；低于或等于当前最佳的结果不会覆盖它。重复发送同一局不会重复上榜，同一局ID不能被改写成另一份成绩。
- “个人排行榜”从本浏览器已有的完整游玩记录中选出前10条，不与其他玩家比较。它不依赖服务器响应，现有完整成绩卡仍然保留。
- 按各关最终成功通关的那次判定：实际以辅助或跳过通关的整局不计入两个排行榜；辅助失败后重来并以原难度过关仍可计入。单章练习、独立小游戏也不作为整局成绩提交。
- 旧版完整存档如果没有保存技能，使用`skillId: null`并显示“旧版未记录”，不猜测当时的装备。旧版仅保存的汇总数据不能还原成10份真实游玩记录。

浏览器身份不是物理设备认证：更换浏览器、清除网站数据或迁移域名后，本地身份可能改变。要实现跨设备恢复和严格的一人一号，需要以后增加账号登录或恢复码。

## 以后需要的配置

| 配置 | 放置位置 | 用途 |
| --- | --- | --- |
| Supabase项目 | 用户自己的Supabase账户 | 提供PostgreSQL和Edge Function |
| `LEADERBOARD_SERVER_SECRET_KEY` | 仅Supabase函数的秘密环境变量 | 调用受保护的数据库RPC；不能放入前端或公开GitHub文件 |
| `LEADERBOARD_ALLOWED_ORIGINS` | Supabase函数环境变量 | 允许访问的网页来源，使用逗号分隔的完整origin，不写路径 |
| `VITE_LEADERBOARD_API_URL` | 前端构建环境 | 公开的函数地址，末尾为`/functions/v1/hku-leaderboard` |

前端无需保存Supabase管理员密钥，也无需直接访问数据库表。浏览器请求使用本机生成的随机凭据；数据库只保存其SHA-256摘要。所有表都启用了RLS，普通匿名或登录客户端没有直接表权限或RPC执行权限。

## 接入步骤

1. 在自己的Supabase账户创建一个项目，保存项目ref。用户当前已完成；下列步骤保留供以后新建项目时参考。
2. 从完整代码仓库根目录工作，保留`src/game/leaderboard-contract-v82.ts`。Edge Function与前端共用这个纯协议模块，避免两边的分数规则不同。
3. 用Supabase CLI登录并连接项目，然后应用已准备的迁移：

   ```sh
   npx supabase@v2.stable login
   npx supabase@v2.stable link --project-ref YOUR_PROJECT_REF
   npx supabase@v2.stable db push
   ```

   也可在Supabase Dashboard的SQL Editor按文件顺序运行`supabase/migrations/202612130001_hku_leaderboard.sql`和`supabase/migrations/202612130002_hku_leaderboard_hell_bonus.sql`。已完成第一条迁移的项目只需追加第二条。两条部署路线选一条；不要把已应用的迁移再手动重复执行。

4. 复制`supabase/functions/hku-leaderboard/.env.example`为同目录的`.env`，在本地填入服务器秘密密钥和允许的网页来源，然后运行：

   ```sh
   npx supabase@v2.stable secrets set --env-file supabase/functions/hku-leaderboard/.env
   npx supabase@v2.stable functions deploy hku-leaderboard --use-api
   ```

   `.env`已被`supabase/.gitignore`排除。仅填写占位模板不会接通服务。推荐使用当前的`sb_secret_…`服务器密钥；函数保留平台提供的旧`SUPABASE_SERVICE_ROLE_KEY`作为兼容后备。不要把任何服务器密钥填入`VITE_`变量。

5. `LEADERBOARD_ALLOWED_ORIGINS`可同时允许当前网站和未来GitHub Pages来源，例如：

   ```text
   https://hku-survival-simulator-7025a.yyy26666.chatgpt.site,https://YOUR-USER.github.io
   ```

   这里只写origin，不包含GitHub仓库路径。开发预览来源需要单独加入；不要使用通配符。`supabase/config.toml`对本函数关闭了Supabase账号JWT检查，因为它采用自己的随机浏览器凭据；写接口仍然会验证凭据和数据库摘要。

6. 在前端的构建环境中设置：

   ```text
   VITE_LEADERBOARD_API_URL=https://YOUR_PROJECT_REF.supabase.co/functions/v1/hku-leaderboard
   ```

   重新构建并发布游戏。只配置这个公开接口地址，不需要把数据库密钥放进网页。今后迁移到GitHub Pages时，仍可使用同一个接口和数据库，但浏览器本地数据属于不同的网站origin，需另外处理已有玩家身份迁移。

7. 用两个独立浏览器测试：创建两个昵称，分别完成有效整局，确认全服每人一条；刷新其中一人的最佳，确认原记录被替换；测试个人前10条、重复上传、辅助/跳过不上榜和断网重试。生产数据库不要灌入演示玩家。

## 接口协议

统一响应版本为`version: 1`。前端和函数共享`src/game/leaderboard-contract-v82.ts`的类型及验证器。

| 方法与路径 | 身份验证 | 作用 |
| --- | --- | --- |
| `POST /players` | 正文中的首次浏览器身份和随机凭据 | 创建或恢复该身份唯一的昵称绑定 |
| `GET /global?offset=0&limit=25` | 无账号要求；浏览器来源需允许 | 分页读取所有玩家的最佳记录，单页最多100人 |
| `GET /me` | `X-Device-Id`及`Authorization: Bearer …` | 查询自己当前的全服排名和最佳记录 |
| `POST /best` | 同上 | 提交真实整局快照，服务器只提升当前最佳 |

`/players`返回`{version:1, player:{playerId,nickname}}`。`/global`返回`{version:1,entries,offset,limit,total,hasMore,updatedAt}`。`/me`返回`{version:1,entry}`，无有效记录时为`null`。`/best`返回`{version:1,accepted:true,improved,entry}`。

每条公开记录包含名次、昵称、公开玩家ID和一个成绩摘要：局ID、人物ID、技能ID或`null`、校区、Boss难度、总星级、总分、完成时间、游戏版本。不包含浏览器凭据，也不包含玩家的其他历史成绩卡。

错误使用`{version:1,error:"错误代码"}`。重名和局ID冲突返回409，错误身份返回401，新写入过密返回429（同一局重试不受这个限制），非法成绩返回400，数据库暂不可用返回503。每个身份的新局写入最多每秒一次。

## 验分与实际验证范围

服务器重新核对五关最终通关的那次均为标准完成、没有以辅助或跳过通关、人物/技能ID、数值范围、未来时间，以及五关平均值和难度加成。完整通关地狱Boss后，总星级加0.3、总分加6，上限仍为5星和100分；前端与服务器共用同一计算函数。不能直接把前端给出的总分写进榜单。记录ID不可修改，提交和最佳替换是原子操作。

这些是提交数据校验，不是完整的游戏回放验真。游戏本体在浏览器运行，熟悉开发工具的人仍可能伪造一整套看起来合法的输入。如以后要用于奖品或强竞争，应再加入服务器验证的整局会话或操作回放；当前没有把基础校验描述为完全防作弊。

已运行的验证：真实`Request`/`Response`边界测试、昵称规范化、摘要认证、跨角色最佳替换、重复上传、局ID不可修改、全服分页与并列名次、辅助/跳过排除、来源限制、请求大小、错误脱敏以及服务器密钥请求头；处理器严格TypeScript检查通过。数据库迁移的权限设置经过静态检查。2026-12-14已对用户部署的真实接口完成只读与拒绝路径检查：游戏生产来源读取总榜返回200，预检返回204并允许身份请求头，无效昵称注册正文返回400，缺少身份的成绩提交返回401。成功注册与有效成绩写入须由真实玩家选择昵称并完成真实游戏后验证，检查过程中不向正式榜单写入测试玩家或成绩。

官方参考：

- [GitHub Pages建站及静态文件发布](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [Supabase API密钥](https://supabase.com/docs/guides/getting-started/api-keys)
- [Supabase数据保护](https://supabase.com/docs/guides/database/secure-data)
- [Supabase Edge Function入门](https://supabase.com/docs/guides/functions/quickstart)
- [函数配置](https://supabase.com/docs/guides/functions/function-configuration)
- [浏览器跨域调用](https://supabase.com/docs/guides/functions/cors)
