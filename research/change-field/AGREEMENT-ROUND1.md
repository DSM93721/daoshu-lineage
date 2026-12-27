# 第一轮双标注一致性结果（ANNOTATION-v0）

日期：2026-12-27（Asia/Shanghai）。判定：**预注册门槛通过（主角色 κ=1.000，p_o=1.000）**；只说明码本 v0 在“同模型两名 fresh 标注者”设置下可重复，不说明 H-CF 成立。

## 1. 执行与产物

- 预注册：`PREREGISTRATION-ANNOTATION-v0.md`（先写后跑）；码本：`annotation/CODEBOOK-v0.md`。
- 样本：`annotation/round1/occurrences.jsonl`，60 条 = 3 章（增删卜易动变/衰旺/旬空）散文行 × 5 组 × 12 次；最长匹配、组内等距、固定种子 20261227 洗牌。
- 抽样 manifest：`annotation/round1/sample-manifest.json`（组池大小 13/47/29/117/91，抽中 12×5）。
- 标注者：两名互不可见的 fresh 子代理 `annotator-a` / `annotator-b`（无共享上下文，只读码本、样本与三章原文；未读既有 lexicon/HYPOTHESIS/对方结果）。**不是人类标注者，同一底层模型**。
- 一致性计算：`tools/guanbian/scripts/agreement.mjs` → `annotation/round1/agreement.json`。
- 关键哈希（sha256）：
  - occurrences.jsonl `5270d03ba3b5840cd29575c6d62ec064a5616889a7143fc9c60b9c3736f93074`
  - annotator-A.jsonl `a6a9577dca630a860166231fcd7a5f8da170fd03902f418588710f99c5c70452`
  - annotator-B.jsonl `efb783b7ba30984bde9a23d29e288e928bb876ee836946ac56072868d618ed70`
  - agreement.json `4df547e3c48cc83fde55bec1791b5ad3239cc53d9ae7d530557240bcb39e1359`（复核修正零正例角色后重算）

## 2. 预注册判据与结果

| 判据 | 预注册门槛 | 实测 | 判定 |
|---|---|---|---|
| 主角色 Cohen's κ | ≥ 0.80 | **1.000**（p_e=0.215） | PASS |
| 主角色观察一致率 p_o | ≥ 0.85 | **1.000**（60/60） | PASS |
| condition_linked κ（诊断） | 不作门槛 | 0.9149（p_o=0.9667，58/60） | 报告 |
| secondary_roles 集合完全一致（诊断） | 不作门槛 | 0.9000（54/60） | 报告 |
| secondary `field` one-vs-rest κ（诊断） | 不作门槛 | 0.7458（A=14、B=18，54/60 一致） | 报告 |
| 其余 9 个 secondary 角色（两人均 0 正例） | 不作门槛 | p_o=null、κ=null（不可估计；不是 κ=1） | 报告 |

主角色分布（A=B）：focal 12、state 18、time 4、unobserved 1、relation 12、operator 12、trigger 1；**outcome 0、candidate 0**。主角色无一条分歧。

## 3. 分歧（全部在诊断维度）

- condition_linked 分歧 2 条：`occ-035`（空，zengshan-26:10，“動不爲空”句）A=yes/B=no；`occ-046`（旺，zengshan-26:10，“旺不爲空，動不爲空”句）A=yes/B=no。分歧点是“旺不爲空”这类**隐含条件**（无条件连词）算不算条件限定。
- secondary_roles 分歧 6 条：`occ-002`、`occ-022`、`occ-027`、`occ-035`、`occ-039`（空/旬空语境）与 `occ-025`（出空）；均为 A 未标 `field`、B 标 `field`（occ-025 相反：A 标 `field`、B 未标）。`field` 的标注边界不稳定。
- 两名标注者反馈的歧义：① 整句条件是否跨分句/列表项；② 显式时间范围/定义句（“甲子旬中”“此十日夜之內”）是否算 condition_linked；③ `field` 次角色边界（旺衰强度、可填实/出空的潜伏空域 vs 一般状态）。

## 4. 判读

1. 主角色 κ=1.000 通过预注册门槛；按预注册，**冻结码本 v0 用于后续全量标注**。但这是“码本可重复”而非“H-CF 为真”：码本的主角色定义高度依赖词形（用神→focal、元神→relation、旺相→state、動→operator 等），高分部分来自这种确定性映射，不能当作对“变化场/概率场”的独立支持。
2. 角色覆盖有限：outcome、candidate 在本样本 0 次；trigger 仅 1 次（出空）、unobserved 仅 1 次（伏）。这些稀有类的一致率不可估计（报告为“不适用”而非 100% 一致）。
3. 诊断维度有真实不稳定：`field`（H-CF 关键透镜词）的 one-vs-rest κ=0.746 < 0.80，且 6 条次角色分歧全与 field 有关。因此 **`field` 不应作为可重复的文本标注使用**；后续如要用它，须另立码本修订并预注册。`condition_linked` κ=0.915 可用，但“隐含条件”（旺不爲空）需在 v1 明确。
4. 两名标注者同源、非人类 → 人类标注者一致性、专家效度未知；结论只限这 3 章、这 60 条。
5. 未达“不进入假设检验”的失败分支：门槛通过，允许进入后续文本/案例比较，但仍不进入“预测有效性”检验。

## 5. 下一步

- 保留 v0 码本与全部分歧记录；不事后改门槛。
- 全量标注前，若要使用 `condition_linked` 或 `field` 作为主变量，先出 v1 澄清并重新预注册（本轮不修改 v0）。
- 进入矛盾清单与案例重放（已产出 `CONTRADICTION-LIST-KONG-WANG-DONG.md`、`replays/zengshan-10-14-caiqiu.field-model.json`），并做 fresh 独立复核。

## 6. 第一轮 fresh 复核发现与修正（2026-12-27）

fresh 复核者 `verify-changefield-r1` 独立重读原文/重跑后：A/B/E/F/G/H/I 核心结果 VERIFIED；总判定“不通过”，因 D 有引文条件错误，且 C/J 证据链不可核。已处理：

- **D 修正**：C6 原先误写“用神空/月破”并漏掉“得救/忌神得扶”前提；已改回原文条件（用神空逢忌神独发→避空；得月建日辰生用→得救仍吉；若忌神得日月生扶/叠叠克用→出空受毒）。C5 引文顺序已按原文（“懸空以待用”在“凡占遇空”前）。C1 标明“臨空化空爲無用”紧接原文“非也”，是被否定的常见读法，不是原文自相矛盾。9 M2/2 M1/1 DEF/1 TEXT 计数不变。
- **一致性脚本修正**：`agreement.mjs` 原先把 9 个两人均 0 正例的 secondary 角色报成 p_o=1、κ=1；已改为 null + “not estimable (0/0)”，并加回归测试 `tests/guanbian-agreement.test.mjs`；重算结果写入 `agreement.json`（新哈希见上）。
- **语义校验器修正**：原否定检测只看匹配前 10 字，会误拒“六亲不重算”“六亲不随新卦重算”；已改为同时检查匹配内部与之前的否定，三种否定句均通过，肯定式仍拒绝。
- **文档修正**：tools README 的“9 个反例”改为实际 10 项测试说明；预注册文件运行后曾被主代理改过状态行，已撤回恢复运行前文本（编辑历史无 VCS 可证，按复核意见标 UNVERIFIED，阈值/判据内容未变）。
- **仍为 UNVERIFIED**：预注册“先写后算”的严格时间顺序（只有文件 mtime/对话记录，无 VCS）；两名标注者的独立执行无可审计本地日志（由两个 fresh 子代理隔离上下文保证，不声称人类一致性/专家效度）；无 `.git` 基线因而不能证明“从未修改 SOPLoop”。
- **第二轮 fresh 复查**（`verify-changefield-r2`）：A/B/E/F/G/H/I 均 VERIFIED；D 仍 FAILED——C6 把原文“生扶忌神，**或**忌神疊疊克用”写成“且”，另有 C8/C9/C11 三处把源文“值”写成“値”；G 残余——否定词只看前 10 字，跨分句的“世爻不用，六亲重算”会被误放行；文档残余——tools README 测试分组写错、lineage-v2/README 仍写 26 个测试。已修：C6 改回“或”并统一用源文“值”；validator 否定检测改为“匹配内部或同一分句紧邻前缀”，并补‘世爻不用，六亲重算’‘非也，六亲重算’必须拒绝、‘不能把六亲重算’放行；两处 README 改 37 个测试；`tools/guanbian/README.md` 测试数说明拆正确。C/J 仍 UNVERIFIED（同前）。
- **第三轮定点复查**（`verify-changefield-r3`，2026-12-27）：**PASS（C/J 不计入）**——D VERIFIED（C6“或”与三处“值”逐字命中原文；13 项计数仍 9 M2/2 M1/1 DEF/1 TEXT）；G VERIFIED（field 测试 10/10、agreement 1/1；4 肯定句 exit 1、4 否定句 exit 0）；H/文档 VERIFIED（37/37、旧 verify 24/24+32/32、lexicon errors=0、agreement.json 哈希一致、README 37/10 项一致）；C/J 仍 UNVERIFIED（同前）。
