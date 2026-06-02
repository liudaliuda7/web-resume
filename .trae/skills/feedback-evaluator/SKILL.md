---
name: "feedback-evaluator"
description: "Evaluates project deliverables and outputs standardized feedback scores. Invoke when user asks to verify, score, or give feedback on a completed feature, bug fix, or iteration round."
---

# Feedback Evaluator

This skill evaluates the quality of completed tasks and outputs a standardized feedback score with explanation.

## Scoring Rules

Scores are integers only. No decimals allowed.

| Score | Meaning | When to Use |
|-------|---------|-------------|
| **0** | Incomplete | The task was not finished. Critical parts are missing, the service cannot start, or the core functionality is not implemented. |
| **1** | Acceptable | The task is mostly complete with minor issues. Core functionality works, but there are small defects, missing edge cases, or code quality issues that do not block usage. |
| **2** | Perfect | The task is fully completed. All requirements are met, code quality is good, edge cases are handled, and the feature is ready for production. |
| **3** | Abandoned | The task was abandoned due to external factors (network failure, timeout, user cancellation, etc.). Not a quality judgment. |

## Output Format

Strictly follow this format:

```
#feedback <score>
<explanation>
```

- `<score>`: Must be one of `0`, `1`, `2`, `3`. No other values.
- `<explanation>`: A concise description of why the score was given. Explain what was satisfactory or unsatisfactory about the deliverable or process.

## Examples

### Example 1 — Score 0 (Incomplete)

```
#feedback 0
模型陷入思考循环，没有完成任务，只完成了库表脚本、配置与数据库访问层及部分路由代码，未提供Flask应用入口与前端页面，未完成依赖安装、服务启动与联调验收，也未按提示词给出可访问的前端地址、接口返回与数据库查询结果等可见验收信息。
```

### Example 2 — Score 1 (Acceptable with minor issues)

```
#feedback 1
整体来说是比较满意的，但是有一个小地方不太满意，具体而言，ResidualAttentionBlock.attention 里 B, L, C = x.size() 的 B 实为 B·T 展平后的 batch，不一定是单张图 batch，模型给的答案md文档里面，在多处写batch size的时候，应该严谨一点，比如注明“此处 B 含帧维展平”，这样能够避免与图像的batch 混淆。如果不进行这样的调整的话，容易导致用户阅读逻辑混乱，不太能够快速定位和理解。
```

### Example 3 — Score 2 (Perfect)

```
#feedback 2
很完美。
```

### Example 4 — Score 3 (Abandoned)

```
#feedback 3
网络波动未完成输出，废弃。
```

## Evaluation Workflow

1. **Review requirements**: Compare the deliverable against the original task description.
2. **Check completeness**: Are all functional and non-functional requirements met?
3. **Check quality**: Is the code correct, robust, and well-structured?
4. **Check verification**: Was the feature tested or demonstrated successfully?
5. **Assign score**: Use the scoring rules above.
6. **Write explanation**: Be specific about what was good or what was lacking.

## Rules

- NEVER use decimal scores (e.g., 0.6, 1.5).
- NEVER output scores outside the set {0, 1, 2, 3}.
- ALWAYS provide an explanation, even for score 2 or 3.
- ALWAYS base the explanation on concrete observations from the deliverable.
