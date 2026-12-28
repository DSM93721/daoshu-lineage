# Cycle-03：新种子、显式变义写作与无候选标签盲读

日期：2026-12-28（Asia/Shanghai）

本目录继续“自己生成六爻、自己写爻辞/解释/断言”，按 [`PREREGISTRATION.md`](PREREGISTRATION.md) 运行。它不是解释既有《周易》爻辞，也不是预测或历史应验。

## 结果速览

- 固定新种子 `self-goal-yaoci-gen-2026-12-28-v3` → SHA-256 `118e3f3f5abb3be9550604003d286ea096b48322e59447a86bc7002c74078d67` → 18 币位 `101101111000100000` → 六爻值 `8,8,9,6,7,6`。
- 本卦 **自推卦03·转枢**：初六、六二、九三、六四、九五、上六（**两阳四阴**）。
- 变爻：**九三（由阳变阴）、六四（由阴变阳）、上六（由阴变阳）**。
- 之卦 **定衡**：初六、六二、六三、九四、九五、上九（**三阴三阳**）。
- 模型新写卦辞、六条爻辞、三条变后爻辞、自解释与 8 条断言；闭卷程序检查结果见 [`evidence/check-result.json`](evidence/check-result.json)（8/8 SUPPORTED）。
- 盲读：一个 fresh 盲读者只读打乱的六条原始爻辞，**位置 6/6、阴阳 6/6、规范标签 6/6，变爻集合 C、D、F 完全正确 → 预注册盲读 PASS**。这是**单读者、一次运行、显式结构写法**的结构恢复结果。

## 本轮新学的

1. **去掉候选标签集后，显式写法仍可被还原。** 上一轮候选集带九/六，等于泄漏阴阳；本轮盲读输入不含规范九/六标签、种子、爻值、答案键，也不给阴阳数量或变爻数量。读者仍正确还原六条位置、阴阳和三条变爻。
2. **显式编码测的是可读性，不是隐义推断。** 每条原始爻辞写明“某位之阴/阳爻”，不变爻写“不变”，变爻写“将变”，变后辞写“由阴变阳/由阳变阴”。所以 PASS 只说明这套显式写法能把生成结构无歧义地传给该读者；不说明它能从隐喻或语气中猜出结构，更不说明文学解读唯一。
3. **“同一个爻可以有不同的解读”需要分层对待。**
   - 生成对账：种子→币位→爻值→标签→变后结构，可用程序复算。
   - 结构可读：盲读者能否还原位置、阴阳、是否变。本轮测的是这一层。
   - 解释共识：不同读者对“该守还是进”“边界在何处”“变后行动是否反转”等关键判断是否一致。本轮**没有测**，也没有预先规定单一正确解释；行动词/约束词出现只是文本合约，不是语义理解测试。以后要测，需要另立预注册，写清决策相关命题，让多名独立读者回答并按关键命题的一致/矛盾评分，允许比喻不同。
4. **新颖性有披露边界。** v3 与 v1/v2 的**全部生成文本条目**（卦辞、之卦辞、六条原始爻辞、全部变后爻辞）比较：无完整条目相等；最长连续汉字重合为 **4** 字（变后六三“乃得其序”与 v1 九二的“乃得其序”）；这是按预注册门槛（≤6 字）通过，不等于“全部短语全新”。对仓库内两份经典参考只做直接码点比较，最长重合 1 字，未做繁简转换、不是全六十四卦/全部古籍查重。详见 [`evidence/novelty-report.json`](evidence/novelty-report.json)。
5. **盲读限制。** 只有一名 fresh 读者、一次运行；通过提示词要求只用内联文本、不调用工具，但没有硬隔离和独立访问日志。该 PASS 不能升级为“文本解释已被独立共同理解”或“预测有效”。

## 文件

- [`PREREGISTRATION.md`](PREREGISTRATION.md)：种子、写作合约、盲读规则与门槛（运行前冻结）。
- [`generate.mjs`](generate.mjs)、[`evidence/generation-trace.json`](evidence/generation-trace.json)：确定性生成器与逐位记录。
- [`hexagram-v3.json`](hexagram-v3.json)、[`LINE-TEXTS-v3.md`](LINE-TEXTS-v3.md)：机器可读与阅读版自写文本。
- [`INTERPRETATION-v3.md`](INTERPRETATION-v3.md)：自解释与边界。
- [`BLIND-INPUT.md`](BLIND-INPUT.md)、[`BLIND-KEY.json`](BLIND-KEY.json)、[`BLIND-RAW-ANSWER.json`](BLIND-RAW-ANSWER.json)、[`BLIND-TEST.md`](BLIND-TEST.md)：盲读输入、答案键、原始答复与评分说明。
- [`assertions.jsonl`](assertions.jsonl)、[`check.mjs`](check.mjs)、[`blind-score.mjs`](blind-score.mjs)、[`evidence/check-result.json`](evidence/check-result.json)：断言、确定性检查、评分和结果。
- [`novelty-lib.mjs`](novelty-lib.mjs)、[`novelty.mjs`](novelty.mjs)、[`evidence/novelty-report.json`](evidence/novelty-report.json)：全量文本比较与披露。
- [`evidence/blind-prompt-hashes.json`](evidence/blind-prompt-hashes.json)：盲读输入在作答前固定的 SHA-256。

复跑（在 `lineage-v2/` 下）：`node research/self-generated-yaoci-cycle3/check.mjs`。生成/比较/盲读输入冻结脚本：`generate.mjs`、`novelty.mjs`、`make-blind.mjs`（`make-blind.mjs` 会重写盲读输入，**不得**在保留本轮证据后重跑；检查器只读验证哈希）。

边界：本轮是自生成文本的结构编码与程序一致性实验，**不是预测，也不是《周易》原义**，不是历史应验、解释共识或 H-CF 证据。
