export default {
  id: 'pillm',
  kind: 'pillm',
  shortName: 'PiLLM',
  venue: 'EuroSys 2026',
  tags: ['LLM Inference', 'Resource Scheduling', 'CCF-A'],
  year: 2026,
  paperTitle: 'PiLLM: Resource-Efficient LLM Inference Using Workload Prediction',
  source: 'https://doi.org/10.1145/3767295.3769393',
  pdf: 'https://dl.acm.org/doi/pdf/10.1145/3767295.3769393',
  zh: {
    title: '同样来一百个请求，该开几张 GPU？',
    subtitle: '一批请求里，谁会写出长答案很难猜。PiLLM 换了一个预测目标：这一批合起来要占多少资源？',
    authors: 'Yunqian Fan、Shihao Bai、Ruihao Gong、Zaijun Wang、Rui Fan',
    topic: '推理系统',
    preview: [
      '一百句短问候和一百份长文档，在请求计数器上看起来一样。GPU 接到的活儿却差得很远。',
      'PiLLM 用最近一段时间的输入和输出长度估算整批需求，再决定集群开几张卡、卡上还能接多少请求。',
      '在 Document 负载上，固定满配与 PiLLM 的平均用卡量之比是 3.06。要读懂这个倍数，还得知道每个请求允许多等多久。'
    ],
    sections: [
      {
        heading: '一百个请求有多重？',
        paragraphs: [
          '想象两分钟内各有一百个请求到来。第一分钟，大家让助手改一句话。第二分钟，大家各贴进一份合同，只问一个期限。两分钟的到达率相同，读完输入的工作量却变了。翻到图 1，把一天里的请求数曲线与作者用 token 数的平方和表示的计算需求对照。有些尖峰只出现在后一条曲线上。',
          '一份合同进来时，服务端已经知道输入有多长。模型先并行处理输入（prefill，预填充），再逐个生成输出 token（decode，解码）。答案要写多长，要等到模型停笔才知道。运营者得在此之前作两个决定：集群给两个阶段各开几张卡，每张卡又能接下多少还在生成的请求。'
        ],
        locator: '图 1 · 一天内的请求数与计算需求', page: 2
      },
      {
        heading: '猜整批的平均长度，误差能小多少？',
        paragraphs: [
          'PiLLM 在滑动窗口里记录近期请求的长度，算出平均值 μ 和标准差 σ。对含 n 个请求的一批，它给平均输出长度留出的余量是 z × σ/√n。z 取决于调度者愿意承受多大的低估风险。例如，近期长度分布相近时，批量从 16 增到 64，公式给平均值预留的余量就减半。一段特别长的回答仍然可以继续写。',
          '再看公式 2。估算预填充计算量时，作者同时用到各输入长度的平方和与长度之和。两批请求的总 token 数相同，较长的输入集中在少数请求上，平方和就会更大。系数通过离线测量校准，在线只需更新长度统计。这也解释了为什么仅仅数请求、甚至只数总 token 都会漏掉一部分工作量。'
        ],
        locator: '§4.1 · 批均值的上界与公式 2', page: 5
      },
      {
        heading: '长合同已经来了，能等下一轮扩容吗？',
        paragraphs: [
          '较长的调度窗口负责规划容量。PiLLM 把预测的工作量除以单个实例在目标时间内能做的工作，向上取整，再检查显存约束。预填充和解码各算一遍。这样，突然进来许多长文档时，可以单独增加负责读输入的实例。',
          '较短的窗口处理已经抵达的请求。调度器优先用空闲实例，否则检查最早能腾出手的实例：把这份合同排进去，还赶得上它的期限吗？赶不上的请求进入突发队列。算法 2 按期限试组批次，检查显存、时间和预计利用率。有备用实例且批次值得开卡时就启动。零星请求也可能继续排队。'
        ],
        locator: '§4.3 · 公式 5、算法 1 和算法 2', page: 6
      },
      {
        heading: '短回答腾出的显存，长回答能接着用吗？',
        paragraphs: [
          '能。模型解码时要保留已处理 token 的键和值，称为 KV 缓存。假设同一批中有个请求答到第 12 个 token 就结束，另一个还在写。若每个请求都独占按最长可能答案预留的容量，短回答的预留会挤掉本可以进来的请求。另一个极端是只给眼前这一步留空间，等几个长回答同时增长，就可能要把正在运行的请求逐出。',
          'PiLLM 在 LightLLM 的 token 槽位上实现批次共享的显存预算。请求结束后归还槽位，仍在生成的请求可以从池中再取。不同用户共享的是可用空间，各自的键和值仍属于各自的请求。预测整批的长度之所以有用，是因为执行器真的能在批内调剂这块空间。'
        ],
        locator: '§5.3–5.4 · 共享显存预算与分离的实例池', page: 8
      },
      {
        heading: '表 2 的 3.06 倍，分子和分母各是什么？',
        paragraphs: [
          '作者用 8 张互联的 H800 跑 LLaMA-3.1 8B，每个阶段可用 1 到 4 个实例。对每个请求，他们先在固定满配下测出参考执行时间，再把时限设为参考值的 1.2 倍。每个请求都有自己的尺子。测试包含公开的 BurstGPT、MoonCake 轨迹，以及按生产模式构造的助手、对话、文档三类负载。',
          '在 Document 这一行，固定满配的用卡量除以 PiLLM 的平均用卡量等于 3.06，也就是平均用了满配的约 33%。该行预填充和解码均有 100% 达到各自的时限。换到 Assistant，节省倍数缩到 1.62，预填充达标率为 99.1%。想知道一次交互是否更快，要另外看执行时间分布。'
        ],
        locator: '§6.1–6.2 · 逐请求时限与表 2', page: 9
      },
      {
        heading: '把两项结果放在一起，再选调度器',
        paragraphs: [
          '表 4 的 Conversation 行最值得停一下。先看 KV 显存利用率：PiLLM 为 91.06%，vLLM 的贪心策略为 91.50%。只看这一列，两者很接近。再看驱逐率，同一次比较变成 0.05% 对 68.39%。换成 PastFuture，驱逐率为零，显存利用率是 52.15%。这组实验固定了模型、请求顺序和底层计算内核，比较的是组批策略。',
          '也值得把表格翻到底。摘要给出的驱逐率是低于 0.1%，而表 4 的 Assistant 为 0.32%，Document 为 0.53%。如果你要为自己的服务选策略，先找到和自己流量最像的一行，再同时看显存利用率与驱逐率。用它们可以判断多接请求要付出多少中断代价。'
        ],
        locator: '§6.4 · 表 4，同一负载下的四种组批策略', page: 11
      },
      {
        heading: '如果一组 Agent 同时发请求呢？',
        paragraphs: [
          '设想四个助手同时被派去读报告，生成长度可能随同一份任务一起变长。前面把批量放大四倍、把平均值余量减半的推导，依赖样本之间足够独立。若四个助手总是一起写长答案，历史平均长度可能依然准确，共同冲高的风险却容易低估。',
          '这是读完论文后可以做的一个实验。保留每个请求的长度和总数，一次回放原来的到达顺序，一次打散同时到达的请求，比较相同显存预算下的驱逐率和尾延迟。原文在附录 A 把 MoonCake 与 BurstGPT 混合，表 6 给出驱逐率 0.48%。这个数可以作参照，成组到达的 Agent 流量还需要单独测量。'
        ],
        locator: '附录 A · 公式 6 与表 6 的混合负载实验', page: 14
      }
    ]
  },
  en: {
    title: 'A hundred requests arrive. How many GPUs do they need?',
    subtitle: 'Which reply will run long is hard to guess. PiLLM estimates what a batch of replies will need between them.',
    authors: 'Yunqian Fan, Shihao Bai, Ruihao Gong, Zaijun Wang and Rui Fan',
    topic: 'Inference systems',
    preview: [
      'A hundred greetings and a hundred contracts look identical to a request counter. They give the GPUs very different jobs.',
      'PiLLM uses recent prompt and reply lengths to decide how many GPUs to keep active and how many requests can share each one.',
      'On the Document workload, fixed peak provisioning used 3.06 times as many GPUs on average. What latency target did the smaller fleet have to meet?'
    ],
    sections: [
      {
        heading: 'How much work is in a hundred requests?',
        paragraphs: [
          'Imagine two minutes with a hundred arrivals each. In the first minute everyone asks for a sentence edit. In the next everyone pastes a contract and asks for its expiry date. The arrival rate holds steady while the work of reading the prompts changes. Figure 1 puts a day of request counts beside a proxy for compute demand, the sum of squared token counts. Some spikes show up only on the second curve.',
          'The server knows a contract’s length as soon as it arrives. The model first processes its input in parallel, a phase called prefill, then generates output one token at a time during decode. The length of the reply becomes known only when it ends. Before then, the operator must decide how many GPUs to assign to each phase and how many unfinished requests each GPU can accommodate.'
        ],
        locator: 'Figure 1 · Request counts and compute demand over a day', page: 2
      },
      {
        heading: 'How much easier is it to predict a batch average?',
        paragraphs: [
          'Over a sliding window of recent requests, PiLLM estimates the mean length μ and standard deviation σ. For a batch of n requests it adds a margin of z × σ/√n to the estimated average output length. The choice of z reflects how much risk of underestimation the scheduler will accept. With comparable recent traffic, growing the batch from 16 to 64 halves the margin on the average. An individual answer can still run long.',
          'Equation 2 turns lengths into a compute estimate. Its prefill term uses both the sum of input lengths and the sum of their squares. Two batches can have the same total token count. Concentrating those tokens in a few very long prompts gives a larger sum of squares. The coefficients come from offline calibration. The runtime only has to update the statistics.'
        ],
        locator: '§4.1 · Bound on the batch mean and Equation 2', page: 5
      },
      {
        heading: 'Can a long contract wait until the next scaling decision?',
        paragraphs: [
          'On its longer planning window, PiLLM divides the anticipated work by what one instance can do within the time target, rounds up, then checks the memory constraint. It sizes the prefill and decode pools separately. A rush of long documents can therefore justify more instances just to read the inputs.',
          'A shorter window deals with requests that have already arrived. The dispatcher tries an idle instance, then the busy instance expected to finish first. Would adding this contract still meet its deadline? Requests that look likely to miss go into a spike queue. Algorithm 2 groups them by deadline and checks memory, time and projected utilization. A sufficiently busy batch can activate a spare instance. A lone request may have to wait.'
        ],
        locator: '§4.3 · Equation 5 and Algorithms 1–2', page: 6
      },
      {
        heading: 'Can a long reply use the memory a short reply gives back?',
        paragraphs: [
          'During generation, the model retains keys and values for tokens it has processed, the KV cache. Suppose one reply finishes after twelve tokens while a second is still growing. Reserving each request’s maximum possible space would crowd out other work. Reserving just enough for the next step can force an eviction when several long replies grow together.',
          'PiLLM uses LightLLM’s token slots to share a memory budget across the batch. A finished request returns slots to the pool. An active request can claim them for its own keys and values. This allocation rule gives the statistical forecast a practical use. Individual replies have room to depart from the estimated average while the batch fits in memory.'
        ],
        locator: '§§5.3–5.4 · Shared memory budget and separate instance pools', page: 8
      },
      {
        heading: 'What does the 3.06× in Table 2 actually divide?',
        paragraphs: [
          'The authors ran LLaMA-3.1 8B on eight interconnected H800 GPUs, with one to four instances available per phase. They timed each request at fixed maximum allocation, then set its target to 1.2 times that reference. An interactive prompt and a lengthy document each had their own yardstick. The tests used public BurstGPT and MoonCake traces plus assistant, conversation and document workloads derived from production patterns.',
          'For Document, dividing the baseline GPU count by PiLLM’s average count gives 3.06. PiLLM thus used about 33% of peak provisioned capacity on average, with 100% meeting their targets in both prefill and decode. On Assistant the factor fell to 1.62 and prefill attainment was 99.1%. To find out whether a particular interaction got faster, you would need to look at the execution-time distribution.'
        ],
        locator: '§§6.1–6.2 · Per-request time targets and Table 2', page: 9
      },
      {
        heading: 'Read two columns before choosing a scheduler',
        paragraphs: [
          'Start with the Conversation row of Table 4. PiLLM used 91.06% of KV memory. The greedy vLLM policy used 91.50%. Now read across to evictions. 0.05% for PiLLM and 68.39% for vLLM. PastFuture had zero evictions and used 52.15% of memory. This comparison keeps the model, arrival order and underlying kernels fixed to isolate the batching policy.',
          'Read to the bottom of the table, too. The abstract quotes an eviction rate below 0.1%. Table 4 records 0.32% for PiLLM on Assistant and 0.53% on Document. To judge a deployment of your own, pick the row that resembles your traffic and read utilization alongside eviction. Together they tell you how often keeping memory full interrupted ongoing work.'
        ],
        locator: '§6.4 · Table 4, four batching policies on the same workloads', page: 11
      },
      {
        heading: 'What if several agents call the service together?',
        paragraphs: [
          'Imagine four agents reading sections of the same report. A hard assignment might draw long replies from all four at once. The earlier calculation that quadrupling the batch halves the margin assumes enough independence between samples. Even an accurate historical mean can conceal the risk that the replies run long together.',
          'Here is an experiment to try. Keep the request lengths and total count fixed. Replay the original arrivals, then shuffle which requests arrive together. At the same memory budget, compare evictions and tail latency. In Appendix A the authors mix MoonCake with BurstGPT and report 0.48% evictions in Table 6. That gives a reference point. Correlated bursts from a team of agents would be a separate test.'
        ],
        locator: 'Appendix A · Equation 6 and mixed workloads in Table 6', page: 14
      }
    ]
  }
};
