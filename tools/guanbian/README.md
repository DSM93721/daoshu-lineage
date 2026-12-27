# 观变（GuanBian）v1（二阶变化）

观变是一个**独立于 SOPLoop** 的中文术数研究工具原型：它把原典中的词读成势、变化与二阶变化（转向/加速/衰减/失效/再激活/换候选/再观测），而不是把文本压成静态实体/缓存/检索。

当前状态：`PRESET.md` v1 以“势→一阶→二阶→触发→反事实”为主；schema、标注/抽样/一致性脚本与场模型语义校验器保留作**证据卫生**；**没有安装到任何 DSH profile，也没有证据表明它提升了研究质量或让 AI 真正学会二阶思维**。方向修正见 [`research/change-field/DYNAMICS-CHARTER.md`](../../research/change-field/DYNAMICS-CHARTER.md)。

## 文件

- `PRESET.md`：独立 agent 的系统提示词 v1（二阶变化：势→势之变→变之变→触发→反事实；输出 `trajectory`；可日后单独包装成 DSH preset）。
- `SCAFFOLD.md`：v2 工作纸（无断语卦图推演的 S0–S6：读图→用神→月日空破→势链→二阶→两种翻转应期→反事实）；配合 PRESET v1 使用；同例训练结果见 `research/change-field/smoke-scaffold-v2/SCORE.md`；尚未换新案例做迁移验证。
- `schema/annotation.schema.json`：术语标注模式。
- `schema/field-model.schema.json`：时间索引场/迁移模型模式。
- `schema/trajectory.schema.json`：二阶轨迹模式（trajectory 节点：t/state/first_order/second_order/trigger/evidence；counterfactuals/alternatives/falsifiers；可选 next_checks、conditional_branches、scope）。
- `scripts/validate.mjs`：JSONL 标注校验器（Node，无外部依赖）。
- `scripts/sample-occurrences.mjs`：从 3 章散文确定性分层抽样 60 个关键词用法（5 组×12，固定种子洗牌）。
- `scripts/agreement.mjs`：双标注一致性计算（主角色 Cohen's κ、观察一致率、混淆矩阵、condition_linked 与 secondary 诊断）。
- `scripts/validate-field-model.mjs`：场模型语义校验器（见下）。
- `scripts/validate-trajectory.mjs`：二阶轨迹校验器（至少两个不同时点；second_order 不能等于/包含 first_order；每节点 evidence 至少一条带行号；反事实/替代/否证非空）。
- 样例标注：`research/change-field/lexicon-v0.jsonl`；双标注样本与结果：`research/change-field/annotation/round1/`；案例重放：`research/change-field/replays/`（一阶 `field-model.json` 与二阶 `SECOND-ORDER.md`）；二阶算子表：`research/change-field/SECOND-ORDER-OPERATORS.md`。

## 校验

```bash
node tools/guanbian/scripts/validate.mjs research/change-field/lexicon-v0.jsonl
node tools/guanbian/scripts/validate-field-model.mjs research/change-field/replays/zengshan-10-14-caiqiu.field-model.json
node tools/guanbian/scripts/validate-trajectory.mjs research/change-field/smoke-v0b/arm-v1.json
```

- `validate.mjs`：检查标注必填字段、角色枚举、来源文件/行范围、引文可命中；不验语义，不替代独立标注者。
- `validate-field-model.mjs`（v0.1 语义层）：
  - 必填结构 + 非空：states/fields/observations/evidence/alternatives/falsifiers，且 transitions+triggers 至少一个（拒绝“静态快照冒充变化模型”）；
  - 引用完整性：`transitions.from/to` 与 `triggers.state` 必须指向已声明 id；id 全局唯一；
  - 原文绑定：每个节点的 `source` 必须是 `文件:行`（或 `文件:行-行`），文件存在、行号在上界内，且该行被至少一条 `evidence` 引文覆盖；evidence 引文按标点/空白归一后逐段命中；
  - H-CF 已知约束：拒绝肯定式“六亲随新卦重算/重排”的表述（`zengshan-07-dongbian.md:33` 明说变出之爻六亲照正卦推）；明确否定句不误伤。
- `validate-trajectory.mjs`（v1 二阶轨迹层）：`trajectory` 至少 2 个节点且 `t` 至少 2 个不同值；每个节点的 `second_order` 不能与 `first_order` 相同或仅包含它（拒绝把一阶改写成二阶）；每节点 `evidence` 至少一条带行号（`L27`/`:27`/`line 27`）；必须有非空 `counterfactuals`/`alternatives`/`falsifiers`；允许可选 `next_checks`、`conditional_branches`（规则文本用）；未知顶层/节点键报错；无二阶提示词时给 warning 不阻断（提示人工复核）。
- 测试：`tests/guanbian-field-model.test.mjs` 共 10 项（1 个有效模型；8 个拒绝用例：悬挂引用、未知 trigger、越界行号、错引文、无 evidence 覆盖、肯定式六亲重算且跨分句否定不豁免、空 alternatives、无迁移/触发的静态快照；1 个放行用例：四种否定式六亲重算）；`tests/guanbian-agreement.test.mjs` 锁定零正例角色为 null 而非 κ=1；`tests/guanbian-trajectory.test.mjs` 共 5 项（有效 v0b 轨迹 + 节点/时点、二阶复制、证据行号、反事实缺失等拒绝）。全测试 42/42。

## 边界

- 不声称 H-CF 已成立；`hypothesis-lens` 标注只是待检验读法。
- 不声称能预测现实未来；不把现代概率论当作原典本义。
- 不修改 SOPLoop；若以后要安装为 DSH 工具，另建 bundle/preset，并按 DSH 文档检查。
