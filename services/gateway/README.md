# Gateway Service

统一 API 网关入口，负责：

- 路由转发：`/auth`、`/community`、`/analyze`、`/ai`、`/chat`、`/oss`、`/data`
- 鉴权接入：公开 / 登录 / 匿名 / 内部接口
- 限流防刷：按 IP、用户、匿名身份、路径维度
- 安全治理：Host/Origin 校验、请求体大小限制、敏感身份头清洗
- 请求上下文透传：`x-request-id`、`x-trace-id`、`x-client-*`、`x-real-ip`
- 统一错误响应与访问日志

## Commands

在 monorepo 根目录执行：

```bash
pnpm --filter @goodjob/service-gateway dev
pnpm --filter @goodjob/service-gateway lint
pnpm --filter @goodjob/service-gateway build
pnpm --filter @goodjob/service-gateway start
```

## Environment

### 基础

- `GATEWAY_SERVICE_HOST` 默认 `0.0.0.0`
- `GATEWAY_SERVICE_PORT` 默认 `4100`
- `REDIS_URL` 默认 `redis://127.0.0.1:6379`
- `AUTH_COOKIE_NAME` 默认 `gj_sid`

### 上游服务

- `GATEWAY_UPSTREAM_AUTH_URL` 默认 `http://127.0.0.1:4102`
- `GATEWAY_UPSTREAM_COMMUNITY_URL` 默认 `http://127.0.0.1:4001`
- `GATEWAY_UPSTREAM_ANALYZE_URL` 默认 `http://127.0.0.1:4103`
- `GATEWAY_UPSTREAM_DATA_URL` 默认 `http://127.0.0.1:4104`
- `GATEWAY_UPSTREAM_TIMEOUT_MS` 默认 `10000`
- `GATEWAY_ANONYMOUS_VERIFY_TIMEOUT_MS` 默认 `3000`

### 访问控制与安全

- `GATEWAY_ALLOWED_HOSTS` 默认 `localhost,127.0.0.1,0.0.0.0,api.goodjob.guide`
- `GATEWAY_ALLOWED_ORIGINS` 可选（逗号分隔）
- `GATEWAY_ALLOWED_METHODS` 默认 `GET,HEAD,POST,PUT,PATCH,DELETE,OPTIONS`
- `GATEWAY_ENABLE_ORIGIN_CHECK` 默认 `true`
- `CORS_ALLOW_PRIVATE_NETWORK` 默认 `true`

### 频控与名单

- `GATEWAY_IP_WHITELIST` 可选
- `GATEWAY_IP_BLACKLIST` 可选
- `GATEWAY_USER_BLACKLIST` 可选
- `GATEWAY_ANONYMOUS_BLACKLIST` 可选
### 内部调用

- `GATEWAY_INTERNAL_API_KEYS` 内部接口密钥（逗号分隔）

### 请求体大小

- `GATEWAY_JSON_BODY_MAX_BYTES` 默认 `1048576`
- `GATEWAY_UPLOAD_BODY_MAX_BYTES` 默认 `20971520`
