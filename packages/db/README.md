# @goodjob/db

GoodJob v1 database package.

## Rules

- New schema and data access are built with Drizzle ORM.
- `packages/db` is the single source of truth for shared schema definitions.

## Commands

Run from the monorepo root:

```bash
pnpm db:push      # 推送 schema 到数据库
pnpm db:studio    # Drizzle Studio 可视化
```

## Environment

`drizzle-kit` reads `DATABASE_URL` from the monorepo root `.env`。
