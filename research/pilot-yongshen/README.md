# Pilot 1：MuSiQue 上的“用神锚定图”检索（负结果）

**问题**：把六爻的“先定用神，再看原神/忌神”操作化成“先选目标锚点，再沿非问题实体桥接证据”，能否优于强词面检索？

**结论**：在本预注册设置下不能。测试集上，BM25+RM3 是最强基线（Support Recall@5 = 60.56%），锚定图（B4）为 58.89%，低 **−1.67 个百分点**（配对 bootstrap 95% CI **[−2.53, −0.83]**，10,000 次）；All-Support@5 低 −4.00pp；预注册门槛失败。但在非锚定图（B3）之上，目标锚定确实有正中差：B4−B3 = **+0.67pp**（95% CI [0.30, 1.05]，描述性次要比较）。所以准确说法是：**锚定比“无目标图”更有用，但不足以超过 RM3，尚不是可交付的检索改进**。

## 固定范围

- 数据：MuSiQue-Ans v1.0 dev，2,417 题，每题最多 20 段；SHA-256 `15fa63794d18a94ce12411aca6e2327e65b6e83b0b1490efab3f1962e48abf3b`。实查 2,401 题为 20 段，16 题（测试 15 题）为 17–19 段；主结果包含全部 2,101 条测试行。剔除 15 条短列表后主差 −1.6139pp（n=2,086；CI [−2.4728, −0.7630]），结论不变，见 `AMENDMENT-01.md`。
- 任务：**给定原始候选段内的重排**（最多 20 段）；不是开放语料首轮检索，不是端到端 QA，不报告 reader EM/F1，不报告 Agent 成本或收益。
- 切分：`sha256(id)` 前 8 位 hex 模 8 为 0 → 校准（316）；其余测试（2,101）。只看 ID。
- 调参：只在校准集上完成；测试只跑一次冻结配置。`PREREGISTRATION.md` 在首次运行指标前写入。
- 无 LLM、无训练、无 MuSiQue 的 `question_decomposition` 中间答案。`is_supporting` 只在评价时读取。

## 四个臂

设候选段集合为 D，问题 q：

- **B1 BM25**：标题 + 正文的英文词项 BM25（标题权重、k1、b 校准）。
- **B2 RM3**：用 B1 的前 `feedbackDocs` 段估计伪相关词分布，与原查询词混合后重新打分。
- **B3 非锚定图**：在 D 上构造实体图；只保留**不在问题中**、在 2–60% 候选段中出现的实体；共享实体按 idf 余弦成边后行归一化，做均匀重启的 PageRank，与 B1 归一化分数融合。
- **B4 目标锚定图**：同图、同融合，但从由标题覆盖选出的目标锚点重启。标题核心（去括号后缀）完整出现在问题记 3 分，否则用标题实词覆盖率（≥0.5 才保留），再加 0.25 倍归一化 BM25 打破同名并列；取前 `anchorTop` 个，分数比例为重启质量。

“用神”在这里只是**问题相对的目标锚点**；“原神”是经非问题实体连接到锚点的候选段。英文版本用首字母大写串启发式抽实体；这是本试点的弱代理，不是语言学问，也不是唯一可能的原典转译。

## 结果（测试 n=2,101）

| 臂 | Support Recall@5 | All-Support@5 | Support Recall@10 | Support MRR |
|---|---:|---:|---:|---:|
| B1 BM25 | 57.39% | 21.99% | 70.61% | 0.4208 |
| B2 BM25+RM3 | **60.56%** | **27.80%** | **78.31%** | **0.4297** |
| B3 非锚定图 | 58.22% | 23.04% | 71.39% | 0.4270 |
| B4 目标锚定图 | 58.89% | 23.80% | 72.16% | 0.4324 |

- 校准选出的最强基线是 B2；测试主比较 B4−B2：Recall@5 **−0.01666**（[−0.02531, −0.00833]），All-Support@5 −0.03998（[−0.05521, −0.02475]）；B4 胜/负/平 = 232/305/1,564。
- 门槛要求 ≥ +0.02 的 Recall@5 增益、CI 下界 >0、All-Support@5 下降不超过 0.01；结果 **未通过**。
- 次要描述性：B4−B3 = +0.6743pp（CI [0.3014, 1.0511]），B4−B1 = +1.4993pp（CI [1.1502, 1.8602]）。这些不能替代主比较，也不说明 B4 比 RM3 强。
- 按跳数看，B4 在 2 跳 `Support Recall@5` 为 62.36%、3 跳 59.62%、4 跳 46.55%；B2 相应为 65.82%、58.86%、47.13%。B4 在 3 跳略高、在 2/4 跳落后；没有“多跳越多越强”的单调优势。

## 为什么失败（证据限制内的解释，不当成已证机制）

1. **强 RM3 已利用候选池反馈**：B2 的伪相关反馈把 B1 的 Recall@5 提高约 3.16pp；B4 的图扩散只有单个全局 λ，未利用候选池的局部词项共现，因此不足。
2. **关系代理太弱**：原文的“原神”由完整生克条件与旺衰决定；这里只用共享大写实体作边，会把大量词面相关但论证无关的段落连起来。`READING-NOTES.md` 已指出，原文本身也反对“见生即有效”。
3. **锚点覆盖率与歧义**：选择题头匹配只在标题出现在问题上时可靠；MuSiQue 的许多问题需要先从初始实体转到桥实体，标题不是总有帮助。这对应“用神两现”的取舍问题；BM25 打破并列并不等于原文的时机/状态判断。
4. **任务边界**：仅在给定候选段内重排时，B2 可先借 top-3 做反馈；图算法不能超出候选池。这个结论不能外推到开放语料、Agent 工具选择或长期记忆。

## 复现与文件

```text
research/pilot-yongshen/
  PREREGISTRATION.md        # 预注册（先于第一次指标）
  README.md                 # 本文件
  src/text.mjs              # 英文分词/轻量词干/大写实体启发式
  src/retrieval.mjs         # BM25、RM3、minmax、指标
  src/entity_graph.mjs      # 目标锚点、实体图、PPR
  scripts/fetch-data.mjs    # 下载并校验 SHA-256（默认 HF，失败可加 --mirror）
  scripts/calibrate.mjs     # 只读校准切分，写 frozen-config.json
  scripts/evaluate.mjs      # 读冻结配置，测试一次
  scripts/shortlist-audit.mjs # 16 条短列表分布 + 剔除后敏感性
  scripts/verify.mjs        # 从 per-question 复算所有汇总
  results/frozen-config.json
  results/evaluation.json
  results/per-question.json
  results/shortlist-audit.json
  AMENDMENT-01.md           # 少量短列表的事后审计与敏感性
```

操作（Node 20+；不需要 Python）：

```bash
node research/pilot-yongshen/scripts/fetch-data.mjs
node research/pilot-yongshen/scripts/calibrate.mjs
node research/pilot-yongshen/scripts/evaluate.mjs
node research/pilot-yongshen/scripts/shortlist-audit.mjs
node research/pilot-yongshen/scripts/verify.mjs
```

数据不提交到仓库，以 SHA-256 固定；校准与测试切分由 ID 哈希决定。本仓库根目录 `npm test` 和 `npm run verify` 可跑语法/行为测试与结果对账。

## 读数纪律

- 本轮是**负结果**：B4 未达预注册门槛。不得写成“方向对了、只差一点”或“用神有效”。
- B4−B3 的正差是**次要描述性比较**，不能当作新的确证结果；要再测必须在独立数据上重新预注册。
- 本试点只支持以下窄结论：在 MuSiQue dev 的原始候选段重排上（最多 20 段，含 15 条短测试列表时 n=2,101），标题锚定的共享实体图（单个 λ）没有超过调参后的 BM25+RM3；它在非锚定图之上有小幅正差。现代 AI 的能力没有被改造或提升的证据。
