globalThis.CITETOK_PAPERS = [
  {
    id: "infra",
    title: "InfraMind: Infrastructure-Aware Multi-Agent Orchestration",
    short: "InfraMind",
    headline: "显卡排起队，还要叫几个助手？",
    topic: "推理系统",
    authors: "Ahasan Kabir、Mengxin Zheng、Qian Lou",
    date: "2026.06",
    source: "https://arxiv.org/abs/2606.11440v2",
    summary: "InfraMind 在请求到达时确定团队人数和分工。任务进行中，系统还会检查服务队列和剩余时间，决定下一次用哪个模型、思考多深。",
    takeaway: "看图 3，找到团队人数被锁定的那一刻。如果新的疑点在那之后才出现，系统还能做什么？",
    cues: [
      { start: 0, label: "排队的代价", text: "同一道题，显卡正在排队，还要叫几个助手？" },
      { start: 3.91, label: "开局定团队", text: "请求到达时，规划器先看队列和时限，再决定团队人数和分工。" },
      { start: 9.82, label: "途中选模型", text: "开工以后，人数已经定了。每次调用前，系统还能换模型，或选更快的推理方式。" }
    ]
  },
  {
    id: "kimi",
    title: "Kimi K2.5: Visual Agentic Intelligence",
    short: "Kimi K2.5",
    headline: "三个助手并行，为什么还得等？",
    topic: "多智能体",
    authors: "Kimi Team",
    date: "2026.02",
    source: "https://arxiv.org/abs/2602.02276v2",
    summary: "Kimi 固定助手的参数，训练主智能体决定怎样分工。它用各阶段最长分支的步数衡量并行推理，并在评测中另测实际耗时。",
    takeaway: "读第 3 节的关键步数公式。给一条分支加上排队时间，公式和秒表各会怎么变？",
    cues: [
      { start: 0, label: "三个助手", text: "三个助手各走两步、五步和八步。主智能体要等多久？" },
      { start: 4.74, label: "最长的分支", text: "同时开工，得等最慢的八步走完。训练时，助手保持不变，主智能体学习怎样拆任务。" },
      { start: 11.98, label: "秒表里的等待", text: "现在给最慢的助手多加十五秒排队。关键步数没变，用户却要多等十五秒。" }
    ]
  },
  {
    id: "avalon",
    title: "Avalon-M1: Reinforcement Learning from Collective Rewards",
    short: "Avalon-M1",
    headline: "新线索来了，团队还能加人吗？",
    topic: "协作学习",
    authors: "Iliyan Zarov 等",
    date: "2026.10",
    source: "https://www.gr.inc/avalonm1.pdf",
    summary: "Avalon 的负责人能边做边组队。负责人和专家使用共享的策略参数，训练时依据整个团队取得的结果来更新。",
    takeaway: "翻到报告第 22–23 页。DRACO 的研究限时在哪一步结束？把最终交稿也计时，会怎样影响评价？",
    cues: [
      { start: 0, label: "中途来的线索", text: "报告写到一半，专家才发现一条新线索。谁来追？" },
      { start: 4.85, label: "临时增派专家", text: "负责人可以自己去查，也可以临时招一位专家。团队成员共用一套模型，通过留言板交换进展。" },
      { start: 12.71, label: "何时停表", text: "读限时研究实验要留意：查资料有时间限制，负责人最后写报告却没有。计时终点影响你怎样理解成绩。" }
    ]
  },
  {
    id: "mcpp",
    title: "On Time, Within Budget: Constraint-Driven Online Resource Allocation for Agentic Workflows",
    short: "On Time, Within Budget",
    headline: "还剩一分钟，下一步怎么花？",
    topic: "资源分配",
    authors: "Xinglin Wang、Zishen Liu 等",
    date: "2026.05",
    source: "https://arxiv.org/abs/2605.06110v2",
    summary: "MCPP 从给定的子任务图出发，估计不同资源分配能否让整个流程在时间和预算内完成。每取得一个结果，都有机会调整后续计划。",
    takeaway: "看第 5 页的决策状态。留给下一步的钱和时间都相同时，已经完成了哪些节点为什么仍然重要？",
    cues: [
      { start: 0, label: "只剩一分钟", text: "同样剩一分钟，两步任务已经做完和一步也没做，下一笔预算该怎么花？" },
      { start: 5.97, label: "模拟后续路径", text: "规划器先看已完成的子任务、剩余预算和时间，再模拟几种模型和并行次数的组合。" },
      { start: 13.09, label: "看到结果再计划", text: "它只执行眼前这一步。看到结果，再重算余下的安排，争取在两项限制内做完整个任务。" }
    ]
  }
];
