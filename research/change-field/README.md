# 变化场研究线（H-CF）

> 状态：**假说与工具原型**。尚无支持“中国术数在概率场/波动概率流中观察变化”的证据；这里只是把想法写成可讨论、可检验的研究纲领。
>
> **2026-12-27 23:04 方向修正**：主线不是词概率/预测准确率，而是让使用 GuanBian 的 AI 学会**二阶变化思维**（势 → 势之变 → 变之变：转向/加速/衰减/失效/再激活/换候选/再观测）。旧“概率场/可能性场”为历史工作性类比；新主线见 `DYNAMICS-CHARTER.md`、`SECOND-ORDER-OPERATORS.md`、`replays/zengshan-10-14-caiqiu-SECOND-ORDER.md`，以及新版 `tools/guanbian/PRESET.md`。H-CF 仍未检验。

## 转向

旧线 M1–M4 把原典拆成静态检索、缓存与图维护，回答的是“能不能转成现代可证伪的窄机制”。这条新线换问题：**术数文本如何表述变化？** 它不再以 AI/Agent 性能为目标，也不把“预测未来”偷换成静态快照。

核心假说 H-CF：原典中的用神、原神/忌神/仇神、旺衰、日月、动变、旬空、出空、填实、冲起、两现、飞伏、应期等词，可能更接近一个**时间索引的可能性场及其迁移语法**，而不是固定对象标签或单一确定性状态。

## 先读

1. [`HYPOTHESIS.md`](HYPOTHESIS.md)：假设、定义、可检验后果、否证条件、明确不声称什么。
2. [`READING-NOTES-REVISIT.md`](READING-NOTES-REVISIT.md)：按变化/场透镜重读原典，逐条带行号。
3. [`LEXICON.md`](LEXICON.md) 与 [`lexicon-v0.jsonl`](lexicon-v0.jsonl)：术语角色初稿（13 条，带引文校验）。
4. [`RESEARCH-PLAN.md`](RESEARCH-PLAN.md)：从词汇论元审计到形式化比较、独立复核的路线。
5. [`TOOL-GUANBIAN.md`](TOOL-GUANBIAN.md)：与 SOPLoop 分开的独立工具 **观变（GuanBian）** 设计。
6. [`PREREGISTRATION-ANNOTATION-v0.md`](PREREGISTRATION-ANNOTATION-v0.md)、[`annotation/CODEBOOK-v0.md`](annotation/CODEBOOK-v0.md)、[`AGREEMENT-ROUND1.md`](AGREEMENT-ROUND1.md)：60 个关键词用法的双标注预注册、码本与第一轮一致性结果（主角色 κ=1.000，60/60；`field` 次角色 κ=0.746 不稳定）。
7. [`CONTRADICTION-LIST-KONG-WANG-DONG.md`](CONTRADICTION-LIST-KONG-WANG-DONG.md)：空/旺/动 13 项表面矛盾及条件化解、最低模型强度（9 项需时间索引状态模型 M2）。
8. [`replays/zengshan-10-14-caiqiu.field-model.json`](replays/zengshan-10-14-caiqiu.field-model.json)：`zengshan-10-wangshuai.md:14` 求财例的节点—场—迁移—触发重放（一阶；语义校验通过，仍非预测验证）。
9. **[`DYNAMICS-CHARTER.md`](DYNAMICS-CHARTER.md)**：方向修正——从词概率/码本一致性转向二阶变化思维（势→势之变→变之变）。
10. [`SECOND-ORDER-OPERATORS.md`](SECOND-ORDER-OPERATORS.md)：11 条带原文行的二阶变化算子（回头生/化进、化退/绝/墓、动而化空→出空、用神无根、避空→受毒、月破时窗、两现反转、再占、冲去元神等）。
11. [`replays/zengshan-10-14-caiqiu-SECOND-ORDER.md`](replays/zengshan-10-14-caiqiu-SECOND-ORDER.md)：求财例的二阶轨迹重放（势的暂挂→出空再激活、候选换位）。
12. [`tools/guanbian/PRESET.md`](../../tools/guanbian/PRESET.md)：GuanBian v1 提示词（势→一阶→二阶→触发→反事实；输出 `trajectory`）。

## 当前状态（2026-12-27）

- **主线（23:04 起，方向修正）**：让使用 GuanBian 的 AI 学会**二阶变化思维**，不是词概率/标注一致性/性能。已写 `DYNAMICS-CHARTER.md`、`SECOND-ORDER-OPERATORS.md`、求财例二阶轨迹重放与 `PRESET.md` v1。两批 held-out smoke（自占病案 `zengshan-10:27`；避空受毒 `bushen-04:6` 与两现反转 `zengshan-32:3,14`）结果：**普通解读与 v1 两臂在全部三例都过 R1–R5**——普通解读也自发给出二阶追问；v1 至多显式字段/条件分支增量（`smoke-v0b/SCORE.md`、`smoke-hard-v1/SCORE.md`）。**第三批 NOANSWER-v1（只给卦图、隐藏 `zengshan-10:27` 断语）**：两臂均 FAIL N3/N4——没推出“用神无根→生扶无效→转凶”与“癸卯日冲去元神”；v1 结构完整过 validator 但语义走偏（病神/药神、药被通关），S 停“重而可争”（`smoke-noanswer-v1/SCORE.md`）。**说明目前只会复述原文已写结论，不能从卦图稳定推出二阶变化**。已加中间脚手架 `tools/guanbian/SCAFFOLD.md`：同一无断语卦图上 C1/C2（S0–S6）N3 过、N4 仍 no（漏“卯冲酉/冲去元神”）；S5 加“两种翻转”（得根/得救 + 撤最后支撑/忌神得势）后 C3/C4 的 N3+N4 均过（均列出癸卯+8冲酉，保留条件枝）。这是同例训练/调试，不是迁移证据。已做新例迁移 `zengshan-09:13`（父近病、乾之小畜）：M1/M2 两臂漏“申日冲寅木暗动克辰土→病重”而 FAIL M1/M2，但都推出“午火合住→丑日冲未解合”；S2 补“日冲静爻/暗动”规则后 M3/M4 全过（M1–M6）。这仍是同例补齐。**第三例 `zengshan-32:5-14`（求财，隐藏 L14）**：M5 PASS（6/6）、M6 FAIL（5/6，P4 no；fresh 复核 `verify-migration-v2`）——两臂都识别两现妻财/未土临月建/辰土旬空/舍不空用旬空，但 M6 只列条件候选、未把甲辰定为实际应期，另有外推。**第三类新例 `zengshan-28:44-53`（伏神/文书，隐藏 L53）**：M7/M8 均 PASS Q1–Q6（主代理评分，未 fresh 复核）——父母午火伏于丑土、壬辰属甲申旬空午未→甲午+2出空值日→文书得；SCAFFOLD 无飞伏条目，模型凭六爻基础完成（可能预训练记忆）。这是不同卦题的新例迁移证据（n=1×2）；下一步 fresh 复核 migration-v3，不称“AI 已学会”或 H-CF。
- 历史/证据卫生（不是主线）：词用法双标注 60/60、κ=1.000（同源非人类、`field` 不稳定、outcome/candidate 0 次）只说明码本可重复；`AGREEMENT-ROUND1.md` 保留作工具记录，不作为 H-CF 证据。
- 矛盾清单：13 项中 9 项最低需 M2（时间索引状态 + 触发/应期），2 项 M1，1 定义分歧、1 文本张力；支持“时间/条件不可删”，不支持概率场强版本。
- 案例重放与工具：一阶重放 7 状态/5 场/3 迁移/1 触发/3 观测/9 证据、19 个 source 绑定；新增二阶轨迹 schema/validator（至少两个时点、二阶≠一阶、带行号证据、反事实/替代/否证）；全测试 **42/42**（含 10 项场模型、1 项一致性、5 项轨迹测试）。
- 独立复核：r1/r2 发现的 C6 条件“且→或”、C5 顺序、C1 表述、三处“値→值”、零正例 κ=null、validator 跨分句否定误放行、README 测试数均已修；**r3 定点复查 PASS（D/G/H/文档；C/J 仍 UNVERIFIED：先写后算无 VCS、标注者独立执行无本地日志、无 .git 基线证明 SOPLoop 未改）**。详见 `AGREEMENT-ROUND1.md` §6。
- 仍 **未检验**：不声称 H-CF 已证实、不声称预测有效；不引用旧 M1–M4 结果；不改 SOPLoop。

## 工具

[`tools/guanbian/`](../../tools/guanbian/README.md) 是独立设计，不改 SOPLoop。`PRESET.md` v1 以**势→势之变（一阶）→变之变（二阶）→触发→反事实**为主，输出 `trajectory`；schema、标注校验器、场模型语义校验器（引用完整性、source→evidence 覆盖、六亲照正卦推约束）与抽样/一致性脚本保留作**证据卫生**。无安装、无效果声明。

## 边界

- 不声称术数能预测现实未来；
- 不声称古代已有现代概率论/微积分；
- 不拿旧 M1–M4 的符号/合成结果支持 H-CF；
- 这一页本身不是结论，只是新课题的起点。
