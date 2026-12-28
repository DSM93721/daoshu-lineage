# 《自推术数本》BOOK-01 样卷

日期：2026-12-28（Asia/Shanghai）

本目录是仓库新目标的第一卷样稿：不再只验证自生成文本是否可读，而是按本门固定法卷，**自己起象、派子Agent多角色解读、组织两轮互读、由主编写定卦辞/爻辞/变后辞/解释与肯定断语**。GitHub 仓库描述已改为“编写《自推术数本》BOOK-01”。

## 本轮做出什么

- **法卷**：[`FA.md`](FA.md) 写定本门起例、六位、四值、阴阳与变、行目十四、界目九、读序（观数→观枢→观衡→观位→定断→留异）与断格（主断/行/界/变/留异）。
- **三案固定题面与种子**：[`cases.json`](cases.json) 与 [`PREREGISTRATION.md`](PREREGISTRATION.md) 先定三问：
  - B01-01“关门与窄门”：`7,8,7,9,8,7`，九四独变 → 本卷定名“重明→山灯”。
  - B01-02“选边与换轴”：`6,9,7,8,7,6`，初、二、上三爻变 → “并执→开衡”。
  - B01-03“松界与补界”：`6,9,8,8,7,8`，初、二两爻变 → “伏泉→初雷”。
- **18 份子Agent原文**：[`panels/`](panels/) 存三案 × 三角色（取象、行断、反读）× 两轮（独立首轮 + 互读后的修订/坚持），第二轮没有投票，也没有按多数定胜。
- **三案定稿**：[`cases/B01-01.md`](cases/B01-01.md)、[`cases/B01-02.md`](cases/B01-02.md)、[`cases/B01-03.md`](cases/B01-03.md) 各有卦辞、之卦辞、六爻辞、全部变后辞、本门释、五字段本门断与议录。
- **成书**：[`BOOK.md`](BOOK.md) 收法卷提要、三案与卷末总断；[`CONCLUSION.md`](CONCLUSION.md) 单列本门三要与合断。
- **可复算**：`cast.mjs` 从固定种子生成 [`evidence/casts.json`](evidence/casts.json)；`assemble.mjs` 由 [`book.json`](book.json) 生成成书与三案 Markdown；`check.mjs` 检验种子、结构、文稿覆盖、18 份议录与边界；结果见 [`evidence/check-result.json`](evidence/check-result.json)。

## 本门得出的结论（样卷范围内）

三案主编定断分别是：

1. **B01-01**：本门断：先稳旧局为主，九四一扇窄门为次；以开行收，期至即收。
2. **B01-02**：本门断：九二收锋后，先限期换轴，到期必选边；先以同尺度有限对试把两策变为可比，再按预设判据择一担责。
3. **B01-03**：本门断：先补界、接住九二之退，再以初九之启逐批放开；乘势扩张只在界内作次。

卷末总断：**先观枢，后言开合；势盛先收，根动先补，争起先立衡；有开必有限，有争必有期，有断必有退路。** 合断为：**势盛者以收为开，根动者以补为放，争起者以衡为择；先收后开，先补后放，先衡后择。**

这些是本门依据本卷法卷与三案讨论写定的结论，不是《周易》原义，不是预测，也不是外部真理担保；文责由本门主编署名。样卷保留反读与转用条件，下一卷若要扩容需另立预注册，不回头改本轮三案。

## 子Agent讨论如何收敛

- 每案首轮三角色互不可见：取象者给象与枢纽，行断者必须给肯定主断，反读者构造最强异读并给警示。
- 第二轮把另两读回给同一角色，写“采纳/修正、坚持、终稿建议、留下的异议”；原文不改。
- 主编写定时显式记录：采纳了什么、撤回了什么、保留了什么异议。例如 B01-01 撤回“九三发起新路”、把全闭保留为退路；B01-02 把“九二收锋”提为换轴门槛；B01-03 保留“九二实未退则先补后放失去优先”的实测条件。
- 没有让子Agent投票选“正确解释”；主编对最终定断负责。没有把三读同向当作证据。

## 文件

- [`PREREGISTRATION.md`](PREREGISTRATION.md)：目标、固定三案、角色、轮次与样卷判据。
- [`FA.md`](FA.md)：法卷。
- [`cases.json`](cases.json)、[`cast.mjs`](cast.mjs)、[`images/`](images/)、[`evidence/casts.json`](evidence/casts.json)：三案种子与逐位起象。
- [`panels/`](panels/)：18份不可回改的角色答复原文。
- [`book.json`](book.json)、[`assemble.mjs`](assemble.mjs)、[`cases/`](cases/)、[`BOOK.md`](BOOK.md)、[`CONCLUSION.md`](CONCLUSION.md)：主编定稿与成书。
- [`assertions.jsonl`](assertions.jsonl)、[`check.mjs`](check.mjs)、[`evidence/check-result.json`](evidence/check-result.json)：机器检查。
- [`VERIFICATION.md`](VERIFICATION.md)：独立复核记录（发布前填写）。

复跑（在 `lineage-v2/` 下）：`node research/book-01-shushu/check.mjs`。`cast.mjs` 可重算并写 `evidence/casts.json`；`assemble.mjs` 可重排 Markdown，但不得改写 `panels/` 原文或 `PREREGISTRATION.md`。

边界：BOOK-01 是《自推术数本》的样卷，只证明本门能按固定法卷把三个开放命题收敛为可复核的自定结论；不证明预测、历史应验、科学的因果有效性、AI 性能提升或 H-CF。
