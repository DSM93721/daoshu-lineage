# 独立验证包（M3b 可变文档答案缓存；≤15 行待核结论）

1. 外部工作负载：`shravan1996/ship-the-paper-answer-cache`，MIT，提交 `e443fa98269f114c80db40bbe3228c63df1a1810`；自带 8/8 测试通过；合成可变财报，8 公司 × 5 季度、16 意图、每请求 20 更新一次修订、每 seed 2,400 请求，`tool_mode=metric`、`retrieval=company`。
2. H6（预注册 `PREREGISTRATION.md`，seeds 1–4）：baseline `FinCacheServe(intent_slot=True)` skip 5,696/9,600（59.3333%）、wrong 0；处理 `SuspendRevalidate` skip 7,555（78.698%）、wrong **33**（0.34375%，全部 wrong_stale）。因此 H6a 失败，**H6 不支持**。
3. H6 错误定位：33 个错误全部是 `risk_change`；旧处理只比较检索到的证据文本，遗漏 `dependency_docs` 的上一季度风险章。修复 v2：无工具条目对所有 `doc_versions` 的 `#risk` chunk 做内容哈希重验。
4. H7（预注册 `PREREGISTRATION-H7.md`，新 seeds 5–8）：baseline skip 5,672/9,600（59.0833%）、wrong 0；处理 skip **7,715**（80.3646%）、wrong **0**、correct skip 80.3646%，故 H7a/b/c 全过，**H7 支持**。
5. H7 处理臂额外计数：dep_stale（外部定义：version/evidence/tool 任一过期）5,700；revalidation_checks 5,700；reactivations 5,700；rejected_suspended 2,149；active_hits 2,015。独立复核分解 version-stale 5,700、evidence-stale 5,641、tool-stale 0（见 `AMENDMENT-01.md`）。
6. Dev 披露（seed 0，v2）：baseline skip 1,380（57.5%）wrong 0；处理 skip 1,916（79.8333%）wrong 0、dep_stale 1,465、reactivations 1,465、rejected 556。
7. 证据：`lineage-v2/research/pilot-xunkong-tool/{PREREGISTRATION.md,PREREGISTRATION-H7.md,results/h6-confirm-seeds1-4.json,results/h7-confirm-seeds5-8.json,results/dev-v2-seed0.json,scripts/run.py}`；外部仓库在 `.tmp/lineage-v2/answer-cache`（提交固定在上面）。
8. 待核边界：`dep_stale` 是 version/evidence/tool 任一过期的标记，不是 wrong 答案率；处理臂是“版本旧但答案依赖内容重验”的挂起再启用。合成数据，不是真实 SEC、真实 LLM、真实 API 延迟或 token 成本；无版本/修订事件或静默过期系统不能外推。lookup_ms 是每 seed 累计值，换算见 `AMENDMENT-01.md`。
9. 复核要求：不要沿用主代理结论。只读原文件；独立核对 H6 的 33 错、H7 的 0 错与 skip 数字、seed 0 dev、外部 repo 测试、策略是否真的没有用 `fresh` 答案或读 `answer` 作弊、`dep_stale` 口径；最好用自写独立脚本或重跑确认。不要改工作区文件。返回逐项 VERIFIED/FAILED/UNVERIFIED、关键数字与反例；最多 12 行中文。
