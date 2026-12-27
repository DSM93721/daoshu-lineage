# 独立验证包（H-CF 新线转向；≤15 行）

1. 待核 A：新线 `research/change-field/` 把“中国术数用概率场/波动概率流观察变化”写成 **H-CF 未证实诠释假说**，明确不声称预测有效性、不声称古代已有现代概率论、不拿旧 M1–M4 结果支持 H-CF。
2. 待核 B：`READING-NOTES-REVISIT.md` 的原文引用/行号来自 `research/sources/texts/` 已下载整理本；重点核对：`zengshan-07-dongbian.md:3,33`、`zengshan-09-yuanji.md:3`、`zengshan-10-wangshuai.md:3,4,14,17`、`zengshan-26-xunkong.md:10,11,53`、`zengshan-32-liangxian.md:3,25`、`bushen-04-yuanji.md:3-8`、`bushen-10-xunkong.md:3`、`zengshan-28-feifu.md:3,68`。检查引文是否被改写、是否超出原文可支持范围、是否有把现代概率论当本义的过度断言。
3. 待核 C：`lexicon-v0.jsonl` 13 条标注通过 `node tools/guanbian/scripts/validate.mjs research/change-field/lexicon-v0.jsonl`，errors=0；每条有原文 file/line/quote、roles、静态读法、变化场读法、confidence/status；所有变化场读法标为 `hypothesis-lens`（cf-007 因原文相反标为 `contested`），不标 `text-supported`。
4. 待核 D：`tools/guanbian` 是独立于 SOPLoop 的新工具原型（README/PRESET/schema/validator），未修改 `dsh-superop` 或当前 profile；没有声称已安装/已提升效果；校验器仅校验结构与 quote 可命中，不验证场模型语义。
5. 待核 E：`HYPOTHESIS.md` 已明列 H-CF-strong/weak 两个版本、可检验后果、具体否证/降级条件；不是不可否证的口号。
6. 待核 F：根 README 把旧 M1–M4 标为“历史转移试点（已暂停）”，新线置于顶部；`TRANSFER-MAP.md` 顶部标历史线；`LAB.md` 目标改为 H-CF 未检验；测试 26/26、旧 verify 24/24+32/32。
7. 待核 G：查找任何“已证明/已提升/预测准确/量子/波函数/高维”式过度表述或未标注的现代术语投射；查找任何与旧线结果混写。
8. 原始证据：`lineage-v2/research/change-field/{README.md,HYPOTHESIS.md,READING-NOTES-REVISIT.md,LEXICON.md,lexicon-v0.jsonl,RESEARCH-PLAN.md,TOOL-GUANBIAN.md}`、`lineage-v2/tools/guanbian/*`、根 `README.md`、`research/README.md`、`research/TRANSFER-MAP.md`、`LAB.md`。
9. 复核要求：不要沿用主代理结论。只读原文件/源文；逐条核对引文行号与意思，检查 H-CF 是否被写成已证实，检查工具是否真的独立于 SOPLoop 且未安装，运行校验器与测试，寻找过度声称/错误引文/遗漏反例。不要改工作区文件。返回逐项 VERIFIED/FAILED/UNVERIFIED、关键反例或缺陷；最多 12 行中文。
