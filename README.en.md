# CiteTok

[简体中文](./README.md) · [English](./README.en.md)

Open directly into a full-screen text post. Swipe up for the next paper or down for the previous one. Tap the heart to like, the star to save, or **Read full article** for the method and evidence. The first four articles cover InfraMind, Kimi K2.5, Avalon-M1 and *On Time, Within Budget*, with English and Chinese editions and links to the original papers.

**[Open the English reader](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en)** · [打开中文版](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=zh)

Search for papers, authors or topics at the top. Open the CiteTok icon on mobile to switch languages. On desktop, scroll or use the up and down arrow keys to move through papers.

## Install on your phone

- **iPhone.** Open the reader in Safari. Choose **Share → Add to Home Screen**. Enable **Open as Web App** if offered and tap **Add**. [Apple instructions](https://support.apple.com/guide/iphone/iphea86e5236/ios)
- **Android.** Open the reader in Chrome and install from the browser menu. Depending on the version, look for **Install app**, **Install and create shortcut**, or **Add to Home screen**. [Chrome instructions](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en)

After installation, **open the home screen icon once while online** and tap the CiteTok icon in the top left and wait for the menu to show **Available offline**. You can then reopen it in airplane mode, read built-in and previously generated articles, and use likes and bookmarks. Opening an original paper requires a connection.

## Generate a reading guide with DeepSeek

Create an article in the app, enter your own DeepSeek API key and the paper title, paste the abstract or a passage, then choose a language and generate the guide. The guide is saved on your phone in the selected language. Prepare several before your commute to read them offline. You can also save the pasted source as an article, even offline and without a key.

Your phone sends your API key and submitted paper text directly to the official DeepSeek API when you generate a guide. Usage is billed to your DeepSeek account. The optional source URL stays on your phone. The key stays in memory for the current page by default. Choosing to remember it saves it in plain text in browser storage; use the forget-key control to clear it. Articles, likes and bookmarks stay in the site data of the current browser or installed app. Clearing that data removes them. CiteTok has no accounts or sync service. Use a deployment you control or trust. Pages with the same origin (scheme, hostname and port) share browser storage.

From a saved excerpt, choose **Generate a guide from this excerpt** to reuse the text when you are back online.

## Host your own copy

Download or fork the repository and serve its static files on your own HTTPS site. For GitHub Pages, choose **Settings → Pages → Deploy from a branch**, then **main** and **/(root)**. Open your deployment URL on your phone and follow the installation steps above. You can deploy the app without a backend, a build step or a server-side API key. [GitHub Pages settings](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

To serve the app **on an Android phone itself**, run these commands in Termux:

```sh
pkg install git python
git clone https://github.com/ZhengYuhaoBUPT/CiteTok.git
cd CiteTok
python -m http.server 8000 --bind 127.0.0.1
```

Visit <http://localhost:8000/> in Chrome on the same phone and install it. For desktop preview, the final command also works from the repository directory. Use HTTPS when accessing another device's server. Browsers allow service workers over plain HTTP only on loopback addresses such as localhost.

## Where to make changes

| Change | Location |
| --- | --- |
| Bilingual previews, full guides and PDF page references | [content/papers/](./content/papers/), one file per paper |
| Order of the feed and new entries | [content/index.js](./content/index.js) |
| Reading interactions, local storage and DeepSeek generation | [src/](./src/) |
| Stylesheets and app icons | [assets/](./assets/) |

Each section of a built-in guide links to the relevant PDF page. To generate a detailed guide of your own, include methods or results in the excerpt. Where a matching passage is available, choose **Compare with the excerpt** to read it beside the explanation. See the [editorial guide](./content/README.md#english) to add a paper.

The HTML entry point, web manifest and service worker live at the root. Bump `RELEASE` in `sw.js` when changing application resources and add new offline files to `SHELL`. To share a guide, follow the [Avalon-M1 example](https://zhengyuhaobupt.github.io/CiteTok/open.html?lang=en#/read/avalon). The `open.html` link checks for an updated edition when online and opens the requested article. Saved papers and personal notes stay on the device.
