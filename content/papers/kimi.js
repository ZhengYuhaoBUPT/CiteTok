export default {
  "id": "kimi",
  "kind": "kimi",
  "shortName": "Kimi K2.5",
  "venue": "arXiv",
  "tags": ["Agent RL", "Multi-Agent", "Multimodal"],
  "year": 2026,
  "paperTitle": "Kimi K2.5: Visual Agentic Intelligence",
  "source": "https://arxiv.org/abs/2602.02276v2",
  "pdf": "https://arxiv.org/pdf/2602.02276v2",
  "zh": {
    "title": "三个助手同时开工，谁决定交卷时间？",
    "subtitle": "用 Kimi Agent Swarm 的“关键步数”，读懂并行分工省下了什么。",
    "authors": "Kimi Team",
    "topic": "多智能体",
    "preview": [
      "假设负责人花一步分工，三个助手同时查资料，各用 2、5、8 步。收齐结果时，全队做了 16 步工作。",
      "这轮只计 9 个“关键步”：负责人用的 1 步，加上最慢助手的 8 步。把最快的助手再提速，交卷时间也未必变。",
      "Kimi 在训练中固定助手的参数，让负责人学会哪些活值得分出去。",
      "到了 WideSearch，作者用秒表再比一次。达到相同目标 Item-F1 时，团队相对单智能体约有 3 到 4.5 倍加速。"
    ],
    "sections": [
      {
        "heading": "一个人在查资料时，哪些事可以交出去？",
        "paragraphs": [
          "假设你要从几组独立来源找齐一张表的条目。一个助手查名录，另一个核对日期，负责人汇总时才需要两边的结果。也有些问题必须先查到名字，才能拿名字去找日期。拆得是否合适，取决于信息之间的依赖。这里精读 Kimi K2.5 报告中学习分工的 Agent Swarm 部分。",
          "主智能体可以自己调用工具，也可以创建专门的助手，给它们分派子任务。训练时只有主智能体更新参数。助手来自固定的中间检查点，其返回结果成为负责人的新观察。这样，一次失败的交付会训练负责人的协调策略，避免同时改变每个助手的解题能力。"
        ],
        "locator": "§3 · 图 3",
        "page": 5
      },
      {
        "heading": "让模型既愿意派人，也派得出可完成的活",
        "paragraphs": [
          "如果只有交卷时才打分，一开始不会分工的模型可能一直独自作答。PARL 给总任务成绩加了两项训练奖励。一项鼓励创建助手，让模型尝试并行；另一项看分出去的子任务是否完成，约束只会增派人手、却交不出结果的做法。",
          "训练早期用较小的助手，之后换用较大的助手。随着训练推进，两项辅助奖励的权重逐步降到零。最终要学到的是遇到具体问题时如何拆分并交付成果；运行时，每道题派几位助手由负责人根据任务决定。"
        ],
        "locator": "§3 · PARL Reward（续见第 6 页）",
        "page": 5
      },
      {
        "heading": "把“关键步数”亲手算一遍",
        "paragraphs": [
          "论文逐轮计算资源预算。一轮里，先算负责人自己的步数，再加同时开工的助手中最大的步数，最后把各轮相加。举个例子：负责人花一步派工，三个独立分支各走 2、5、8 步，这一轮计 1 + 8 = 9 个关键步；所有成员的工作量相加却有 16 步。后续汇总要再算进去。",
          "如果把两步的分支缩到一步，负责人仍须等八步的分支。这个指标奖励能缩短最长分支的拆法。它的单位是步骤。假设最慢的助手多排了 15 秒的队，动作顺序和步数都相同，用户却会更晚收到答案。"
        ],
        "locator": "§3 · Critical Steps as Resource Constraint",
        "page": 6
      },
      {
        "heading": "看一次真正的派工：助手交回什么？",
        "paragraphs": [
          "运行时，负责人先给新助手起名并写角色指令，再用另一项工具发给它具体任务。助手可以搜索和浏览，完成后回传一条消息。负责人据此汇总下一步需要的证据。各助手保有自己的局部上下文，主线无须逐条重读每次搜索的工具记录。",
          "WideSearch 评测把负责人和每个助手的步数上限分别设为 100。因此“每个成员都限步”仍然容许增加全队的总调用次数。复现实验时，要同时记录并行完成时间和全队实际调用量，才能估算节约的一分钟用了多少额外计算。"
        ],
        "locator": "附录 E.8 · 工具与步数上限",
        "page": 28
      },
      {
        "heading": "同一张成绩单里有两种比较",
        "paragraphs": [
          "WideSearch 要从多个来源找齐条目。Item-F1 同时考虑找回多少目标条目，以及提交的条目中多少是对的。表 6 在同一基准上比较 Kimi K2.5 的两种配置：单智能体得 72.7，Agent Swarm 得 79.0，相差 6.3 个百分点。各自运行结束时谁能查得更全，与到达同一分数谁更快，是两个问题。"
        ],
        "locator": "§5.2 · 表 6",
        "page": 14
      },
      {
        "heading": "把质量对齐，再读秒表",
        "paragraphs": [
          "图 8 画的是达到相同目标 Item-F1 所花的实际时间。目标从 30% 提高到 70%，作者报告相对单智能体约 3 到 4.5 倍的加速。这个数字对应 WideSearch 的检索流程和测量条件。把所有助手换到一张繁忙的 GPU 上，关键步数公式仍然成立，实际耗时则要重新测。",
          "可以把同一批查询、目标分数和工具保持一致，只改变可并行服务的容量，分别记录排队时间、全队调用量和到达目标的秒数。这样才能判断，你自己的部署能保留多少并行收益。"
        ],
        "locator": "§5.2 · 图 8",
        "page": 15
      }
    ]
  },
  "en": {
    "title": "Three helpers start together. Who sets the pace?",
    "subtitle": "Kimi's critical-step budget shows where parallel delegation can save time.",
    "authors": "Kimi Team",
    "topic": "Multi-agent systems",
    "preview": [
      "Suppose a lead takes one step to assign three helpers. They work in parallel for two, five and eight steps. Together the team has done sixteen steps of work.",
      "This round costs nine critical steps: one for the lead and eight for the longest branch. Speeding up the shortest branch can leave delivery time unchanged.",
      "Kimi keeps the helpers’ weights fixed while the lead learns which work to delegate.",
      "On WideSearch the authors also measured elapsed time. At matched target Item-F1, the swarm reached the target roughly 3 to 4.5 times faster than a single agent."
    ],
    "sections": [
      {
        "heading": "Which pieces of a search can you hand off?",
        "paragraphs": [
          "Imagine building a table from independent sources. One helper can consult a directory while another checks dates. If you first need a name from the directory to look up its date, that handoff has a dependency. This guide follows the part of the K2.5 report that teaches an agent to discover useful ways of dividing work.",
          "The lead can use tools itself or create specialists for particular assignments. During training, only its policy changes. The helpers come from fixed intermediate checkpoints, and their replies become observations for the lead. A failed submission can therefore teach the lead about coordination while each helper’s underlying ability stays stable."
        ],
        "locator": "§3 · Figure 3",
        "page": 5
      },
      {
        "heading": "Reward a delegation that somebody can finish",
        "paragraphs": [
          "A learner that earns a score only upon delivery may never discover a good reason to delegate. Parallel Agent Reinforcement Learning (PARL) adds two temporary signals to the score for the final answer. One encourages creating helpers. The other rewards completing the assigned subtasks, making it less attractive to create many assistants with little they can finish.",
          "The authors start with small helpers and later use larger ones. Both auxiliary reward weights decay to zero during training. At inference, the learned lead decides how many specialists the particular question calls for and what each should investigate."
        ],
        "locator": "§3 · PARL Reward, continued on p. 6",
        "page": 5
      },
      {
        "heading": "Work through the critical-step count",
        "paragraphs": [
          "For each stage, add the lead’s own steps to the largest step count among the helpers running concurrently. Sum these stage costs across the episode. For example, suppose the lead takes one step to delegate three independent branches of two, five and eight steps. This stage costs nine critical steps, even though everyone did sixteen steps of work in total. Any later synthesis is counted separately.",
          "Shortening the two-step branch by one leaves the lead waiting for the eight-step branch. Suppose the final helper also queues for fifteen seconds before starting. The critical-step count stays at nine, but the answer reaches the user later."
        ],
        "locator": "§3 · Critical Steps as Resource Constraint",
        "page": 6
      },
      {
        "heading": "Follow a single assignment back to the lead",
        "paragraphs": [
          "The lead creates a named helper with role instructions and then assigns it a task through a second tool. The helper can search and browse. When it finishes it sends back one message. Each helper keeps its own local context, so the lead can use the finding without putting every intermediate tool interaction in its history.",
          "On WideSearch the lead and each helper have their own limit of 100 steps. A per-member cap still allows total tool use to rise as the team grows. To price the time saved in your deployment, record total calls as well as elapsed time."
        ],
        "locator": "Appendix E.8 · Tools and step limits",
        "page": 28
      },
      {
        "heading": "Read the retrieval score first",
        "paragraphs": [
          "WideSearch asks for sets of items from multiple sources. Item-F1 accounts for both how many requested items were recovered and how many submitted items were correct. The single K2.5 agent scored 72.7 and the swarm scored 79.0 on the same benchmark, a difference of 6.3 points. These are scores at the end of a run. To compare speed at equal quality, turn to the next figure."
        ],
        "locator": "§5.2 · Table 6",
        "page": 14
      },
      {
        "heading": "Hold quality fixed and start the stopwatch",
        "paragraphs": [
          "Figure 8 compares elapsed time to reach matching target Item-F1 scores. For targets from 30% to 70% on WideSearch, the authors report a speedup of roughly three to four and a half times over the single agent. A critical-step trace would still have the same length if all its helpers had to share one congested GPU. The wall-clock result would have to be measured again.",
          "One way to check portability is to keep the queries, tool access and quality target fixed and vary the available serving capacity. Logging queue delay, total calls and seconds to target would show how much of the observed speedup survives in a busier system."
        ],
        "locator": "§5.2 · Figure 8",
        "page": 15
      }
    ]
  }
};
