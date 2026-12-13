# Who Am I? IP card sources — revision 3

Prepared 12 December 2026 (Hong Kong) for the user's requested image-based silhouette quiz. These are downloaded character pictures, not generated substitute drawings. Runtime uses only the local card PNGs and JSON; it does not request websites or online image APIs.

## Runtime contract

- `public/assets/v3/ip/manifest.json` is an array of 12 rows.
- Each row exposes `id`, `names: {en, zh}`, `category: {en, zh}`, `silhouetteUrl`, `revealUrl`, `width: 320`, `height: 400`, source URL/page/file/hash, crop and processing details.
- The silhouette and reveal share exactly the same placement and foreground mask, with a 4:5 canvas. Transparent margins are deliberate. The game can give the card its own background and outline.
- No answer name, source label, watermark or letter is rendered inside the runtime card. Category and choices belong to the live interface.

| ID | Character | General hint | Original provider / source |
| --- | --- | --- | --- |
| `labubu` | Labubu / 拉布布 | Designer toys / 潮玩 | POP MART official Flip With Me product image |
| `cinnamoroll` | Cinnamoroll / 大耳狗 | Sanrio / 三丽鸥 | Sanrio Japan character page |
| `kuromi` | Kuromi / 酷洛米 | Sanrio / 三丽鸥 | Sanrio Japan character page |
| `hello-kitty` | Hello Kitty / 凯蒂猫 | Sanrio / 三丽鸥 | Sanrio Japan character page |
| `pompompurin` | Pompompurin / 布丁狗 | Sanrio / 三丽鸥 | Sanrio Japan character page |
| `my-melody` | My Melody / 美乐蒂 | Sanrio / 三丽鸥 | Sanrio Japan character page |
| `pikachu` | Pikachu / 皮卡丘 | Pokémon / 宝可梦 | Pokémon official Pokédex image |
| `pooh` | Winnie the Pooh / 维尼熊 | Disney / 迪士尼 | PNGimg third-party transparent image |
| `spider-man` | Spider-Man / 蜘蛛侠 | Marvel / 漫威 | PNGimg third-party transparent image; original hanging pose retained |
| `stitch` | Stitch / 史迪仔 | Disney / 迪士尼 | PNGimg third-party transparent image |
| `milk-frog` | Milk Frog (Naiwa) / 奶蛙 | Internet memes / 网络热梗 | naiwa.meme actual pixel meme sticker |
| `capylulu` | CapyLulu / 水豚噜噜 | Internet memes / 网络热梗 | @Capy_LuLu publicly served profile image; identity cross-checked against CLE licensing-exhibition IP directory |

`docs/ip-sources-v3.json` and the runtime manifest contain the full exact source URLs and SHA-256 hashes. Original selected downloaded bytes are in `public/assets/v3/ip/sources/`.

## Processing

`scripts/prepare_ip_v3.py` is reproducible with Python, Pillow and NumPy. Ten images retain their original actual alpha; the Labubu product photo removes edge-connected near-white background while keeping internal pale clothing/face pixels. CapyLulu uses a yellow/orange foreground segmentation with bounded face/body regions to reject grass and sky, followed by hole filling; it is a mechanical cutout of the downloaded image. No new character anatomy is painted. The small Milk Frog source is enlarged with nearest-neighbor sampling; other sources use high-quality containment scaling.

The contained foreground is at most 272 × 334 pixels and has a shared bottom baseline at y=366. Silhouettes replace foreground RGB with black using the real foreground alpha rather than turning the full source rectangle black. All 24 exported images are 320 × 400.

`public/assets/v3/ip/contact-proof.webp` shows every silhouette/reveal pair for inspection. The proof includes answer labels for development review only; runtime card PNGs have no labels.

## Identity and freshness checks

The official 2026 Sanrio ranking release was retrieved and places Pompompurin, Cinnamoroll, Kuromi and Hello Kitty among the leading characters. POP MART's current official The Monsters pages were retrieved. Recent 读特/南方网 reporting and the dedicated meme catalog distinguish 奶蛙 from the original 奶龙; the actual 奶蛙 sticker is used rather than silently relabeling 奶龙. The CLE/IP365 directory explicitly identifies 水豚噜噜 as the orange-topped capybara character. Exact identity reference links are in the source JSON.

The set mixes current memes/toy IPs with recognizable established Disney/Marvel/Pokémon characters; it is not a claim that every character is a new December 2026 trend.

## Rights and limitations

Character names and artwork remain the property of their respective owners. A download URL or an official brand page is not a redistribution license. No license for this particular game use was independently verified. Source status is recorded rather than described as royalty-free or public domain. Cards retain the source art, including a photographed Labubu toy and a cropped/hanging Spider-Man pose; they are quiz illustrations, not a unified newly drawn pixel character cast.

## Checks performed

All 12 source files decoded. All 24 runtime PNGs are 320 × 400 with meaningful foreground alpha and transparent margins. Both proof iterations were inspected visually; unrelated background/floor pieces were reduced in the CapyLulu mask, and the tiny Milk Frog foreground was enlarged to the same containment size as other cards. This confirms asset shape/placement, not game choice logic.
