# Research map

这里是研究线的入口。**当前目标（2026-12-28 更新）**是编写《自推术数本》：程序起卦、子Agent多角色释义、两轮讨论、主编写定本门卦爻辞与肯定断语；BOOK-01 样卷已经跑通三案。之前的变化场假说（H-CF，未检验）与自生成文本三轮保留为前期积累；下面的 M1–M4 是**旧线**：把原典操作结构转成公开基准上的最小可证伪转译，保留为历史与对照。

## 最新专题（2026-12-30）

- [`life-forms/`](life-forms/README.md)：[《道教与道家典籍中的生命形态：十类、五轴与“物”的边界》](life-forms/ARTICLE.md)。按先秦道家、汉代黄老—礼学、早期道教、上清灵宝、唐宋类书与内丹/仪式文献分层，整理十类生命形态与五条描述轴；属于典籍内部观念史研究，不作现代生物学、预测或历史应验解释。

## 读什么

- **最新·当前目标** [`book-01-shushu/`](book-01-shushu/README.md)：2026-12-28 BOOK-01——编写《自推术数本》样卷；法卷 + 三案（关门与窄门/选边与换轴/松界与补界）+ 3角色×2轮共18份子Agent原文 + 主编定稿 [`BOOK.md`](book-01-shushu/BOOK.md)；8/8 检查、58/58 测试；本门自定肯定断语，不是预测或《周易》原义。
- [`self-generated-yaoci-cycle3/`](self-generated-yaoci-cycle3/README.md)：2026-12-28 Cycle-03——新种子“转枢/定衡”，显式位次/阴阳/变义写作，去掉九/六候选标签后单盲读者结构恢复 PASS（位置/阴阳/标签各6/6，变爻 C,D,F 全对）；8/8 断言支持；但只证明显式结构可读，不是解释共识、预测或《周易》原义。
- [`self-generated-yaoci-cycle2/`](self-generated-yaoci-cycle2/README.md)：2026-12-28 Cycle-02——第二套自生成爻辞 + 盲读；6/8 断言支持；候选集泄漏阴阳，标签对应 6/6、变爻判断双错，按预注册 FAIL；见 AMENDMENT-01。
- [`self-generated-yaoci/`](self-generated-yaoci/README.md)：2026-12-28 自生成实践 v1——按种子生成六爻，模型自己写卦辞/爻辞、解释与断言；8/8 程序/文本检查支持，不是预测。
0. [`self-goal-yaoci/`](self-goal-yaoci/README.md)：前一阶段自设目标实践——从推背图第60象的“萃”卦整理既有六爻辞并写断言；6 条文本支持、1 条被否证、1 条不可检验。是文本练习，不是预测。
1. [`change-field/`](change-field/README.md)：当前主线——H-CF 假说、逐章重读、13 条词表、研究计划、与 SOPLoop 分开的观变（GuanBian）工具设计。**尚无支持证据。**
2. [`sources/READING-NOTES.md`](sources/READING-NOTES.md)：只引用已下载原典的逐章阅读笔记；末尾列明“哪些不是原文能推出的”。
3. [`TRANSFER-MAP.md`](TRANSFER-MAP.md)：六个候选机制、优先级、每个候选的失败判据，以及 M3 的最小预注册草稿。
4. [`pilot-yongshen/`](pilot-yongshen/README.md)：把“用神/原神/忌神”转成目标锚定图检索；MuSiQue dev 测试 n=2,101，预注册失败（强 RM3 占优）。
5. [`pilot-yongshen-zh/`](pilot-yongshen-zh/README.md)：中文 T2Retrieval；原假设的主比较因语料标题全空而不可检验，附 A/B/C 描述性对照。
6. [`ANALYSIS-CORRECTIONS.md`](ANALYSIS-CORRECTIONS.md)：预注册后发现的 bootstrap 实现修正与中文数据缺陷，二者分开记录。
7. [`pilot-dongyao/`](pilot-dongyao/README.md)：把“动爻”转成知识图上的选择性传播；MQuAKE-CF-3k-v2 符号 KG 上 H4 得到支持（0 不一致、重算/查表约 0.1%）。这是符号维护结果，不是 LLM/Agent 性能。
8. [`pilot-xunkong/`](pilot-xunkong/README.md)：把“旬空”转成 StaleBench/TempLAMA 年份作用域版本缓存；K=2 挂起策略准确率 100%、重取 4.15%，H5 支持。边界：oracle 同事实键、版本级评分；date-aware 全量保留可 0 重取，TTL=10 与挂起相同。
9. [`pilot-xunkong-tool/`](pilot-xunkong-tool/README.md)：把“旬空”续作到 FinCacheServe 合成可变财报答案缓存；H6 因漏掉未检索到的上一季度风险依赖错 33 判负；修复后 H7 在新 seeds 上 wrong=0、skip 80.36% vs 59.08%，支持；`dep_stale=5,700`（version/evidence/tool）口径不满足外部 zero-dep-stale。
10. [`pilot-dongyao-t/`](pilot-dongyao-t/README.md)：H4 选择性传播在 MQuAKE-T 时序更新图上的复现（H8 支持；排除 1 个冲突 case；0 不一致、重算/查表约 0.1%）。与 CF-3k 同仓库，存在 10 问题/239 三元组重叠，不是完全独立域。

## 旧线已做的选择及代价

- **选公开可解的检索任务，而不先做“术数预测”数据**：后者缺少无争议真值，容易把文化内容混同于效果证据。
- **选无 LLM、无训练、词典/字符特征的确定性基线**：让失败明确归因，成本低，可复算；代价是它远弱于现代神经检索器，结果不能外推到 LLM Agent 的语义关系提取能力。
- **把“用神”翻成目标锚点，把“原神”翻成非问题实体桥**：这是可执行的最弱版本，但丢掉了原典的五行生克、旺衰、动静、空破条件。MuSiQue 的负结果只反驳这个弱版本，不反驳更强的关系抽取器。
- **保留全部负结果并单列不可检验**：不把退化零差包装成零效应，也不把一次负结果包装成对原典/文化的总体判断。

## 还没有做的

- 端到端问答/阅读器或 Agent 任务；全角色/工具调用成本；真实交互记忆；多语言以外的分布。
- M2、M5、M6 的实验。M3 已有 StaleBench 符号版本缓存与 FinCacheServe 合成可变财报缓存；M4 已有 MQuAKE-CF-3k 与 MQuAKE-T 两个符号 KG 复现；真实工具结果缓存、静默过期、真实 LLM/Agent 依赖图仍未做。
- M4 的 LLM/Agent 版本：真实依赖图抽取、工具结果缓存、长时程记忆、按需重建与真实成本；当前只有符号图操作计数。
- **当前主线**：H-CF 尚无经验证据；下一步是关键词双标注一致性、静态 vs 变化场模型的矛盾清单、单案例场/迁移重放、独立复核。不把旧线结果当新线证据。
- **2026-12-28 自设目标实践**：`self-goal-yaoci/` 完成第60象/萃卦的文本对照与断言；随后 `self-generated-yaoci/` 用固定种子生成六爻并自写爻辞/解释/断言（8/8 程序检查支持）；`self-generated-yaoci-cycle2/` 第二套盲读因候选集泄漏与变爻误判 FAIL；`self-generated-yaoci-cycle3/` 用新种子“转枢/定衡”显式写出位次/阴阳/变义，去掉候选标签后单盲读者结构恢复 PASS（8/8 断言支持）。`book-01-shushu/` 在此基础上改为写自己的术数本：三角色两轮讨论后主编写定三案与卷末总断；其“肯定”是本门自定判断，不把结构可读或自洽当预测、解释共识或 H-CF 证据。
