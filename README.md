<p align="center"><img src="./assets/icons/icon-192.png" alt="" width="52" height="52"></p>
<h1 align="center">CiteTok</h1>
<p align="center">在通勤路上读论文。上滑换一篇，轻点暂停，读到关键实验时可以直接翻到原文那一页。</p>
<p align="center"><strong>简体中文</strong> · <a href="./README.en.md" lang="en">English</a></p>
<p align="center"><strong><a href="https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh">打开阅读器 ↗</a></strong>　·　<a href="https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh#/read/avalon">试读 Avalon-M1</a></p>

[![左侧在文字流中浏览 Avalon-M1，右侧的精读页显示附录 E 的原文页码和「问这篇论文」入口。](./docs/images/reader-zh.png)](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh#/read/avalon)

## 先挑一篇读

CiteTok 内置 11 篇中英双语导读。每篇从一个具体问题讲起，读到图、表或公式，点小节末尾的页码就能核对原论文。第一次打开就能读，DeepSeek 按需配置。

| 如果你好奇…… | 从这里开始 |
| --- | --- |
| 进来的请求数一样，为什么需要的 GPU 数会变？ | [PiLLM · EuroSys 2026](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh#/read/pillm) |
| 团队只拿到一个分数，负责查错的 Agent 怎么学会复核？ | [Avalon-M1 · 多智能体强化学习](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh#/read/avalon) |
| 为什么草稿模型猜得更准，翻译反而更慢？ | [Speculative Decoding · ICML 2023](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh#/read/spec-decoding) |

**单手阅读。** 一屏显示一篇，文字会缓缓向上滚动。轻点正文可暂停，拖底部进度条可回看，上下滑动可换篇。点「阅读文章」能按目录跳读。开启系统的「减少动态效果」后，文字默认暂停。

**想再读深一点？** 前五篇已有编辑写好的长导读。后六篇从简读开始，在「阅读文章」里点「生成长版」，就能用自己的 DeepSeek Key 边生成边读。讲解依据本篇的简读和带页码的原文笔记。完整长版会按论文和语言存到当前浏览器，下次离线也能打开；喜欢或收藏一篇内置论文都不会触发长版生成。[试读 Search-R1](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh#/read/search-r1)

**留给下次。** 点书签收藏，点心形标记喜欢。手机左上角的 CiteTok 图标可以打开书架、切换语言或添加自己的论文。顶部搜索支持论文名、作者、会议和主题。

## 装到手机，离线带走

| 手机 | 安装 |
| --- | --- |
| iPhone | 用 Safari 打开阅读器，点「共享 → 添加到主屏幕」。若看到「作为网页 App 打开」，开启后点「添加」。[Apple 指南](https://support.apple.com/zh-cn/guide/iphone/iphea86e5236/ios) |
| Android | 用 Chrome 打开阅读器，在菜单中选择「安装应用」或「添加到主屏幕」，按提示完成安装。[Chrome 指南](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=zh-Hans) |

安装后，从主屏幕**联网打开一次**。点左上角 CiteTok 图标，看到「可离线阅读」，就可以在飞行模式下读导读、查看已有问答、点赞和收藏。打开外部原论文、发现新论文或发起新的 DeepSeek 请求时需要网络。

## 边读边问 DeepSeek

点「阅读文章 → 问这篇论文」。比如读投机解码时可以先问 **“表 2 里哪种草稿模型更快？”**，再追问 **“两组的接受率呢？”**。配置自己的 API Key 后，点「发送」才会发出问题。DeepSeek 收到的是这篇论文在本机已有的摘要、导读或原文节选，以及近期对话。若只收录了摘要，问答也以这份摘要为据。

如果想读**自己的论文**，点「添加论文」，粘贴标题和摘要、方法段或结果表。可以先把节选存在手机上，或选择语言生成导读。小节附有匹配的原文短句时，点「对照所贴原文」就能回看依据。

<details>
<summary><strong>推荐怎么来，哪些操作会使用 API 额度？</strong></summary>

未浏览的论文剩 3 篇或更少时，CiteTok 会按兴趣向 Crossref 检索有 DOI 和英文摘要的论文，尝试补到 6 篇。点赞和收藏会影响选题，也会留出探索其他主题的位置。看作者摘要、搜索和收藏都可以直接使用。新推荐可以按需生成导读。[Crossref 元数据说明](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)

生成导读和发送问题会从浏览器直接请求 DeepSeek，费用计入你的 API 账户。自动预读默认关闭。在「阅读偏好」开启后，若你已喜欢或收藏同一主题的两篇不同论文，应用在前台联网且有可用密钥时，可以为高兴趣主题预读，每个浏览器每天最多自动请求一次。

密钥默认只在当前页面的内存中，选择「在此设备记住密钥」会把它明文保存在浏览器里，可随时清除。文章、点赞、收藏和问答也保存在本机。每篇论文按语言各保留最近 20 轮问答，清除站点数据会删除这些记录。同一来源的网页共享浏览器存储，请在自己信任的部署上使用密钥。

</details>

## 部署自己的 CiteTok

这是一个静态站点。Fork 仓库，在 **Settings → Pages** 选择 **Deploy from a branch**，指定 **main / (root)**，保存后用手机打开生成的网址即可。[GitHub Pages 部署说明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

<details>
<summary><strong>在电脑或 Android 本机运行</strong></summary>

电脑需要 Git 和 Python 3。Android 可在 Termux 先运行 `pkg install git python`。接着在终端运行以下命令。

```sh
git clone https://github.com/ZhengYuhaoBUPT/CiteTok.git
cd CiteTok
python3 -m http.server 8000 --bind 127.0.0.1
```

在同一台设备的浏览器打开 <http://localhost:8000/>。若要从手机访问另一台设备上的部署，请使用 HTTPS，以启用离线缓存。

</details>

<details>
<summary><strong>添加导读或修改阅读器</strong></summary>

- **导读内容**放在 [content/papers/](./content/papers/)，每篇一个文件，包含中英文正文与原文定位。收录新文章时更新[文章索引](./content/index.js)。[导读编写指南](./content/README.md)
- **交互与样式**分别在 [src/](./src/) 和 [assets/](./assets/)。更新离线资源时，递增 [sw.js](./sw.js) 的 `RELEASE`，并将新文件加入 `SHELL`。
- **分享指定论文**可使用 `open.html?lang=zh#/read/论文ID`。联网打开时会先检查应用更新，再进入该篇导读。

</details>
