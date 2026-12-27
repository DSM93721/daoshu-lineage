# 预注册 H7：修复风险依赖后，在新 seeds 上复核挂起-重验缓存

冻结日期：2026-12-27（Asia/Shanghai）  
确认集：FinCacheServe 公开伴随工作负载的 **seeds 5–8**（4 × 2,400 = 9,600 请求）。  
状态：H6 的 seeds 1–4 已经运行并判负；本文件在 seeds 5–8 首次运行前冻结。

## 1. H6 负结果与修复

- H6 预注册（`PREREGISTRATION.md`）要求处理臂 wrong=0、skip 增益≥10pp、correct skip 增益≥10pp。
- seeds 1–4 结果（`results/h6-confirm-seeds1-4.json`）：baseline skip 5,696/9,600=59.33%，处理 skip 7,555/9,600=78.70%；处理臂 wrong=**33**（0.344%），全部为 `wrong_stale`，故 **H6a 失败，H6 不支持**。H6b/H6c 虽过，但不能救场。
- 错误定位：33 个错误都出现在无工具的 `risk_change`；旧实现只重验“检索到的证据文本”，没有覆盖 `dependency_docs` 中上一季度风险章的变化。当前问题答案依赖当前季度与上一季度的 `risk` chunk，但检索证据不一定包含上一季度。
- 修复：对 `tool_inputs is None` 的条目，在 `admit` 时对 `doc_versions` 中**所有**依赖文档的 `#risk` chunk 取内容哈希；命中时重新计算并比较。工具型条目仍比较 `tool_fp`。修复后的 `SuspendRevalidate` 记为 v2，仍使用 `intent_slot`、`tool_mode=metric`、`retrieval=company`。

## 2. H7 判据（seeds 5–8 合并）

1. **H7a**：处理臂 wrong served = 0（9,600 请求）；任意 1 个错误答案即失败。
2. **H7b**：处理臂 skip rate ≥ baseline skip rate + 10 个百分点。
3. **H7c**：处理臂 correct skip rate ≥ baseline correct skip rate + 10 个百分点。

**H7 支持当且仅当 H7a、H7b、H7c 全过。** 仍报告 baseline 的 wrong、skip、correct skip；处理臂的 `dep_stale`、重验次数、重新启用次数、拒绝数、主动命中数与 lookup 毫秒。`dep_stale` 是按文档版本定义的保守标记，不作为 wrong 答案率。

## 3. 开发披露（修复后在 seed 0，仅 2,400 请求）

- baseline：skip 1,380（57.50%）、wrong 0、dep_stale 0。
- 修复后处理：skip 1,916（79.83%）、wrong 0、dep_stale 1,465、revalidation_checks 1,465、reactivations 1,465、rejected_suspended 556、active_hits 451。
- seed 0 结果在 `results/dev-v2-seed0.json`；seeds 5–8 在冻结前未运行。

## 4. 边界（同 H6）

合成可变财报文档工作负载，不是真实 SEC/LLM/工具延迟；处理臂的重验使用已计算的当前指纹，不是额外模型调用。结论不能外推到静默过期、无版本事件或无内容指纹系统。H6 的负结果必须与 H7 一起保留。
