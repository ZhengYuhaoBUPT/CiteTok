<p align="center"><img src="./assets/icons/icon-192.png" width="52" height="52" alt=""></p>
<h1 align="center">CiteTok</h1>
<p align="center">Read a research paper on your commute, one phone screen at a time.</p>
<p align="center"><a href="./README.md">简体中文</a> · <strong>English</strong></p>
<p align="center"><strong><a href="https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en">Open the reader ↗</a></strong> &nbsp; · &nbsp; <a href="https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en#/read/avalon">Try Avalon-M1</a></p>

[![Avalon-M1 in the scrolling paper feed on the left and the full reader with a paper chat button on the right.](./docs/images/reader-en.png)](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en#/read/avalon)

## Find a paper worth slowing down for

Start with eleven guides in English and Chinese. Each paper fills the screen and its text scrolls at reading pace. Tap to pause, drag the progress bar to reread a passage, or swipe up for another paper. **Read article** opens the full guide with a table of contents and links to the relevant PDF pages.

The first five papers include longer editorial guides. For any of the other six, open **Read article → Generate long read** to expand the brief with your own DeepSeek key. You can start reading as the text arrives. The model draws on the brief and CiteTok’s page-referenced research notes. The completed guide is saved by paper and language for offline reading. Likes and bookmarks do not trigger this request. [Try Search-R1](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en#/read/search-r1)

| Paper | A question to follow |
| --- | --- |
| [PiLLM · EuroSys 2026](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en#/read/pillm) | How can a hundred requests need different numbers of GPUs? |
| [Avalon-M1](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en#/read/avalon) | A teammate catches a bug in an optical design. How does it learn from a reward given to the whole team? |
| [Speculative Decoding · ICML 2023](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en#/read/spec-decoding) | In a translation experiment, the larger draft model guesses correctly more often. Why does the smaller one finish faster? |

Search by paper, author, venue or topic. Tap the CiteTok icon to find your bookmarks, switch languages or add a paper. If you use reduced motion, the feed starts paused.

## Take it offline

| Device | Add CiteTok to your home screen |
| --- | --- |
| **iPhone** | Open the reader in Safari. Tap **Share → Add to Home Screen**, enable **Open as Web App** if offered, then tap **Add**. [Apple instructions](https://support.apple.com/guide/iphone/iphea86e5236/ios) |
| **Android** | Open the reader in Chrome. In the browser menu, choose **Install app** or **Add to Home screen**. [Chrome instructions](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en) |

Open the home-screen icon once while online. When the CiteTok menu says **Available offline**, you can switch to airplane mode and still read the starter guides, your saved articles and earlier conversations. Opening a publisher’s PDF takes a connection.

## Ask DeepSeek about what you’re reading

In **Read article → Ask about this paper**, try *“Which experiment supports that claim?”* Follow up in the same conversation, then close it to return to your place. Each time you send, DeepSeek receives your question, the material available in CiteTok for that paper, and recent turns. For an abstract-only paper, the abstract is the evidence. The last 20 exchanges per paper and language are available offline.

For a guide to another paper, choose **Add a paper**, paste its title and an excerpt, then select the language. A methods paragraph or results table gives the guide more to work with. **Save excerpt only** keeps the passage for later, even offline. On a recommended paper, **Generate guide** uses the author’s abstract.

**Your key and library.** Add your own key in **Reading preferences** or when you first ask a question. Your browser contacts DeepSeek directly and uses your API credit. The key lasts for the current page session by default. **Remember key on this device** stores it in plain text in this browser. You can remove it with **Forget key**. Articles, likes, bookmarks and chat history are stored in this browser’s site data and are erased if you clear it.

<details>
<summary><strong>How recommendations and optional advance reading work</strong></summary>

With three or fewer unseen papers left, CiteTok uses topic terms to look for English abstracts with DOIs and tries to bring the unread shelf back to six. Likes and bookmarks influence the topic mix. Opening an abstract uses no DeepSeek credit. [Crossref metadata](https://www.crossref.org/documentation/retrieve-metadata/rest-api/)

**Prepare guides on favorite topics** is off by default. Once enabled, liking or saving two different papers on a topic makes it eligible. While the reader is open and online, it can use your key for at most one automatic guide request per local day in this browser. Manual questions and guides are billed separately.

</details>

<details>
<summary><strong>Host your own copy or edit a guide</strong></summary>

CiteTok is a static site. Fork the repository and choose **Settings → Pages → Deploy from a branch → main → /(root)**, or serve the files from your own HTTPS host. Each reader supplies their own key. [GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

On Android, run `pkg install git python` in Termux first. With Git and Python 3 installed, the same three commands work on your computer or phone.

```sh
git clone https://github.com/ZhengYuhaoBUPT/CiteTok.git
cd CiteTok
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [localhost:8000](http://localhost:8000/) on the same device. Use HTTPS to install from another device’s server.

| To change | Start here |
| --- | --- |
| A guide, its translation or its PDF references | [Paper files](./content/papers/) · [Editorial guide](./content/README.md#english) |
| Which papers appear and in what order | [Paper index](./content/index.js) |
| Reading gestures, paper chat or styles | [App code](./src/) · [Styles](./assets/styles/) |
| Files packaged for offline reading | Bump `RELEASE` and add new files to `SHELL` in the [service worker](./sw.js). |

</details>
