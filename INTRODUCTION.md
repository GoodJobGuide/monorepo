<p align="center">
  <a href="https://www.goodjob.guide">
    <img src="https://goodjob.guide/logo.svg" alt="GoodJob.Guide" width="120" />
  </a>
</p>

<h1 align="center">GoodJob.Guide 项目介绍</h1>

<p align="center">
  <a href="./INTRODUCTION.en.md">English</a> | 中文
</p>

---

### Vibe Coding 项目

本项目以 [Claude Code](https://claude.ai/claude-code) 作为主力开发工具，采用 **Vibe Coding** 方式构建 — 从架构设计、代码实现、测试验证到文档编写，全程由人机协作驱动。开发者专注于产品判断和方向把控，AI 负责实现细节和工程执行。

### 我们是谁

**GoodJob.Guide** 是一个面向现代职场人的职业判断社区。

在信息过载的时代，职业决策越来越难做 — 不是因为信息不够多，而是因为有价值的信息太少。社交媒体上充斥着碎片化的吐槽、未经验证的传闻、和刻意制造焦虑的内容。当你真正需要做一个重要的职业决定时，这些内容帮不了你。

GoodJob.Guide 想解决的正是这个问题。

### 我们在做什么

我们构建一个以**判断力**为核心的职业信息平台：

**真实经验，而非匿名情绪**
用户分享的内容围绕具体的岗位、团队、公司和行业，带有明确的上下文背景。我们建立内容治理和可信度机制，让「真实经历」和「未经验证的说法」有清晰的区分。

**结构化信息，而非信息流**
职场信息按地区、行业、公司进行结构化组织，可以被检索、对比和长期沉淀，而不是发完即消失在时间线里。

**AI 辅助分析，而非替代判断**
我们集成 AI 能力来帮助用户归纳信息、对比 Offer、分析职业路径，但最终的判断始终属于用户自己。

**多语言、跨地区**
支持中文、日文、英文，服务于跨地区的职业规划需求。

### 我们相信什么

- 判断力比表达欲更重要
- 上下文比孤立结论更有价值
- 可信的信息比制造焦虑的内容更值得传播
- 信息的长期留存价值比短期互动指标更重要

### 技术概览

GoodJob.Guide 采用现代全栈架构，以 Turborepo monorepo 方式组织：

- **前端**：Nuxt 4 + Vue 3 + Tailwind CSS，支持 SSR/SSG，兼顾 SEO 和用户体验
- **后端**：NestJS 微服务集群，通过 API Gateway 统一入口，服务间通过 Redis 通信
- **数据层**：PostgreSQL + Drizzle ORM，类型安全的数据库操作
- **AI 层**：支持多模型（Anthropic Claude / OpenAI），用于内容分析、信息归纳和智能推荐
- **实时通信**：Socket.io，支持即时聊天和实时通知
- **任务队列**：BullMQ，处理异步任务（内容分析、通知推送等）
- **对象存储**：S3 兼容接口，灵活适配不同存储后端

### 联系我们

- 网站：[https://www.goodjob.guide](https://www.goodjob.guide)
- 邮箱：contact@goodjob.guide
