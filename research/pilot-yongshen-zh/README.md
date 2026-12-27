# Pilot 2：T2Retrieval 中文对照与一次操作化失败

**问题**：在 MuSiQue 负结果之后，锚定图能否作为 BM25+RM3 的**增量**，在中文检索上补回一部分漏掉的支撑段落？

**结论**：这次中文输入根本不能检验这个假设。MTEB `mteb/T2Retrieval` 的 118,605 篇语料 **标题字段全为空**，预注册的标题选锚在 3,000 题上触发 **0 次**；B4 退化为 B1，B5 退化为 B2，主指标 B5−B2 恰为 0（95% CI [0, 0]，2,408/2,408 平局）。这不是“锚定图在中文上无效”的证伪，而是**输入前提被否证**。预注册已留下，增量修订与审计见 `AMENDMENT-01.md` 和 `results/chinese-{title,anchor}-audit.json`。

在不依赖锚定的三个中文对照臂上，测试结果仍可描述性报告：BM25+RM3 比 BM25 的 Recall@5 高 **+1.14pp**（95% CI [0.70, 1.59]）；均匀非锚定实体图 B3 比 BM25 低约 −0.10pp（CI [−0.33, 0.14]）。即：**强反馈基线仍占优，均匀图没有稳定增益**。

## 固定数据与范围

- 基准：C-MTEB/T2Retrieval 的 MTEB 重打包（原始基准 T2Ranking，SIGIR 2023，`arXiv:2304.03679`）。来源 `mteb/T2Retrieval`，固定提交 `921dd3af6e78d1ae7ee0368aa8d7eaee02c8f08e`（2025-05-03）。
- 规模：118,605 段、22,812 条查询、118,932 条二值相关对；文件 SHA-256 在 `PREREGISTRATION.md` 中，另有 3 个 parquet 文件实际下载哈希校验。按顺序对应 HF 路径 `corpus/dev-00000-of-00001.parquet`、`queries/dev-00000-of-00001.parquet`、`data/dev-00000-of-00001.parquet`，保存为本地 `data/t2-corpus.parquet`、`data/t2-queries.parquet`、`data/t2-qrels.parquet`。
- 抽样：`sha256(qid)` 排序取前 3,000 个有效查询；`sha256("split:"+qid) % 5 == 0` 为校准（592），其余测试（2,408）。
- 任务：先对全库做中文二元字符组 BM25 的**首轮 top-20**，然后在这 20 个候选中重排。不是全库端到端检索，不是多跳推理，不是古籍任务，也没有 LLM 生成。
- 评价：二值 qrels 的 Support Recall@5/10、nDCG@5/10、Relative Recall@5（除以首轮候选池 Recall@20）。测试集 `pool_recall20_mean = 68.72%`；总抽样 micro `67.41%`、macro `68.45%`（见 `results/chinese-prepare-summary.json`）。

## 预注册臂与参数（冻结后未改）

| 臂 | 含义 | 冻结参数 |
|---|---|---|
| B1 | 中文二元字符组 BM25，20 段内重打分 | `titleWeight=2, k1=1.5, b=0.75` |
| B2 | B1 + RM3 伪相关反馈 | `alpha=0.5, feedbackDocs=3` |
| B3 | B1 + 非锚定（均匀重启）实体图 | `lambda=0.35, restartAlpha=0.5` |
| B4 | B1 + 标题锚定实体图 | `lambda=0.1, restartAlpha=0.7, anchorTop=2` |
| B5 | B2 + 标题锚定实体图 | 复用 B2 + B4 图参数 |

中文图实体为**不在问题中**、在 2–60% 候选段出现的 CJK 字符三元组（过滤虚词/助词），以 idf 加权余弦成边后行归一化；这不是中文 NER，只是字面桥接。完整操作定义在 `PREREGISTRATION.md`。

## 结果（测试 n=2,408）

| 臂 | Support Recall@5 | nDCG@10 | Support Recall@10 | Relative Recall@5 |
|---|---:|---:|---:|---:|
| B1 BM25 | 46.84% | 0.5772 | 59.71% | 0.6198 |
| B2 BM25+RM3 | **47.98%** | **0.5845** | **60.68%** | **0.6357** |
| B3 均匀图 | 46.74% | 0.5769 | 59.42% | 0.6195 |
| B4 标题锚定图 | 46.84% | 0.5772 | 59.71% | 0.6198 |
| B5 RM3+标题锚定图 | 47.98% | 0.5845 | 60.68% | 0.6357 |

- 主比较（预注册）：B5−B2 = **0.0000**（[0, 0]），平/胜/负 = 2,408/0/0；门槛失败。
- B4−B3 = +0.0984pp（CI [−0.136, +0.334] pp）；CI 跨 0。与 B1 相比 B4 完全相等。
- 锚定审计：校准 0/592、测试 0/2,408 题触发锚点；全量语料非空标题 0/118,605。

## 为什么把“不可检验”单列

预注册要求 B4/B5 用**标题覆盖**选锚，因为中文没有英文式大写实体可用；但上线后发现 MTEB 打包的 `corpus.title` 全空。于是冻结配置下 B4/B5 的图项质量恒为 0，B5 在实现上等同 B2。若此时报告“锚定无效”会是错误归因；若把测试集上的 B5=B2 改解释成“方向正确但数据不合”也会稀释事实。正确处理是：

1. 保留预注册和冻结配置；
2. 保存零触发审计与全量 title 审计；
3. 不把 B4/B5 当独立算法结论，只报告 B1/B2/B3 的描述性对照；
4. 下一轮换一个有真实标题字段的中文检索数据，重新预注册。

## 复现

数据放到 `data/t2-{corpus,queries,qrels}.parquet`（不提交，URL 和 SHA-256 见 `PREREGISTRATION.md`），然后：

```bash
python research/pilot-yongshen-zh/scripts/prepare.py        # 约 6 分钟建 FTS5，然后生成候选池
# 若中断：python research/pilot-yongshen-zh/scripts/resume_pools.py
node research/pilot-yongshen-zh/scripts/calibrate.mjs
node research/pilot-yongshen-zh/scripts/evaluate.mjs
node research/pilot-yongshen-zh/scripts/anchor-audit.mjs
python research/pilot-yongshen-zh/scripts/inspect_titles.py
node research/pilot-yongshen-zh/scripts/verify.mjs
```

Python 侧需要 `pyarrow`（读 parquet；`pip install pyarrow`）；SQLite 使用 Python 自带的 FTS5，不依赖 jieba。Node 20+ 即可跑排序/校准。候选池文件约 127MB（`chinese-candidates.jsonl`），SQLite 索引约 1GB，均在 `.gitignore` 中，不提交；结果只保存小体积 JSON 与汇总。

文件：

```text
PREREGISTRATION.md      # 首次指标前冻结；假设、切分、臂、阈值
AMENDMENT-01.md         # 标题为空 → 主假设不可检验；不拿测试集补救
src/cn_text.mjs         # 中文二元组、stopwords、标题规范化、字符三元组
src/cn_retrieval.mjs    # BM25/RM3/指标
src/cn_graph.mjs        # 标题锚点、字符三元组图、个性化 PageRank
src/stopwords.json
scripts/prepare.py      # 全库 FTS5 top-20 候选池（数据准备）
scripts/resume_pools.py # 中断后只补齐剩余查询
scripts/calibrate.mjs
scripts/evaluate.mjs
scripts/anchor-audit.mjs
scripts/inspect_titles.py
scripts/verify.mjs
results/chinese-frozen-config.json
results/chinese-evaluation.json
results/chinese-per-question.json
results/chinese-prepare-summary.json
results/chinese-anchor-audit.json
results/chinese-title-audit.json
```

## 读数纪律

- B5−B2=0 不是“零效应已被证明”，而是**锚定项未触发、两臂同一函数**。
- B2 较 B1 的 +1.14pp 只是此候选池上的描述性对照，不足以单独构成对 RM3 的新贡献声明（RM3 是成熟方法）。
- B3 较 B1 的均值为负（约 −0.098pp），但 CI 跨 0（[−0.334, +0.136]pp），不可写成稳定负面或正面。
- 本试点不提供任何“中文术数/中文 Agent 性能提升”的结论；它的主要价值是揭示一个预注册时未察觉的输入字段缺口，并留下可复核的失败证据。
