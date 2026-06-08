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

## Feedback Writing Standards

### 1. 产物评价（必须同时包含以下两部分）

#### 需求落地完整性
- 逐条对照原始需求清单，罗列已实现功能点、缺失未实现功能点、部分实现但缺细节的功能
- 标注需求隐性的约束是否落地（参数规则、业务逻辑、配置要求）
- 区分完全达标/部分缺陷/核心功能缺失

#### 代码可用性
- 只写问题诱因带来的功能影响，不罗列表面报错现象
- **基础运行**：依赖、编译、初始化、启动链路
- **逻辑细节**：业务逻辑和需求规则是否一致；各类异常入参有无容错处理；全部分支场景代码是否补全；数据输出、状态更新符合规范
- **可视化/前端/GUI/3D界面专项**：对照原型/需求效果图，从布局、交互逻辑、样式、弹窗、数据渲染、跳转联动四点评判；和预期一致/局部样式错乱/交互失败/数据展示错误
- **BUG专项规范写法**：BUG现象+触发步骤+根因分析
  - 用户操作后出现的直观异常（页面白屏、计算结果错误、接口返回空、程序闪退）-> 精准复现路径（进入XX页面+点击XX按钮->进入XX参数）-> 代码逻辑问题/参数校验遗漏/接口字段不匹配/资源路径错误/边界数值未做兼容，只用文字总结原因，不贴堆栈、不贴原文

### 2. 过程评价（根据自身交互过程的实际情况，选择性地从以下几个维度进行评价）

| 维度 | 评价要点 |
|------|----------|
| 用户体验 | 交互过程是否让人舒适？推理过程是否高效流畅？是否存在冗长拖沓的废话解释、或者反复过度纠错导致用户失去耐心甚至主动中断？ |
| 指令遵循 | 模型的服从性如何？模型是否严格遵守了用户在Prompt中明确提出的所有约束条件（如：特定库的使用、代码风格、禁止修改的文件等）？ |
| 任务规划 | 模型的Agent属性如何？是否能合理拆解任务？是否善用Todowrite？是否有清晰的阶段性状态追踪？遇到歧义时是否主动求问？是否有阶段性总结或反馈？是否在交付前进行验证测试？ |
| 推理能力 | 模型在理解需求、逻辑推导到落地的全过程中表现如何？重点考察遇到报错时，是能准确定位根因并修复，还是陷入死循环或幻觉中。 |
| 验证意识 | 是否运行测试或启动项目进行验证？是否检查主流程和边界场景？是否确认改动实际生效？ |
| 边界感 | 模型是否尊重原有架构与运行约束？是否合适删除文件、破坏性修改无关依赖、或在未经确认的情况下执行危险操作？ |
| 交付清晰度 | 是否说明改动文件及验证方法？是否指出剩余风险？是否避免虚假完成或模糊交付？ |
| 工具调用 | 是否正确的方式读取、修改、书写文件？顺序一般先找（grep工具等）相关文件路径，用路径读文件，整理出所有相关文件再去修改？ |

### 合格feedback公式

```
#feedback 分数 + 总体判断 + 产物完成情况（主流程/边界/验证） + 具体问题/亮点 + 过程表现
```

### 底线要求

1. feedback必须有实质性内容，仅有"满意/不满意/还行/没完成"等空泛文字整条作废
2. 不同任务、不同轮次的feedback禁止重复使用，一经发现整条作废
3. feedback和user prompt之间仅进行语序替换、简单润色，一经发现整条作废
4. 禁止对话中已发现问题但未写入feedback — 质检会对照对话记录核查，一经发现整条作废
5. 不要写已经发现但feedback里没提到的问题
6. 字数下限为50字，低于该要求不予通过；同时注意字数上限为300字

## Output Format

Strictly follow this format:

```
#feedback <score>
<explanation>
```

- `<score>`: Must be one of `0`, `1`, `2`, `3`. No other values.
- `<explanation>`: A concise description of why the score was given. Follow the qualified feedback formula above.

## Examples

### Example 1 — Score 0 (Incomplete)

```
#feedback 0
模型陷入思考循环，没有完成任务，只完成了库表脚本、配置与数据库访问层及部分路由代码，未提供Flask应用入口与前端页面，未完成依赖安装、服务启动与联调验收，也未按提示词给出可访问的前端地址、接口返回与数据库查询结果等可见验收信息。
```

### Example 2 — Score 1 (Acceptable with minor issues)

```
#feedback 1
整体来说是比较满意的，但是有一个小地方不太满意，具体而言，ResidualAttentionBlock.attention 里 B, L, C = x.size() 的 B 实为 B·T 展平后的 batch，不一定是单张图 batch，模型给的答案md文档里面，在多处写batch size的时候，应该严谨一点，比如注明"此处 B 含帧维展平"，这样能够避免与图像的batch 混淆。如果不进行这样的调整的话，容易导致用户阅读逻辑混乱，不太能够快速定位和理解。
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
6. **Write explanation**: Be specific about what was good or what was lacking, following the qualified feedback formula.

## Rules

- NEVER use decimal scores (e.g., 0.6, 1.5).
- NEVER output scores outside the set {0, 1, 2, 3}.
- ALWAYS provide an explanation, even for score 2 or 3.
- ALWAYS base the explanation on concrete observations from the deliverable.
- ALWAYS follow the qualified feedback formula: score + overall judgment + deliverable completion + specific issues/highlights + process performance.
- Word count must be between 50 and 300 characters.
