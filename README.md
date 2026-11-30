# CiteTok

[简体中文](./README.md) · [English](./README.en.md)

在手机上刷论文。每条短讲用一段旁白和一幅动态图，讲清一篇论文里的一个决定。上下滑动换篇，点心形点赞，点书签收藏。点「详情」可以读摘要、带着一个问题打开原论文。

**[打开中文版](https://zhengyuhaobupt.github.io/CiteTok/?lang=zh)** · [Open in English](https://zhengyuhaobupt.github.io/CiteTok/?lang=en)

第一辑围绕多智能体如何分工，收录 InfraMind、Kimi K2.5、Avalon-M1 和 On Time, Within Budget。每条约 17–22 秒。点播放后会自动接着播下一条，暂停、拖动进度和静音均可在播放器底部操作。电脑也可以用上下方向键换篇、空格播放或暂停。

页首可以切换中文和 English。界面、旁白、字幕和阅读笔记会一起切换，当前短讲会从原来的位置继续。第一次从网站首页打开时，页面会参考浏览器的语言；上方的两个链接可以直接打开指定语言。

语言偏好、点赞、收藏和上次看的论文保存在当前浏览器里。两种语言共用一份收藏。清除浏览器中的网站数据会清除这些记录。

## 本地运行

在仓库目录用支持 HTTP Range 的静态服务器预览，这样切换配音时播放器能直接读取对应位置。例如使用 Ruby 和 WEBrick：

```sh
ruby -run -e httpd -- --bind-address=127.0.0.1 --port=8000 .
```

浏览器打开 [本地预览](http://localhost:8000)。GitHub Pages 从 `main` 分支的根目录发布。

## 添加论文短讲

1. 在 `data.js` 添加论文、作者、原文链接、阅读问题和字幕。中文写在顶层字段，英文写在 `en` 对象。两种语言的字幕一一对应，按顺序共用中文 `cues` 中的 `start` 时间（从视频开头算起的秒数）。
2. 在 `media/` 放入竖屏 H.264/AAC 视频和 JPG 封面。例如 `infra.mp4` 内含中文旁白，`infra-en.mp4` 内含英文旁白，两版使用同一时间线和同一张 `infra.jpg` 封面。
3. 在手机竖屏试播两种语言，检查字幕和旁白，并在视频中途切换一次。

## 素材

短讲脚本、动态图和封面为本项目制作。论文详情链接指向作者或 arXiv 的版本。两种旁白均用 sherpa-onnx 在本地合成。

- 中文使用 VITS AISHELL-3。[语音模型](https://huggingface.co/csukuangfj/vits-zh-aishell3) · [AISHELL-3 数据集](https://www.openslr.org/93/)
- 英文使用 Bryce Beattie 发布的美式英语 LJSpeech High 声音。[模型与授权说明](https://brycebeattie.com/files/tts/) · [LJ Speech 数据集](https://keithito.com/LJ-Speech-Dataset/)
