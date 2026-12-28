# 中国道法自由研究：自推术数本 BOOK-01 样卷

**当前目标（2026-12-28 更新）**：编写《自推术数本》——程序起卦、子Agent多角色释义、两轮互读、主编写定卦辞/爻辞/变后辞/解释与肯定断语。GitHub 仓库描述已改为这一目标。

## 2026-12-28 BOOK-01：三案样卷

- 本门法卷 [`research/book-01-shushu/FA.md`](research/book-01-shushu/FA.md)：起例、六位、四值、阴阳与变、行目十四、界目九、读序（观数→观枢→观衡→观位→定断→留异）与断格（主断/行/界/变/留异）。
- 三个固定案例：B01-01“关门与窄门”（重明→山灯）、B01-02“选边与换轴”（并执→开衡）、B01-03“松界与补界”（伏泉→初雷）；三案共 18 份子Agent原文（3角色×2轮），主编写成 [`BOOK.md`](research/book-01-shushu/BOOK.md) 与 [`CONCLUSION.md`](research/book-01-shushu/CONCLUSION.md)。
- 本门三案主断分别是“先稳旧局，只开一门，以开行收”“九二收锋后先限期换轴、到期必选边”“先补界、接住九二之退，再以初九之启逐批放开”；卷末总断为“先观枢，后言开合；势盛先收，根动先补，争起先立衡”。
- 8/8 机械检查、58/58 全测试通过，独立 fresh verifier 复核（详 [`VERIFICATION.md`](research/book-01-shushu/VERIFICATION.md)）。全部是**本门自定**的编辑、结构与治理检查，不是预测、历史应验、《周易》原义或外部真理担保；样卷只覆盖三案，不代表 64 卦全书已完成。
- 目录：[`research/book-01-shushu/README.md`](research/book-01-shushu/README.md)。

---

## 前一线：变化场假说（保留历史）

在本轮改换目标之前，本仓库前期把 **变化场假说（H-CF）**作为工作方向：把中国术数原典中的用神、旺衰、动变、旬空、出空、应期等词，重读为**时间索引的可能性场、迁移算子与触发条件**，而不是固定对象标签或静态快照。它是**未证实的诠释假说**，不是预测有效性声明，也不声称古代已有现代概率论。以下变化场、自设目标与自生成文本记录保留为历史，其中自生成三期已并入 BOOK-01 的法卷与案件来源。

> **2026-12-27 23:04 方向修正**：当前目标不是词概率/标注一致性/性能，而是让使用 GuanBian 的 AI 学会**二阶变化思维**（势 → 势之变 → 变之变：转向/加速/衰减/失效/再激活/换候选/再观测）。见 [`research/change-field/DYNAMICS-CHARTER.md`](research/change-field/DYNAMICS-CHARTER.md)、[`SECOND-ORDER-OPERATORS.md`](research/change-field/SECOND-ORDER-OPERATORS.md) 与 [`tools/guanbian/PRESET.md`](tools/guanbian/PRESET.md) v1。

## 2026-12-28 研究目标更新：模型自设目标，推爻词写断言

用户把问题推进到文本的自我收束：推背图末篇“茫茫天数此中求，世道兴衰不自由。万万千千说不尽，不如推背去归休”真的“说不尽、不自由”吗？本仓库新增一项**自设 provisional 目标实践**：

- 模型自己在候选目标中选出成本最低、反馈最快、可被文本否证的一项：以第60象所标“萃”卦为入口，整理《周易》萃卦六爻辞，写断言并保留逐行证据。
- 当前结果：8 条断言，7 条可检验；**6 条文本支持，1 条被否证，1 条按原样不可检验**。被否证的是“最后一象=最后一卦未济”；第60象实际标为“坤下兑上 萃”。
- 文本层读法：萃卦六爻均有“无咎”，但其中三条含乱/嗟/涕洟，上六以“涕洟，无咎”收束；在这一文本里，“不自由”更像受条件约束而有转折，而不是毫无行动余地。“说不尽”暂不作为可计数命题。
- 目录：[`research/self-goal-yaoci/`](research/self-goal-yaoci/README.md)。原文、版本差异、逐行 SHA-256、断言与检查结果全部保留；**这不是历史应验、预测有效性或 H-CF 证据**。

### 2026-12-28 继续推进：不再解释既有爻辞，自己生成六爻、自己写爻辞

用户随后纠正：不能只解释既有《周易》爻辞；要由模型自己生成爻，再自己写爻辞、自己解释、自己写断言。新实践：

- 固定种子 `self-goal-yaoci-gen-2026-12-28-v1` 经 SHA-256 取前 18 币位，三币一爻，生成 **7、7、8、8、8、9**（初九、九二、六三、六四、六五、上九）；只有上九为老阳变爻。
- 模型为这六爻新写“**自推卦01·行势**”的卦辞、六条爻辞、之卦“归势”与变后上六爻辞，再写自解释与 8 条断言。
- 结果：**8/8 程序/文本检查支持**（币位复现、标签/值一致、唯一变爻、每条含行动词与约束词、与既有对照爻辞不照抄、控制种子不同、解释覆盖六爻）。这是自生成文本的自洽检查，不是预测或历史应验。
- 目录：[`research/self-generated-yaoci/`](research/self-generated-yaoci/README.md)。逐位生成记录、自写爻辞、解释与检查结果全部保留；上一轮解释既有文本的实践降为前一阶段，不改写。

### 2026-12-28 Cycle-02：第二套自生成爻辞与盲读测试（盲读 FAIL）

用第二个种子再生成一套六爻（`7,8,7,7,6,9`；六五、上九两条变爻），自写“自推卦02·交势”的卦辞/爻辞/解释与 8 条断言；并把 v1/v2 的爻辞去标签、打乱后交给一名 fresh 盲读者。

- 在**候选标签集已含九/六**（因此已给出每个位置阴阳）的条件下，盲读者对两套文本的标签对应都 **6/6**；但变爻判断都错：v1 多认六四，v2 把六五误认成九四。候选集泄漏阴阳，所以本轮**没有验证**从文本独立恢复阴阳；见 [`AMENDMENT-01.md`](research/self-generated-yaoci-cycle2/AMENDMENT-01.md)。
- 预注册门槛为“每套≥5/6 标签且变爻集合完全正确”，因此 **盲读 FAIL**；结果保留，不重跑、不改本轮文本。
- 发现：在候选标签集内做对应可 6/6；但“哪一爻在老阴/老阳而变”没有稳定编码，且阴阳恢复本身未被独立检验。下一轮需去掉候选集的阴阳泄漏、让每条变爻的原始爻辞显式标出“将变/变/反/易”。
- 目录：[`research/self-generated-yaoci-cycle2/`](research/self-generated-yaoci-cycle2/README.md)。

### 2026-12-28 Cycle-03：新种子、显式变义写作与去泄漏盲读（结构恢复 PASS）

按预注册用新种子 `self-goal-yaoci-gen-2026-12-28-v3` 生成 `8,8,9,6,7,6`（初六、六二、九三、六四、九五、上六；九三、六四、上六三爻变），自写“**自推卦03·转枢**”与之卦“**定衡**”、爻辞、变后爻辞、解释和 8 条断言。

- 写作语法：每条原始爻辞明确写位次、阴阳和“不变/将变”，每条变后辞写“由阴变阳/由阳变阴”。盲读输入去掉含九/六的候选标签集，只给打乱后的六条原始爻辞。
- 程序检查 **8/8 支持**；fresh 盲读者位置 6/6、阴阳 6/6、规范标签 6/6，变爻字母集合 `C,D,F` 完全正确，按预注册 **盲读 PASS**。这是单读者、一次运行、**显式结构写法**的可读性结果。
- 全量生成文本与 v1/v2 的 19 个条目比较：无完整条目相等，最长连续汉字重合 4 字（“乃得其序”）；经典直接码点比较仅限仓库两份参考文本，不是全古籍查重。
- 关键边界：结构可读 **不是**解释共识；同一爻辞的多种解读需要在关键行动命题上另行多读者测试，行动词/约束词出现只是文本合约。本轮**不是预测，也不是《周易》原义**，不称历史应验或 H-CF 证据；见 [`research/self-generated-yaoci-cycle3/README.md`](research/self-generated-yaoci-cycle3/README.md)。
- 目录：[`research/self-generated-yaoci-cycle3/`](research/self-generated-yaoci-cycle3/README.md)。

旧线（M1–M4）是把原典操作转成可在公开基准上复现的检索/缓存/图维护机制；结果保留为历史，但已暂停作为当前研究目标。原文、预注册、代码、结果、失败与独立复核仍全部留痕。本仓库**不是**术数预测产品，也不把占断吉凶当现代科学事实。

## 前期主线与工具（保留，2026-12-27 至 2026-12-28 早）

- [`research/change-field/`](research/change-field/README.md)：H-CF 的假说、重读、词表、研究计划与边界。
- [`research/change-field/HYPOTHESIS.md`](research/change-field/HYPOTHESIS.md)：为什么旧线的静态快照压扁了对象；H-CF 的强弱版本、可检验后果与否证条件。
- [`research/change-field/READING-NOTES-REVISIT.md`](research/change-field/READING-NOTES-REVISIT.md)：沿“场/算子/触发/时间”重读原典，逐条带行号。
- [`research/change-field/LEXICON.md`](research/change-field/LEXICON.md) 与 [`lexicon-v0.jsonl`](research/change-field/lexicon-v0.jsonl)：13 条带原文行号的术语初稿；`tools/guanbian/scripts/validate.mjs` 校验。
- [`research/change-field/PREREGISTRATION-ANNOTATION-v0.md`](research/change-field/PREREGISTRATION-ANNOTATION-v0.md)、[`AGREEMENT-ROUND1.md`](research/change-field/AGREEMENT-ROUND1.md)：3 章 60 个关键词用法的双标注预注册与第一轮结果（两名 fresh 子代理，主角色 60/60、κ=1.000；同源模型、非人类；`field` 次角色 κ=0.746 不稳定）。
- [`research/change-field/CONTRADICTION-LIST-KONG-WANG-DONG.md`](research/change-field/CONTRADICTION-LIST-KONG-WANG-DONG.md)：空/旺/动 13 项表面矛盾与条件化解（9 项最低需时间索引状态模型 M2）。
- [`research/change-field/replays/zengshan-10-14-caiqiu.field-model.json`](research/change-field/replays/zengshan-10-14-caiqiu.field-model.json)：求财例的一阶节点—场—迁移—触发重放（语义校验通过，仍非预测验证）。
- [`research/change-field/replays/zengshan-10-14-caiqiu-SECOND-ORDER.md`](research/change-field/replays/zengshan-10-14-caiqiu-SECOND-ORDER.md)：求财例的二阶轨迹重放（势的暂挂/出空再激活、候选换位）。
- [`research/change-field/DYNAMICS-CHARTER.md`](research/change-field/DYNAMICS-CHARTER.md) 与 [`SECOND-ORDER-OPERATORS.md`](research/change-field/SECOND-ORDER-OPERATORS.md)：二阶变化主线与 11 条带原文行号的算子。
- [`tools/guanbian/`](tools/guanbian/README.md)：与 SOPLoop 分开的独立工具 **观变（GuanBian）**；当前有提示词、schema、标注/抽样/一致性脚本与场模型语义校验器，未安装、无效果声明。
- [`research/self-goal-yaoci/`](research/self-goal-yaoci/README.md)：2026-12-28 自设目标实践——从推背图第60象的“萃”卦整理爻辞、写断言、保留逐行证据。
- [`research/self-generated-yaoci/`](research/self-generated-yaoci/README.md)：2026-12-28 自生成实践——按种子生成六爻，模型自己写卦辞/爻辞、解释与断言；8/8 程序/文本检查支持，不是预测。
- [`research/self-generated-yaoci-cycle2/`](research/self-generated-yaoci-cycle2/README.md)：2026-12-28 Cycle-02——第二套自生成爻辞 + 盲读；6/8 断言支持，盲读 FAIL（候选集已给阴阳时标签对应 6/6，变爻判断错）；下一轮去泄漏并改写作语法。
- [`research/self-generated-yaoci-cycle3/`](research/self-generated-yaoci-cycle3/README.md)：2026-12-28 Cycle-03——新种子“转枢/定衡”+ 显式变义写作 + 去候选标签盲读；8/8 支持，单读者结构恢复 PASS；只证明结构可读，不是解释共识、预测或《周易》原义。

**现在没有支持 H-CF 的经验证据，也没有 AI/Agent 性能提升声明。** 第一轮只得到码本可重复性与文本结构分析；`field` 次角色并不稳定，“概率场/迁移”仍只是工作性假说。这页提出的是研究课题和可失败的研究路线，不是结论。

## 历史转移试点（旧线，已暂停）

- 已复读《增删卜易》《卜筮正宗》中的用神、原神/忌神/仇神、旺衰、两现、动变、旬空、飞伏神等章，抽出六个候选机制；**旬空—挂起待重验（M3）** 与 **动爻—选择性传播（M4）** 都已完成符号层试点，见 [`research/TRANSFER-MAP.md`](research/TRANSFER-MAP.md)。
- **旬空—挂起待重验（M3）** 在 StaleBench/TempLAMA test 派生的年份作用域版本缓存任务上 H5 支持：每事实 2 槽的挂起策略准确率 100%、陈旧率 0%、重取 178/4,286（4.15%）；立即删除+重取为 100%/重取 55.18%，永久保留总用最新为准确率 44.82%/陈旧 55.18%；51.03% 的查询靠重新启用旧版本答对。边界：oracle 同事实键、版本级评分；保留全部且按年份过滤的事后基线可做到 0 重取而用 2.126 槽；固定 TTL 调到 10 年与挂起相同。见 [`research/pilot-xunkong/`](research/pilot-xunkong/README.md)。
- **旬空—挂起待重验（M3b）** 在 FinCacheServe 公开伴随的可变财报答案缓存上完成续作：原始 H6 在 seeds 1–4 上因漏掉未检索到的上一季度风险依赖而出现 33 个错误答案，**H6 判负**；修复依赖重验后，新 seeds 5–8 上处理臂 wrong=0、skip 80.36% 对强基线 59.08%（+21.28pp），**H7 支持**。处理臂 `dep_stale=5,700`（version/evidence/tool 任一过期；evidence-stale 5,641、tool-stale 0）：若沿用外部仓库“zero dependency-stale”口径则不满足；这是合成数据、非真实 LLM/工具延迟。见 [`research/pilot-xunkong-tool/`](research/pilot-xunkong-tool/README.md)。
- **动爻—选择性传播（M4）** 已完成一个符号知识维护试点：在 MQuAKE-CF-3k-v2 的共享知识图上，3,000 批编辑、21,649 条长度 2–4 路径查询，选择性传播与每批全量重建在全部检查点 **0 个不一致**；累计重算 64,918 次对 64,947,000 次（0.100%），路径键查表 202,244 次对 188,666,299 次（0.107%）。最终 stale 错误率 96.87%、只沿第一跳传播的 local-only 错误率 44.54%。这是**符号 KG 维护**结果，不是 LLM/Agent 问答或性能提升。见 [`research/pilot-dongyao/`](research/pilot-dongyao/README.md)。
- **动爻复现（H8）**：在第二个公开数据 MQuAKE-T（排除 1 个 new 冲突 case 424）的 1,867 个时序更新批次上，3,160 条长度 2–4 路径查询同样复现：选择性传播与全量重建 0 不一致，重算 5,916 对 5,899,720（0.1003%），查表 13,985 对 13,589,242（0.1029%）。MQuAKE-T 与 CF-3k 同仓库，存在 10 个问题/239 个三元组重叠，不是完全独立域。见 [`research/pilot-dongyao-t/`](research/pilot-dongyao-t/README.md)。
- 第一个试点把“先定用神、再由原神桥接”操作化为**目标锚定实体图检索**，在 MuSiQue dev（n=2,101 个测试题、原始候选段内重排，最多 20 段；16 题为 17–19 段）上**未胜过强基线**：BM25+RM3 的 Support Recall@5 为 60.56%，锚定图为 58.89%，差 **−1.67pp**（95% CI [−2.53, −0.83]），预注册门槛失败。锚定图比非锚定图高 +0.67pp（CI [0.30, 1.05]），但这只是次要描述性比较；剔除 15 条短列表后主差为 −1.61pp，结论不变。见 [`research/pilot-yongshen/`](research/pilot-yongshen/README.md)。
- 第二个中文试点使用 C-MTEB/T2Retrieval，意图检验“锚定图是否为 RM3 的增量”。审计发现该语料 **118,605 篇标题全为空**，预注册的标题锚点在 3,000 题中触发 0 次，锚定臂退化为各自基线，**主假设不可检验**；不是中文上已被否证。A/B/C 对照中 BM25+RM3 仍优于 BM25（+1.14pp，CI [0.70, 1.59]），均匀图没有稳定增益。见 [`research/pilot-yongshen-zh/`](research/pilot-yongshen-zh/README.md) 与 [`AMENDMENT-01.md`](research/pilot-yongshen-zh/AMENDMENT-01.md)。
- 因此本仓库目前**没有“已提升现代 AI/Agent 性能”的结论**。得到的是可复用资产：原典结构读法、两个检索预注册结果（一个负、一个不可检验）、两个符号层维护/缓存试点，以及下一轮更贴近真实 Agent 记忆与调度的实验设计。

这套文本与代码覆盖了旧仓库的全部文件；旧的研究阶段/摘要不再作为当前内容。仓库描述、README、来源、结果对账与[独立复核记录](research/VERIFICATION.md)一起构成交付。

## 旧线操作化对照（历史）

| 原典操作 | 文件定位 | 现代问题 | 当前状态 |
|---|---|---|---|
| 用神、原神、忌神、仇神 | [`READING-NOTES.md`](research/sources/READING-NOTES.md) 节 1–2 | 目标锚定、关系角色检索 | 已试；MuSiQue 负结果；中文输入无标题，不可检验 |
| 旺衰、月建日辰 | 同上 节 3 | 条件化证据权重、时间/状态敏感记忆 | 未试 |
| 用神两现的取舍 | 同上 节 4 | 多候选消歧、时机依赖 | 试点里只做了 BM25 并列打破，远不忠实 |
| 动爻/之变 | 同上 节 5 | 最小依赖更新、选择性传播 | 已试（符号 KG）：MQuAKE-CF-3k H4 支持；MQuAKE-T H8 复现；未做 LLM/Agent |
| 旬空/出空/填实 | 同上 节 6 | 挂起待重验的记忆/缓存状态 | 已试（StaleBench 符号版本缓存 H5 支持；FinCacheServe 合成缓存 H6 负、H7 支持）；未做 LLM/Agent/真实工具 |
| 飞伏神 | 同上 节 7 | 目标缺失时回退规范母表/schema | 未试 |

完整优先级与每个候选的失败判据见 [`research/TRANSFER-MAP.md`](research/TRANSFER-MAP.md)。我没有把“名词相似”当作机制成立：凡是只把既有 TTL、图检索或时间衰减换成中文名，都应被降级为再表述。

## 目录

```text
README.md
LAB.md                              # 本轮研究循环账本
CITATION.cff
LICENSE                             # 代码 MIT
LICENSE-CONTENT.md                  # 原创文字 CC BY 4.0；外源文本保留原许可

research/
  README.md
  TRANSFER-MAP.md                   # 六个候选、优先级、M3 预注册草稿
  ANALYSIS-CORRECTIONS.md           # bootstrap 修正与中文输入修订
  change-field/                     # 当前主线：变化场假说、重读、词表、研究计划（未检验）
  sources/
    README.md
    READING-NOTES.md                # 逐章原文理解与边界
    source-manifest.json            # URL、提交、SHA-256
    texts/                          # 10 个逐章文件 + 2 个全文交叉核对文本
  pilot-yongshen/                   # MuSiQue 预注册、代码、冻结结果（负）
  pilot-yongshen-zh/                # T2Retrieval 预注册、修订、代码、结果（不可检验）
  pilot-dongyao/                    # MQuAKE 符号知识图上的选择性传播预注册、代码、结果（H4 支持）
  pilot-dongyao-t/                  # MQuAKE-T 时序更新图上的选择性传播复现（H8 支持）
  pilot-xunkong/                    # StaleBench 年份作用域版本缓存预注册、代码、结果（H5 支持）
  pilot-xunkong-tool/               # FinCacheServe 可变财报答案缓存预注册、代码、结果（H6 负；H7 支持）
tools/
  guanbian/                         # 与 SOPLoop 分开的独立工具原型（schema/提示词/标注与场模型校验器）
tests/                              # 42 个行为/指标/结果/场模型/轨迹回归测试
```

## 快速验证

要求 Node.js 20+。根目录：

```bash
npm test        # 42 个确定性检索/图/指标/结果/场模型/二阶轨迹回归测试
npm run verify  # 从 per-question 证据复算两套结果；应输出 ok=true
```

两个试点各自的数据下载、校准、评估、审计命令见对应 README。数据与派生索引不提交；MuSiQue 文件以 SHA-256 `15fa6379…` 固定，T2Retrieval 三份 parquet 的固定提交与哈希见中文预注册。中文候选池需 SQLite FTS5 + `pyarrow`；其余均为纯 Node，无模型 API、无 GPU、无网络。

## 怎样读“预注册”

- 两个试点的 `PREREGISTRATION.md` 都在首次运行检索指标之前写入，包含数据/切分、基线、超参数网格、主指标与门槛。
- MuSiQue 的结果是**预注册失败**；中文的主比较是**退化零差**，其原因是标题字段为空，已在评测前审计并记入 `AMENDMENT-01.md`。不能把它当成“零效应已被证明”，也不能用测试集改锚点定义救场。
- 所有超参数只在校准集选择；测试集只用于冻结配置下的评估。bootstrap 的 PRNG/排序缺陷、MuSiQue 短候选列表与中文标题缺失均单独披露；点估计与判定未被这些修正改变。见 [`research/ANALYSIS-CORRECTIONS.md`](research/ANALYSIS-CORRECTIONS.md)。

## 明确的边界

1. 新线只提出**诠释假说与文本/程序研究计划**；尚无支持 H-CF 的证据，也不声称术数能预测现实未来。
2. 旧线只做**检索重排/符号维护/合成缓存**与文献分析；没有端到端问答、LLM 阅读器、真实工具调用 Agent、长期记忆系统或线上任务的成功率结果；“用神锚定”等现代术语是工程转译，不是原典唯一含义。
3. 不声称文化/哲学思想本身能提升模型能力；若后续出现收益，只能归因于具体可复核的程序规则。没有做成本/延迟/token 预算比较，不能写成“省成本”或“可上线”。

## 下一步（建议顺序）

1. **第一轮前置已做（2026-12-27）**：60 个关键词用法双标注（主角色 60/60、κ=1.000；同源、非人类；`field` κ=0.746 不稳定）、空/旺/动矛盾清单（13 项：9 M2/2 M1/1 DEF/1 TEXT）、`zengshan-10:14` 求财例重放、GuanBian 场模型语义校验器；见 `research/change-field/{AGREEMENT-ROUND1.md,CONTRADICTION-LIST-KONG-WANG-DONG.md,replays/}`。**这些只支持码本可重复性与“时间/条件不可删”，不是 H-CF 证据。**
2. **全量标注**：冻结 v0 主角色；`condition_linked`/`field` 若作主变量，先用 v1 码本预注册澄清（隐含条件、field 边界）。
3. **静态 vs 变化场对照**：预注册 M1 条件属性表 vs M2 时间索引状态+触发的可证伪比较（按篇/案例划分，统计判断条件、应期、反例覆盖率与模型自由度）；静态打平则 H-CF 弱版无增量。
4. **工具继续独立**：GuanBian 不改 SOPLoop、不自动安装到 profile；是否包装为 DSH preset 等文本/形式比较有结果后再定。
5. 旧 M1–M4 线暂停；只有新线被独立复核或用户重新指定时才恢复，不能用旧线分数支持 H-CF。

贡献/许可：代码 MIT；本仓库原创研究文字 CC BY 4.0；原典整理本按来源许可保留（详见 [`LICENSE-CONTENT.md`](LICENSE-CONTENT.md) 与源文件头）。
