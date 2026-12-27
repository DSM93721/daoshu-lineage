# 独立验证包（H8 选择性传播在 MQuAKE-T 上的复现；≤15 行）

1. 待核 A：MQuAKE-T.json 为 8,889,248 B、SHA-256 `58500a1d4aaf9e036c23a1d9dd6be2d73d693e35a695614842f211ea5aff59f2`；原 1,868 case，排除 case 424（`Q65|P6` 两个 new 目标冲突）后 1,867 case、1,917 初始事实、1,918 new 事实、0 new 冲突、1,867 条原/post 路径可解析、95 唯一 edit、101 实际 delta、1,771 个 no-op 批次。
2. 待核 B（确认集）：初始图全部长度 2–4 路径 3,160 条（2,266/718/176），按 case_id 顺序 1,867 批；S 对 B1 全部 3,160×1,867 检查点 **0 不一致**。
3. 待核 C：S 重算 5,916 次、查表 13,985 次；B1 重算 5,899,720 次、查表 13,589,242 次；比例 0.100276% / 0.102912%；Q2 通过。反向索引枚举 2,756、依赖边移除 6,617、添加 6,560；受影响/批 min 0、median 0、p95 1、max 240；耗时 8.286 s。
4. 待核 D（Q3）：最终图全局答案空 182/3,160；stale 错 2,635/3,160（83.386%），local-only 错 2,622/3,160（82.975%）；仅在 2,978 条有定义答案上为 82.371%/82.102%。
5. 待核 E（Q4）：不记录缺失键负依赖的 B4 累计不一致 21 次、涉及 21 个检查点；Q4 诊断成立。
6. 待核 F（次要）：MQuAKE-T 问题路径 1,867 条；S 重算 3,736 次、查表 8,371 次，对 B1 3,485,689 次重算、7,809,661 次查表，0 不一致；耗时 6.410 s。
7. 待核 G（独立性/重叠）：MQuAKE-T 与 CF-3k 同仓库但不同 track；问题重叠 10（T 共 5,601 问），三元组重叠 239（T 共 1,917 三元组）；不是完全独立域，不能写成跨域泛化。
8. 原始证据：`lineage-v2/research/pilot-dongyao-t/{PREREGISTRATION.md,scripts/run.mjs,scripts/final-check.mjs,scripts/decide.mjs,results/evaluation.json,results/final-baselines.json,results/decision.json,results/primary-final-answers.jsonl}`；数据在工作区 `.tmp/lineage-v2/xunkong/MQuAKE-T.json`（哈希固定在上面）。
9. 待核边界：这是符号知识图维护，策略只读 `orig.triples`/`orig.new_triples`，不读 `answer`/`new_answer`；排除 case 424；不测删除/替换语义；不是 LLM/Agent 或线上任务。
10. 复核要求：不要沿用主代理结论。只读原文件；独立核对 SHA/计数/排除、路径生成、Q1 的 0 不一致、Q2 比例与门槛、Q3/Q4 数值、B4 诊断、两数据集重叠；最好自写独立内存重算或重跑脚本找反例。不要改工作区文件。返回逐项 VERIFIED/FAILED/UNVERIFIED、关键数字与反例；最多 12 行中文。
