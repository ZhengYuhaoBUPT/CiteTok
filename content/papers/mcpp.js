export default {
  "id": "mcpp",
  "kind": "mcpp",
  "shortName": "MCPP",
  "venue": "arXiv",
  "tags": ["Agent Planning", "Multi-Agent", "Resource Scheduling"],
  "year": 2026,
  "paperTitle": "On Time, Within Budget: Constraint-Driven Online Resource Allocation for Agentic Workflows",
  "source": "https://arxiv.org/abs/2605.06110v2",
  "pdf": "https://arxiv.org/pdf/2605.06110v2",
  "zh": {
    "title": "只剩一分钟，下一次调用该花在哪？",
    "subtitle": "MCPP 用整项工作按时、按预算完成的机会衡量眼前的一步。",
    "authors": "Xinglin Wang、Zishen Liu 等",
    "topic": "资源分配",
    "preview": [
      "给模型 1 分钟写函数并跑测试。多生成一份实现可能帮你找到好代码，也可能挤掉最后的验证时间。",
      "MCPP 先模拟：现在给哪个任务花几次调用，剩下的步骤还有多大机会在预算内做完？看到这一轮的结果，再重新算。",
      "图 2 的 ProofFlow 实验里，每个流程限 0.05 美元、30 分钟。按图读数，MCPP 的完成率约 65%，固定宽度重试约 42%。",
      "模拟本身也耗时。表 3 把规划器多花的秒数和多换来的成功率放在了一起。"
    ],
    "sections": [
      {
        "heading": "一个函数写对了，为什么还会输？",
        "paragraphs": [
          "假设你有一分钟写完一个函数并验证它。让模型写四个版本，也许能提高通过率。可若最后一秒才交出代码，测试就来不及跑。这样的执行算失败。论文关心的是，在费用和时间都没有超限的前提下，整项工作完成的概率有多大。",
          "执行前，系统已经知道各子任务的依赖关系。每轮只有前置任务全部完成的节点才能开工。规划器需要知道哪些节点已完成、还剩多少钱和多少时间，还需要每种模型完成各节点的成功率和预计输出长度。"
        ],
        "locator": "第 3、3.1 节 · 任务图和执行目标",
        "page": 4
      },
      {
        "heading": "四次尝试，换来多少把握？",
        "paragraphs": [
          "假设某模型每次有一半机会成功，且各次尝试独立。并行试四次，至少成功一次的概率就是 1 − (1/2)⁴，即 93.75%。费用要算四份。一轮里几个节点并发执行，耗时取最慢一组。计算时可以代入实测的批量延迟。",
          "假如另外三个样本只是重复同一种推理错误，这个概率就会过于乐观。比较不同并行宽度之前，得先判断这些尝试能否近似独立。"
        ],
        "locator": "第 3.1 节 · 成功概率、费用与耗时",
        "page": 5
      },
      {
        "heading": "先把几种花钱方案推演到终点",
        "paragraphs": [
          "MCPP 给每个已就绪节点挑一个模型和并行次数，拼成这一轮的候选方案。它在模拟中先执行该方案，再分别用几个简单策略把任务做到底。例如，后面始终选同一个模型、每个节点固定试四次。每条模拟轨迹只记最终有没有按时且在预算内做完。",
          "对每个候选方案，保留其中表现最好的后续策略所估出的完成率，再选分数最高的方案。真正下发的只有第一轮。哪几个节点实际通过、又解锁了什么工作，要看到结果才知道，下一轮会重新计算。"
        ],
        "locator": "第 3.2 节 · Monte Carlo Portfolio Planning",
        "page": 6
      },
      {
        "heading": "这些完成率从哪里来？",
        "paragraphs": [
          "ProofFlow 把数学问题拆成形式化与证明步骤，CodeFlow 把编程任务拆成相互依赖的步骤。作者收集到 103 个可用的证明工作流和 462 个编程工作流。每对“节点、模型”的记录池有 512 个样本，记录了成败、输出长度和实际耗时。",
          "随后，各策略在相同预算和时限下，用这些记录离线模拟整项任务。第 4.1 节介绍的 Uniform 事先均分预算，Retry 遇到失败可以再试，但每次用固定宽度。论文为两者分别报告表现最好的模型家族，Retry 还选取了表现最好的固定宽度。"
        ],
        "locator": "附录 C.1 · 离线执行记录与工作流数量",
        "page": 19
      },
      {
        "heading": "读图 2 时，先固定一个预算和时限",
        "paragraphs": [
          "看左上角的 ProofFlow，再沿横轴找到 30 分钟。按图中点位取近似值，MCPP 约有 65% 的工作流做完，Retry 约 42%，Uniform 约 23%。这里统计的是相同条件下的整次工作流执行。多解出一个子题，只有在它帮助交付整项任务时才提高这个分数。",
          "这约 23 个百分点的领先是相对 Retry 而言。MCPP 同时可以更换模型、改变并行宽度、预估下游结果。想拆开这些因素，可以接着读图 3 和图 4，观察收窄模型或宽度选项后曲线怎样变化。"
        ],
        "locator": "图 2 左上 · ProofFlow，预算 0.05 美元",
        "page": 8
      },
      {
        "heading": "为了做一个决定，值得多算多久？",
        "paragraphs": [
          "表 3 把规划器自己的开销也列了出来。在 ProofFlow 的 20 美元、120 分钟设置里，把蒙特卡洛样本数从 64 加到 256，完成率从 96.4% 升到 96.9%，平均规划用时却从 17.58 秒增至 66.99 秒。这里增加的是推演次数，真正派给子任务的模型调用数另算。",
          "如果想把方法搬到一套多人共用的服务上，一个可做的验证是记录排队、规划、执行三段用时，全部扣进同一个截止时间。在晚高峰重跑图 2，便能看到哪种并行宽度仍然划算。"
        ],
        "locator": "附录 D.3 · 表 3 的搜索用时",
        "page": 22
      }
    ]
  },
  "en": {
    "title": "One minute left. Where should the next call go?",
    "subtitle": "MCPP judges a choice by the chance that the whole workflow finishes on time and within budget.",
    "authors": "Xinglin Wang, Zishen Liu et al.",
    "topic": "Resource allocation",
    "preview": [
      "Give a model one minute to write a function and test it. Paying for a second implementation might improve the code or leave no time for verification.",
      "MCPP simulates how today’s spending changes the chance of finishing the whole workflow. It executes one round, observes the results and plans again.",
      "On ProofFlow with $0.05 and thirty minutes, Figure 2 puts completion at about 65% for MCPP and 42% for fixed-width retries.",
      "The planner itself takes time. Table 3 shows what those extra seconds of simulation bought."
    ],
    "sections": [
      {
        "heading": "A correct function can still miss delivery",
        "paragraphs": [
          "Imagine having one minute to write a function and test it. Four implementations might improve the odds of finding a good one. Pick a winner in the final second, though, and there is no time to test it. The paper counts success when every required task finishes before the deadline and the spending limit holds.",
          "The executor starts with a known dependency graph. A node becomes ready when all its predecessors finish. At each decision it tracks completed nodes, money left and time left. For each model and node it also needs an estimated chance of success and an expected output length."
        ],
        "locator": "Sections 3 and 3.1 · the graph and the execution objective",
        "page": 4
      },
      {
        "heading": "What do four attempts buy?",
        "paragraphs": [
          "For a worked example, give one model a one-half chance of solving a node. Under independent sampling, four attempts give it a 1 − (1/2)⁴ chance of at least one success, or 93.75%. The bill includes all four attempts. Ready nodes run in parallel, so the slowest group sets the duration of the round. A measured batch latency can be used here.",
          "If the model keeps making the same reasoning error, the four attempts may fail together. The independence assumption matters when deciding how much extra reliability another sample buys."
        ],
        "locator": "Section 3.1 · success probability, cost and latency",
        "page": 5
      },
      {
        "heading": "Play each spending decision out to the finish",
        "paragraphs": [
          "A candidate action assigns a model and a sample count to each ready node. MCPP simulates that first action and then tries several simple ways of finishing. One continuation, for example, uses the same model and four attempts per node thereafter. Each simulated run earns a success only if the entire graph finishes within both limits.",
          "For each candidate, keep the estimated completion rate of its best continuation. Execute the first action of the highest-scoring candidate. Once the real outcomes reveal which nodes passed and what work they unlocked, plan again with the remaining resources."
        ],
        "locator": "Section 3.2 · Monte Carlo Portfolio Planning",
        "page": 6
      },
      {
        "heading": "Where do the completion rates come from?",
        "paragraphs": [
          "ProofFlow links formalization and proving steps. CodeFlow links coding subtasks. The usable pool contains 103 proof workflows and 462 coding workflows. Each model–node pair has 512 recorded samples with outcomes, output lengths and measured latencies. These records support offline simulations of complete workflows under matched budgets and deadlines.",
          "Section 4.1 describes the competitors. Uniform divides the budget across nodes in advance. Retry responds to execution events but uses a fixed retry width. The authors report each baseline’s best choice of model family and also select the best fixed width for Retry."
        ],
        "locator": "Appendix C.1 · recorded executions and workflow counts",
        "page": 19
      },
      {
        "heading": "Hold one budget and one deadline fixed",
        "paragraphs": [
          "Find 30 minutes in the top-left panel. Reading the points approximately, MCPP completes 65% of ProofFlow runs, Retry 42% and Uniform 23%. A solved subproblem improves this score only if it helps deliver a complete workflow.",
          "The gap of roughly 23 percentage points over Retry measures several choices together. MCPP can switch models, vary the width and look ahead. Figures 3 and 4 narrow the available models and widths in turn, giving a way to examine what each choice contributes."
        ],
        "locator": "Figure 2, top left · ProofFlow at a $0.05 budget",
        "page": 8
      },
      {
        "heading": "How much time should the planner spend deciding?",
        "paragraphs": [
          "At $20 and 120 minutes on ProofFlow, increasing Monte Carlo samples from 64 to 256 moves completion from 96.4% to 96.9%. Mean planner time rises from 17.58 to 66.99 seconds. Those extra samples are simulated futures used to make decisions. Calls dispatched to solve a node have a separate sampling width.",
          "A follow-up on a shared server could charge queueing, planning and execution against the same clock. Repeating Figure 2 during a busy period would show which parallel widths still pay off when workers have to wait for a GPU."
        ],
        "locator": "Appendix D.3 · planner time in Table 3",
        "page": 22
      }
    ]
  }
};
