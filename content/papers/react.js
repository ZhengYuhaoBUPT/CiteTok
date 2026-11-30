export default {
  "id": "react",
  "kind": "react",
  "longReadEvidence": [
    {"page": 4, "locator": "Section 3.1 · Wikipedia actions", "note": "Search attempts to open an entity and can suggest five related entities when the name misses. Lookup advances to the next sentence containing a keyword on the current page. Finish submits the answer. Choosing between a new entity and a keyword lookup changes what the agent can observe."},
    {"page": 17, "locator": "Appendix C · HotpotQA prompt example", "note": "In the Colorado orogeny example, a lookup identifies the High Plains. An initial search for that name returns an ambiguity, so the next thought chooses the US-specific entity. This is an example provided in the prompt, not independent test evidence."}
  ],
  "year": 2023,
  "paperTitle": "ReAct: Synergizing Reasoning and Acting in Language Models",
  "shortName": "ReAct",
  "venue": "ICLR",
  "tags": [
    "Agent Planning",
    "Tool Use",
    "Retrieval"
  ],
  "source": "https://openreview.net/forum?id=WE_vluYUL-X",
  "pdf": "https://openreview.net/pdf?id=WE_vluYUL-X",
  "zh": {
    "title": "查完第一条证据，下一步该问什么？",
    "subtitle": "ReAct 让模型在每次行动后读到新证据，再决定下一步。",
    "authors": "Shunyu Yao 等",
    "topic": "工具使用",
    "preview": [
      "搜出来的页面和原问题只沾了一点边。要换个词，还是已经够回答了？",
      "同一个 PaLM 模型，加上检索和中间判断，在核验声明时受益，在另一组多跳问答上却落后于单纯推理。"
    ],
    "sections": [
      {
        "heading": "让环境也写下一行",
        "paragraphs": [
          "设想要比较两位作者的出生年份。模型先选定第一位作者的条目，读过返回的段落，才知道页面讲的是作家还是同名运动员。两者要发出的下一条查询完全不同。ReAct 把这一停顿写进交互轨迹：模型可以记录当前缺少的信息，发出搜索或页内查找，环境把这次看到的内容接在后面。",
          "作者在提示中放入手写示范，让已有模型模仿这种交替。搜索接口只支持有限的页面操作；若检索指向了错误条目，模型得根据返回文字改写查询。"
        ],
        "locator": "§3.1–3.2 · Wikipedia 操作与示例",
        "page": 4
      },
      {
        "heading": "两道题给出了相反的答案",
        "paragraphs": [
          "把表里的模型固定为 PaLM-540B。FEVER 要核验一条声明，单纯逐步推理的准确率是 56.3%，ReAct 是 60.9%。HotpotQA 要把多条材料连起来，按最终答案精确匹配计分，逐步推理得 29.4%，ReAct 得 27.4%。两个数据集的分数不能相加，值得比较的是各自同一列里方法的变化。",
          "一次工具调用既可能带来关键证据，也会消耗一次行动机会。若后面的步骤始终围绕一条没用的观察展开，更多行动只会延长这条路径。"
        ],
        "locator": "表 1 · PaLM-540B 提示方法对照",
        "page": 5
      },
      {
        "heading": "选对商品和选中部分规格是两件事",
        "paragraphs": [
          "换到购物环境，模型要搜索、检查规格、再选商品。只发行动指令的 Act 得 62.3 分，任务成功率为 30.1%；加上中间推理后得 66.6 分，成功率为 40.0%。专家成功率为 59.6%。",
          "一件商品可能符合颜色要求却不符合尺寸，因而拿到部分分数。自己测试购物助手时，可以分别记下找到了合适候选、选对了规格、完成了提交这三件事。最终成功率的差别才有可追查的原因。"
        ],
        "locator": "表 4 · WebShop 分数与成功率",
        "page": 8
      }
    ]
  },
  "en": {
    "title": "What should an agent do with its first search result?",
    "subtitle": "ReAct gives the model a chance to inspect evidence before choosing its next move.",
    "authors": "Shunyu Yao et al.",
    "topic": "Tool use",
    "preview": [
      "The search engine returns a page with a familiar name but no answer. Is it time to rephrase the query?",
      "The same PaLM model gains accuracy on fact verification and loses ground on another QA task. The comparison helps explain where a tool call earns its keep."
    ],
    "sections": [
      {
        "heading": "Give the environment a turn",
        "paragraphs": [
          "Suppose you want to compare two authors’ birth years. A search for the first author might land on a namesake who played football. Once the model can see the result, it can add a book title to its query. A model that commits to both queries in advance misses that opportunity.",
          "ReAct interleaves a short account of what remains unknown, an action, and the environment’s observation. Handwritten examples teach the format in context. The Wikipedia interface offers a small set of actions, including searching for a page and looking for a term on it."
        ],
        "locator": "§3.1–3.2 · Wikipedia actions and demonstrations",
        "page": 4
      },
      {
        "heading": "One model, two different outcomes",
        "paragraphs": [
          "On FEVER, a fact-verification task, PaLM-540B with chain-of-thought prompting scores 56.3% accuracy. With ReAct it scores 60.9%. On HotpotQA, which often requires connecting multiple facts, exact match drops from 29.4% to 27.4%. Read each pair within its own task and metric.",
          "A search can supply a missing fact. It can also return an unhelpful page that shapes every later action. A useful diagnostic is to locate the first bad observation and check whether the model ever changes its query."
        ],
        "locator": "Table 1 · PaLM-540B prompting comparisons",
        "page": 5
      },
      {
        "heading": "A partial match can still lose the purchase",
        "paragraphs": [
          "On WebShop, the action-only agent scores 62.3 with a 30.1% success rate. ReAct scores 66.6 with 40.0% success. Human experts reach 59.6% success. The shopping interface makes the difference between the two metrics tangible: an item of the right color may still have the wrong dimensions.",
          "In a fresh evaluation, record when the agent discovers a suitable product, chooses its options, and commits to buying it. A failure at each point suggests a different change to the agent."
        ],
        "locator": "Table 4 · WebShop score and success rate",
        "page": 8
      }
    ]
  }
};
