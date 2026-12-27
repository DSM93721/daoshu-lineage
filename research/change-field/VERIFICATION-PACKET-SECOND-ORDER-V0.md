# 独立验证包：二阶变化方向 + 首轮 smoke + 轨迹校验（≤15 行）

1. 待核 A（方向）：用户 2026-12-27 23:04 纠正：目标是让使用工具的 AI 学会流动性变动的运动思维（“变化状态下导数的导数”），不是性能/词概率。检查 `research/change-field/DYNAMICS-CHARTER.md`：是否准确转述此纠正、把旧 κ/覆盖计数降格为证据卫生、明确“导数”只是隐喻（不声称古代有微积分/概率论）、目标为二阶变化（转向/加速/衰减/失效/再激活/换候选/再观测）。
2. 待核 B（算子表）：`research/change-field/SECOND-ORDER-OPERATORS.md` 的 11 条 SO-01..SO-11（及 2 条全文旁证）逐条对照 `research/sources/texts/` 原文行号/引文：zengshan-10:3,14,15,17,27；zengshan-26:10,11,51,53；zengshan-32:3,14；zengshan-07:33；bushen-04:6；bushen-10:3；zengshan-28:68；zengshan-full:643,948。确认引文命中、语义未越出原文（特别 SO-06 用神无根、SO-07 避空/得救/叠叠克用→出空受毒、SO-08 月破非万能反例）；确认每条的“二阶读法”是 analysis/hypothesis-lens 而非 text-supported。
3. 待核 C（二阶重放）：`research/change-field/replays/zengshan-10-14-caiqiu-SECOND-ORDER.md` 是否忠实：卯木财空/月破/被金克；初爻巳火动化寅木、寅空；甲辰旬寅卯空；甲寅日出空；财生官官生世；候选换位与“暂挂→再激活”；保留 `zengshan-07:33` 六亲照正卦推；没有预测有效声明。
4. 待核 D（提示词）：`tools/guanbian/PRESET.md` v1 是否把“势→一阶→二阶→触发→反事实”作为工作法，输出 `trajectory`，禁止概率/词频/性能替代变化描述；是否仍保留原典先行/证据行号/反例/不声称 H-CF 已证等边界。
5. 待核 E（smoke）：`SMOKE-TEST-v0-PREREG.md` 与 `SMOKE-TEST-v0b-PREREG.md` 的 rubric R1–R5；`smoke-v0/`（未逐行标号，作废）与 `smoke-v0b/`（重跑）两臂输出 `arm-static.json`/`arm-v1.json`。请**独立按 R1–R5 打分**：两臂是否都给出二阶结构（局部化吉→用神无根→失效）、转折/触发（癸卯日冲去元神）、反事实、正确行号（10:27 等）、不越界？`smoke-v0b/SCORE.md` 说两臂全过、v1 增量主要是格式——是否同意？若不同意，给出具体项。
6. 待核 F（工具）：`tools/guanbian/schema/trajectory.schema.json` 与 `scripts/validate-trajectory.mjs` 是否拒绝单时点、二阶照抄/包含一阶、无行号证据、缺反事实/替代/否证；`tests/guanbian-trajectory.test.mjs` 5/5；`npm.cmd test` 42/42；`validate-trajectory.mjs smoke-v0b/arm-v1.json` ok、4 节点。
7. 待核 G（边界/文档）：`HYPOTHESIS.md` 顶部、`README.md`、`lineage-v2/README.md`、`NEXT-SESSION-GOAL.md` 是否同步新方向且没有“AI 已学会/H-CF 已证实/预测有效/人类一致性”过度表述；旧 κ/矛盾清单仍被保留作证据卫生；没有改 SOPLoop/未安装/未发布。
8. 待核 H（证据边界）：smoke 为 n=1 案例×2 臂、同源模型、只评文本输出；预注册先写后算/子代理独立执行无本地日志/无 .git 不能证明 SOPLoop 未改——如文件不能证明，标 UNVERIFIED。
9. 只读以下文件（不要读 LAB.md）：`research/change-field/{DYNAMICS-CHARTER.md,SECOND-ORDER-OPERATORS.md,SMOKE-TEST-v0-PREREG.md,SMOKE-TEST-v0b-PREREG.md,README.md,HYPOTHESIS.md}`、`replays/zengshan-10-14-caiqiu-SECOND-ORDER.md`、`smoke-v0/*`、`smoke-v0b/*`、`tools/guanbian/{PRESET.md,README.md,schema/trajectory.schema.json,scripts/validate-trajectory.mjs}`、`tests/guanbian-trajectory.test.mjs`、`package.json`、原始文本相关行、根 `NEXT-SESSION-GOAL.md`、`HANDOFF-CHANGEFIELD.md` §9。不要修改文件。
10. 返回 ≤10 行中文：A–H 逐项 VERIFIED/FAILED/UNVERIFIED、关键独立评分/复算值、反例或缺陷（FAILED 带文件:行与正确值）、总判定。
