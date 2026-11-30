export default {
  "id": "adaptive-spec",
  "kind": "adaptive-spec",
  "longReadEvidence": [
    {"page": 6, "locator": "Section 3.3 · Asynchronous training", "note": "The inference replicas send accepted and rejected branches to a distributed buffer. A separate learner periodically returns new draft weights. Allowing the serving weights to lag keeps the learner off the request's critical path."},
    {"page": 6, "locator": "Section 4.1 · Online traffic simulation", "note": "The authors feed 40,000 prompts from five domains sequentially to simulate incoming traffic. They use the verifier's outcomes rather than ground-truth assistant answers. This experiment studies adaptation on a replayed stream of requests."}
  ],
  "year": 2026,
  "paperTitle": "When RL Meets Adaptive Speculative Training: A Unified Training-Serving System",
  "shortName": "Aurora",
  "venue": "ICML",
  "tags": [
    "LLM Inference",
    "Speculative Decoding",
    "RL Systems"
  ],
  "source": "https://proceedings.mlr.press/v306/wang26j.html",
  "pdf": "https://cdn.jsdelivr.net/gh/mlresearch/v306@main/assets/wang26j/wang26j.pdf",
  "zh": {
    "title": "昨天很快的草稿模型，今天还快吗？",
    "subtitle": "Aurora 从在线验证记录更新草稿模型，并测量真实的解码速度。",
    "authors": "Junxiong Wang 等",
    "topic": "推理系统",
    "preview": [
      "昨天的请求多是聊天，今天开始大量补全代码。旧草稿模型经常在第一个词就猜错，服务器会记录这些拒绝。",
      "Aurora 把这份记录拿来训练。要判断这笔投入划不划算，还得看并发数，以及额外的训练资源。"
    ],
    "sections": [
      {
        "heading": "错误的草稿也留下训练材料",
        "paragraphs": [
          "投机解码服务器原本就要记录目标模型接受了草稿的哪一段。Aurora 把服务中产生的候选和验证结果送入缓冲区，在另一端更新草稿模型，再将新权重换回服务副本。部署后遇到的新任务也可由这些轨迹提供训练材料。",
          "这两条工作流速度不同。服务端可以先用手里的权重回答，下一个版本在后台训练。测量时要分别记录请求到达、开始采样训练数据、更新权重生效的时刻，才能分清是训练进步慢，还是新权重到得晚。"
        ],
        "locator": "图 1 · 服务、回放与异步更新",
        "page": 2
      },
      {
        "heading": "把流量变化写进实验",
        "paragraphs": [
          "作者把一个固定的提示语料按顺序当成到来的请求，构造可重复的在线实验。这样一来，新训练器只能随请求逐步取得材料，能够观察刚开始、尚未掌握流量特点时的表现。图 3 同时报告接受长度和每个请求的吞吐。",
          "接受长度表示一次验证能留下多少草稿，吞吐还要支付拟稿、验证和运行系统的开销。实验中的每请求吞吐按输入与输出的词元总数除以端到端请求时长计算。拿这条曲线同别人报告的纯输出词元每秒比较时，先把分母和分子对齐。"
        ],
        "locator": "§4.1、图 3 · 模拟在线流量与冷启动",
        "page": 6
      },
      {
        "heading": "看同一模型在特定并发下快了多少",
        "paragraphs": [
          "图 9 中，MiniMax M2.1 采用 Aurora 从零训练草稿，批大小为 4，相对不使用投机解码的基线得到 1.45 倍吞吐。图 10 换到 Qwen3-Coder-Next，批大小为 8，曲线最后一万步的平均值是 1.21 倍。两张图的模型与负载都不同，不能拿二者的差直接归因给某个架构。",
          "作者还单独比较最终模型在不同批大小下的表现。对准备部署的人，每个数字旁边最好再抄上并发、测量窗口和训练使用的额外 GPU。这样才能算出在自己的流量下，要服务多少请求才能抵回持续更新的成本。"
        ],
        "locator": "图 9–10、表 1 · 端到端吞吐与批大小",
        "page": 9
      }
    ]
  },
  "en": {
    "title": "What happens when a fast draft model meets new traffic?",
    "subtitle": "Aurora adapts its drafter from the tokens a live verifier accepts or rejects.",
    "authors": "Junxiong Wang et al.",
    "topic": "Inference systems",
    "preview": [
      "Yesterday the server handled mostly chat; today it receives code. Its old drafter may fail at the first token repeatedly.",
      "Aurora trains on the verifier’s record. How much is it worth once serving concurrency and training resources enter the bill?"
    ],
    "sections": [
      {
        "heading": "Rejected tokens make training data too",
        "paragraphs": [
          "A speculative decoder already observes how far a proposed continuation survives verification. Aurora sends proposals and verification outcomes to a replay buffer. A separate learner updates the draft model, and the serving replicas receive refreshed weights while continuing to answer requests.",
          "The two loops run at different speeds. Recording when requests arrived, when their traces entered training and when refreshed weights reached serving would distinguish slow learning from slow deployment."
        ],
        "locator": "Figure 1 · Serving, replay and asynchronous updates",
        "page": 2
      },
      {
        "heading": "Turn a corpus into an arrival stream",
        "paragraphs": [
          "The experiments present a fixed corpus as a sequence of requests. A fresh learner acquires examples as that stream arrives. This makes the initial period visible, including requests served before the learner has adapted to the traffic.",
          "Figure 3 tracks both accepted length and per-request throughput. The latter counts input and output tokens together and divides by end-to-end request latency. Verify that definition before comparing against a server reporting only generated tokens per second."
        ],
        "locator": "§4.1 and Figure 3 · Simulated traffic and cold start",
        "page": 6
      },
      {
        "heading": "Put a batch size beside the speedup",
        "paragraphs": [
          "Figure 9 reports 1.45× throughput over decoding without speculation for MiniMax M2.1 at batch size four with Aurora trained from scratch. Figure 10 reports 1.21× for Qwen3-Coder-Next at batch size eight, averaged over the final 10,000 steps. Both the model and the load differ between those measurements.",
          "The paper separately tests final models at different batch sizes. For a deployment estimate, write down concurrency, the measurement window and additional training GPUs alongside each speedup. Those quantities determine how much traffic it takes to pay for continuous training."
        ],
        "locator": "Figures 9–10 and Table 1 · End-to-end throughput",
        "page": 9
      }
    ]
  }
};
