# 自设目标实践：推爻词、写断言（2026-12-28）

本目录是模型在用户约束下**自设 provisional 目标**后的第一轮实践：以《推背图》第六十象的“萃”卦为入口，整理相配的《周易》萃卦六爻辞，写出可被文本核对或否证的断言，并保留逐行证据。

> **后续方向：** 用户随后要求“不再解释既有爻辞，自己生成爻并自己写爻辞”。新的自生成实践见 [`../self-generated-yaoci/`](../self-generated-yaoci/README.md)；本目录保留为前一阶段，不改写。

## 本轮目标

不是“算准某件事”，而是检验：

- 第60象的“不自由”是不是一个完全封闭的宿命句；
- “说不尽”能不能被有限文本计数检验；
- 从末象的卦名能推出什么、不能推出什么。

## 结论（文本层）

- **8 条断言**：7 条可检验，**6 条文本支持，1 条被否证**，1 条按原样不可检验。
- 被否证的 A4：第60象**不是**《周易》末卦未济；它标为“坤下兑上 萃”。因此不能用未济上九直接对读末颂。
- 萃卦六爻每条都有“无咎”，其中三条另有乱、嗟、涕洟；上六以“涕洟，无咎”收束。**读法**：这支持“受约束而有转折”，不支持“毫无行动余地的绝对不自由”；这是解释，不是检查器能证明的命题。
- “万万千千说不尽”不是条目数问题；本轮把它标为 `UNFALSIFIABLE_AS_POSED`，不计入支持。

详细读法、反例与边界见 [`PRACTICE-01.md`](PRACTICE-01.md)；模型自设目标与候选比较见 [`PROVISIONAL-GOAL.md`](PROVISIONAL-GOAL.md)。

## 证据文件

- [`sources/tuibeitu-60.txt`](sources/tuibeitu-60.txt)：第60象谶、颂。
- [`sources/cui-hexagram.txt`](sources/cui-hexagram.txt)：萃卦卦辞、六爻辞。
- [`sources/zhouyi-weiji.txt`](sources/zhouyi-weiji.txt)：未济卦，末卦边界对照。
- [`sources/variants.json`](sources/variants.json)：三个版本的“不自由”句。
- [`sources/README.md`](sources/README.md)：URL、版本与未完成校勘的边界。
- [`evidence/yawci.json`](evidence/yawci.json)：逐行文本与 SHA-256。
- [`assertions.jsonl`](assertions.jsonl)：断言、判据与否证条件。
- [`evidence/check-result.json`](evidence/check-result.json)：确定性检查结果。

复跑：`node extract_yawci.mjs && node check-assertions.mjs`（本目录；只做文本检查，无网络调用）。
测试：`npm test` 包含 `tests/self-goal-yaoci.test.mjs`。

## 边界

这是**文本结构与版本证据**，不是历史应验、不是预测有效性、不是 H-CF 证据，也不证明“说不尽”为真。原文来源目前为检索摘录，不是影印原件校勘。
