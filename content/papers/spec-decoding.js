export default {
  "id": "spec-decoding",
  "kind": "spec-decoding",
  "longReadEvidence": [
    {"page": 3, "locator": "Algorithm 1 · First rejected token", "note": "At the first rejection the verifier discards later draft guesses and samples a replacement from the normalized positive part of target probability minus draft probability. If every guess is accepted, the target distribution already computed for the next position provides one additional token."},
    {"page": 3, "locator": "Equation 1 · Tokens per target call", "note": "Under the simplifying assumption of independent, identically distributed acceptance rates with mean alpha, the expected tokens produced in one call are 1 + alpha + ... + alpha^gamma. This counts tokens per target call. Wall-clock speed also depends on the drafting and verification costs."}
  ],
  "year": 2023,
  "paperTitle": "Fast Inference from Transformers via Speculative Decoding",
  "shortName": "Speculative Decoding",
  "venue": "ICML",
  "tags": [
    "LLM Inference",
    "Speculative Decoding"
  ],
  "source": "https://proceedings.mlr.press/v202/leviathan23a.html",
  "pdf": "https://proceedings.mlr.press/v202/leviathan23a/leviathan23a.pdf",
  "zh": {
    "title": "小模型起草，大模型怎样保留最后决定权？",
    "subtitle": "投机解码把多个猜测合成一次验证，省下大模型重复运行的时间。",
    "authors": "Yaniv Leviathan 等",
    "topic": "推理加速",
    "preview": [
      "大模型逐词输出，每一步都得再跑一次。若接下来几个词很好猜，能一起验证吗？",
      "同一项翻译测试里，小草稿模型比接受率更高的中型草稿模型还快。答案要看两张账：猜中多少，以及每次猜测耗时多少。"
    ],
    "sections": [
      {
        "heading": "一次向前看七个词",
        "paragraphs": [
          "生成句子时，大模型要先输出一个词元，才能确定下一个位置的输入。一台便宜的小模型可以先写一串候选；有了这份草稿，大模型就能在同一次前向计算中检查草稿路径上的多个位置。只要前缀继续被接受，先前要串行等待的几步便能一次完成。",
          "如果第三个位置不被接受，第四个候选依赖的上下文已经失效，后面那段草稿要丢掉。向前看得更远，既增加省时间的机会，也可能增加白做的工作。"
        ],
        "locator": "图 1 与 §2 · 提议与并行验证",
        "page": 2
      },
      {
        "heading": "采样时为何不能只挑两者都喜欢的词",
        "paragraphs": [
          "草稿模型过于偏爱某个词时，照单全收会改变大模型输出的分布。算法比较该词在目标模型和草稿模型下的概率，按两者比值决定接受机会，并把接受概率封顶在 1。在第一个拒绝位置，从修正后的剩余分布里另采一个词。",
          "这个步骤保住的是整体采样分布。对随机解码，两次独立运行仍可能写出不同句子。检验实现时，与其让两次随机生成逐字相同，不如在小词表上检查长期频率是否符合目标模型。"
        ],
        "locator": "算法 1 · 接受概率与修正分布",
        "page": 3
      },
      {
        "heading": "接受率更高，为什么翻译还更慢",
        "paragraphs": [
          "表 2 用单个 TPU-v4、批大小 1 测 T5-XXL。英译德、贪心解码时，T5-small 草稿平均接受率为 0.75，加速 3.4 倍；T5-base 草稿的接受率升至 0.80，加速却只有 2.8 倍。两行向前看的长度同为七。草稿本身花掉的时间也要算进总账。",
          "在温度为 1 的同一翻译任务里，T5-small 配置测得 2.6 倍。移到另一个解码设置、另一种批大小或另一台设备时，先复测每个词元的端到端时延，再决定草稿规模。"
        ],
        "locator": "表 2 · 单个 TPU-v4 上的实测时间",
        "page": 6
      }
    ]
  },
  "en": {
    "title": "How can a draft model save time without changing the distribution?",
    "subtitle": "Speculative decoding checks several proposed tokens in one large-model pass.",
    "authors": "Yaniv Leviathan et al.",
    "topic": "Inference acceleration",
    "preview": [
      "Several words in a row may be easy to predict. Could a large model check all those guesses in one pass?",
      "In a translation test, the smaller drafter wins even though a larger one has higher acceptance."
    ],
    "sections": [
      {
        "heading": "Verify several positions together",
        "paragraphs": [
          "In ordinary decoding, the next big-model pass must wait for the preceding token. A cheap model can propose a short continuation first. With that proposed prefix in hand, the large model can verify several positions in parallel in one forward pass.",
          "The first rejected position matters. Every later guess depends on the rejected prefix, so the remaining draft is discarded. Increasing lookahead buys a chance to accept more tokens while raising the cost of a wrong early proposal."
        ],
        "locator": "Figure 1 and §2 · Drafting and verification",
        "page": 2
      },
      {
        "heading": "Why use a correction distribution?",
        "paragraphs": [
          "Suppose the drafter proposes a token more often than the target would. Accepting all its proposals would overproduce that token. The algorithm compares target and draft probabilities, accepts using their ratio capped at one, and samples from a corrected residual distribution at the first rejection.",
          "The guarantee concerns the distribution of output. Independent random runs may yield different sentences. A useful implementation check on a toy vocabulary is to compare empirical token frequencies with the target probabilities."
        ],
        "locator": "Algorithm 1 · Acceptance and correction",
        "page": 3
      },
      {
        "heading": "A better guesser can make a slower system",
        "paragraphs": [
          "The T5-XXL experiments use batch size one on a single TPU-v4. In greedy English-to-German translation with lookahead seven, T5-small has acceptance 0.75 and gives a 3.4× speedup. T5-base reaches 0.80 acceptance but only 2.8× speedup. Drafting itself costs time.",
          "With temperature one on the same translation task, the T5-small setup reaches 2.6×. Recheck time per generated token when changing hardware, batch size or decoding settings before selecting a drafter by its acceptance rate."
        ],
        "locator": "Table 2 · Measured wall time on one TPU-v4",
        "page": 6
      }
    ]
  }
};
