# Community Service

New community backend entrypoint for the PRD V2 rebuild.

## Scope

- Serves new `v1_*` data for `apps/community_v1`.
- Does not depend on legacy `apps/community` business code.
- Reads shared schema and query helpers from `packages/db`.

## Endpoints

- `GET /health`
- `GET /api/v1/bootstrap`
- `GET /api/v1/boards`
- `GET /api/v1/regions`
- `GET /api/v1/industries`
- `GET /api/v1/feed?board=&region=&industry=&limit=`
- `GET /api/v1/posts/:postId`
- `GET /api/v1/users/:userSlug/home?tab=posts|comments|about&cursor=&limit=`
- `GET /api/v1/me/preferences`
- `PUT /api/v1/me/preferences`
- `GET /api/v1/me/settings`
- `PUT /api/v1/me/settings/profile`
- `PUT /api/v1/me/settings/privacy`
- `PUT /api/v1/me/settings/notifications`
- `PUT /api/v1/me/settings/emails`
- `POST /api/v1/policy/requests`

## Commands

Run from the monorepo root:

```bash
pnpm --filter @goodjob/service-community dev
pnpm --filter @goodjob/service-community build
pnpm --filter @goodjob/service-community start
```

## Environment

- `DATABASE_URL` Postgres connection string.
- `REDIS_URL` Redis connection string, default `redis://127.0.0.1:6379`.
- `AUTH_COOKIE_NAME` session cookie name, default `gj_sid`.
- `AUTH_COOKIE_DOMAIN` optional root domain override for cross-subdomain login.
- `AUTH_COOKIE_SECURE` set `true` in HTTPS environments.
- `AUTH_SESSION_TTL_SECONDS` session TTL seconds.
- `AUTH_ANONYMOUS_TOKEN_TTL_SECONDS` anonymous token TTL seconds.
