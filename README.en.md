<p align="center">
  <a href="https://www.goodjob.guide">
    <img src="https://goodjob.guide/logo.svg" alt="GoodJob.Guide" width="120" />
  </a>
</p>

<h1 align="center">GoodJob.Guide</h1>

<p align="center">
  A professional judgment community — helping modern workers make clearer career decisions
</p>

<p align="center">
  English | <a href="./README.md">中文</a>
</p>

---

> **Vibe Coding Project** — This project is built with [Claude Code](https://claude.ai/claude-code) as the primary development tool, following a Vibe Coding approach. From architecture design and code implementation to testing and verification, the entire process is AI-assisted.

## Core Values

- **Judgment over expression** — Value well-grounded career judgment, not just emotional venting
- **Context over conclusions** — Provide complete background, not isolated opinions
- **Credibility over anxiety** — Distinguish real experiences from unverified claims; refuse to manufacture fear

## Key Features

- Authentic workplace experience sharing around roles, team culture, and industry trends
- Structured information organized by region, industry, and company
- Career path comparisons and offer evaluations
- AI-assisted information synthesis and analysis
- Multi-language support (Chinese, Japanese, English)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Nuxt 4 / Vue 3 / Tailwind CSS / Pinia |
| Backend | NestJS microservices |
| Database | PostgreSQL / Drizzle ORM |
| Cache & Queue | Redis / BullMQ |
| AI Integration | Anthropic SDK / OpenAI SDK |
| Real-time | Socket.io |
| Object Storage | S3-compatible (MinIO / RustFS / AWS S3) |
| Build Tools | Turborepo / pnpm / TypeScript |

## Project Structure

```
goodjob-monorepo/
├── apps/                   # Frontend applications
│   ├── www/                # Landing site (Nuxt)
│   ├── community/          # Community platform (Nuxt)
│   ├── auth/               # Auth center (Nuxt)
│   ├── chat/               # Chat app (Vue + Socket.io)
│   └── policy/             # Policies & guidelines (Nuxt)
├── services/               # Backend microservices
│   ├── gateway/            # API gateway
│   ├── auth/               # Authentication service
│   ├── community/          # Community service
│   ├── ai/                 # AI service
│   ├── analyze/            # Analytics service
│   ├── chat/               # Chat service
│   └── oss/                # Object storage service
├── packages/               # Shared packages
│   ├── db/                 # Database schema & Drizzle ORM
│   ├── ui/                 # Shared UI components
│   └── tracker/            # Event tracking
├── turbo.json
├── pnpm-workspace.yaml
└── ecosystem.config.cjs
```

## Getting Started

```bash
# Install dependencies
pnpm install

# Set up environment variables
cp .env.example .env

# Start infrastructure (PostgreSQL / Redis)
pnpm infra:up

# Sync database schema
pnpm db:push

# Start development servers
pnpm dev
```

## Common Commands

```bash
pnpm dev              # Start all dev servers
pnpm build            # Build all projects
pnpm check-types      # TypeScript type checking
pnpm lint             # ESLint check & fix
pnpm test             # Run tests
pnpm test:coverage    # Run tests with coverage report
pnpm db:studio        # Open Drizzle Studio database UI
```

## Contributors

<!-- ALL-CONTRIBUTORS-LIST:START -->
<table>
  <tr>
    <td align="center"><a href="https://github.com/GoodJobGuide"><img src="https://github.com/GoodJobGuide.png" width="80" /><br /><b>GoodJobGuide</b></a></td>
    <td align="center"><a href="https://claude.ai"><img src="https://github.com/anthropics.png" width="80" /><br /><b>Claude</b></a><br />AI Co-developer</td>
  </tr>
</table>
<!-- ALL-CONTRIBUTORS-LIST:END -->

## License

[MIT](./LICENSE)
