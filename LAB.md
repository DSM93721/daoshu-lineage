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
| 6 | H5：旬空“旧版本挂起、按有效期再启用”在年份作用域版本缓存中，准确率不低于立即删除+重取、陈旧率低于永久保留、重取更少 | StaleBench/TempLAMA test：468 facts、995 versions、每个年份一条共 4,286 queries；oracle 同事实键；K=2、TTL=5；B4 准确率 ≥ B1−0.5pp、B4 重取 ≤ B1−20pp、B2 陈旧 ≥ B4+20pp | Node 单机；<1 s | **H5 支持（H5a/b/c 全过）**：B4 准确率 100%、陈旧 0、重取 178/4,286（4.15%），51.03% 查询靠重新启用旧版本；B1 准确率 100%/重取 2,365（55.18%）；B2 准确率 44.82%/陈旧 55.18%；B3 TTL=5 重取 67.94%。事后 B2-date-aware 保留全部版本可 0 重取、2.126 槽；TTL=10 与 B4 相同（4.15%） | `research/pilot-xunkong/{PREREGISTRATION.md,AMENDMENT-01.md,README.md,results/evaluation.json,results/decision.json,results/per-query.jsonl,scripts/run.mjs}` | 独立复核并发布；下一轮 M3 续作真实工具/静默过期，不做 LLM/Agent 性能声明 |
| 7 | 发布 M3 符号试点并匿名回读 | main 更新；84/84 blob；匿名 raw README/LAB/试点 README/预注册/evaluation/decision 匹配；Pages 仍 404 | ≤5 min | **VERIFIED** | commit `cf6ba34da0e7531fc288e62bbc55680f4e7e6de3`（parent `22d68d7aaeff…`），changed 6 / added 9 / deleted 0；remote blob 84/84；raw 6/6 match；public true；privacy hits 0；独立复核 `verify-xunkong` 主结果 VERIFIED（H5b/c 近设计恒真、版本级评分反例已记） | 交付；测试 19/19、旧 verify 24/24+32/32；下一轮 M3 真实工具/静默过期、M4 真实 LLM/Agent 依赖图 |
| 8 | H6/H7：把 M3 挂起-重验放到 FinCacheServe 合成可变财报答案缓存；处理臂应比“版本一旧就拒绝”的强基线多跳过，同时 wrong=0 | 外部 repo `e443fa98…`，tool_mode=metric、intent_slot；每 seed 2,400 请求、每 20 请求修订；H6 seeds 1–4 预注册 wrong=0 且 skip/correct-skip 增益≥10pp；H6 失败后修复无工具条目的全部 dependency_docs 风险内容重验；H7 在**新 seeds 5–8** 同判据复核 | bundled Python；H7 4 seeds 运行 <5 min | **H6 判负（H6a wrong=33/9,600，全部 risk_change）；H7 支持（新 seeds 5–8）**：baseline skip 5,672/9,600=59.08%、wrong 0；处理 skip 7,715/9,600=80.36%、wrong 0、correct skip 80.36%；H7a/b/c 全过。处理 dep_stale=5,700（version 5,700/evidence 5,641/tool 0）、revalidation_checks=5,700、reactivations=5,700、rejected=2,149、active_hits=2,015；dev seed0 v2 skip 79.83%/wrong0 | `research/pilot-xunkong-tool/{PREREGISTRATION.md,PREREGISTRATION-H7.md,AMENDMENT-01.md,README.md,results/h6-confirm-seeds1-4.json,results/h7-confirm-seeds5-8.json,results/dev-v2-seed0.json,scripts/run.py}` | 独立复核并发布；保留 H6 负结果；下一轮仍是真实工具/API 与静默漂移；不得隐去 dep_stale 口径 |
| 9 | 发布 M3b 并匿名回读 | main 更新；97/97 blob；匿名 raw README/LAB/试点 README/预注册/evaluation/decision 匹配；Pages 仍 404 | ≤5 min | **VERIFIED** | commit `05325b1649eeebf46f7c455aec21593dd5af0b09`（parent `e496d2466ee2…`），changed 6 / added 13 / deleted 0；remote blob 97/97；raw 6/6 match；public true；privacy hits 0；独立复核 `verify-xunkong-tool` H6/H7 与反作弊 VERIFIED | 交付；测试 22/22、旧 verify 24/24+32/32；下一轮真实工具/API/静默漂移 |
| 10 | H8：H4 选择性传播在 MQuAKE-T 时序更新图复现——只重算依赖闭包仍应与全量重建 0 不一致且重算/查表 ≤5% | MQuAKE-T 排除冲突 case 424 后 1,867 case、1,917 初始事实、1,918 new、0 冲突、95 edit、101 delta、1,771 no-op；初始图 3,160 条长度 2–4 路径、1,867 批；Q1 0 不一致、Q2 ≤5%、Q3 stale/local-only 最终错误>0、Q4 负依赖诊断>0 | Node 单机；耗时 8.286 s | **H8 支持**：3,160×1,867 全部 0 不一致；S 5,916 重算/13,985 查表 vs B1 5,899,720/13,589,242（0.100276%/0.102912%）；最终 stale 83.386%、local-only 82.975%；B4 21 次不一致/21 检查点；次要 1,867 问题路径 0 不一致、0.107% | `research/pilot-dongyao-t/{PREREGISTRATION.md,README.md,scripts/run.mjs,scripts/final-check.mjs,scripts/decide.mjs,results/*}`；与 CF-3k 重叠 10 问题/239 三元组 | 独立复核并发布；下一轮真实 LLM/Agent 依赖图；不外推为完全独立域 |

## 经验

- 概念转译不是机制证据：目标锚定图在 MuSiQue 上不如 RM3，“有文化来源”不能替代强基线。
- 先把数据字段和可触发条件审计清楚，再开算主指标；中文 benchmark 的 title 字段全空使主假设不可检验，事后改定义会构成 HARKing。
- 预注册后仍可能发现实现缺陷（bootstrap PRNG）；修实现时要保留点估计/判定、披露旧区间，并从同一冻结配置复算。
- 对于 Agent 场景，旬空（挂起待重验）与动爻（选择性传播）比再做一层静态段落重排更接近真实瓶颈；下一轮优先做 M3。
- 预注册前也要审计数据分布本身：MuSiQue 2,417 行中 16 行只有 17–19 段，不能写成“每题 20 段”；主结果可以保留全部行，但必须附剔除敏感性。
- **缺失键是负依赖**（2026-12-27，M4）：缓存路径在缺事实处中断时，也要记住这次“查不到”；否则后来插入该事实，查询不会被唤醒。无负依赖变体在 MQuAKE 符号确认集上产生 2,286,118 次检查点不一致。只沿第一跳传播更差：最终 local-only 错误率 44.54%。
- **符号维护 ≠ Agent 性能**（2026-12-27，M4）：选择性传播在 MQuAKE 共享图上与全量重建 0 不一致且少两个数量级操作，但这只是确定性的 KG 维护；没有 LLM、token、延迟或 Agent 任务成功率，不能写成“动爻提升 AI/Agent”。
- **挂起的收益受槽位与基线定义约束**（2026-12-27，M3）：K=2 挂起在年份作用域缓存上准确率 100%、重取 4.15%，但保留全部版本并按年份过滤的 date-aware 基线可 0 重取而只用 2.126 槽/事实；固定 TTL 调到 10 年也与挂起相同。结论应写成“槽位受限时的版本生命周期政策”，不是“挂起普适优于保留/TTL”。
- **旬空测试必须明确“旧版本何时可再启用”**（2026-12-27，M3）：本次把“空”操作化为“目标年份不覆盖就挂起、覆盖就再启用、缺槽则重取”；没有测试无时间戳的静默过期、临时不可达/冲突或真实工具延迟。下一轮必须把这些条件单独预注册，不能用本试点代替。
- **重验必须覆盖未检索到的依赖**（2026-12-27，M3b）：H6 在 seeds 1–4 上因 `risk_change` 只比较检索证据、漏掉上一季度风险章，出现 33 个错误答案；H6 判负。修复后 H7 在新 seeds 5–8 上 wrong=0。预注册后失败要先保留负结果，再改依赖闭包、换新 seeds 复核。
- **dep_stale 与答案级 wrong 必须分开报**（2026-12-27，M3b）：H7 处理臂 wrong=0 但 `dep_stale=5,700`（外部定义 version/evidence/tool 任一过期；复核分解 version 5,700、evidence 5,641、tool 0）；若沿用外部 zero-dep-stale 门槛则不满足。不要把“内容重验通过”写成“版本一致”。
- **同仓库不同 track 不是跨域泛化**（2026-12-27，H8）：MQuAKE-T 与 CF-3k 有 10 个相同问题、239 个相同三元组；MQuAKE-T 还须排除 1 个 `new_triples` 冲突 case 424。复现结果可写“跨 dataset/track”，不能写“新域/新生成器”或“普遍泛化”。
