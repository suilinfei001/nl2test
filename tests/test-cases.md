# TaskFlow 自然语言测试用例

## 用例 1：创建任务并验证初始状态

帮我创建一个优先级为 high 的任务，标题是"修复登录页面 Bug"，描述为"用户点击登录按钮后页面无响应"，负责人指定为 developer1，创建者是 admin。创建完成后，查询这个任务的详情，验证：
- 任务状态应为 pending
- 优先级应为 high
- 负责人应为 developer1

---

## 用例 2：完整的任务生命周期

帮我创建一个任务，标题是"实现用户注册功能"，创建者是 techlead，负责人是 developer2，优先级为 medium。然后执行以下操作：
1. 将任务状态更新为 in_progress，操作者是 developer2
2. developer2 给任务添加一条评论："开始开发，预计明天完成"
3. 将任务状态更新为 completed，操作者是 developer2
4. 查询任务详情，验证：
   - 任务状态应为 completed
   - 评论中应包含"开始开发"的内容

---

## 用例 3：任务取消流程

帮我创建一个低优先级任务，标题是"优化日志输出格式"，创建者是 admin，负责人是 developer3。然后将任务状态更新为 cancelled，操作者是 admin。最后查询任务详情，验证：
- 任务状态应为 cancelled
- 优先级应为 low

---

## 用例 4：任务列表筛选

先创建 3 个任务：
1. 标题"编写单元测试"，优先级 high，创建者 admin，负责人 developer1
2. 标题"更新 README 文档"，优先级 low，创建者 admin，负责人 developer2
3. 标题"修复内存泄漏"，优先级 high，创建者 techlead，负责人 developer1

然后分别执行以下查询并验证：
- 按状态 pending 筛选，应返回 3 个任务
- 按负责人 developer1 筛选，应返回 2 个任务
- 按优先级 high 筛选，应返回 2 个任务

---

## 用例 5：任务评论交互

帮我创建一个任务，标题是"数据库迁移方案评审"，创建者是 dba，负责人是 architect。然后：
1. architect 添加评论："建议先在测试环境验证"
2. dba 添加评论："测试环境已准备就绪"
3. architect 将状态更新为 in_progress
4. 查询任务详情，验证：
   - 状态应为 in_progress
   - 评论数量应为 2
   - 评论内容应分别包含"测试环境"和"准备就绪"

---

## 用例 6：非法状态流转验证

帮我创建一个任务，标题是"配置生产环境监控"，创建者是 ops，负责人是 ops。然后尝试将状态直接从 pending 更新为 completed（跳过 in_progress），验证：
- 后端应拒绝此操作或返回错误，任务状态仍应为 pending

> 注：此用例验证状态流转约束是否生效。pending 只能流转到 in_progress 或 cancelled，不能直接到 completed。
