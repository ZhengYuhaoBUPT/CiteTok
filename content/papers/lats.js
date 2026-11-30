export default {
  "id": "lats",
  "kind": "lats",
  "longReadEvidence": [
    {"page": 5, "locator": "Figure 2 · Tree search", "note": "Selection reuses tree statistics via UCT. Expansion asks the environment for feedback on sampled actions. A failed trajectory can supply a reflection as context for a later attempt."},
    {"page": 9, "locator": "Table 10 and limitations", "note": "At a budget of 10 trajectories on HotPotQA, RAP and LATS both score 0.44. The reported mean node counts upon success are 31.53 and 28.42 respectively. These counts measure search work on successful runs. The authors also identify the need to revisit earlier environment states as a deployment limitation."}
  ],
  "year": 2024,
  "paperTitle": "Language Agent Tree Search Unifies Reasoning, Acting, and Planning in Language Models",
  "shortName": "LATS",
  "venue": "ICML",
  "tags": [
    "Agent Planning",
    "Tree Search",
    "Tool Use"
  ],
  "source": "https://proceedings.mlr.press/v235/zhou24r.html",
  "pdf": "https://cdn.jsdelivr.net/gh/mlresearch/v235@main/assets/zhou24r/zhou24r.pdf",
  "zh": {
    "title": "买错了规格，能回到哪一步重选？",
    "subtitle": "LATS 保留走过的分支，把环境反馈带回下一轮搜索。",
    "authors": "Andy Zhou 等",
    "topic": "智能体规划",
    "preview": [
      "商品颜色对了，尺寸却错了。下一次尝试，是重走整条路线，还是回到产品页面重选？",
      "WebShop 里，LATS 的商品属性平均得分为 75.9，完全满足要求的成功率为 38%。这两个指标回答不同的问题。"
    ],
    "sections": [
      {
        "heading": "搜索树保存了什么",
        "paragraphs": [
          "把购物过程想成一棵树。根是用户的购物要求，点进一个候选是分支，网页返回的商品属性成为这一节点的观察。LATS 选择一个已有节点，让语言模型提议几种后续行动，再用观察和模型评估决定往哪里走；一路尝试结束后，把结果沿该分支回传。",
          "如果某个看似便宜的商品只有错误的尺码，这次失败仍能为下一轮留下信息。搜索不必对每个候选一视同仁，也不必相信第一次给出的评分永远正确。能回到之前的状态，是把这套方法搬到真实应用时首先要核对的条件。"
        ],
        "locator": "图 2 · 从选择节点到回传结果",
        "page": 5
      },
      {
        "heading": "为什么 75.9 分只有 38% 成功",
        "paragraphs": [
          "WebShop 给部分匹配商品也打分，成功率则要求满足所有条件。文中在 50 条指令上测试 GPT-3.5。LATS、从多条 ReAct 轨迹里选优，以及 Reflexion 可以尝试最多 30 条轨迹；LATS 每次扩展可提议五个子节点。",
          "LATS 的平均分和成功率分别是 75.9、38.0%，ReAct 多次选优是 59.1、32.0%。另一种经过微调的方法拿 67.5 分，却有 45.0% 的成功率。要给真实顾客下单，完全合规才算成功；只拿平均分选方法，可能选到另一种结果。"
        ],
        "locator": "表 6 · WebShop 平均分与成功率",
        "page": 8
      },
      {
        "heading": "同样的尝试次数用掉同样的时间吗？",
        "paragraphs": [
          "在 HotpotQA 的表 10，把轨迹预算固定为 30。LATS 的表现是 0.52，RAP 为 0.50；表中对应的平均节点数分别为 34.12 与 37.71。读这张表时可以先遮住正确率，只看两个方法把工作花在了多少个节点上，再把正确率放回来。",
          "相同轨迹数容得下完全不同的路径长度。树节点里的提示长度和工具响应也会变化。若预算是用户愿等的十秒，还应实测从原始问题到最终答案的整段时长。"
        ],
        "locator": "表 9–10 · 轨迹预算与展开节点数",
        "page": 9
      }
    ]
  },
  "en": {
    "title": "Where should a shopping agent backtrack?",
    "subtitle": "LATS revisits decisions using the observations it collected on earlier branches.",
    "authors": "Andy Zhou et al.",
    "topic": "Agent planning",
    "preview": [
      "The color is right; the size is wrong. Should the agent repeat its whole search or return to the product page?",
      "On WebShop, LATS gets an average score of 75.9. Its success rate is 38%. Those numbers answer different questions."
    ],
    "sections": [
      {
        "heading": "What survives a failed branch?",
        "paragraphs": [
          "Picture an item search as a tree. Opening a product creates a branch, and the returned product attributes become an observation at that node. LATS chooses an existing node, proposes continuations, uses model estimates and environmental feedback to explore them, then propagates the result through the visited branch.",
          "Finding that a cheap item comes only in the wrong size still supplies evidence for the next attempt. Before using this approach outside a benchmark, ask which states the system can revisit and which actions would already have changed the world."
        ],
        "locator": "Figure 2 · Selection, expansion and backpropagation",
        "page": 5
      },
      {
        "heading": "How can a score of 75.9 accompany 38% success?",
        "paragraphs": [
          "WebShop awards partial credit for matching attributes. Success requires all conditions. The authors test on 50 instructions with GPT-3.5. LATS, best-of-ReAct and Reflexion each have a budget of 30 trajectories, and LATS proposes five children per expansion.",
          "LATS scores 75.9 with 38.0% success; best-of-ReAct scores 59.1 with 32.0% success. A fine-tuned method scores 67.5 but succeeds on 45.0%. Which system would a shopper prefer if one wrong specification made the item unusable?"
        ],
        "locator": "Table 6 · WebShop score and success rate",
        "page": 8
      },
      {
        "heading": "The price of another branch",
        "paragraphs": [
          "In Table 10’s HotpotQA comparison at a budget of 30 trajectories, LATS reaches 0.52 performance with 34.12 average nodes; RAP reaches 0.50 with 37.71. Cover the performance column first. The node counts help explain where the search spends its work.",
          "A fixed trajectory count still allows different path lengths, prompt sizes and tool waits. If your constraint is ten seconds at the point of use, measure end-to-end time along with the number of available trajectories."
        ],
        "locator": "Tables 9–10 · Trajectories and expanded nodes",
        "page": 9
      }
    ]
  }
};
