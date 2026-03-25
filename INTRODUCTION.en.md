<p align="center">
  <a href="https://www.goodjob.guide">
    <img src="https://goodjob.guide/logo.svg" alt="GoodJob.Guide" width="120" />
  </a>
</p>

<h1 align="center">GoodJob.Guide Introduction</h1>

<p align="center">
  English | <a href="./INTRODUCTION.md">中文</a>
</p>

---

### Vibe Coding Project

This project is built with [Claude Code](https://claude.ai/claude-code) as the primary development tool, following a **Vibe Coding** approach — from architecture design, code implementation, testing, to documentation, the entire process is driven by human-AI collaboration. The developer focuses on product judgment and direction, while AI handles implementation details and engineering execution.

### Who We Are

**GoodJob.Guide** is a professional judgment community for modern workers.

In an age of information overload, career decisions are harder than ever — not because there's too little information, but because there's too little *valuable* information. Social media is flooded with fragmented rants, unverified rumors, and content designed to manufacture anxiety. When you actually need to make an important career decision, none of that helps.

That's the problem GoodJob.Guide is built to solve.

### What We Do

We're building a career information platform centered on **judgment**:

**Real experiences, not anonymous venting**
Content is grounded in specific roles, teams, companies, and industries — with clear context. Our content governance and credibility mechanisms draw a clear line between "real experiences" and "unverified claims."

**Structured information, not feeds**
Workplace information is organized by region, industry, and company — searchable, comparable, and built to retain long-term value, rather than disappearing into a timeline.

**AI-assisted analysis, not AI-replaced judgment**
We integrate AI to help users synthesize information, compare offers, and analyze career paths. But the final judgment always belongs to the user.

**Multi-language, cross-regional**
Supporting Chinese, Japanese, and English for cross-regional career planning needs.

### What We Believe

- Judgment matters more than expression
- Context is more valuable than isolated conclusions
- Credible information deserves wider reach than anxiety-inducing content
- Long-term information value matters more than short-term engagement metrics

### Technical Overview

GoodJob.Guide is built on a modern full-stack architecture, organized as a Turborepo monorepo:

- **Frontend**: Nuxt 4 + Vue 3 + Tailwind CSS with SSR/SSG for SEO and user experience
- **Backend**: NestJS microservices cluster with unified API Gateway, inter-service communication via Redis
- **Data Layer**: PostgreSQL + Drizzle ORM for type-safe database operations
- **AI Layer**: Multi-model support (Anthropic Claude / OpenAI) for content analysis, synthesis, and smart recommendations
- **Real-time**: Socket.io for instant messaging and live notifications
- **Task Queue**: BullMQ for async processing (content analysis, notification delivery, etc.)
- **Object Storage**: S3-compatible interface, adaptable to different storage backends

### Contact

- Website: [https://www.goodjob.guide](https://www.goodjob.guide)
- Email: contact@goodjob.guide
