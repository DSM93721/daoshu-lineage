# 动爻—选择性传播（M4）：在 MQuAKE 知识图上的符号维护试点

## 问题

《增删卜易·动变章第七》“六爻不动则不变，动则必变”只借其操作结构：事实改变后，只沿依赖它的结论传播，未依赖部分不重算。本试点检验一个确定性问题：在共享知识图上，选择性传播能否与每批全量重建**同样正确**，同时少做重算？

## 数据与冻结

- 数据：`princeton-nlp/MQuAKE` 的 `MQuAKE-CF-3k-v2.json`，提交 `fb43dadc2d8cd19d08ce81c63d957b59deb3f3cd`，SHA-256 `f82091cbb668cef8f2537f79f1768af1840184450b347ff8c344336090ddc71e`。
- 初始图：3,000 个 case 的 `orig.triples` 并集，3,784 个唯一 `(subject, relation)` 事实，无冲突。
- 编辑流：按 `case_id` 顺序，每批取该 case 的 `orig.new_triples` 与当前图的差（benchmark 编辑 + 新中间实体所需旁事实）；共 3,000 批。
- 确认集：从**初始图**生成的 21,649 条长度 2–4 符号路径查询（5,505 / 7,483 / 8,661）；它们是 `(start, relation sequence)` 查询，不是自然语言问题。
- 预注册：`PREREGISTRATION.md`。它披露了此前在同一数据的 3,000 条 MQuAKE 问题路径上做过的开发原型；确认集的选择性正确性/成本在冻结前未运行。

## 结果

主判据（`results/evaluation.json`、`results/final-baselines.json`、`results/decision.json`）：

| 项目 | 选择性传播 S | 每批全量重建 B1 |
|---|---:|---:|
| 查询重算次数（3,000 批累计） | 64,918 | 64,947,000 |
| 路径键查表次数 | 202,244 | 188,666,299 |
| 与 B1 不一致（全部检查点/全部查询） | **0** | 参照 |

- Q1 正确性：**通过**（0/64,947,000 查询检查点不一致；3,000 个批次均无）。
- Q2 成本：**通过**。重算次数比 0.099955%，查表次数比 0.107197%，均远低于预注册 5% 门槛。另计反向索引枚举 43,269 次、依赖边移除 138,646 次、添加 134,123 次，仍远低于全量成本。
- Q3 基线确实需要更新：**通过**。最终图上 stale 错误 20,972/21,649（96.873%），只沿第一跳传播的 local-only 错误 9,643/21,649（44.542%）。
- Q4 负依赖诊断：**成立**。不记录缺失键负依赖的变体会产生 2,286,118 次查询检查点不一致，涉及 2,936 个批次；插入/恢复缺失事实必须唤醒曾经“查不到”的缓存。
- 每批受影响查询数：min 0、median 3、p95 24、max 3,826。确认集最终有 10,130/21,649 条全局答案为 `undefined`（编辑把路径打断）；它们仍按同一规则参与比较，未从 Q1/Q2 删除。只在最终仍有定义的 11,519 条上，stale/local-only 错误率仍为 94.123%/49.839%。这是本 workload 的重要边界。
- 次要开发集（3,000 条 MQuAKE 问题路径）：S 重算 9,187 次、查表 27,513 次，对全量 9,000,000 次重算 / 25,123,823 次查表，0 不一致；只作为开发/语义 sanity check，不当确认集。

**判定：H4 在本符号知识维护 workload 上得到支持**——选择性传播与全量重建同等正确，重算/查表操作少两个数量级以上。该结论只覆盖操作计数与符号图，不覆盖 LLM 阅读、自然语言问答或 Agent 端到端性能。

## 复现

```bash
# 下载数据（约 15 MB）
curl -L -o research/pilot-dongyao/data/MQuAKE-CF-3k-v2.json \
  https://raw.githubusercontent.com/princeton-nlp/MQuAKE/main/datasets/MQuAKE-CF-3k-v2.json

npm test
node research/pilot-dongyao/scripts/run.mjs research/pilot-dongyao/data/MQuAKE-CF-3k-v2.json
node research/pilot-dongyao/scripts/final-check.mjs research/pilot-dongyao/data/MQuAKE-CF-3k-v2.json
node research/pilot-dongyao/scripts/decide.mjs
```

`run.mjs` 只读取 `orig.triples` 与 `orig.new_triples` 建图和执行编辑；`answer`/`new_answer` 不进入维护策略。Node 版本为 v26.15.0（预注册/结果没有声称跨版本性能）。

## 独立复核与边界

- 独立复核记录见 [`research/VERIFICATION.md`](../VERIFICATION.md) 的本轮新增节；复核者只读原数据与脚本，独立重算/找反例。
- 事后口径注记见 [`AMENDMENT-01.md`](AMENDMENT-01.md)：开发披露中的全量查表数为外推，确认集 Q2 实际计数与判定不变；选择性成本分子含初始构建，口径偏保守。
- 这是**符号知识图谱维护**实验：没有 LLM、没有 token 成本、没有真实延迟、没有 Agent 任务成功率。不能用它声称“动爻提升 AI/Agent 性能”。
- 比较设定是“每批编辑后都保持全部查询答案最新”对一个每批全量重建的基线；若允许延迟重建或按需查询，基线成本会不同。本试点不声称对所有维护策略最优。
- M3（旬空—挂起待重验）尚未在本轮运行；外部已有 StaleBench/TempLAMA 的 stale-retrieval 结果，下一轮应单独预注册“暂时不可用后再验证”的任务，不能用本试点代替。
