# CiteTok

[简体中文](./README.md) · [English](./README.en.md)

首页一屏一篇论文。打开后，当前论文的正文会缓缓向上移动。轻点正文可暂停或继续，拖动底部进度条可回看前一段。上滑换下一篇，下滑回上一篇。想按目录读，可点底部的「阅读文章」。首次提供 10 篇带发表来源、主题和原文定位的双语导读，首次联网加载后可离线读。

**[打开中文阅读器](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh)** · [Open in English](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en)

顶部可搜索论文、作者、会议或主题，例如 ICML、Agent RL。点手机左上角的 CiteTok 图标可查看喜欢和收藏、添加论文、切换语言或打开「阅读偏好」。启用系统「减少动态效果」时，正文默认暂停。

## 新论文如何补进来

联网阅读时，未浏览的论文剩 3 篇或更少，应用会向 Crossref 检索有作者摘要和 DOI 的论文，尝试补到 6 篇。点赞和收藏影响主题排序，同时保留探索其他主题的位置。网络恢复后会继续尝试补充。新论文先显示出处、标签和原始摘要，滑动浏览和收藏都可以免费使用。[Crossref 元数据说明](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)

在「阅读偏好」填入自己的 DeepSeek 密钥，点某篇的「生成导读」即可用当前界面语言解读作者摘要。生成结果保存在本机；同一次生成还可以给出后续检索词，用来查找有 DOI 的相关论文。开启「提前生成高兴趣主题的导读」后，喜欢或收藏同一主题下两篇不同论文才会触发预读。应用在前台、联网且有可用密钥时，每台设备的这个浏览器每天最多自动发起一次请求；手动生成单独计费。默认关闭预读。

## 安装到手机

- **iPhone** 用 Safari 打开阅读器，点“分享” → “添加到主屏幕”。若看到“作为网页 App 打开”，将它开启，再点“添加”。[Apple 操作说明](https://support.apple.com/guide/iphone/iphea86e5236/ios)
- **Android** 用 Chrome 打开阅读器，从菜单的“安装应用”或“添加到主屏幕”完成安装。[Chrome 操作说明](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=zh-Hans)

装好后，**在有网时从主屏幕图标打开一次**，点左上角 CiteTok 图标，等菜单显示“可离线阅读”。之后即使打开飞行模式并重新启动，仍然可以读内置与已生成的文章、点赞和收藏。原论文链接需要网络。

## 用自己的 DeepSeek 生成导读

在应用里新建文章，填入自己的 DeepSeek API Key、论文标题，粘贴摘要或想读的原文片段，然后选好语言并生成。导读以选定语言保存在手机上。出门前可先生成几篇，路上离线读。想直接读原文时，可选保存原文，离线也能操作，不需要密钥。恢复联网后，从该文章底部点“用这段原文生成导读”，即可沿用之前的节选。

读到疑问时，点「阅读文章」→「问这篇论文」。每次发送时，应用把你的问题、这篇论文在本机已有的阅读材料和近期问答直接交给 DeepSeek，使用你自己的 API 额度。只有摘要时，回答以摘要为依据。问答不会自动下载链接中的 PDF。当前浏览器为每篇论文分别保留最近 20 轮中文问答和 20 轮英文问答，断网时也可以回看。

生成时由手机直接请求 DeepSeek 官方 API。请求会带上密钥和你提交的论文文本，按你的 DeepSeek 账户计费。选填的原文链接只存在本机。默认情况下，密钥只在当前页面的内存中；勾选记住后才会以明文存入浏览器，可随时点忘记密钥清除。文章、点赞和收藏保存在当前浏览器或已安装应用的网站数据中；清除网站数据会将它们移除。CiteTok 没有账户或同步服务。请在自己管理或信任的站点使用密钥，同一来源（协议、域名、端口）的页面共享浏览器站点存储。

## 部署自己的副本

仓库是一个静态网站。下载或 fork 后，可将仓库根目录的静态文件部署到自己的 HTTPS 站点。若用 GitHub Pages，打开仓库 **Settings → Pages → Deploy from a branch**，选择 **main** 和 **/(root)**。部署完成后，用手机打开自己的网址，按上方步骤安装。整个过程不用安装后端或填写服务器密钥。[GitHub Pages 设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

若希望从 **Android 手机本机** 提供应用，可在 Termux 运行：

```sh
pkg install git python
git clone https://github.com/ZhengYuhaoBUPT/CiteTok.git
cd CiteTok
python -m http.server 8000 --bind 127.0.0.1
```

在同一部手机的 Chrome 打开 <http://localhost:8000/> 并安装。电脑预览时也可以在仓库目录运行最后一条命令。手机访问另一台设备时请使用 HTTPS；Service Worker 的 HTTP 例外仅限本机回环地址。

## 从哪里改

| 想改什么 | 位置 |
| --- | --- |
| 某篇论文的双语预览、精读正文或原文页码 | [content/papers/](./content/papers/)（每篇一个文件） |
| 论文顺序、收录新文章 | [content/index.js](./content/index.js) |
| 阅读交互、个人文章存储、DeepSeek 导读 | [src/](./src/) |
| 页面样式和安装图标 | [assets/](./assets/) |

内置导读的关键比较可以点到原论文相应页。自己生成导读时，可以一起粘贴方法段和结果表；有匹配的依据时，在小节末尾点“对照所贴原文”即可回看。编辑内置论文时可参考[精读编写指南](./content/README.md)。

`index.html`、`manifest.webmanifest` 和 `sw.js` 位于根目录。更新应用资源后递增 `sw.js` 中的 `RELEASE`，新文件也要加入 `SHELL`。分享精读可用 [Avalon-M1 的链接](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh#/read/avalon) 作例子：`open.html` 联网时先检查新版，再进入指定文章。手机上的收藏和个人导读会保留。
