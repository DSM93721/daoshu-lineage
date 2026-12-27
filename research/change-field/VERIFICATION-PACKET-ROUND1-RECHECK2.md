# 独立验证包（第三轮定点复查）：D/G/文档修正（≤15 行）

1. 背景：第二轮 fresh 复核 `verify-changefield-r2` 的 A/B/E/F/G/H/I VERIFIED；D 仍 FAILED：C6 写成“生扶且叠叠克用”（原文为“或”），C8/C9/C11 三处“値”应为源文“值”；G 残余：否定词只看前 10 字，跨分句的“世爻不用，六亲重算”会被误放行；文档：tools README 测试分组写错、lineage-v2/README 仍写 26 测试。
2. D 修复：`CONTRADICTION-LIST-KONG-WANG-DONG.md` C6 已改为“若忌神得日月生扶或疊疊克用”；C8/C9/C11 已改回源文“值”。请对照 `bushen-04-yuanji.md:6`、`bushen-10-xunkong.md:3`、`zengshan-10-wangshuai.md:27`、`bushen-04-yuanji.md:3-4` 重读，确认引文逐字/义一致；确认 13 项计数仍为 9 M2/2 M1/1 DEF/1 TEXT。
3. G 修复：`validate-field-model.mjs` 否定检测改为“匹配内部否定或同一分句紧邻前缀否定”（`[，。；、！？：,.;:!?]` 分句）。请重跑 `tests/guanbian-field-model.test.mjs`：应 10/10；确认“六亲重算”“六亲随新卦重算”“世爻不用，六亲重算”“非也，六亲重算”均 exit 1；“不是六亲重算…”“不能把六亲重算”“六亲不重算”“六亲不随新卦重算”均 exit 0。
4. 回归：`npm.cmd test` 应 37/37；`tests/guanbian-agreement.test.mjs` 通过；旧 verify 24/24+32/32；lexicon validate errors=0；agreement.json sha256 仍为 `4df547e3c48cc83fde55bec1791b5ad3239cc53d9ae7d530557240bcb39e1359`。
5. 文档：`tools/guanbian/README.md` 的测试分组已改为“1 有效 + 8 拒绝 + 1 放行=10”；`lineage-v2/README.md` 两处“26”已改 37；`research/change-field/README.md` 写 37/37；检查这些数与 `npm test` 实际一致（注意历史文件/旧验证包中的“26/26”是历史记录，不应改）。
6. 未决（应继续标 UNVERIFIED）：C 的两名标注者独立执行无本地日志、先写后算无 VCS（预注册文件已恢复“未运行”原文，AGREEMENT 第 6 节披露曾改状态行并撤回）、J 的无 `.git` 历史基线/SOPLoop 未改证明；A/B/E/F/H/I 既有结论见前两轮 packet，不应被本轮改动破坏。
7. 只读这些文件（不要读 LAB.md）：`VERIFICATION-PACKET-ROUND1-RECHECK.md`、本文件、`CONTRADICTION-LIST-KONG-WANG-DONG.md`、源文本四行、`tools/guanbian/scripts/validate-field-model.mjs`、`tests/guanbian-field-model.test.mjs`、`tools/guanbian/README.md`、`lineage-v2/README.md`、`research/change-field/README.md`、`package.json`、`AGREEMENT-ROUND1.md`。不要修改任何文件。
8. 返回 ≤10 行中文：D 是否 VERIFIED（逐处引文/计数）、G 是否 VERIFIED（4 拒绝+4 放行实测）、H/文档是否 VERIFIED、C/J 是否仍 UNVERIFIED、总判定是否通过。FAILED 必带文件:行与正确值。