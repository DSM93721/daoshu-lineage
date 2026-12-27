# LAB

## 目标

把 `DSM93721/daoshu-lineage` 重做成一条可核验的研究线：从中文术数原典抽出可证伪的 Agent 机制，至少在公开数据上完成一个预注册试点，并公开原文、代码、结果与失败/不可检验边界；没有证据就不声称性能提升。

## 循环

| n | H | 判据 | 预算 | 结果 | 证据 | 下一步 |
|---|---|---|---|---|---|---|
| 1 | H1：六爻“先定用神、再分原神/忌神”可以操作化为目标锚定实体图检索，并在多跳检索上超过强 BM25/RM3 | MuSiQue dev 测试集上预注册 Recall@5 增益 ≥2pp、CI 下界>0、All-Support@5 降幅≤1pp；否则判不支持 | 10k bootstrap + 测试集一次；CPU 单机 | **NOT SUPPORTED**：B4 58.89% vs B2 60.56%（−1.67pp，CI [−2.53,−0.83]）；B4−B3 +0.67pp 仅次要；剔除 15 条短测试列表后 −1.61pp，结论不变 | `research/pilot-yongshen/results/evaluation.json`、`shortlist-audit.json`；`PREREGISTRATION.md`、`AMENDMENT-01.md` | 不改测试集；用中文新基准试增量，并审计数据前提 |
| 2 | H2：在中文检索上，锚定图可作为 RM3 的 +2pp 增量 | T2Retrieval 测试集 B5−B2 ≥2pp、CI 下界>0、nDCG@10 不降>1pp | 3,000 查询候选池；CPU 单机 | **INCONCLUSIVE / 输入前提被否证**：118,605 篇标题全空，锚点触发 0/3,000；B5=B2 精确零差，不能当锚定无效 | `research/pilot-yongshen-zh/AMENDMENT-01.md`；title/anchor audits | 换有标题的中文检索基准重新预注册；不修改原假设 |
| 3 | H3：结果可复算且测试集不泄漏 | `npm test` 全过；两套汇总从 per-question 复算 0 失败；预注册/冻结配置哈希与时序可查 | 本地确定性；≤2 min | **VERIFIED（独立 fresh 复核第二轮）**：A/B/C VERIFIED，13/13 tests、24/24+32/32 verify；复核唯一遗留 D（缺记录、LAB 待填）已由 `research/VERIFICATION.md` 与本表关闭 | `research/VERIFICATION.md`、`results/*evaluation.json`、`scripts/verify.mjs` | 发布并做远端树/原始文件回读 |
| 4 | H4：动爻“只让变动部分传播”转成知识图维护——事实编辑后只重算依赖闭包，应与全量重建同等正确且显著少重算 | MQuAKE-CF-3k-v2 初始图生成的 21,649 条长度 2–4 路径查询、3,000 个编辑批次；选择性（含缺失键负依赖）对全量重建全部检查点 0 不一致；累计重算/查表均 ≤ 全量 5%；stale 与 local-only 最终错误率均 >0 | Node 单机；确认运行约 109 s + 最终基线约 2 s | **SUPPORTED（Q1/Q2/Q3 PASS；Q4 诊断成立）**：0 不一致；重算 64,918/64,947,000（0.100%），查表 202,244/188,666,299（0.107%）；stale 最终错误 96.873%，local-only 44.542%；无负依赖变体 2,286,118 次不一致/2,936 批次；确认集最终 10,130/21,649 条全局为空；开发集 3,000 条 MQuAKE 问题路径 0 不一致、重算 9,187/9,000,000 | `research/pilot-dongyao/{PREREGISTRATION.md,README.md,results/evaluation.json,results/final-baselines.json,results/decision.json,scripts/*}`；独立复核见 `research/VERIFICATION.md` | 写独立复核结论并发布；M3（旬空）另立预注册；M4 下一步才做真实 LLM/Agent 依赖图 |
| 5 | 发布 M4 符号试点并做匿名回读 | main 更新；75/75 blob；匿名 raw README/LAB/试点 README/预注册/evaluation/decision 均匹配；Pages 仍 404 | ≤5 min | **VERIFIED** | commit `8397e4fab2c2d1d0c942bdf68e5d4ed117c15045`（parent `3a31f10131dc…`），changed 6 / added 12 / deleted 0；remote blob 75/75；raw 6/6 match；public true；privacy hits 0；独立复核 `verify-dongyao` 各项 VERIFIED（未验证删除/替换语义） | 交付；下一轮 M3（旬空—挂起待重验）另立预注册，M4 续做真实 LLM/Agent 依赖图 |

## 经验

- 概念转译不是机制证据：目标锚定图在 MuSiQue 上不如 RM3，“有文化来源”不能替代强基线。
- 先把数据字段和可触发条件审计清楚，再开算主指标；中文 benchmark 的 title 字段全空使主假设不可检验，事后改定义会构成 HARKing。
- 预注册后仍可能发现实现缺陷（bootstrap PRNG）；修实现时要保留点估计/判定、披露旧区间，并从同一冻结配置复算。
- 对于 Agent 场景，旬空（挂起待重验）与动爻（选择性传播）比再做一层静态段落重排更接近真实瓶颈；下一轮优先做 M3。
- 预注册前也要审计数据分布本身：MuSiQue 2,417 行中 16 行只有 17–19 段，不能写成“每题 20 段”；主结果可以保留全部行，但必须附剔除敏感性。
- **缺失键是负依赖**（2026-12-27，M4）：缓存路径在缺事实处中断时，也要记住这次“查不到”；否则后来插入该事实，查询不会被唤醒。无负依赖变体在 MQuAKE 符号确认集上产生 2,286,118 次检查点不一致。只沿第一跳传播更差：最终 local-only 错误率 44.54%。
- **符号维护 ≠ Agent 性能**（2026-12-27，M4）：选择性传播在 MQuAKE 共享图上与全量重建 0 不一致且少两个数量级操作，但这只是确定性的 KG 维护；没有 LLM、token、延迟或 Agent 任务成功率，不能写成“动爻提升 AI/Agent”。
