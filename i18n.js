(() => {
  "use strict";

  const strings = {
    zh: {
      pageTitle: "CiteTok · 论文短讲",
      description: "在 CiteTok 滑着看、听中英文论文短讲，收藏想深入阅读的论文。",
      skip: "跳至内容",
      tagline: "论文短讲",
      sections: "内容分类",
      feedTab: "发现",
      likedTab: "点赞",
      savedTab: "收藏",
      switchLanguage: "English · 切换为英语",
      otherLanguage: "English",
      reelNavigation: "短讲切换",
      position: "当前短讲序号",
      prev: "上一条",
      next: "下一条",
      playlist: "播放列表",
      feedLabel: "论文短讲，向上滑动切换",
      notes: "论文笔记",
      library: "我的论文",
      closeNotes: "关闭论文笔记",
      like: "喜欢",
      liked: "已喜欢",
      unlike: "取消喜欢",
      save: "收藏",
      saved: "已收藏",
      unsave: "取消收藏",
      details: "详情",
      play: "播放短讲",
      pause: "暂停",
      replay: "重新播放",
      mute: "静音",
      unmute: "开启声音",
      progress: "短讲进度",
      overview: "论文概要",
      question: "带着问题读",
      readPaper: "查看原论文",
      newWindow: "在新窗口打开",
      talk: "中文短讲",
      emptyLiked: "还没有喜欢的论文",
      emptySaved: "还没有收藏的论文",
      hintLiked: "在短讲旁点「喜欢」，就能在这里找到它。",
      hintSaved: "在短讲旁点「收藏」，就能在这里找到它。",
      discover: "去看短讲",
      storageError: "浏览器无法保存，本次选择会保留到页面关闭。",
      tapPlay: "点播放按钮，开始这篇短讲。",
      mediaError: "视频暂时无法播放，请检查网络后再试。",
      addedLike: "已喜欢",
      removedLike: "已取消喜欢",
      addedSave: "已收藏",
      removedSave: "已取消收藏"
    },
    en: {
      pageTitle: "CiteTok · Research reels",
      description: "Watch research papers explained in short English and Chinese reels. Save a paper to read later.",
      skip: "Skip to content",
      tagline: "Research reels",
      sections: "Browse papers",
      feedTab: "Feed",
      likedTab: "Liked",
      savedTab: "Saved",
      switchLanguage: "中文 · Switch to Simplified Chinese",
      otherLanguage: "中文",
      reelNavigation: "Reel navigation",
      position: "Current reel number",
      prev: "Previous reel",
      next: "Next reel",
      playlist: "Playlist",
      feedLabel: "Research reels. Swipe up for the next paper.",
      notes: "Paper notes",
      library: "My papers",
      closeNotes: "Close paper notes",
      like: "Like",
      liked: "Liked",
      unlike: "Unlike",
      save: "Save",
      saved: "Saved",
      unsave: "Remove from saved",
      details: "Notes",
      play: "Play reel",
      pause: "Pause",
      replay: "Replay",
      mute: "Mute",
      unmute: "Unmute",
      progress: "Playback position",
      overview: "In brief",
      question: "A question to take to the paper",
      readPaper: "Read the paper",
      newWindow: "opens in a new tab",
      talk: "English reel",
      emptyLiked: "No liked papers yet",
      emptySaved: "No saved papers yet",
      hintLiked: "Tap the heart on a reel to find it here.",
      hintSaved: "Tap the bookmark on a reel to save it for later.",
      discover: "Browse reels",
      storageError: "Your browser can only keep these choices until you close the page.",
      tapPlay: "Tap play to start this reel.",
      mediaError: "The video couldn’t play. Check your connection and try again.",
      addedLike: "Added to liked papers",
      removedLike: "Removed from liked papers",
      addedSave: "Paper saved",
      removedSave: "Removed from saved papers"
    }
  };

  function applyStatic(lang) {
    const text = strings[lang];
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = text.pageTitle;
    document.querySelector('meta[name="description"]').content = text.description;
    for (const element of document.querySelectorAll("[data-i18n]")) {
      element.textContent = text[element.dataset.i18n];
    }
    for (const element of document.querySelectorAll("[data-i18n-aria]")) {
      element.setAttribute("aria-label", text[element.dataset.i18nAria]);
    }
    for (const element of document.querySelectorAll("[data-i18n-title]")) {
      element.title = text[element.dataset.i18nTitle];
    }
    document.querySelector("#language-switch span").lang = lang === "zh" ? "en" : "zh-CN";
  }

  globalThis.CiteTokI18n = {strings, applyStatic};
})();
