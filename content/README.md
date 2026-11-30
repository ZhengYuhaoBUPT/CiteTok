# CiteTok 的论文精读

先确定读者需要弄懂的一个决定。读 Kimi K2.5 时，可以从“并行的三个助手，哪一个决定交卷时间”进入。首页的几句预览引出这个问题，全文再解释主智能体如何学会分工，以及作者怎样测量省下的时间。

| 阅读时做什么 | 在导读里留下什么 |
| --- | --- |
| 沿一个输入走完方法 | 写出系统看到了什么、可以选什么、结果交给谁。涉及训练时，说明谁的参数更新，以及部署时还需要哪些信息。 |
| 读透一行表或一处图 | 交代数据、比较对象、指标和固定条件。配对写出数字与单位，区分百分点、相对变化和从图上读出的近似数。 |
| 改变一项假设 | 指出某个结论依赖的条件。把读者提出的情形明示为例子或待检验的问题，把论文已经测过的结果说清楚。 |

例如，看见“加速 3 到 4.5 倍”，读者还需要知道谁跟谁比，以及在什么质量下比较。Kimi 的图 8 画的是 WideSearch 达到相同目标 Item-F1 的时间。让读者能找到这张图，多说这一句比重复“并行更快”更有用。[Kimi K2.5，PDF 第 15 页](https://arxiv.org/pdf/2602.02276v2#page=15)

在 `papers/<id>.js` 中分别写中英文的 `preview` 和 `sections`。每一节用 `locator` 写下核对过的图、表、式或章节名，用 `page` 记录所链接 PDF 从 1 开始的实际页面序号。两种语言共用同一版论文；已有文章保留原 ID，用户的收藏按这个 ID 保存。收录新文章时更新 [索引](./index.js) 和 [离线缓存清单](../sw.js)。

个人导读只读取用户粘贴的内容。只有摘要时，解释它提出了什么和作者报告了什么，具体指出要核对哪项实验。粘贴了方法和结果后，可以深入解释算法、比较和测量条件。生成器若返回原文短句，应用会在所贴文本中匹配，再显示供读者对照。

编写方法参考了 RedSkill 的 `paper-deepread` 1.1.0（按页记录方法与证据）、Academic Research Suite（区分作者结论与读者推断），以及 Keshav 提出的三遍阅读法（先定位问题，再读图表，最后尝试重建方法）。[Academic Research Suite](https://github.com/Imbad0202/academic-research-skills-codex) · [How to Read a Paper](https://cs.uwaterloo.ca/~brecht/courses/Perf-Eval-Shared/readings/keshav-paper-reading.pdf)

## English

Pick a question a commuter can carry through the article. Use the feed preview to introduce it. In the full guide, walk an example through the method, unpack one result with its comparator, metric and test conditions, and explain one assumption that changes how the result should be read. Attribute measurements to the authors and identify thought experiments as examples.

Each paper has a stable ID and a file in `papers/`. Write both editions against the same PDF revision. Each section's `locator` names the source figure, table, equation or section, and `page` is the one-based physical PDF page. Add new papers to the [index](./index.js) and the [offline shell](../sw.js). Personal guides use only the passage supplied by the reader. A source phrase can be expanded beside a section when it matches the pasted text.
