export default {
  "id": "avalon",
  "kind": "avalon",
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
          "在论文记录的一次光栅设计任务里，优化者找到了一套看似可用的设计。另一位成员从数据文件重新计算了 30 种信道和刻蚀条件的组合，发现设计违反了全部光学约束。优化者随后复算，找到了自己脚本中的错误。两个人可以用同一个模型，却因为一个负责找解、一个负责独立复核，看到了不同的问题。",
          "这条记录说明复核怎样发挥作用。要知道多开几个模型实例是否普遍值得，还得看相同模型单独答题和组队答题的比较。"
        ],
        "locator": "附录 E · 光栅设计复核记录",
        "page": 62
      },
      {
        "heading": "模型相同，谁来决定每个人看见什么？",
        "paragraphs": [
          "Avalon-M1-Mini 的负责人先看任务，写下分工计划，给专家分配角色、说明和工具。在人数上限内，它还可以临时招人或撤掉某个岗位。所有成员共享一套模型权重，各人手里的任务说明、读过的消息和工具结果，决定了下一步能依据什么行动。",
          "图 3 展示了一次数据科学任务。有人发布交叉验证分数，有人索取队友已经做好的特征。短消息发到频道，长材料放共享档案。消息在收件人的下一轮到达，所以刚发现错误的复核者必须及时发出去，负责人也要来得及读。"
        ],
        "locator": "§2.1、图 3 · 负责人、专家与留言板",
        "page": 9
      },
      {
        "heading": "只给团队打分，复核者怎么学？",
        "paragraphs": [
          "训练时，系统把一次任务里所有成员从环境收到的奖励加起来，再由团队总回报得到一个共同的优势值。这个值表示这次团队表现相对参考水平有多好。负责人写下的分工、专家发出的复核意见，都会用同一个优势值更新共享策略。收到的消息只作为输入，损失只算模型自己生成的词元。",
          "这样训练省下了逐条标注“哪句话纠正了错误”的成本，也留下了归因问题：同队表现好，一条无关紧要的消息也可能与好结果一道被强化。训练还会惩罚没有充分使用招聘预算的团队，因此“学会合作”和“学会何时该省下一个名额”是两个要分别检验的问题。"
        ],
        "locator": "§2.2.2、式 (3) · 团队回报与招聘惩罚",
        "page": 12
      },
      {
        "heading": "把同一模型单独使用，差多少？",
        "paragraphs": [
          "看表 3 的 FrontierScience 一行。测试包含 100 道奥赛题和 60 道研究题，每题各跑一次（附录 C，PDF 第 60 页）。同一模型独自答题 B0 得 55.9%，负责人最多可招八位专家的 B8 得 63.5%，相差 7.6 个百分点。B8 是名额上限，每道题实际雇了几人可以不同。",
          "团队也能多生成文本。为分清“多想一会儿”和“分开做”的作用，S8 让单智能体继续作答，直到输出词元数达到 B8 的水平。它在这行得 55.5%。但在 SWE-Bench Pro V2（Hard）上，S8 得 37.3%，B8 得 23.5%。相同的分工策略放到另一种任务，连优势的方向都可能改变。"
        ],
        "locator": "表 3、§3.2.1 · B0、B8 与延长思考的 S8",
        "page": 20
      },
      {
        "heading": "十分钟后要拿到报告，时钟该在哪里停？",
        "paragraphs": [
          "DRACO-Internal 的实验给单智能体和团队各 3、5、10 或 20 分钟做研究。到点前不许提交，时间一到就撤掉专家，负责人还能查看留言和档案，再不限时写报告。图 7 比较的是相同研究时间下的报告评分，使用内部搜索索引，在 100 项任务上由模型按评分细则打分。",
          "团队只在三分钟组落后，作者把它归因于分工启动的开销。如果你的用户要求十分钟后拿到可读的报告，复现实验时可以把计时终点改到交稿那一刻，记录每个期限内送到的报告质量。那才会把分工、等回复和最终写作花掉的时间都算进来。"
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
          "In one of the paper’s recorded runs, an optimizer proposed a diffraction-grating design. A verifier went back to the data files and recalculated all 30 channel and etch cases. The design failed every optical constraint. The optimizer repeated the calculation and found a bug in its own script. The two agents used the same model. Giving one the design and the other the job of checking it exposed a mistake.",
          "That trace shows how review can help. To find out how often a team earns its keep, we need a comparison with the same model working alone."
        ],
        "locator": "Appendix E · Review of a diffraction-grating design",
        "page": 62
      },
      {
        "heading": "Who decides what each copy of the model sees?",
        "paragraphs": [
          "The lead starts with a task, writes a plan and gives each specialist a role, a description and access to tools. It can hire or dismiss specialists partway through, within a cap on concurrent hires. The agents share weights. What an individual can act on depends on the instructions, messages and tool results in its own context.",
          "Figure 3 shows a data-science team posting cross-validation scores and asking teammates for features they have already built. Short updates go to channels and longer documents go in a shared archive. A message reaches the recipient on its next turn. Detecting an error only changes the submission if the report gets to someone who can use it in time."
        ],
        "locator": "§2.1 and Figure 3 · Roles and the message board",
        "page": 9
      },
      {
        "heading": "Who gets credit for catching a mistake?",
        "paragraphs": [
          "During training, rewards earned across all the agents in a run are added together. The team return feeds into one advantage value, a measure of how well that run did relative to a reference. The lead’s assignment and the verifier’s reply use the same advantage to update the shared policy. Received messages are input. Only tokens the policy generated contribute to its training loss.",
          "This removes the need to label the one message that corrected a mistake. It also means a throwaway message on a winning team can share in the reinforcement. Training adds a penalty for underusing the hiring budget. A useful question for deployment is whether the trained lead recognizes cases where leaving a slot vacant is the better choice."
        ],
        "locator": "§2.2.2 and Equation 3 · Collective return and underhiring",
        "page": 12
      },
      {
        "heading": "Give one agent the same output budget",
        "paragraphs": [
          "Read across the FrontierScience row in Table 3. The evaluation includes 100 Olympiad and 60 research questions, with one run per question (Appendix C, PDF p. 60). Avalon-M1-Mini alone, B0, scores 55.9%. With up to eight specialist hires, B8 scores 63.5%, a gain of 7.6 percentage points. Eight is a cap on hires, so this figure does not tell us how many experts each question needed.",
          "Teams can generate more text. The S8 control makes a single agent keep working until it reaches the B8 output-token budget. It scores 55.5% here. Now read the SWE-Bench Pro V2 (Hard) row: S8 scores 37.3% and B8 scores 23.5%. Which arrangement to choose depends on the work even after allowing the single agent extra tokens."
        ],
        "locator": "Table 3 and §3.2.1 · B0, B8 and extended thinking (S8)",
        "page": 20
      },
      {
        "heading": "Does the deadline include writing the report?",
        "paragraphs": [
          "On DRACO-Internal, a single agent and a team each get 3, 5, 10 or 20 minutes for research. Neither can submit early. At the cutoff the specialists are removed. The lead can then read the messages and archive and take as long as it needs to write. Figure 7 compares rubric scores under equal research time, using an internal search index and a model grader on 100 tasks.",
          "Three minutes is the one condition where the organization trails the single agent. The authors attribute the shortfall to coordination overhead. If a reader needs a finished report in ten minutes, try stopping the clock at delivery and grading the reports that arrived on time. That experiment would charge planning, waiting for replies and writing to the same deadline."
        ],
        "locator": "§3.2.2.1 · Submission after the cutoff; Figure 7 on preceding page",
        "page": 23
      }
    ]
  }
};
