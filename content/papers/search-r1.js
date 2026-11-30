export default {
  "id": "search-r1",
  "kind": "search-r1",
  "longReadEvidence": [
    {"page": 16, "locator": "Appendix B · Training and retrieval settings", "note": "The default run sets the action budget to four, retrieves three passages per search, and scores the final answer by exact match. This limits the length of an interaction even when the model would issue more queries."},
    {"page": 8, "locator": "Table 3 · PPO and GRPO", "note": "Across seven QA datasets the 7B base model averages 0.431 with PPO and 0.350 with GRPO. For the 7B instruction-tuned model the corresponding means are 0.385 and 0.396. Keep the starting checkpoint fixed when interpreting the optimizer comparison."}
  ],
  "year": 2025,
  "paperTitle": "Search-R1: Training LLMs to Reason and Leverage Search Engines with Reinforcement Learning",
  "shortName": "Search-R1",
  "venue": "COLM",
  "tags": [
    "Agent RL",
    "Retrieval",
    "Tool Use"
  ],
  "source": "https://openreview.net/forum?id=Rwhi91ideu",
  "pdf": "https://openreview.net/pdf?id=Rwhi91ideu",
  "zh": {
    "title": "搜索结果进了上下文，该给谁算梯度？",
    "subtitle": "Search-R1 让模型从最终答案学习何时发出下一次检索。",
    "authors": "Bowen Jin 等",
    "topic": "智能体强化学习",
    "preview": [
      "模型先写查询，搜索器贴回三段材料。最终答对了，哪些文字算模型的行动？",
      "作者在同一配置下开关检索文本的损失掩码，七个问答数据集的平均精确匹配相差 8.8 个百分点。"
    ],
    "sections": [
      {
        "heading": "让第二次检索读到第一次的结果",
        "paragraphs": [
          "假设要找某本书作者的出生地，第一步只查到了作者姓名。有了这个名字，模型才能发出更具体的第二条查询。Search-R1 让模型自己写搜索词；特殊标记告诉运行程序去检索，再把结果放回这条轨迹。模型接着可以查下一条，也可以提交答案。",
          "一次检索发生在生成途中，故而不同问题可以走出不同长度的轨迹。复现实验时还要给外层循环设置动作上限；能继续生成查询不代表有无限的执行预算。"
        ],
        "locator": "§3.2–3.3 · 多轮检索与输出格式",
        "page": 5
      },
      {
        "heading": "答案给一次分，查询也能学",
        "paragraphs": [
          "训练器对最终答案按规则打分，例如核对答案是否和标准答案精确匹配。它无需给“第一次查询”单独贴好坏标签。得分会影响模型之前生成的行动，包括如何遣词、何时停下，以及怎样把查到的材料写进答案。",
          "同一份轨迹中还夹着检索器取回的原文。那些词供模型理解信息，它们出现的概率由检索器决定。若在策略损失中把它们也当成模型自己的输出，训练就会对模型从未选择过的文字追责。"
        ],
        "locator": "算法 1 与 §3.4 · 终局奖励",
        "page": 6
      },
      {
        "heading": "把检索文本的损失关掉，会差多少？",
        "paragraphs": [
          "表 4 固定 Qwen2.5-7B-Base 和 PPO。保留检索结果供模型阅读、将其从损失中遮掉，七个数据集的平均精确匹配为 0.431；让这些词也进入损失，降到 0.343。两者同样能看到材料，改变的是训练时哪些位置参与更新。",
          "这组对照回答了一个具体的训练问题。若还想知道多搜一次值不值，需要另外记录查询次数、响应时间，以及删掉那次查询后答案是否改变。精确匹配表本身没有给出这些服务成本。"
        ],
        "locator": "表 4 · 检索词元掩码消融",
        "page": 9
      }
    ]
  },
  "en": {
    "title": "Who should get credit for a retrieved passage?",
    "subtitle": "Search-R1 trains a model to issue its own queries and use whatever comes back.",
    "authors": "Bowen Jin et al.",
    "topic": "Agent RL",
    "preview": [
      "A model writes a query, then a retriever writes three passages into its context. Which words should receive a policy gradient?",
      "On seven QA datasets, switching a training mask changes average exact match by 8.8 percentage points in one controlled experiment."
    ],
    "sections": [
      {
        "heading": "Let a second query depend on the first result",
        "paragraphs": [
          "Imagine tracing the birthplace of a book’s author. One query may give you only the author’s name. Search-R1 can turn that observation into a more specific second query. It writes a marked query, the runtime fetches passages and appends them, and generation resumes on the extended context.",
          "The model may issue another query or return a final answer. Different questions can therefore produce different numbers of tool calls. An outer action budget still limits how long that exchange may continue."
        ],
        "locator": "§3.2–3.3 · Multi-turn retrieval protocol",
        "page": 5
      },
      {
        "heading": "One final score can teach an earlier decision",
        "paragraphs": [
          "A rule scores the final answer, for example by checking for an exact match with the reference. There is no need to rate the first search query by hand. The resulting reinforcement signal can update the policy that chose its wording, read the evidence and decided when to stop.",
          "Some words in the trajectory came from the retriever. They inform the model’s next choice, but the policy did not generate them. Including those positions in its loss would assign it responsibility for words selected outside the model."
        ],
        "locator": "Algorithm 1 and §3.4 · Outcome reward",
        "page": 6
      },
      {
        "heading": "Read the masking ablation",
        "paragraphs": [
          "With Qwen2.5-7B-Base and PPO, average exact match across seven QA datasets is 0.431 when retrieved tokens are masked out of the loss and 0.343 without the mask. Both variants can read the passages. The experiment changes which positions contribute to training.",
          "To decide whether another lookup is worth its waiting time, you would also need query counts, timings and a comparison with that lookup omitted. The exact-match ablation isolates a different engineering choice."
        ],
        "locator": "Table 4 · Retrieved-token loss masking",
        "page": 9
      }
    ]
  }
};
