# 独立复核记录

- 日期：2026-12-27（Asia/Shanghai）
- 复核者：独立 fresh 子代理 `verifier`，只收到验证包与原始证据，不继承主代理的结论上下文；只读检查，不修改文件、不发布。
- 验证包：逐条列出 A（MuSiQue 数值/门槛）、B（中文数值与锚点审计）、C（原典引用与边界）、D（README/TRANSFER 是否过度声称）。复核者重读 `results/*.json`、`per-question.json`、原始 MuSiQue dev 与中文 parquet/FTS 索引、原典文本及来源清单；并运行 Node 测试和两个 verify 脚本。
- 工具实跑（复核者第二轮）：`node --test tests/english.test.mjs tests/chinese.test.mjs` → **13/13 pass**；`verify.mjs` 英文 **24/24**、中文 **32/32**；按发布脚本的过滤与隐私规则清点 **62 个文件、privacy hits 0**。

## 第一轮发现（2026-12-27）

复核结论为 **不可发布**，但同时确认核心负结果成立：

- A：MuSiQue 主比较复算一致（B2=60.5585%、B4=58.8926%，差 −1.6659pp；CI [−2.5305,−0.8329]pp；门槛 false）；同时发现 2,417 题中有 16 题只有 17–19 段（测试 15 题），剔除后 n=2,086、主差 −1.6139pp（CI [−2.4728,−0.7630]pp），结论不变。
- B：中文全库 118,605 行标题全空、锚点触发 0/3,000，B4=B1、B5=B2，主比较 0（CI [0,0]）、2,408 平局；但次要 B4−B3 的存储 CI 因普通数组默认字典序排序而错误。
- C：12/12 源文件的 SHA-256/字节数匹配；但“占妻财”不是原文逐字、章次误作卷次、飞伏神节漏了野鹤“不用伏神、再占两卦”的反例。
- D：主 README/TRANSFER 中若干题数与数值表述与修正后的证据不一致；缺本复核记录，LAB H3 尚写“待验证”。

## 修复与复查

- 写入/更新：`pilot-yongshen/AMENDMENT-01.md` 与 `results/shortlist-audit.json`；`evaluate.mjs` 的次要数组改为数值排序并重算；中文与英文 README、主 README、`TRANSFER-MAP.md`、`ANALYSIS-CORRECTIONS.md` 全部按复算值更新；`READING-NOTES.md` 的版本/引文改为逐字一致并补入飞伏神反例；`TRANSFER-MAP.md` 的 M5 同步；本记录与 LAB H3 更新。
- 第二轮复核结论：**A VERIFIED、B VERIFIED、C VERIFIED**。D 只剩“复核记录尚未入库、LAB H3 待填”这一交付声明问题；复核者明确条件为“补入实际复核记录并更新 LAB 的 H3 状态即可发布”。本文件与 LAB 更新即关闭该条件。
- 结论：核心结果与边界在独立复核下成立；本仓库如实报告 **MuSiQue 主门槛失败**、**中文标题锚点假设不可检验**，不声称任何 AI/Agent 性能提升。

## 复核的边界

- 本次复核没有在发布时联网验证 GitHub commit（发布发生在复核之后）；发布后的远端树/原始文件回读是另一项交付核验，由维护者在工作区记录（63/63 blob、10 个关键 raw 文件哈希一致、Pages 404），不写入仓库自身以避免自引用提交哈希。
- 独立复核核对的是当时工作树中的证据与文档；任何后续数值/实验改动都需要重新复核，不能沿用本记录。
- 复核不验证术数预测有效性，不把负结果外推为对原典或中国文化的总体判断。

## M4 选择性传播复核（2026-12-27）

- 复核者：独立 fresh 子代理 `verify-dongyao`，只收到 `pilot-dongyao/VERIFICATION-PACKET.md` 与原始证据，不继承主代理结论；只读检查，不修改文件。它独立枚举路径、逐批全量对照，并重算数据集哈希、最终答案哈希与各项计数。
- 结论：数据/SHA/计数、初始图无冲突、21,649 条确认查询、策略输入隔离（只读 `orig.triples`/`orig.new_triples`）、Q1（3,000×21,649 全部 0 不一致）、Q2（重算 64,918、查表 202,244，比例 0.099955%/0.107197%）、Q3（最终 stale/local-only 错误 20,972/9,643）、Q4（无负依赖变体累计 2,286,118 次不一致、2,936 个检查点）均 **VERIFIED**；无可复现 FAILED。
- 口径注记：选择性成本分子包含初始 21,649 次重算/68,103 次查表，而 B1 计数不含初始构建，故报告口径偏保守；预注册开发披露中的 B1 25,782,000 查表是按初始 8,594 次/批×3,000 的外推，实际因路径被打断为 25,123,823，确认集判定不受影响。
- 未验证边界：本实现只做新增/覆盖（upsert），不删除旧键，也不使用 `edit_triples_idx`；MQuAKE 的删除/替换语义与全图问答效果未验证。Q1–Q4 只证明预注册的符号 upsert 口径。
- 最终工作树测试：`node --test tests/english.test.mjs tests/chinese.test.mjs tests/dongyao.test.mjs` → **16/16 pass**；`pilot-yongshen` 与 `pilot-yongshen-zh` 的 verify 仍为 24/24、32/32。

## M3 旬空—挂起待重验复核（2026-12-27）

- 复核者：独立 fresh 子代理 `verify-xunkong`，只收到 `pilot-xunkong/VERIFICATION-PACKET.md` 与原始证据，不继承主代理结论；只读检查，不修改文件。它独立核对数据哈希、468 facts/995 versions/4,286 queries、每个事实逐整数年查询、版本有效期连续性、B1–B4 指标、per-query 标志与 H5 门槛。
- 结论：数据/哈希、有效期/查询生成、B1/B2/B2-K2/B3/B4 计数、H5a/b/c 与 decision.json 均 **VERIFIED**；per-query 4,286 行逐项 0 mismatch。未发现阻断性反例。
- 复核指出的口径：H5b/H5c 在“miss 就重取 gold”设计下近乎恒真，实质信息主要在 H5a（B4 重取 4.1531% vs B1 55.1797%，margin 31.027pp）；B4 用 2.00 槽/事实，B1 用 1.00，成本下降不是免费的。
- 版本级反例：3/468 facts 的 `current_ids` 含 2 个不同年份版本；B2 被判陈旧查询中至少 8 条与最新版本同 `gold_value`。按同值改判后 B2 陈旧率为 2,357/4,286 = 54.99%，H5b 仍通过（高出门槛约 34.99pp）。
- 事后更强基线：B2-date-aware（保留全部、按年份过滤）acc=1/stale=0/refetch=0/slots=2.126068；B4 acc=1/stale=0/refetch=178(4.1531%)/slots=2.000000。故“挂起优于永久保留”只在 K 受限或 B2“总用最新”口径下成立。
- 其他边界：`final_year` 同时是观察时点和最后有效期终点；全部查询是一次性离线评估，“重新启用”不是在线状态转移；上游 StaleBench 提交与网络来源未由复核者独立联网核对（本地元数据仅佐证行数/CC0）。
- 最终工作树测试：`node --test tests/english.test.mjs tests/chinese.test.mjs tests/dongyao.test.mjs tests/xunkong.test.mjs` → **19/19 pass**；两个旧 verify 仍为 24/24、32/32。

## M3b 可变文档答案缓存复核（2026-12-27）

- 复核者：独立 fresh 子代理 `verify-xunkong-tool`，只收到 `pilot-xunkong-tool/VERIFICATION-PACKET.md` 与原始证据，不继承主代理结论；只读检查，未修改工作区文件。它独立核对 GitHub API 提交、15/15 本地 blob、外部仓库 8/8 测试，并用独立脚本重跑 H6/H7。
- 外部工作负载：`shravan1996/ship-the-paper-answer-cache` 提交 `e443fa98269f114c80db40bbe3228c63df1a1810`，MIT；本地 15/15 blob 匹配，8/8 tests PASS。它是合成可变财报工作负载，不是 SEC 真实数据。
- H6：seeds 1–4 baseline skip 5,696/9,600=59.3333%、wrong 0；处理 skip 7,555=78.6979%、wrong **33**（0.34375%），33 个全为 `wrong_stale`、全为 `risk_change`，逐例 `cur_risk_changed=0`、`prev_risk_changed=1`、`changed_docs=1`、`evidence_stale=0`。H6a 失败，**H6 REFUTED**。
- H7：seeds 5–8 baseline skip 5,672/9,600=59.0833%、wrong 0；处理 skip **7,715**=80.3646%、wrong **0**；增益 21.2813pp，H7a/b/c 全过，**H7 SUPPORTED**。
- 计数：H7 处理臂 dep_stale=5,700、revalidation_checks=5,700、reactivations=5,700、rejected_suspended=2,149、active_hits=2,015；重跑只有 lookup_ms 浮动，其余逐项一致。
- 口径修正：`dependency_stale` 代码定义为 version OR evidence OR tool fingerprint 任一过期；H7 复核分解 version-stale 5,700、evidence-stale 5,641、tool-stale 0，不能写成“只看版本”。若沿用外部 zero-dependency-stale 门槛，H7 处理臂不满足。`lookup_ms` 是每 seed 累计值；换算为 H7 baseline 0.0272 ms/请求、处理 0.0443 ms/请求（详见 `pilot-xunkong-tool/AMENDMENT-01.md`）。
- 反作弊：源码审查确认策略 lookup 不读 `e.answer`/`fresh`，只读 ctx/corpus/index 与条目版本/指纹/qvec；风险重验覆盖 `doc_versions` 全量 `#risk`；使用工作负载现成指纹，无额外模型调用。
- 最终工作树测试：`node --test tests/english.test.mjs tests/chinese.test.mjs tests/dongyao.test.mjs tests/xunkong.test.mjs tests/xunkong-tool.test.mjs` → **22/22 pass**；两个旧 verify 仍为 24/24、32/32。

## H8 MQuAKE-T 选择性传播复核（2026-12-27）

- 复核者：独立 fresh 子代理 `verify-dongyao-t`，只收到 `pilot-dongyao-t/VERIFICATION-PACKET.md` 与原始证据，不继承主代理结论；只读检查，未修改工作区文件。它独立核对 SHA/字节、case 424 冲突与排除、路径集合、逐批全量重算、Q1–Q4、重叠与策略输入。
- 数据：8,889,248 B / SHA-256 `58500a1d…aff59f2`；原 1,868 case、orig 1,918、new 1,919，唯一冲突 `Q65|P6` 在 case 424；排除后 1,867 case、1,917 初始事实、1,918 new、0 冲突；95 唯一 edit、101 delta、1,771 no-op；3,160 条路径（2,266/718/176）。
- Q1/Q2：独立内存重算全部 3,160×1,867=5,899,720 检查点，S vs B1 不一致 **0**；S 重算 5,916、查表 13,985，B1 5,899,720、13,589,242；比例 0.100276%/0.102912% 均≤5%。Q3：最终空 182，stale 2,635（83.386%）、local-only 2,622（82.975%）。Q4：B4 21 次不一致、21 个检查点（case 1848–1868 各 1 次）。次要 1,867 问题路径 0 不一致。
- 重叠：与 CF-3k 问题交集 10（T 5,601 问），三元组交集 239（T 1,917 三元组）；是跨 dataset/track 复现，不是完全独立域。
- 反作弊：源码只读 `orig.triples`/`orig.new_triples`/`case_id`，未访问 `answer`/`new_answer`/`answer_extended`/`questions`。
- 复核发现并修复：`mismatch_checkpoints` 原用累计 mismatch 判断而非本批增量；本数据首失配在 case 1848、末 21 批每批各 1 次，故原 21 恰好相同，但实现已改为每批增量并重跑，H8 的 21/0 数值不变。脚本默认数据路径为 CF-3k，T 必须显式传参（README 已写）。
- UNVERIFIED：预注册所引 GitHub commit `fb43dad…` 与本地远程对应未联网复核；8.286 s/6.410 s 精确耗时未重测（存储值 8285.9966/6409.5595 ms）。
- 最终工作树测试：`node --test tests/english.test.mjs tests/chinese.test.mjs tests/dongyao.test.mjs tests/dongyao-t.test.mjs tests/xunkong.test.mjs tests/xunkong-tool.test.mjs` → **24/24 pass**；两个旧 verify 仍为 24/24、32/32。

## H-CF 转向与 GuanBian v0 复核（2026-12-27）

- 复核者：三轮独立 fresh 子代理 `verify-changefield`、`verify-changefield-2`、`verify-changefield-3`，只读检查，未修改工作区文件。第一/第二轮发现的问题已修并第三轮复验。
- 第一轮发现并修复：原文 `zengshan-07:33` 说“变出之爻六亲仍照正卦推”，初稿写成“关系随新卦重算”；用神/六亲标签被过度表述；“结论总是与将来时间相接”过度外推；11/13 条把 H-CF 读法误标 `text-supported`；cf-010/cf-011 引文不完整；HYPOTHESIS 缺强弱版本；README 有编码残留；工具文档的 quote 校验说明过时。
- 第二轮发现并修复：`zengshan-32:3` 的“靜”字、`zengshan-28:68` 行号注记、LEXICON 六亲行仍写“重算”、冲合扶制引文不贴切、用神定义未锚到 `zengshan-08:3-7`/`bushen-01:3-6`。
- 第三轮结论：H-CF 未检验性、强弱版本、否证条件、引文行号/语义、LEXICON 13 条、validator 13 行 0 errors、工具与 SOPLoop 隔离且未安装、根 README/LAB/TRANSFER-MAP 定位、测试 **26/26**、旧 verify **24/24+32/32** 均 VERIFIED；无新返工反例。
- 统计：lexicon-v0.jsonl 13 条为 **12 hypothesis-lens + 1 contested（cf-007）+ 0 text-supported**；validator 只做结构/枚举/源文件行范围/归一化 quote 命中，不验证语义或断章取义。第三轮指出 26:11 引文仅做标点规范化、未改实词。
- UNVERIFIED：由于 `dsh-superop` 与当前 profile 无 git 基线，复核者只能确认“没有 guanbian 相关内容/安装项”，无法独立证明“从未修改”；本次操作未改 SOPLoop 文件，但该绝对声明不写入已验证结论。
- H-CF 仍无经验支持证据；本次复核只确认“课题/文本重读/工具 v0 被如实标为待检验且引文可回查”，不确认假说为真。
