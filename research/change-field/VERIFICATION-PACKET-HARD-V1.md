# 独立复核包：H1/H2 harder smoke（≤12 行）

1. 只读：`SMOKE-TEST-HARD-v1-PREREG.md`、`smoke-hard-v1/H1/{arm-static,arm-v1}.json`、`smoke-hard-v1/H2/{arm-static,arm-v1}.json`、原文 `bushen-04-yuanji.md:6` 与 `zengshan-32-liangxian.md:3,14`。不要读 `SCORE.md`、LAB 或主代理结论。
2. 按预注册 R1–R5 独立给 4 个输出打分；核 H1/H2 两臂是否都全过，特别检查 R1 二阶结构是否确实成立（不是只复述字面/换词）、R3 反事实、R4 行号、R5 无越界。
3. 检查 arm-v1 是否通过 `tools/guanbian/scripts/validate-trajectory.mjs`；检查两臂是否暗含原文没有的条件、预测或过度外推（例如把“避空”无条件外推、把 L14 当现实预测）。
4. 返回 ≤8 行中文：H1/H2 各臂 R1–R5 独立打分、是否同意“两臂全过、v1 只见显式字段/条件分支增量”；任何反例/缺陷；总 verdict。
