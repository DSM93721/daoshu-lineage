# 观变（GuanBian）：与 SOPLoop 分开的中文术数研究工具

日期：2026-12-27。状态：**设计 + v0 数据模式/校验器**，尚未安装到当前 DSH profile，也未声称效果。

## 1. 为什么必须另起

SOPLoop 的目标是通用的任务执行、证据与预算调度；它的默认成功标准是让一个现代任务更快/更准/更省。H-CF 要研究的是中国古代术数如何把世界表示成变化与可能性场；若继续用 SOPLoop 的“检索—快照—基准分数”框架，会把要研究的对象先压扁，得到的是现代装置的回声，不是原典的语法。

因此 **观变（GuanBian）** 是独立工具：中文原典、术数背景系统、过程/迁移/触发/时间建模优先；不把 AI/Agent 基准成绩当主目标，不自动把“预测”翻译成确定性输出。

## 2. 与 SOPLoop 的边界

| 维度 | SOPLoop | 观变 GuanBian |
|---|---|---|
| 主要对象 | 通用任务、研究循环、工具调度 | 中文术数原典与占法程序 |
| 世界表示 | 证据/检索/任务状态 | 时间索引的场、算子、触发、迁移 |
| 时间 | 多为静态快照或缓存时点 | 日辰/月建/旬/应期的显式时间轴 |
| 输出 | 结论、证据、下一步 | 标注、场图、迁移图、案例重放、替代读法 |
| 成功标准 | 基准成绩/预算/净收益 | 文本—程序一致、可复现、可被否证 |
| 对现代理论 | 可用可量化基准 | 现代概率/动力系统是待比较的形式候选，不是原典本义 |

## 3. 输入

- 原典文本：带版本、章节、行号；同一段可有异文。
- 问题/占问背景：所问何事、起卦信息（若文本给出）。
- 背景系统：天干地支、五行生克、六亲、八卦/六十四卦、世应、月建日辰、旬空等。
- 观察/结果：若有占验案例，记录结论、应期与条件；没有就标缺失，不补造。

## 4. 输出（v0 schema）

1. **术语标注**：每个词的角色（focal/field/operator/trigger/time/outcome/state/candidate/unobserved）、原文行、论元、依赖、时间作用域、替代读法、置信度。见 `schema/annotation.schema.json`。
2. **场模型**：状态、场强/条件、迁移、触发、观测/结果、证据。见 `schema/field-model.schema.json`。
3. **证据**：每条判断回指原文行；禁止无原文的漂亮解释。
4. **不确定性**：假设透镜读法与文本直接支持分开；不把 H-CF 读法写成原文唯一义。

## 5. v0 文件

- [`tools/guanbian/README.md`](../../tools/guanbian/README.md)
- [`tools/guanbian/PRESET.md`](../../tools/guanbian/PRESET.md)：独立 agent 提示词（后续可单独包装为 DSH preset；现在只是文件，不改 profile）。
- [`tools/guanbian/schema/annotation.schema.json`](../../tools/guanbian/schema/annotation.schema.json)
- [`tools/guanbian/schema/field-model.schema.json`](../../tools/guanbian/schema/field-model.schema.json)
- [`tools/guanbian/scripts/validate.mjs`](../../tools/guanbian/scripts/validate.mjs)
- 样例标注：[`lexicon-v0.jsonl`](lexicon-v0.jsonl)

## 6. 下一步实现

1. v0 已强制“引文在对应源文件行范围内归一化命中”，并检查必填字段/角色枚举；仍未验证场模型语义、标注者间一致性或引文是否被断章取义。
2. 加入场模型校验：每个 transition 的前置/后置状态、每个 trigger 的时间窗口；缺失即拒绝。
3. 在开发集上做双标注一致性；一致性不达标不进入假设检验。
4. 若要变成 DSH 工具，单独建 bundle/preset，不修改 SOPLoop；安装前再走 DSH 文档与权限检查。
