# 独立验证包（第二轮复查）：修复后的 A–J（≤15 行）

1. 背景：第一轮 fresh 复核 `VERIFICATION-PACKET-ROUND1-ANNOTATION-REPLAY.md` 的 A/B/E/F/G/H/I 核心数字 VERIFIED，D FAILED（C6 条件错、C5 顺序、C1 表述），并发现 agreement 零正例报 κ=1、validator 误拒内部否定、tools README 测试数错。本轮只复查修复与未决项，仍按原包 A–J 的口径。
2. D 修复：`CONTRADICTION-LIST-KONG-WANG-DONG.md` 的 C6 已改为原文条件（忌神獨發而用空旬空→避空；月建日辰生用→得救仍吉；若日辰月建生扶忌神/疊疊克用→出空受毒）；C5 改为“謂之懸空以待用，凡占遇空…”的原文顺序；C1 注明原文紧接“非也”。请对照 `bushen-04-yuanji.md:6`、`zengshan-26-xunkong.md:53`、`zengshan-10-wangshuai.md:4` 重读，确认 13 项（含 C6 原有“月破”已删）与 9 M2/2 M1/1 DEF/1 TEXT 计数仍成立，找出新的错引/条件遗漏。
3. B 修复：重跑 `node tools/guanbian/scripts/agreement.mjs …`，确认主角色 60/60、κ=1.000、p_o=1.000；condition_linked 58/60、κ=0.9149；secondary 集合一致 0.90；field A=14/B=18、κ=0.7458；其余 9 个 secondary 角色 p_o=null、κ=null（不可估计，非 1）；`agreement.json` 新 sha256=`4df547e3c48cc83fde55bec1791b5ad3239cc53d9ae7d530557240bcb39e1359`；运行 `tests/guanbian-agreement.test.mjs` 应通过。
4. G 修复：`validate-field-model.mjs` 的否定检测改为同时看匹配内部与之前 10 字；`tests/guanbian-field-model.test.mjs` 应 10/10（含“不是六亲重算…”“六亲不重算”“六亲不随新卦重算”均放行，肯定式仍拒绝）；重放模型仍 ok=true、7/5/3/1/3/9/19；抽查否定句是否真被接受。
5. 回归：`npm.cmd test` 应 37/37；旧 verify 24/24 + 32/32；`validate.mjs` lexicon errors=0；检查 `package.json` 已含新测试。
6. 重放：replay JSON 的 alternatives 已加“甲辰旬/甲寅值日/酉金克木为标准推导”的透明标注；其余节点未改；核对与原文一致、无倒推。
7. 预注册：`PREREGISTRATION-ANNOTATION-v0.md` 已恢复运行前文本（状态仍为“预注册，未运行”）；主代理承认运行后曾改状态行并已撤回（见 `AGREEMENT-ROUND1.md` 第 6 节）。无 VCS 可证“先写后算”，请标 UNVERIFIED；检查阈值/判据内容是否与首轮一致。
8. 未决：C/J 仍不可证——两名标注者独立执行无本地日志（fresh 子代理上下文隔离，同源模型非人类）；无 `.git` 基线，不能证明“从未修改 SOPLoop”。
9. I/J 文档：`lineage-v2/README.md` 是文档同步（新增双标注/矛盾清单/重放链接），非新实验文件；`research/change-field/README.md` 测试数改为 37/37；检查无“H-CF 已证实/预测有效/人类一致性”表述，披露同源非人类、field κ<0.80、outcome/candidate 均 0。
10. 请只读上述原始证据与修复后文件（不要读 LAB.md）；不要修改工作区；逐项给 VERIFIED/FAILED/UNVERIFIED，FAILED 必带文件:行与正确值；≤12 行中文，最后给总判定。
