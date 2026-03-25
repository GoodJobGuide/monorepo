## Auth Service

Standalone authentication service for community accounts.

### Scope

- Owns account auth endpoints under `/api/v1/auth/*`.
- Stores session payload in Redis.
- Issues and validates anonymous identity tokens during login/register.

### Endpoints

- `GET /health`
- `GET /api/v1/auth/bootstrap`
- `GET /api/v1/auth/captcha`
- `GET /api/v1/auth/me`
- `GET /api/v1/auth/settings`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/login/2fa`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/forgot-password`
- `POST /api/v1/auth/send-code`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/anonymous/verify`
- `GET /api/v1/auth/oauth/:provider/start`
- `GET /api/v1/auth/oauth/:provider/callback`
- `PUT /api/v1/auth/settings/account`
- `PUT /api/v1/auth/settings/account/email`
- `PUT /api/v1/auth/settings/account/password`
- `PUT /api/v1/auth/settings/account/password/reset`
- `PUT /api/v1/auth/settings/account/two-factor`
- `DELETE /api/v1/auth/settings/account`
- `DELETE /api/v1/auth/settings/account/oauth/:provider`
- `PUT /api/v1/auth/settings/profile`
- `PUT /api/v1/auth/settings/privacy`
- `PUT /api/v1/auth/settings/preferences`
- `PUT /api/v1/auth/settings/notifications`
- `GET /api/v1/auth/settings/users/search`
- `POST /api/v1/auth/settings/privacy/blocks`
- `DELETE /api/v1/auth/settings/privacy/blocks/:blockedUserId`
- `POST /api/v1/auth/history`
- `DELETE /api/v1/auth/history`
- `POST /api/v1/auth/notifications/read-all`

### Commands

Run from monorepo root:

```bash
cp .env.example .env
pnpm infra:up
pnpm db:migrate
pnpm --filter @goodjob/service-auth dev
pnpm --filter @goodjob/service-auth build
pnpm --filter @goodjob/service-auth start
```

### Environment

- Reads local variables from monorepo root `.env.local` or `.env`.
- `DATABASE_URL` Postgres connection string.
- `REDIS_URL` Redis connection string, default `redis://127.0.0.1:6379`.
  - The repository local compose setup uses `redis://127.0.0.1:6380`.
- `AUTH_COOKIE_NAME` session cookie name, default `gj_sid`.
- `AUTH_COOKIE_DOMAIN` optional root domain override for cross-subdomain login.
- `AUTH_COOKIE_SECURE` set `true` in HTTPS environments.
- `AUTH_SESSION_TTL_SECONDS` session TTL seconds.
- `AUTH_ANONYMOUS_TOKEN_TTL_SECONDS` anonymous token TTL seconds.
- `AUTH_CENTER_BASE_URL` auth front-end base URL used for OAuth redirects.
- `AUTH_CAPTCHA_TTL_SECONDS` captcha validity window.
- `AUTH_EMAIL_CODE_COOLDOWN_SECONDS` resend cooldown.
- `AUTH_EMAIL_CODE_DAILY_LIMIT` per-email daily quota.
- `AUTH_EMAIL_CODE_TTL_SECONDS` email verification code TTL.
- `AUTH_EMAIL_FROM` sender address (required).
- `AUTH_SMTP_URL` SMTP connection URL (required).
- `AUTH_TWO_FACTOR_TTL_SECONDS` login two-factor ticket TTL.
- `AUTH_ANONYMOUS_FRONTEND_SALT` fallback salt when client submits plain-text password.
- `AUTH_GOOGLE_CLIENT_ID` / `AUTH_GOOGLE_CLIENT_SECRET` enable Google OAuth.
- `AUTH_GITHUB_CLIENT_ID` / `AUTH_GITHUB_CLIENT_SECRET` enable GitHub OAuth.

### Notes

- Registration and forgot-password flows require both captcha validation and email verification ticket consumption.
- `preview` mode returns email codes in API responses for local development.
- `smtp` mode sends actual emails through the configured SMTP transport.
