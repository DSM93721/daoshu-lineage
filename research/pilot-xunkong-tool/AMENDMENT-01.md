# 事后注记（独立复核后的口径修正；不改变 H6/H7 判定）

日期：2026-12-27。独立复核 `verify-xunkong-tool` 指出两处报告口径需要修正：

1. **`dep_stale` 的定义**：外部仓库 `dependency_stale` 的代码口径是“任意记录文档版本、证据哈希或工具指纹过期”，不是只看文档版本。H7 处理臂 `dep_stale=5,700`；复核分解为 version-stale 5,700、evidence-stale 5,641、tool-stale 0。该数不是 wrong 答案率；若沿用外部仓库的 zero-dependency-stale 门槛，H7 处理臂不满足。此前“按文档版本定义的保守标记”的措辞不准确，已更正。
2. **lookup 毫秒口径**：结果 JSON 中的 `lookup_ms` 是每 seed 总计，不是每请求。H7 seeds 5–8 重算：baseline 0.0272 ms/请求、处理 0.0443 ms/请求；H6 seeds 1–4：baseline 0.0286 ms/请求、处理 0.0467 ms/请求；dev seed 0 v2：0.0266/0.0425 ms/请求（每 seed 2,400 请求）。时间不是主判据，且随机器波动。

独立复核确认：外部 repo 提交与 15/15 blob、8/8 tests 一致；H6 seeds 1–4 的 33 个 wrong 全部是 `risk_change`，且是上一季度 risk 章变化、检索证据未变，H6 REFUTED；H7 seeds 5–8 逐项重跑一致（除 lookup_ms 浮动），H7 SUPPORTED；策略未读取 `e.answer`/`fresh`。

H6/H7 的预注册判据、数据、处理与判定均未修改。
