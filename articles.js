export const ARTICLES = [
  {
    id: "infra",
    kind: "infra",
    year: 2026,
    paperTitle: "InfraMind: Infrastructure-Aware Multi-Agent Orchestration",
    source: "https://arxiv.org/abs/2606.11440v2",
    zh: {
      title: "显卡排起队，还值得请一个助手吗？",
      subtitle: "InfraMind 把队列长度和交付时限带进智能体的分工决策。",
      authors: "Ahasan Kabir、Mengxin Zheng、Qian Lou",
      topic: "推理系统",
      preview: [
        "假设交卷前还剩半分钟。你想找个助手验算，但它要排二十秒的队。",
        "InfraMind 在请求到达时就看队列和时限，决定派谁上场。轮到某个成员调用模型时，它还会再看一眼队列。",
        "在 500 道数学题上，InfraMind 按时答对了 33.8%，对照方法 MasRouter 为 20.4%。",
        "如果只数答对了几题，迟到的答案也会算进去。",
      ],
      sections: [
        { heading: "同一道题，两张不同的排队单", paragraphs: [
          "假设你有半分钟核对一道数学题。显卡空闲时，多找一个助手验算也许划算。如果它得排二十秒才能开始，留给你汇总答案的时间就不多了。题目一个字没变，值得做的工作却变了。",
        ] },
        { heading: "开工时组队，调用前再看一眼", paragraphs: [
          "InfraMind 分两次做决定。请求刚到，规划器根据题目、负载和截止时间选出协作结构，定下有哪些角色。等到其中一个角色真要调用模型时，执行器再读一次队列和剩余时间，选择模型和推理方式。图 3 可以顺着这两次决策来读。",
        ] },
        { heading: "什么叫按时答对？", paragraphs: [
          "在 500 道 MATH 题的实验中，每道题有 10 到 300 秒不等的时限。各方法都让截止时间最早的请求优先执行。在这个条件下，MasRouter 按时答对了 20.4% 的题，InfraMind 为 33.8%。超过时限才交出正确答案，在这项指标里也得零分。",
          "回看第 4 节，试着找出这 13.4 个百分点里有多少能归给“团队人数选得好”。这组比较同时换了开局规划和后续执行策略。想拆开两者的作用，还得看后面的消融实验。",
        ] },
      ],
    },
    en: {
      title: "The GPUs are busy. Is a second opinion worth it?",
      subtitle: "InfraMind lets the serving queue and the delivery deadline shape the team's work.",
      authors: "Ahasan Kabir, Mengxin Zheng and Qian Lou",
      topic: "Inference systems",
      preview: [
        "Imagine you have thirty seconds to check an answer. A second solver can help, but its GPU has a twenty-second queue.",
        "InfraMind checks the queue when it picks a team. Each member checks again before calling a model.",
        "On 500 math questions, InfraMind got 33.8% right before the deadline. MasRouter got 20.4%.",
        "A correct answer a second late earns zero on this test.",
      ],
      sections: [
        { heading: "One problem, two queues", paragraphs: [
          "Imagine you have thirty seconds to check a calculation. On an idle GPU, a second solver could verify your arithmetic. If that solver waits twenty seconds to start, you may run out of time to read its answer. Nothing about the math has changed.",
        ] },
        { heading: "Choose a team, then choose each call", paragraphs: [
          "Follow a request through Figure 3. On arrival, a planner uses the question, load and deadline to choose a collaboration graph and assign roles. Just before a role calls a model, an executor checks the queues and time left again. It can choose a model and a reasoning strategy using fresher information.",
        ] },
        { heading: "Count the answers that arrive in time", paragraphs: [
          "On 500 MATH questions, deadlines ranged from 10 to 300 seconds. Every system used earliest-deadline-first scheduling. MasRouter answered 20.4% of the questions correctly and on time. InfraMind reached 33.8%. Even a correct answer arriving a second late earns no credit here.",
          "Can the 13.4-point gain be credited to team size? Both planning and execution changed in this comparison. Read the ablations after the main results to see which decisions the authors varied separately.",
        ] },
      ],
    },
  },
  {
    id: "kimi",
    kind: "kimi",
    year: 2026,
    paperTitle: "Kimi K2.5: Visual Agentic Intelligence",
    source: "https://arxiv.org/abs/2602.02276v2",
    zh: {
      title: "三个助手同时开工，谁决定交卷时间？",
      subtitle: "用 Kimi Agent Swarm 的“关键步数”，读懂并行分工省下了什么。",
      authors: "Kimi Team",
      topic: "多智能体",
      preview: [
        "假设三个助手各查一组资料，分别走两步、五步和八步。一个人做完要十五步。",
        "如果同时开始，每一步一样长，最后一份材料在第八步交回来。负责人还得花时间分工和汇总。",
        "Kimi 把每轮最长的分支计入“关键步数”。训练时，学习怎样分工的是负责人，助手的参数固定。",
        "要是最慢的助手又排了十五秒队，关键步数会变吗？",
      ],
      sections: [
        { heading: "慢的那一支", paragraphs: [
          "设想三位助手各查一组资料，分别需要两步、五步和八步。串行要走十五步。如果同时开始，每步一样长，收齐材料需要八步。负责人拆题、分派和汇总也要花时间。",
        ] },
        { heading: "谁在学习分工？", paragraphs: [
          "Kimi 的 PARL 训练主智能体按任务需要创建助手，给它们各自的子任务。训练期间助手的模型参数固定，负责人的策略持续更新。第 3 节用关键步数给推理设预算。计算时，每一阶段算上主智能体自己的步数，再加上并行分支中最长的一支。",
        ] },
        { heading: "步数之外，再看秒表", paragraphs: [
          "WideSearch 要从许多来源搜集条目。第 5.2 节图 8 报告，在这项测试上达到相同目标 Item-F1 时，智能体团队相对单智能体的实测加速约为 3 到 4.5 倍。读这个数时，记住它比较的是达到同一检索质量所用的时间。",
          "回到三位助手的例子。如果最慢的助手多排了十五秒队，却一项工作也没多做，关键步数会变吗？这个小改动把算法中的计数和用户看见的耗时分开了。",
        ] },
      ],
    },
    en: {
      title: "Three helpers start together. Who sets the pace?",
      subtitle: "Kimi's critical-step budget shows where parallel delegation can save time.",
      authors: "Kimi Team",
      topic: "Multi-agent systems",
      preview: [
        "Suppose three helpers need two, five and eight steps to check separate sources. One person doing all three takes fifteen.",
        "Start them together. If each step takes equally long, the last answer arrives after eight. Assigning the work and combining it also take time.",
        "Kimi counts the longest branch in each round. The lead learns how to delegate while the helpers’ weights stay fixed.",
        "What if the slowest helper spends fifteen extra seconds in a queue?",
      ],
      sections: [
        { heading: "Follow the slow branch", paragraphs: [
          "Suppose three helpers need two, five and eight steps to check separate sources. Running them in sequence takes fifteen steps. If they start together and every step takes equally long, all three finish after eight. The lead still has to divide the work and assemble the answers.",
        ] },
        { heading: "Who learns to delegate?", paragraphs: [
          "Under PARL, the lead learns to create helpers and assign subtasks as needed. The helpers' model weights stay fixed during this training. Section 3 budgets an execution in critical steps. For each stage, count the lead's own steps and the longest parallel branch, then add up the stages.",
        ] },
        { heading: "Check the stopwatch as well", paragraphs: [
          "WideSearch asks agents to retrieve many items across sources. In Figure 8, the swarm reaches the same target item-level F1 roughly three to four and a half times faster than a single agent. The comparison holds retrieval quality fixed and measures the time to get there.",
          "Return to those three helpers. Give the eight-step helper fifteen extra seconds in a queue and leave everything else unchanged. Which moves, the critical-step count or the time the user sees?",
        ] },
      ],
    },
  },
  {
    id: "avalon",
    kind: "avalon",
    year: 2026,
    paperTitle: "Avalon-M1: Reinforcement Learning from Collective Rewards",
    source: "https://www.gr.inc/avalonm1.pdf",
    zh: {
      title: "查到一半冒出新线索，该交给谁？",
      subtitle: "Avalon-M1 让负责人随时招募专家，再用全队的结果一起训练。",
      authors: "Iliyan Zarov 等",
      topic: "协作学习",
      preview: [
        "想象有人核对一份报告，查到一半才发现，附录用的是另一套统计口径。原来的分工表上没有这项工作。",
        "Avalon-M1 允许负责人中途招一位专家接手。两人各有分工，却共用同一套模型参数。",
        "训练时，全队从最终结果里学习。一条有用的留言也可以帮到全队，即使没人给它单独打分。",
        "在 FrontierScience 上，同一模型独自工作得 55.9%，组队得 63.5%。",
      ],
      sections: [
        { heading: "任务单会在执行中长出来", paragraphs: [
          "想象你在核对一份报告。负责查正文的人读到一半，才发现附录用了另一种统计口径。负责人现在可以亲自查，也可以找一位新专家专看附录。后面这份工作在最初的分工表上根本没有。",
        ] },
        { heading: "同一套参数，几个不同的工位", paragraphs: [
          "Avalon 的负责人和专家共享策略参数，各自承担不同职责，在留言板和共享工作区交换材料。一次任务结束后，全体成员用共同的团队优势信号学习。训练省去了给每条中间消息单独打分的步骤。只看一次团队高分，你能分辨是谁帮了忙吗？",
        ] },
        { heading: "读实验先找停表的位置", paragraphs: [
          "报告展示了同一模型独自工作和组织团队的差别。在 FrontierScience 上，团队取得 63.5%，单智能体为 55.9%。另一项 DRACO 实验专门限制查资料的时间。到点后负责人还能阅读专家的材料并撰写最终报告，写报告没有限时。",
          "如果要给一个十分钟后开会的人送去报告，你会在资料收齐时停表，还是在报告可读时停表？翻到第 3.2.2.1 节对照自己的答案。",
        ] },
      ],
    },
    en: {
      title: "A new lead turns up. Who should follow it?",
      subtitle: "Avalon-M1 lets a lead recruit specialists mid-task and trains them on the team's outcome.",
      authors: "Iliyan Zarov et al.",
      topic: "Learning to collaborate",
      preview: [
        "Imagine checking a report and discovering halfway through that the appendix counts cases differently. Nobody was assigned to check that.",
        "Avalon-M1 lets the lead recruit a specialist on the spot. Both use the same model weights, in different roles.",
        "The team learns from the outcome of the whole job. A useful message can help without ever receiving a separate grade.",
        "On FrontierScience, the same model scored 55.9% alone and 63.5% in a team.",
      ],
      sections: [
        { heading: "The job that appeared halfway through", paragraphs: [
          "Imagine checking a report when a colleague notices that the appendix counts cases differently. The lead can investigate in person or bring in a specialist to read the appendix. That second assignment did not exist when the team first divided up the work.",
        ] },
        { heading: "One policy, several desks", paragraphs: [
          "Avalon's lead and specialists share policy weights. They take different roles and exchange findings through a message board and a shared workspace. After a task, the whole team learns from the same collective advantage. That gives training a signal without requiring a separate grade for each message, although a high team score alone tells us little about who made the difference.",
        ] },
        { heading: "Find the moment the clock stops", paragraphs: [
          "On FrontierScience, the model scores 55.9% working alone and 63.5% in an organization. A separate DRACO experiment puts a time limit on research. Once it expires, the lead can read the specialists' findings and write the final report with no writing deadline.",
          "If your meeting starts in ten minutes, when should the clock stop? When the evidence is in, or when you can read the report? Compare your answer with Section 3.2.2.1.",
        ] },
      ],
    },
  },
  {
    id: "mcpp",
    kind: "mcpp",
    year: 2026,
    paperTitle: "On Time, Within Budget: Constraint-Driven Online Resource Allocation for Agentic Workflows",
    source: "https://arxiv.org/abs/2605.06110v2",
    zh: {
      title: "只剩一分钟，下一次调用该花在哪？",
      subtitle: "MCPP 用整项工作按时、按预算完成的机会衡量眼前的一步。",
      authors: "Xinglin Wang、Zishen Liu 等",
      topic: "资源分配",
      preview: [
        "假设一分钟内要写好一个函数，还得跑测试。你可以请第二个模型另写一版，但还剩多少时间验证？",
        "MCPP 先看整张任务图，估算选哪个模型、并行试几次，才更可能在时间和预算内做完整件事。",
        "拿到当前结果后，再用剩余的时间和钱重新算。",
        "论文用编程和证明任务的真实模型运行记录做模拟。评价看的是整项任务最后有没有做完。",
      ],
      sections: [
        { heading: "局部成功不等于交得了稿", paragraphs: [
          "设想还剩一分钟，必须先写完一个函数，再用测试验证它。多请一个模型写第二份实现，也许更容易得到可用代码。可如果写代码就花光预算，后面的验证该怎么办？同一笔钱的价值取决于后面还有哪些关卡。",
        ] },
        { heading: "先在可能的未来里算一遍", paragraphs: [
          "MCPP 的起点是一张给定的子任务依赖图。对当前可执行的节点，规划器可以选择模型和并行采样次数。它利用各模型在各节点的成功率和输出长度估计，模拟多种方案，比较完成整张图的概率。执行当前分配，看到实际结果，再用剩余的时间和钱重算。",
        ] },
        { heading: "怎样读图 2", paragraphs: [
          "作者在 CodeFlow 的编程流程和 ProofFlow 的证明流程上做比较，用预先收集的真实模型执行记录构建模拟实验。图 2 在同一组时限和预算下比较完整流程的成功概率。单个节点通过率提高，只有传导到最终交付时，才会计入这个指标。",
          "留意第 3.1 节的输入。如果“检查附录”已经是图中的一个节点，MCPP 可以替它选模型和算力。如果读到正文才知道要查附录，哪个部件需要先把这个新任务提出来？",
        ] },
      ],
    },
    en: {
      title: "One minute left. Where should the next call go?",
      subtitle: "MCPP judges a choice by the chance that the whole workflow finishes on time and within budget.",
      authors: "Xinglin Wang, Zishen Liu et al.",
      topic: "Resource allocation",
      preview: [
        "Suppose you have one minute to write a function and test it. A second model could try another implementation. What would that leave for testing?",
        "MCPP looks ahead through the task graph to decide which model to call and how many attempts to fund.",
        "Once a result comes in, it plans again with the time and money left.",
        "The authors simulated programming and proof workflows from recorded model runs. Finishing the entire job was what counted.",
      ],
      sections: [
        { heading: "A passing node can still mean a failed job", paragraphs: [
          "Suppose you have a minute to implement a function and then verify it. A second attempt at writing the function may give you a better implementation. Spend the whole budget there, though, and you have nothing left to test it. The value of another call depends on the work downstream.",
        ] },
        { heading: "Try the allocation in imagined futures", paragraphs: [
          "MCPP starts with a known graph of dependent subtasks. For each ready node, it can choose a model and a number of parallel samples. It uses estimated success rates and output lengths to simulate alternatives and compare their chances of finishing the entire graph. It carries out the current allocation, observes the result and plans again with the remaining time and money.",
        ] },
        { heading: "What Figure 2 measures", paragraphs: [
          "The authors construct simulations from recorded model runs on CodeFlow programming tasks and ProofFlow proof tasks. Figure 2 compares the probability of completing the entire workflow under matched deadlines and budgets. An improvement on one node counts only if it helps deliver the final result.",
          "Look at the input in Section 3.1. The planner can allocate resources to an existing node called “check appendix.” If nobody knew the appendix needed checking until a discrepancy appeared, who would add that node?",
        ] },
      ],
    },
  },
];
