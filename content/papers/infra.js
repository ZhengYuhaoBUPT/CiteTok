export default {
  "id": "infra",
  "kind": "infra",
  "shortName": "InfraMind",
  "venue": "arXiv",
  "tags": ["Agent RL", "Multi-Agent", "LLM Inference", "Resource Scheduling"],
  "year": 2026,
  "paperTitle": "InfraMind: Infrastructure-Aware Multi-Agent Orchestration",
  "source": "https://arxiv.org/abs/2606.11440v2",
  "pdf": "https://arxiv.org/pdf/2606.11440v2",
  "zh": {
    "title": "显卡排起队，还值得请一个助手吗？",
    "subtitle": "InfraMind 把队列长度和交付时限带进智能体的分工决策。",
    "authors": "Ahasan Kabir、Mengxin Zheng、Qian Lou",
    "topic": "推理系统",
    "preview": [
      "假设离交卷只剩 30 秒，验算模型却要排 20 秒的队。还要把题交给它吗？",
      "InfraMind 接题时定好角色，每次真正调用模型前，再看队列和剩余时间，决定用哪个模型、推理多深。",
      "同样按截止时间排队，500 道 MATH 题里，InfraMind 有 169 道按时答对，MasRouter 有 102 道。",
      "换个指标，结论还会变。一次消融中，读得到负载的策略按时答对更多题，最终答对的总数却少了。"
    ],
    "sections": [
      {
        "heading": "迟到一秒，一道题算几分？",
        "paragraphs": [
          "设想一道数学题限时 30 秒。负责验算的强模型平时值得等，今天它的队列却要耗掉 20 秒。题目和模型能力都一样，变化的是另请人验算还能带来多少收益。InfraMind 问的是，协调多个模型时，什么时候值得向忙碌的服务器再要一次计算？",
          "第 3.1 节给出了一个判断条件。如果高负载和低负载下的最佳选择恰好反过来，知道当前负载就有价值。这个推导针对最优决策。真正学出来的调度器能拿回多少收益，要看后面的实验。"
        ],
        "locator": "§3.1 · 公式 3–5",
        "page": 4
      },
      {
        "heading": "先定下谁负责，再决定这一棒怎么跑",
        "paragraphs": [
          "一个请求到来时，规划器把问题表示、时间预算和机器的初始负载送入一串决策模块，定下协作结构、人数和角色。这张角色图一直用到交卷。执行到某个角色时，系统才重新读取队列深度、端到端延迟、KV 缓存占用，以及这条依赖路径还剩多少时间。",
          "这一步同时选模型和提示策略。Flash 要求直接给答案，Concise 要求两三步推导，DeepThink 要求仔细推理并核验。用五个模型时，共有 15 种组合。回到验算的例子，同一个角色可以改用队列较短的模型，再把省下的时间花在核验上。"
        ],
        "locator": "图 3、算法 1 与 §4.2",
        "page": 5
      },
      {
        "heading": "训练时给时间定价",
        "paragraphs": [
          "各个大模型的参数固定。规划器用 REINFORCE 学习选图，执行器用 PPO 学习选动作。两者都看到最终答案是否正确。规划器还要支付整项任务耗时与预算之比，执行器则为本次调用耗掉的预算付费。两项时间开销共用一个系数 λ。若一批任务平均超支，下一批的时间就更贵。",
          "上线后，两套策略固定，每次调用仍重新读负载。底层队列另有一条规则 EDF，把绝对截止时间更早的待处理请求排在前面。已经开始生成的调用会运行到结束。这一区分决定了实验该怎样设对照。"
        ],
        "locator": "§4.3–4.4 · 公式 7–9",
        "page": 6
      },
      {
        "heading": "把排队规则固定，再比较答卷",
        "paragraphs": [
          "主实验用两张 B200 运行五个模型。最值得细看的是 500 道 MATH 题的单独对照。平均每分钟到达 50 个请求，各方法使用相同的 EDF 队列，每题分配 10、30、50、100、200 或 300 秒的时限。分母是全部 500 道题，只有答对且按时交付才计一分。",
          "InfraMind 得到 33.8%，根据题意选择协作方式的 MasRouter 得到 20.4%，相当于多交付了 67 份按时的正确答案。两者平均耗时分别约 160 和 329 秒。表 1 的交付列统一用 300 秒作门槛，其中的比例回答另一个问题。"
        ],
        "locator": "§5.2 · 共用 EDF 的 MATH 实验",
        "page": 7
      },
      {
        "heading": "看机器负载，究竟换来了什么？",
        "paragraphs": [
          "在 MMLU-Pro 的另一组配对实验中，每分钟 100 个请求，每题 300 秒。作者重新训练执行器，保留题意和预算输入，把队列、延迟及缓存信号置零。恢复这些信号后，不限时准确率从 61.0% 降到 57.8%，按时答对率却从 21.8% 升到 28.0%，平均耗时由 739 秒降到 373 秒。",
          "这组数字说明系统学会了一种取舍。如果你只关心最终能否答对，会偏爱前一种策略；如果下课前就需要答案，后一种更有用。若要进一步知道收益有多少来自动态选人数，还需要只改变人数决策、保持其余策略一致的对照。"
        ],
        "locator": "附录 E · 表 8",
        "page": 19
      }
    ]
  },
  "en": {
    "title": "The GPUs are busy. Is a second opinion worth it?",
    "subtitle": "InfraMind lets the serving queue and the delivery deadline shape the team's work.",
    "authors": "Ahasan Kabir, Mengxin Zheng and Qian Lou",
    "topic": "Inference systems",
    "preview": [
      "Imagine a thirty-second deadline and a twenty-second queue for a second opinion. Is the check worth requesting?",
      "InfraMind assigns roles when a question arrives. Before each call it checks the queue and time left to choose a model and a reasoning strategy.",
      "With the same deadline-first queue, InfraMind answered 169 of 500 MATH questions correctly and on time. MasRouter answered 102.",
      "One ablation reveals a trade-off: observing load produced more correct answers on time, yet fewer correct answers overall."
    ],
    "sections": [
      {
        "heading": "What is a correct answer worth one second late?",
        "paragraphs": [
          "Imagine a thirty-second deadline for a math problem. A second solver is usually worth consulting, but today the GPU serving it has a twenty-second queue. Both the problem and the solver are just as good as yesterday. What has changed is how much time will remain to use the second opinion.",
          "Section 3.1 formalizes the intuition. If busy and idle queues reverse the ranking of two actions, a decision maker who can observe the load has an advantage. The argument compares optimal decision rules. Measuring how much of that advantage a trained policy can recover requires a separate test."
        ],
        "locator": "§3.1 · Equations 3–5",
        "page": 4
      },
      {
        "heading": "Choose the roles now and the computation later",
        "paragraphs": [
          "On arrival, a planner combines the question with its budget and the initial load to choose a collaboration structure, headcount and roles. That graph stays fixed through delivery. Just before each role needs a model, the executor checks queue depths, end-to-end latencies, KV-cache use and the time left along the dependency path.",
          "One action selects both a model and a prompt. Flash requests a direct answer, Concise asks for two or three steps, and DeepThink asks for reasoning and verification. Five models give fifteen possible pairs. A verification role could choose a less congested model and spend the time it saves checking its work."
        ],
        "locator": "Figure 3, Algorithm 1 and §4.2",
        "page": 5
      },
      {
        "heading": "Teach both decisions a price for time",
        "paragraphs": [
          "The underlying language models stay frozen. REINFORCE trains the planner and PPO trains the executor. Both receive the correctness of the final answer. The planner pays for the fraction of the deadline consumed by the whole workflow. The executor pays for the fraction spent on its particular call. They share a price for time, λ, which rises when a batch overspends on average.",
          "At deployment the policies stay fixed while the executor refreshes the inputs. Earliest-deadline-first scheduling, or EDF, separately decides which waiting call enters service next. Calls already generating finish normally. To isolate the value of orchestration, compare methods that share the same queue rule."
        ],
        "locator": "§§4.3–4.4 · Equations 7–9",
        "page": 6
      },
      {
        "heading": "Hold the queue rule fixed",
        "paragraphs": [
          "The main deployment serves five models on two B200 GPUs. In a separate comparison, 500 MATH questions arrive at an average of fifty requests per minute. Each method receives the same per-question deadlines of 10, 30, 50, 100, 200 or 300 seconds and runs with EDF. Only correct answers delivered before or at their own deadline earn credit.",
          "InfraMind delivered 33.8% of all answers correctly and on time, against 20.4% for the task-aware MasRouter. That is 67 additional useful deliveries out of 500. Mean latency was about 160 versus 329 seconds. Table 1 applies a uniform 300-second delivery threshold, so its percentages answer a different question."
        ],
        "locator": "§5.2 · Common-EDF MATH comparison",
        "page": 7
      },
      {
        "heading": "What do the live readings buy?",
        "paragraphs": [
          "In a paired MMLU-Pro experiment at 100 requests per minute and a 300-second deadline, the authors retrained the executor with its queue, latency and cache inputs zeroed. It still saw the question and remaining budget. Restoring telemetry reduced raw accuracy from 61.0% to 57.8%, raised correct on-time delivery from 21.8% to 28.0%, and cut mean latency from 739 to 373 seconds.",
          "Which system you would deploy depends on when you can use its answer. This comparison gives evidence about the executor. To measure the value of adaptive team size separately, you would need a comparison that changed the headcount decision while keeping the other policies fixed."
        ],
        "locator": "Appendix E · Table 8",
        "page": 19
      }
    ]
  }
};
