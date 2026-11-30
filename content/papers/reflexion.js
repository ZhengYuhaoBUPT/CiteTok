export default {
  "id": "reflexion",
  "kind": "reflexion",
  "longReadEvidence": [
    {"page": 8, "locator": "Table 2 · Internal tests", "note": "An incorrect program that passes its own tests can stop the loop prematurely. A correct program rejected by a bad internal test can still be reconsidered later. This asymmetry explains why the quality of the evaluator matters."},
    {"page": 8, "locator": "Table 3 · HumanEval Rust ablation", "note": "On the 50 hardest Rust problems used for this ablation, GPT-4 scores 0.60 pass@1. With test generation alone the score is 0.60, with reflection alone 0.52, and with both 0.68. These are results on that subset."}
  ],
  "year": 2023,
  "paperTitle": "Reflexion: Language Agents with Verbal Reinforcement Learning",
  "shortName": "Reflexion",
  "venue": "NeurIPS",
  "tags": [
    "Agent Memory",
    "Verbal Reinforcement",
    "Tool Use"
  ],
  "source": "https://proceedings.neurips.cc/paper/2023/hash/1b44b878bb782e6954cd888628510e90-Abstract-Conference.html",
  "pdf": "https://proceedings.neurips.cc/paper/2023/file/1b44b878bb782e6954cd888628510e90-Paper-Conference.pdf",
  "zh": {
    "title": "如果下一次重试只能带走一张便签",
    "subtitle": "Reflexion 用失败记录改写下一次尝试的上下文，并检验自评何时会误导它。",
    "authors": "Noah Shinn 等",
    "topic": "智能体记忆",
    "preview": [
      "一次失败留下百行记录。下一轮有用的也许只有一句：上次到底漏查了什么？",
      "同样一套反思流程提高了 Python HumanEval 成绩，却让另一组 Python 题的表现下降。"
    ],
    "sections": [
      {
        "heading": "先判断失败，再把经验写短",
        "paragraphs": [
          "设想一个取物任务：门一直没打开，后面每次寻找物品都没有意义。下一次如果只看到“失败”两个字，很可能重走原路；若能读到一句关于那扇门的具体提醒，就有了可检验的新办法。Reflexion 让执行者产生一次轨迹，评估者判断结果，再由反思模型从反馈和轨迹中写一段经验。",
          "这段话保存在情景记忆中，供下一轮尝试读取。此处的调整发生在上下文；基础模型权重保持固定。早期一次错误解释也可能被带进下一轮，因此经验应当能被后来的观察证实或修正。"
        ],
        "locator": "图 2 · 执行者、评估者与反思",
        "page": 4
      },
      {
        "heading": "同一种反馈，两个相反的结果",
        "paragraphs": [
          "代码任务允许系统先写或运行内部测试，反思后再提交最后的程序。表 1 的 Python HumanEval 行中，GPT-4 基线 pass@1 为 80.1%，Reflexion 为 91.0%。换到 Python MBPP，两个数字分别为 80.1% 和 77.1%。系统有机会在提交前多轮工作；pass@1 描述的是最终提交在评测中的表现。",
          "为什么多给一次改错机会还会降分？如果自测错把坏程序判成合格，执行者就会停在错误答案上，记忆模块也收不到需要反思的信号。"
        ],
        "locator": "表 1 · Python HumanEval 与 MBPP",
        "page": 7
      },
      {
        "heading": "把终止判定拿出来单测",
        "paragraphs": [
          "作者把内部测试给出的判断和外部评测对照。文中报告 Python MBPP 的自测假阳性率为 16.3%，Python HumanEval 为 1.4%。前者更常出现“自己说过了，交出去却错了”的情况。",
          "如果你要给研究助手加反思功能，可以先收集它宣布完成的案例，再独立检查其中有多少其实没有完成。只优化经验便签的措辞，解决不了一个过早宣布成功的评估者。"
        ],
        "locator": "表 2 · 内部测试的误判",
        "page": 8
      }
    ]
  },
  "en": {
    "title": "What would you save from a failed attempt?",
    "subtitle": "Reflexion revises the context for another attempt. A mistaken evaluator can end that process early.",
    "authors": "Noah Shinn et al.",
    "topic": "Agent memory",
    "preview": [
      "An attempt failed after a hundred lines of activity. Which part of the experience should accompany the next attempt?",
      "Reflection helped on Python HumanEval. A second Python benchmark went in the other direction."
    ],
    "sections": [
      {
        "heading": "Turn a failure into a testable reminder",
        "paragraphs": [
          "Imagine a retrieval task where a door never actually opened. A long record of unsuccessful searches after that point is less useful than a concrete reminder to check the door. Reflexion’s actor produces a trajectory. An evaluator judges the attempt, and a reflector uses the trajectory and feedback to write a short account for another trial.",
          "The next attempt reads that account from episodic memory. The base model’s weights stay fixed. A mistaken explanation can persist too, which makes it important that a later observation could confirm or overturn the reminder."
        ],
        "locator": "Figure 2 · Actor, evaluator and self-reflection",
        "page": 4
      },
      {
        "heading": "One procedure, opposite results",
        "paragraphs": [
          "In the coding setting, the system can generate or execute internal tests and revise before returning its final program. Table 1 reports 80.1% pass@1 for the GPT-4 baseline on Python HumanEval and 91.0% with Reflexion. On Python MBPP, the corresponding scores are 80.1% and 77.1%. The final pass@1 measure permits internal work before submission.",
          "Extra opportunities to repair help only when something triggers a repair. If the agent accepts a faulty program, it stops and has no reason to write a corrective note."
        ],
        "locator": "Table 1 · Python HumanEval and MBPP",
        "page": 7
      },
      {
        "heading": "Audit the decision to stop",
        "paragraphs": [
          "The authors compare internal judgments with external evaluation. They report a false-positive test rate of 16.3% on Python MBPP and 1.4% on Python HumanEval. In the former setting it was more common for faulty code to clear the agent’s own checks.",
          "For a research assistant, start by independently checking cases it calls complete. Count how often it stops too early. Polishing its retrospective notes leaves that particular error untouched."
        ],
        "locator": "Table 2 · Errors made by the internal tests",
        "page": 8
      }
    ]
  }
};
