export default {
  "id": "avalon",
  "kind": "avalon",
  "shortName": "Avalon-M1",
  "venue": "Technical report",
  "tags": ["Agent RL", "Multi-Agent", "Credit Assignment"],
  "year": 2026,
  "paperTitle": "Avalon-M1: Reinforcement Learning from Collective Rewards",
  "source": "https://www.gr.inc/avalonm1.pdf",
  "pdf": "https://www.gr.inc/avalonm1.pdf",
  "zh": {
    "title": "查到一半冒出新线索，该交给谁？",
    "subtitle": "Avalon-M1 让负责人随时招募专家，再用全队的结果一起训练。",
    "authors": "Iliyan Zarov 等",
    "topic": "协作学习",
    "preview": [
      "在一次光栅设计任务里，优化者交出一个解。队友从数据文件重算了 30 种条件，发现设计违反了全部光学约束。",
      "优化者回头复算，找到了脚本里的错误。两个角色用的是同一套模型，查错的人自己跑了一遍数据。",
      "这种分工值不值？在 FrontierScience 上，单独答题得 55.9%，允许招最多八位专家得 63.5%。",
      "到了软件修复的困难子集，给单智能体同等输出额度反而更好。表 3 里这两行值得放在一起读。"
    ],
    "sections": [
      {
        "heading": "一次复核，怎样改变整个团队的答案？",
        "paragraphs": [
          "优化者交上来的光栅设计很有说服力。结构对称，单元数也对，它的脚本算出稳健目标值为 0.167681。复核者拿到同一批数据文件，把信道和刻蚀条件合起来的 30 种情形逐个重算，得到 0.00148。设计满足制造要求，却违反了全部光学约束。优化者按这条线索回头检查，确认自己的脚本有错。负责人由此有了根据：原来的分数靠不住，这份设计还不能交。",
          "两位成员用的是同一套模型参数。复核者能发现问题，靠的是拿到原始文件、另算一遍，再把可复现的矛盾告诉当事人。如果只让第二个模型读第一个模型写好的结论，再问一句“你同意吗”，就缺了这条记录里真正有用的步骤。同一页还有反例：一位复核者认为队友认错了分子中的环，原作者只好指出，复核意见本身数漏了一个碳。",
          "案例能说明复核如何改变一次决策，却算不出平均收益。读后面的实验时，可以一直带着一个问题：把复核者耗掉的计算也给原来的模型，它能否自己查出错？"
        ],
        "locator": "附录 E · 光栅设计复核记录",
        "page": 62
      },
      {
        "heading": "模型相同，谁来决定每个人看见什么？",
        "paragraphs": [
          "负责人先读题，进入计划模式，写下需要哪些岗位、各自的职责，再分配工具。任务进行到一半，仍可换人、增聘或调整某个岗位的工具。B2 表示同时最多聘两位专家，算上负责人可以有三位成员。这里的专家指分配给模型的一份工作。不同岗位的差别来自角色说明、读到的消息以及自己调用工具得到的结果。",
          "看图 3 的数据科学任务更容易理解这种分工。有人跑模型，往频道里报交叉验证分数；另一个人索取队友已经做出来的特征，再试别的模型。短进展可以直接发消息，长材料可以放进共享档案。订阅频道的成员可选看全文、只看摘要提示或静音。即使两个成员有权访问同一个工作区，他们实际读到的材料也可能很不一样。",
          "消息到达后的下一轮才会进入接收者的上下文。负责人可以继续动手，也可以调用等待消息的工具。于是，论文里的并行有边界：如果最终判断依赖复核数据，前面两人算得再快，负责人仍须等那条信息抵达才能利用它。"
        ],
        "locator": "§2.1、图 3 · 负责人、专家与留言板",
        "page": 9
      },
      {
        "heading": "只给团队打分，复核者怎么学？",
        "paragraphs": [
          "设想把光栅任务重跑多次。有的团队及时纠错，有的提交了错误设计，有的把时间都花在互发消息上。式 (3) 先将一次执行中各成员在各时刻获得的环境奖励相加。对于大部分环境，作者采用 CISPO，同一道任务的一组 16 次执行提供相对表现的参照。一组结果完全一样时，这组没有可用于区分决策的信号，会被丢掉。另有一部分追求长期财富的任务使用专门的风险敏感目标。",
          "得到这次执行的团队优势值后，负责人生成招聘指令、优化者生成设计、复核者生成质疑，这些由策略自己生成并参与训练的词元都用同一个值更新共享权重。接收到的工具输出、题目、别人的消息作为输入，不在接收者的损失上再算一次。一条复核意见就这样能影响两人的后续行动，只在它的作者那里直接产生训练损失。",
          "代价是归因很粗。团队得了高分，一条毫无帮助的消息也能沾光。此外，训练对少招人有额外惩罚，惩罚随未用名额增加。它鼓励模型练习组队。如果你关心负载高时该不该空着名额，这项激励要单独考虑。"
        ],
        "locator": "§2.2.2、式 (3) · 团队回报与招聘惩罚",
        "page": 12
      },
      {
        "heading": "一支队伍可能干上几小时，从哪里取得训练反馈？",
        "paragraphs": [
          "如果一个工程项目必须写完才能打分，早期模型可能经常交白卷。作者挑选了一些中途也能计分的长期环境。软件任务可以查看当前有多少测试通过。这样即使两支队都没写完，修通五个测试和一个也没修通仍可留下不同的学习信号。作者把最长执行时间从两小时逐步延长，到第 200 步刚超过五小时。",
          "时长只是训练课程的一部分。不同环境之间，按奖励变化的趋势调节抽样；在同一环境中，优先重放表现差异较大的题，同时留出机会给很久没见的题。分组跑同一道题有双重用途：一次好坏参半的结果既能告诉策略哪些轨迹相对更好，也提示采样器这道题值得再试。",
          "招聘上限也随任务抽取。20% 的执行预算留给单智能体，其余 80% 用于可聘专家的执行，最多可招八人；按训练词元数计，约 90% 来自组队执行。因此表里的 B0 是一个也练过独立答题的共享模型。复现时可以保留训练后的同一套权重，只在测试时改变允许招聘的上限。"
        ],
        "locator": "§2.2.3–2.2.4 · 时长课程、任务抽样与招聘预算",
        "page": 14
      },
      {
        "heading": "把同一模型单独使用，差多少？",
        "paragraphs": [
          "先盖住最后一列。FrontierScience 包含 100 道奥赛题和 60 道研究题，每题跑一次。B0、B2、B4、B8 依次得 55.9%、61.3%、59.0%、63.5%。从单人到八个名额上升 7.6 个百分点，中间却有回落。只看两端容易误以为多给名额必定涨分。上限也不等于每道题实际雇的人数。",
          "再看 S8。作者给独自工作的模型设了一道提交门槛：生成的输出词元达到 B8 的数量后才准交卷。提前提交会收到继续检查的指示。它在科学题上得 55.5%，与 B8 仍差 8.0 个百分点。换到 SWE-Bench Pro V2 的困难子集，51 道题以隐藏测试判定是否修好。三列分别是 B0 的 21.6%、B8 的 23.5%、S8 的 37.3%。若只拿团队和普通单人比较，这组实验甚至会让人选错部署方案。",
          "把两行放在一起，才知道该问哪个工程问题。科学题值得试多开工位，软件题的这一组结果更值得先给原工位追加推理额度。实验对齐的是输出词元数，输入长度、设备占用和实际账单要另外测量。这两行也没有对同一道题多跑几个种子，读者不能从中推出某一道题重复做时团队会赢几次。"
        ],
        "locator": "表 3、§3.2.1 · B0、B8 与延长思考的 S8",
        "page": 20
      },
      {
        "heading": "八个名额里，有多少时间花在协调上？",
        "paragraphs": [
          "给新同事布置任务、检查进度、把两份修改合在一起，这些动作和自己的任务争时间。作者从轨迹里找出作用于其他成员或共享组织的工具调用，用相应时间占工作时间的比重来估算协调开销。这个口径能从日志重建，但成员自己在上下文里思考如何分工，也可能占用没有标成协调的时间。",
          "在训练末尾 50 步的一组长期软件构建和交易环境里，聘一位专家时，协调占工作时间的 9%；聘八位时升至 32%。在六个留出的长期基准上，招聘上限为四和八时，对应比例约为 28% 和 34%。训练统计按实际人数分，测试按人数上限分，两组数字可以用来比较趋势，不能直接当作同一条曲线的额外采样点。",
          "交流太少的团队可能重复劳动，交流太多的团队可能一直没空动手。论文在同组执行里看到两头的表现都偏低，这是观察到的关联。想试清因果关系，可以对同一道题维持相同的成员和工具，只改变消息投递频率，观察纠错、重复工作和最终得分如何一起变化。"
        ],
        "locator": "§4.4.1、图 15 · 从工具调用估算协调时间",
        "page": 30
      },
      {
        "heading": "同样多的输出，为何会早一个多小时交卷？",
        "paragraphs": [
          "把每位成员的输出词元相加，可以知道模型生成了多少文字，却不知道用户等了多久。举个简化例子：两个专家同时各算十分钟，负责人读完结果再写五分钟。三份工作总计二十五分钟，而最早的交付时间是十五分钟。如果第二位专家必须等第一位提供数据，这条路径就会变长。要区分两种情况，日志必须保留招聘时刻、消息何时被读到以及工具何时返回。",
          "论文重放事件，为每个成员维护时钟；新聘专家从负责人当下的时刻起算。处理新增输入按每秒 15,000 个词元，生成输出按每秒 50 个词元，另加工具实测耗时。最后取最长的时钟。这种由日志推算的时间让团队之间能在统一的服务速率下比较，也把服务器真实的排队和批处理差异排除在外。",
          "在 IMO-ProofBench-Advanced 上，等输出额度的 S8 平均每题约需 121 分钟，八名额团队约需 38 分钟；表 3 的得分几乎相同，分别为 37.7% 与 37.5%。这里并行的看点是质量相近时提早约 83 分钟。若手里只有一张已占满的卡，还需重新量每个请求的排队时间，才能判断用户能否早这么久读到答案。"
        ],
        "locator": "§3.2.2 · 由事件日志重建耗时；图 6 见第 21 页",
        "page": 22
      },
      {
        "heading": "十分钟后要拿到报告，时钟该在哪里停？",
        "paragraphs": [
          "DRACO-Internal 让团队写研究报告。图 7 把单人和最多八位专家的团队放在同样的资料搜集期限里：3、5、10 或 20 分钟。到点前不许提交，时间一到撤掉专家，负责人仍可以读留言、翻档案，再不限时写完报告。评估用内部搜索索引和模型裁判，比较 100 项任务的平均评分，用的是第 170 步的较早检查点。",
          "三分钟组是团队表现落后的唯一一组。作者将其归因于招聘与分工吃掉了本来就很短的工作时间。其他期限下团队得分较高，说明在这套评估里，给专家更多查证时间能够改善交上去的内容。可是“资料搜到十分钟”，和“十分钟后开会的人已经拿到报告”，是两种不同的服务承诺。",
          "若你想据此研究有截止时间的主智能体，可以把终点移到读者收到报告的一刻。先记录请求到达、第一位专家启动、最后一份被采用的材料抵达和报告交付四个时间，再比较按时交付比例、报告质量与消耗的计算。这样能看出系统应当少开一个专家，还是应当提早停止搜索、把最后一分钟留给写作。这是顺着论文提出的新实验。"
        ],
        "locator": "§3.2.2.1 · 研究停止后的交稿规则；图 7 见前页",
        "page": 23
      }
    ]
  },
  "en": {
    "title": "A new lead turns up. Who should follow it?",
    "subtitle": "Avalon-M1 lets a lead recruit specialists mid-task and trains them on the team's outcome.",
    "authors": "Iliyan Zarov et al.",
    "topic": "Learning to collaborate",
    "preview": [
      "An optimizer proposed a diffraction grating. A teammate reran all thirty channel and etch cases from the data files. The design failed every optical constraint.",
      "The optimizer checked again and found a bug in its script. The verifier had the same model weights and did an independent calculation.",
      "On FrontierScience the model scored 55.9% alone and 63.5% when it could hire up to eight specialists.",
      "A hard software-repair benchmark tells a different story. Letting one agent match the team’s output tokens scored higher there. Both rows are in Table 3."
    ],
    "sections": [
      {
        "heading": "When does a second opinion change the answer?",
        "paragraphs": [
          "The proposed diffraction grating looked plausible. Its geometry met the fabrication constraints and the optimizer’s script reported a robust objective of 0.167681. A verifier opened the data files and recalculated all 30 combinations of channels and etch conditions. It got 0.00148. The design passed the manufacturing checks and failed every optical constraint. The optimizer repeated the calculation and acknowledged a bug in its script. The lead now had a concrete reason to hold the submission.",
          "Both roles ran the same model weights. What the verifier contributed was access to the original files, a separate calculation and a disagreement the designer could reproduce. Asking another model to approve a polished conclusion would leave out that operation. The same appendix gives a counterexample: a reviewer disputed a teammate’s reading of a chemical ring, and the teammate had to count the carbon atoms to correct the reviewer.",
          "This trace establishes how a review can change a decision. It says little about the average payoff. One question to carry through the experiments is whether the first worker could have caught its own error given all the computation spent on the reviewer."
        ],
        "locator": "Appendix E · Review of a diffraction-grating design",
        "page": 62
      },
      {
        "heading": "Who decides what each copy of the model sees?",
        "paragraphs": [
          "The lead receives the question and enters a planning mode. It names positions, describes their responsibilities and assigns tools. Later it can replace a worker, hire another or change tool access. B2 allows two simultaneous specialist hires, so there can be three participants counting the lead. A specialist is a job assigned to the shared model. Role instructions, messages actually read and the results of private tool calls give each instance a different working history.",
          "In the data-science run in Figure 3, workers post cross-validation scores and ask for features teammates have already engineered. A worker can pick up a feature set and try another model. Short updates travel through channels. Longer files stay in a shared archive. A channel subscriber can receive the whole post, a snippet and pointer, or nothing by default. Two agents with access to the same workspace can consequently reason from different evidence.",
          "A message appears at the recipient’s next turn boundary. The lead can do useful work in the meantime or explicitly wait for messages. A final verdict that depends on the verifier’s calculation still has to wait for the information to arrive, however fast the other workers finish."
        ],
        "locator": "§2.1 and Figure 3 · Roles and the message board",
        "page": 9
      },
      {
        "heading": "Who gets credit for catching a mistake?",
        "paragraphs": [
          "Imagine repeating the grating task. One team corrects the script, another submits the faulty design and a third spends much of its time exchanging messages. Equation 3 adds the rewards received across the members and time steps of one rollout. In most environments the authors use CISPO and compare performance in groups of 16 rollouts. A group in which every return is identical gives no relative advantage and is dropped. Some long-horizon wealth tasks use a separate risk-sensitive objective.",
          "One team advantage weights the loss on the eligible tokens members generated. The lead’s hiring instruction, the optimizer’s proposed design and the verifier’s challenge all update the same weights with that advantage. The prompt, tool results and incoming messages serve as observations. A review message can affect what both people do next, with a direct loss on the message only where its author generated it.",
          "Credit assignment is coarse. An irrelevant message on a successful team can share in the reward. Training also penalizes leaving hires unused, with a penalty that grows with the number of unused slots. That gives the model practice organizing a team. It matters if you later want a busy server to leave an expensive slot empty."
        ],
        "locator": "§2.2.2 and Equation 3 · Collective return and underhiring",
        "page": 12
      },
      {
        "heading": "How do you get feedback on work that can last for hours?",
        "paragraphs": [
          "If a project earns its first reward only upon completion, an early policy may repeatedly produce a blank score. The authors choose long-horizon environments that can score partial progress. In software work, the proportion of tests currently passing is one example. Two unfinished submissions can still give a useful comparison if one fixes five tests and the other fixes none. The maximum wall-clock horizon starts at two hours and rises to just over five hours at training step 200.",
          "Time is one part of the curriculum. Across environments the sampler follows trends in reward. Within an environment, it prioritizes tasks with large estimated advantages while reserving chances for tasks that have gone unseen. Running a group on one task serves two purposes. Mixed results can supply a learning signal about the trajectories and flag a task worth returning to.",
          "The hiring budget also varies. The authors allocate 20% of the rollout budget to solo runs and 80% to multi-agent runs with at most eight hires. About 90% of training tokens come from organizations. Hence B0 in the evaluation is the same trained model with practice working alone. A reproduction can hold those weights fixed and vary just the test-time cap."
        ],
        "locator": "§§2.2.3–2.2.4 · Time horizons, task sampling and hiring budgets",
        "page": 14
      },
      {
        "heading": "Give one agent the same output budget",
        "paragraphs": [
          "Cover the last column first. FrontierScience includes 100 Olympiad questions and 60 research questions, with one run per question. B0, B2, B4 and B8 score 55.9%, 61.3%, 59.0% and 63.5%, respectively. The difference between the endpoints is 7.6 percentage points. The middle columns contain a reversal. A larger cap can bring a lower score, and the cap does not reveal how many workers an individual problem used.",
          "Now uncover S8. A single agent must generate as many output tokens as B8 before it may submit. An early attempt is rejected with an instruction to keep working. S8 scores 55.5% on FrontierScience, leaving B8 ahead by 8.0 points. On the hard SWE-Bench Pro V2 subset, hidden tests decide which of 51 repairs count. B0 scores 21.6%, B8 scores 23.5% and S8 reaches 37.3%. Comparing the team only to ordinary solo inference would lead you to choose the weaker expanded-compute option here.",
          "For these science questions, parallel work deserves investigation. On this set of repairs, giving one worker more room deserves a trial first. The comparison matches output tokens. Input length, device occupancy and the bill still need measurement. One run per question also limits what these scores say about the repeatability of any individual solution."
        ],
        "locator": "Table 3 and §3.2.1 · B0, B8 and extended thinking (S8)",
        "page": 20
      },
      {
        "heading": "How much of an eight-hire team’s time goes into coordination?",
        "paragraphs": [
          "Assigning a job, checking progress and reconciling changes compete for time with doing the task. The authors identify tool calls that act on other agents or on the shared organization and estimate their share of working time. This can be reconstructed from a log. It may miss a worker privately reasoning about assignments without making an identifiable coordination call.",
          "In selected long-horizon software-build and trading environments over the final 50 training steps, the coordination share rises from 9% with one specialist to 32% with eight. On six held-out long-horizon benchmarks, coordination takes about 28% with a four-hire budget and 34% with eight. The training analysis groups by actual hires and the held-out figures group by hiring cap. They support a comparison of trends, not additional points on the same fitted curve.",
          "Teams that seldom communicate may duplicate work. Teams that communicate constantly may seldom finish it. Within groups the authors find below-average returns at both extremes, an observational relationship. A follow-up experiment could keep the problem, roster and tools fixed and vary how often messages are delivered, then count corrected errors, duplicated work and final score."
        ],
        "locator": "§4.4.1 and Figure 15 · Estimating coordination from tool use",
        "page": 30
      },
      {
        "heading": "How can matching token counts still save over an hour?",
        "paragraphs": [
          "Adding every worker’s output tokens measures text generated. It does not tell you how long the reader waits. Suppose two specialists work simultaneously for ten minutes each, then the lead spends five minutes synthesizing. There are 25 worker-minutes but a 15-minute path to delivery. If the second worker needs data from the first, that path grows longer. A useful log must retain when workers were hired, when messages were read and when tools finished.",
          "The paper replays events using a separate clock for each worker. A new hire begins at the lead’s current clock. New prompt tokens are charged at 15,000 per second and generated tokens at 50 per second, plus measured tool execution time. The longest clock sets derived latency. Fixing serving rates gives runs a common basis of comparison and factors out differences in real queueing and batching.",
          "On IMO-ProofBench-Advanced, S8 takes about 121 derived minutes per problem against 38 for B8. Table 3 gives nearly identical scores, 37.7% and 37.5%. Here the striking result is delivery about 83 derived minutes earlier at similar quality. On a single saturated GPU you would need to restore real queueing to the clock to estimate what the reader would experience."
        ],
        "locator": "§3.2.2 · Reconstructing latency from events; Figure 6 on p. 21",
        "page": 22
      },
      {
        "heading": "Does the deadline include writing the report?",
        "paragraphs": [
          "DRACO-Internal asks for research reports. In Figure 7 a solo agent and a team with up to eight specialists each get 3, 5, 10 or 20 minutes to gather material. Early submission is forbidden. At the cutoff the specialists are removed, but the lead can read messages and archived documents and finish the report without a time limit. The study uses an internal search index, a model grader and mean scores over 100 tasks, with an earlier checkpoint at step 170.",
          "Three minutes is the only condition where the team trails. The authors attribute this to time spent planning and hiring before research gets under way. Teams score higher at the other limits. That supports giving specialists room to investigate under this protocol. A promise to stop researching in ten minutes and a promise to put a finished report on a meeting table in ten minutes imply different decisions.",
          "For a study of deadline-aware lead agents, one could instead stop the clock when the reader receives the report. Log the incoming request, the first specialist’s start, the arrival of the last evidence actually used and final delivery. Compare on-time delivery, quality and compute. That would distinguish the case for hiring one fewer researcher from the case for ending search earlier and reserving the last minute for writing. This is a follow-up experiment suggested by the protocol."
        ],
        "locator": "§3.2.2.1 · Submission after the cutoff; Figure 7 on preceding page",
        "page": 23
      }
    ]
  }
};
