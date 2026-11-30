# CiteTok

在手机上刷论文。每条短讲用一段中文旁白和一幅动态图，讲清一篇论文里的一个决定。上下滑动换篇，点心形点赞，点书签收藏。点「详情」可以读摘要、带着一个问题打开原论文。

**[打开 CiteTok](https://zhengyuhaobupt.github.io/CiteTok/)**

第一辑围绕多智能体如何分工，收录 InfraMind、Kimi K2.5、Avalon-M1 和 On Time, Within Budget。每条约 17–22 秒。点播放后会自动接着播下一条，暂停、拖动进度和静音均可在播放器底部操作。电脑也可以用上下方向键换篇、空格播放或暂停。

点赞、收藏和上次阅读位置保存在当前浏览器的本地存储。清除网站数据会清除记录。网站没有登录步骤。

## 本地运行

在仓库目录启动一个静态文件服务器：

```sh
python3 -m http.server 8000
```

浏览器打开 [本地预览](http://localhost:8000)。GitHub Pages 从 `main` 分支的根目录发布。

## 添加论文短讲

1. 在 `data.js` 添加论文、作者、原文链接、阅读问题和字幕。每个字幕片段的 `start` 是相对成片开头的秒数。
2. 把同名的竖屏 H.264/AAC 视频和 JPG 封面存入 `media/`。例如 `id: "infra"` 对应 `media/infra.mp4` 和 `media/infra.jpg`。
3. 在手机竖屏检查字幕与旁白是否同步，试播完成后再发布。

## 素材

短讲脚本、动态图和封面为本项目制作。中文语音用 sherpa-onnx 与 VITS AISHELL-3 在本地合成。论文详情链接指向作者或 arXiv 的版本。[语音模型](https://huggingface.co/csukuangfj/vits-zh-aishell3) · [AISHELL-3 数据集](https://www.openslr.org/93/)
