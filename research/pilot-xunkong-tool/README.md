# 旬空—挂起待重验（M3b）：可变文档答案缓存

## 问题

M3a 在 StaleBench 的年份作用域版本缓存上支持了“旧版本挂起、按有效期再启用”。本续作检验更接近工具缓存的版本：文档发生修订时，旧答案不立即删除，而是挂起；下一次命中时按**实际答案依赖**重验，匹配则重新启用，不匹配才重算。比较对象是 FinCacheServe 风格的“文档版本一旧就整条拒绝”强基线。

## 数据与外部基线

- 工作负载：`shravan1996/ship-the-paper-answer-cache`（MIT，提交 `e443fa98269f114c80db40bbe3228c63df1a1810`）；8 个虚构公司、5 个季度、16 个分析意图、4 个改写；每 seed 2,400 请求，每 20 请求一次修订（约 120 次/seed）。**合成**可变财报，不是 SEC 真实数据。外部仓库自测 8/8 通过。
- 基线：`FinCacheServe(intent_slot=True)`，`tool_mode=metric`，`retrieval=company`；按签名、意图槽、证据指纹、文档版本、工具指纹、模型/解码配置筛选。
- 处理：`SuspendRevalidate`（本试点新增）保留版本已旧的条目；有工具时按当前 `tool_fp` 重验，无工具时按所有依赖文档的风险章内容重验；重验成功则重新启用，失败才重算。
- 预注册：`PREREGISTRATION.md`（H6）与 `PREREGISTRATION-H7.md`（修复后 H7）。
- 种子审计：外部 `eval.py` 的 `SEEDS=[0,1,2,3,4]`；H7 的 5–8 不在外部已报告种子内，H6 的 1–4 与外部已报告种子重叠但处理臂是新增。`make_trace` 的 RNG 为 `seed*7919+1`，五组 seed 仍互不相同。

## 结果

| 运行 | 基线 skip | 处理 skip | 基线 wrong | 处理 wrong | 判定 |
|---|---:|---:|---:|---:|---|
| H6 seeds 1–4（原始预注册） | 5,696/9,600 = 59.33% | 7,555/9,600 = 78.70% | 0 | **33** | **H6 不支持** |
| H7 seeds 5–8（修复后新 seeds） | 5,672/9,600 = 59.08% | 7,715/9,600 = 80.36% | 0 | **0** | **H7 支持** |

- H6 的 33 个错误全部是 `wrong_stale`、全部是 `risk_change`：旧处理只比较检索到的证据文本，漏掉了 `dependency_docs` 中上一季度风险章的变化。修复后 v2 对所有依赖文档的 `risk` chunk 取内容哈希。
- H7：处理 skip 80.36% 对基线 59.08%（+21.28pp）；correct skip 80.36% 对 59.08%（+21.28pp）；wrong=0；H7a/b/c 全过。
- H7 处理臂额外计数：`dep_stale` 5,700（外部定义：文档版本/证据哈希/工具指纹任一过期；复核分解 version-stale 5,700、evidence-stale 5,641、tool-stale 0，不是 wrong 答案率）、revalidation_checks 5,700、reactivations 5,700、rejected_suspended 2,149、active_hits 2,015。
- 开发 seed 0（修复后）：基线 skip 57.50%/wrong 0；处理 skip 79.83%/wrong 0、dep_stale 1,465、reactivations 1,465。
- lookup 时间（每 seed 累计值换算）：H7 baseline 0.0272 ms/请求、处理 0.0443 ms/请求；H6 0.0286/0.0467；dev v2 0.0266/0.0425。时间不是主判据，随机器波动。

**结论：H7 支持“挂起—按实际依赖重验—再启用”在这套合成可变文档缓存上保持 0 错误答案并多跳过 21.28pp 重算；H6 的负结果保留，说明重验必须覆盖未出现在检索证据中的依赖文档。**

## 复现

外部仓库固定到上述提交后：

```bash
python research/pilot-xunkong-tool/scripts/run.py \
  ../.tmp/lineage-v2/answer-cache 5 6 7 8
```

脚本读取外部仓库的 `src/`，不把其代码或数据复制进本仓库；`M3B_OUT` 可指定结果文件名。Python 为工作区 bundled runtime（见验证包）。

## 边界

- 这是合成财报与确定性 oracle 答案；不是实际 SEC 文件、真实 LLM 生成、真实工具延迟或 token 成本。
- H7 处理臂的 `dep_stale=5,700`（version/evidence/tool 任一过期，复核分解 version 5,700、evidence 5,641、tool 0）说明它服务了“文档版本已旧但答案依赖内容重验通过”的条目；若运营规范要求 dependency-stale 为零（例如沿用外部仓库 pre-registration 的“zero dependency-stale”门槛），本处理臂**不满足**该门槛，必须用基线或把版本不一致当拒绝条件。`dep_stale` 不是 wrong 答案率。
- 依赖重验使用请求上下文已经计算好的工具/证据指纹；没有额外模型调用。真实系统中若读取指纹本身需要 API/工具成本，需另计。
- 不能外推到没有版本/修订事件、没有内容指纹或静默过期的系统。
- 独立复核记录见 [`research/VERIFICATION.md`](../VERIFICATION.md) 的本轮新增节。
