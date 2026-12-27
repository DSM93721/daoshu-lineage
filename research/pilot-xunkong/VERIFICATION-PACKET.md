# 独立验证包（M3 旬空—挂起待重验；≤15 行待核结论）

1. 待核 A：StaleBench `anchor_free_natural_fallback` test 的 statements 为 175,642 B / SHA-256 `c1f1fadff6e55a512662214a8dbf5be05935294b7faf59c2e391545c4153713d`，key 为 147,029 B / `62c6d00d18dd386a40502404b3f8e58b9e326b7d932d90ce7dd5a652ea50e9ae`；468 facts、995 versions、4,286 条“每个年份一条”的查询。
2. 待核 B：B1 立即删除+重取：准确率 1、重取 2,365/4,286（55.18%）；B2 永久保留总用最新：准确率 0.448203、陈旧 2,365（55.18%）；B2-K2 预算对齐同样 44.82%/55.18%。
3. 待核 C：B3 固定 TTL=5、K=2：准确率 1、重取 2,912/4,286（67.94%）、平均槽位 1.019；B4 挂起（K=2）：准确率 1、陈旧 0、重取 **178/4,286（4.15%）**、重新启用旧版本 **2,187（51.03%）**、平均槽位 2。
4. 待核 D：预注册 H5a（B4 重取 ≤ B1−20pp）、H5b（B2 陈旧 ≥ B4+20pp）、H5c（B4 准确 ≥ B1−0.5pp）均通过，故 H5 支持；B1 与 B4 重取差 2,187 次（92.47%）。
5. 待核 E：次要曲线 B4 K=1 重取 55.18%、K=3 0.58%；B3 TTL=3/5/7/10 重取 80.52%/67.94%/51.56%/4.15%，TTL=10 与 B4 相同；因此不得写成挂起普适优于固定 TTL。
6. 原始证据：`lineage-v2/research/pilot-xunkong/{PREREGISTRATION.md,README.md,scripts/run.mjs,results/evaluation.json,results/decision.json,results/per-query.jsonl}`；数据在工作区 `.tmp/lineage-v2/xunkong/` 的 statements/key test 文件（哈希固定在上面）。
7. 待核边界：评分按“覆盖目标年份的版本 id”而非文本值；事实分组用 key 的 `fact_ids`（oracle 同事实键）；`final_year` 只定义当前观察时间/有效期终点；策略不读 `gold_value`/`current_ids`。没有 LLM、自然语言 QA、真实工具延迟或 token 成本。
8. 复核要求：不要沿用主代理结论。只读原文件；独立核对 SHA/字节/468 facts/995 versions/4,286 queries、版本有效期与查询生成、B1–B4 计数、H5 门槛、K/TTL 曲线、策略输入隔离；最好用自写的独立内存重算找反例。不要改工作区文件。返回逐项 VERIFIED/FAILED/UNVERIFIED、关键数字、任何反例；最多 12 行中文。
