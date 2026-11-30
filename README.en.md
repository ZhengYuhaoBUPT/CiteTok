# CiteTok

[简体中文](./README.md) · [English](./README.en.md)

Watch a research paper on the way to class. Each short reel uses narration and an animated diagram to explain one decision in a paper. Swipe up for the next paper, tap the heart to like it, or bookmark it for later. Open the notes for a summary, a reading question and a link to the original paper.

**[Open CiteTok in English](https://zhengyuhaobupt.github.io/CiteTok/?lang=en)** · [打开中文版](https://zhengyuhaobupt.github.io/CiteTok/?lang=zh)

The first four reels explore how AI agents divide work. They cover InfraMind, Kimi K2.5, Avalon-M1 and *On Time, Within Budget*. Each runs for about 17–22 seconds. Tap play to watch them in sequence. Pause, mute or scrub with the controls beneath the captions. On a keyboard, use the up and down arrows to switch papers and the space bar to pause or play.

Use the language switch at the top to change the interface, narration, captions and notes. The reel keeps its place when you switch. On your first visit to the homepage, CiteTok checks your browser language. The links above open a specific language directly.

Your browser remembers your language, likes, bookmarks and last paper. Both language editions share the same library on that browser. Clearing the site's data removes these records.

## Run locally

Use a static server with HTTP Range support so the player can seek to the same point in either soundtrack. With Ruby and WEBrick installed, run this command from the repository directory.

```sh
ruby -run -e httpd -- --bind-address=127.0.0.1 --port=8000 .
```

Open the [local English preview](http://localhost:8000/?lang=en). GitHub Pages serves the live site from the root of the `main` branch.

## Add a reel

1. Add the paper, authors, source link, reading question and captions to `data.js`. Put Chinese text in the top-level fields and English text in the `en` object. Keep the cue arrays in the same order. Both use the `start` times in the Chinese cues, in seconds from the beginning of the video.
2. Add the vertical H.264/AAC videos and one JPG cover to `media/`. For example, `infra.mp4` carries the Chinese narration and `infra-en.mp4` carries the English narration. Both use the same timeline and `infra.jpg` cover.
3. Play both versions on a phone in portrait orientation. Check that the captions match the narration and switch languages midway through the reel.

## Media credits

The scripts, animations and covers were created for CiteTok. Each paper's notes link to the original from its authors or arXiv. Both narrations are synthesized locally with sherpa-onnx.

- The Chinese narration uses VITS AISHELL-3. [Voice model](https://huggingface.co/csukuangfj/vits-zh-aishell3) · [AISHELL-3 dataset](https://www.openslr.org/93/)
- The English narration uses Bryce Beattie's US English LJSpeech High voice. [Voice and license](https://brycebeattie.com/files/tts/) · [LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/)
