# 观变（GuanBian）v0

观变是一个**独立于 SOPLoop** 的中文术数研究工具原型：它把原典中的词读成焦点、场、算子、触发与时间，而不是把文本压成静态实体/缓存/检索。

当前状态：只有数据模式、提示词与校验器；**没有安装到任何 DSH profile，也没有证据表明它提升了研究质量**。研究假说见 [`research/change-field/HYPOTHESIS.md`](../../research/change-field/HYPOTHESIS.md)。

## 文件

- `PRESET.md`：独立 agent 的系统提示词（可日后单独包装成 DSH preset）。
- `schema/annotation.schema.json`：术语标注模式。
- `schema/field-model.schema.json`：时间索引场/迁移模型模式。
- `scripts/validate.mjs`：JSONL 标注校验器（Node，无外部依赖）。
- 样例标注：`research/change-field/lexicon-v0.jsonl`。

## 校验

```bash
node tools/guanbian/scripts/validate.mjs research/change-field/lexicon-v0.jsonl
```

校验器检查必填字段、角色枚举、来源文件/行范围、引文在行范围内的可命中性；v0 不验证场模型语义，也不替代独立标注者。

## 边界

- 不声称 H-CF 已成立；`hypothesis-lens` 标注只是待检验读法。
- 不声称能预测现实未来；不把现代概率论当作原典本义。
- 不修改 SOPLoop；若以后要安装为 DSH 工具，另建 bundle/preset，并按 DSH 文档检查。
