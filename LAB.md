# LAB

## 目标

把 `DSM93721/daoshu-lineage` 重做成一条可核验的研究线：从中文术数原典抽出可证伪的 Agent 机制，至少在公开数据上完成一个预注册试点，并公开原文、代码、结果与失败/不可检验边界；没有证据就不声称性能提升。

## 循环

| n | H | 判据 | 预算 | 结果 | 证据 | 下一步 |
|---|---|---|---|---|---|---|
| 1 | H1：六爻“先定用神、再分原神/忌神”可以操作化为目标锚定实体图检索，并在多跳检索上超过强 BM25/RM3 | MuSiQue dev 测试集上预注册 Recall@5 增益 ≥2pp、CI 下界>0、All-Support@5 降幅≤1pp；否则判不支持 | 10k bootstrap + 测试集一次；CPU 单机 | **NOT SUPPORTED**：B4 58.89% vs B2 60.56%（−1.67pp，CI [−2.53,−0.83]）；B4−B3 +0.67pp 仅次要；剔除 15 条短测试列表后 −1.61pp，结论不变 | `research/pilot-yongshen/results/evaluation.json`、`shortlist-audit.json`；`PREREGISTRATION.md`、`AMENDMENT-01.md` | 不改测试集；用中文新基准试增量，并审计数据前提 |
| 2 | H2：在中文检索上，锚定图可作为 RM3 的 +2pp 增量 | T2Retrieval 测试集 B5−B2 ≥2pp、CI 下界>0、nDCG@10 不降>1pp | 3,000 查询候选池；CPU 单机 | **INCONCLUSIVE / 输入前提被否证**：118,605 篇标题全空，锚点触发 0/3,000；B5=B2 精确零差，不能当锚定无效 | `research/pilot-yongshen-zh/AMENDMENT-01.md`；title/anchor audits | 换有标题的中文检索基准重新预注册；不修改原假设 |
| 3 | H3：结果可复算且测试集不泄漏 | `npm test` 全过；两套汇总从 per-question 复算 0 失败；预注册/冻结配置哈希与时序可查 | 本地确定性；≤2 min | **VERIFIED（独立 fresh 复核第二轮）**：A/B/C VERIFIED，13/13 tests、24/24+32/32 verify；复核唯一遗留 D（缺记录、LAB 待填）已由 `research/VERIFICATION.md` 与本表关闭 | `research/VERIFICATION.md`、`results/*evaluation.json`、`scripts/verify.mjs` | 发布并做远端树/原始文件回读 |

## 经验

- 概念转译不是机制证据：目标锚定图在 MuSiQue 上不如 RM3，“有文化来源”不能替代强基线。
- 先把数据字段和可触发条件审计清楚，再开算主指标；中文 benchmark 的 title 字段全空使主假设不可检验，事后改定义会构成 HARKing。
- 预注册后仍可能发现实现缺陷（bootstrap PRNG）；修实现时要保留点估计/判定、披露旧区间，并从同一冻结配置复算。
- 对于 Agent 场景，旬空（挂起待重验）与动爻（选择性传播）比再做一层静态段落重排更接近真实瓶颈；下一轮优先做 M3。
- 预注册前也要审计数据分布本身：MuSiQue 2,417 行中 16 行只有 17–19 段，不能写成“每题 20 段”；主结果可以保留全部行，但必须附剔除敏感性。
