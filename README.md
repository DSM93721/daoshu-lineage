# 中国道法自由研究：自推术数本 BOOK-01 样卷

围绕《自推术数本》的编辑与程序研究：程序起卦，子 Agent 分角色释义，两轮互读，主编写定卦辞、爻辞、变后辞、解释与肯定断语。

## BOOK-01：三案样卷

当前主线是 BOOK-01。法卷 [FA.md](research/book-01-shushu/FA.md) 规定起例、六位、四值、阴阳与变、行目十四、界目九、读序（观数→观枢→观衡→观位→定断→留异）与断格（主断/行/界/变/留异）。

| 案例 | 卦象 | 主断 |
| --- | --- | --- |
| B01-01 关门与窄门 | 重明→山灯 | 先稳旧局，只开一门，以开行收 |
| B01-02 选边与换轴 | 并执→开衡 | 九二收锋后先限期换轴、到期必选边 |
| B01-03 松界与补界 | 伏泉→初雷 | 先补界、接住九二之退，再以初九之启逐批放开 |

三案共 18 份 panels 原文（3 角色 × 2 轮），主编写成 [BOOK.md](research/book-01-shushu/BOOK.md) 与 [CONCLUSION.md](research/book-01-shushu/CONCLUSION.md)。三案断语是本门按固定法卷与两轮讨论写定的编辑结论，范围限于三案样卷，不作预测或历史应验解读。卷末总断：“先观枢，后言开合；势盛先收，根动先补，争起先立衡。”

8/8 机械检查与 58/58 全测试通过，并由独立 fresh verifier 复核，详见 [VERIFICATION.md](research/book-01-shushu/VERIFICATION.md)。机械检查覆盖本门自定的编辑、结构与治理要求。

## 专题文章：道教与道家典籍中的生命形态

[《道教与道家典籍中的生命形态：十类、五轴与“物”的边界》](research/life-forms/ARTICLE.md)（2026-12-30）是一篇独立的文献专题文章。文章按先秦道家、汉代黄老—礼学、早期道教、上清灵宝、唐宋类书与内丹/仪式文献分层，整理出十类生命形态与五条描述轴，并附原文引证与阅读清单。它是典籍内部的观念史研究，不作现代生物学、预测或历史应验解释；与当前 BOOK-01 主线并行，不替代 BOOK-01。

## 前期研究

变化场假说（H-CF）是前期的工作方向：把用神、旺衰、动变、旬空、出空、应期等原典术语重读为时间索引的可能性场、迁移算子与触发条件。该假说尚未证实。第一轮双标注覆盖 60 个关键词用法，主角色 60/60、κ=1.000（同源模型）；13 项空/旺/动表面矛盾中，9 项最低需要时间索引状态模型 M2。假说、重读、词表与二阶算子见 [change-field](research/change-field/README.md)；独立工具[观变（GuanBian）](tools/guanbian/README.md)提供提示词、schema、标注与场模型语义校验。

- **自生成爻辞**：由模型自己生成爻、写爻辞、解释与断言。Cycle-01 用固定种子得到 7、7、8、8、8、9，8/8 程序与文本检查支持；Cycle-02 的盲读按预注册门槛 FAIL，候选标签集泄漏阴阳，标签对应 6/6 而变爻判断错误；Cycle-03 改用显式变义写法并移除候选标签，8/8 检查支持，单读者在位置、阴阳、规范标签上均 6/6，变爻集合正确，盲读 PASS。三轮记录见 [Cycle-01](research/self-generated-yaoci/README.md)、[Cycle-02](research/self-generated-yaoci-cycle2/README.md)、[Cycle-03](research/self-generated-yaoci-cycle3/README.md)；更早的[萃卦爻辞整理](research/self-goal-yaoci/README.md)得到 8 条断言，其中 6 条文本支持、1 条被否证、1 条不可检验。
- **检索、缓存与知识图试点**：把原典操作转成公开基准上的机制测试。[旬空—挂起待重验](research/pilot-xunkong/README.md)在 StaleBench 上取得 100% 准确率、0% 陈旧率与 4.15% 重取，[FinCacheServe 续作](research/pilot-xunkong-tool/README.md)先得 H6 负结果，修复依赖重验后 H7 支持，skip 80.36% 对强基线 59.08%；[动爻—选择性传播](research/pilot-dongyao/README.md)在 MQuAKE-CF-3k-v2 与 [MQuAKE-T](research/pilot-dongyao-t/README.md)上复现，和每批全量重建 0 个不一致，累计重算 0.100%–0.1003%，查表 0.107%–0.1029%；[目标锚定图检索](research/pilot-yongshen/README.md)在 MuSiQue 未达预注册门槛（58.89% 对 BM25+RM3 60.56%，差 −1.67pp），[中文 T2Retrieval 试点](research/pilot-yongshen-zh/README.md)因 118,605 篇标题全空、标题锚点在 3,000 题中触发 0 次而不可检验。

## 目录与验证

- [research/book-01-shushu/](research/book-01-shushu/README.md)：当前主线，含法卷、三案、18 份 panels、正文、总断、预注册与独立复核。
- [research/life-forms/](research/life-forms/README.md)：专题文章，道教与道家典籍中的生命形态；五轴、十类、尸解与版本边界。
- [research/change-field/](research/change-field/README.md)：H-CF 假说、原典重读、词表、二阶算子与求财例重放。
- `research/self-goal-yaoci/`、`research/self-generated-yaoci/`、`research/self-generated-yaoci-cycle2/`、`research/self-generated-yaoci-cycle3/`：自设目标、自生成爻辞与盲读。
- `research/pilot-yongshen/`、`research/pilot-yongshen-zh/`、`research/pilot-xunkong/`、`research/pilot-xunkong-tool/`、`research/pilot-dongyao/`、`research/pilot-dongyao-t/`：检索、缓存与符号知识图试点。
- `tools/guanbian/`：观变工具原型。
- [LAB.md](LAB.md) 与 [research/VERIFICATION.md](research/VERIFICATION.md)：研究账本与独立复核记录。

环境为 Node.js 20+，根目录运行：

```bash
npm test        # 全量测试；BOOK-01 记录 58/58 通过
npm run verify  # 从 per-question 证据复算两个检索试点结果，应输出 ok=true
```

数据与派生索引不提交；中文候选池另需 SQLite FTS5 与 pyarrow，其余为纯 Node，无模型 API、无 GPU、无网络。

## 阅读路径

- 主线入口：[BOOK-01 README](research/book-01-shushu/README.md)
- 专题文章：[道教与道家典籍中的生命形态](research/life-forms/ARTICLE.md)
- 正文与总断：[BOOK.md](research/book-01-shushu/BOOK.md)、[CONCLUSION.md](research/book-01-shushu/CONCLUSION.md)
- 法卷与证据：[FA.md](research/book-01-shushu/FA.md)、[VERIFICATION.md](research/book-01-shushu/VERIFICATION.md)
- 总览：[research/README.md](research/README.md)、[research/VERIFICATION.md](research/VERIFICATION.md)、[LAB.md](LAB.md)

## 适用范围

样卷只覆盖三案。H-CF 尚无支持证据；旧 M1–M4 线已暂停，结果仅覆盖检索重排、符号知识图维护、合成缓存与文献分析，没有端到端问答、LLM 阅读器、真实工具调用 Agent、长期记忆系统或线上任务的成功率结果，也没有成本、延迟或 token 预算比较。自生成文本的盲读结果来自单读者、一次运行，验证的是该写作语法下的结构可读性。该线恢复需新线通过独立复核，或由用户重新指定。

## 许可

代码采用 MIT 许可；原创研究文字为 CC BY 4.0；外源整理文本沿用来源许可。见 [LICENSE](LICENSE)、[LICENSE-CONTENT.md](LICENSE-CONTENT.md) 与 [CITATION.cff](CITATION.cff)。
