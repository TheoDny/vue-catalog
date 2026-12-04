# vue-catalog

Vue 3 storefront and staff workspace for the catalog. It talks to the Spring Boot API in `java-spring-catalog`.

## Requirements

- [Bun](https://bun.sh)
- Node `^20.19.0 || >=22.12.0`
- API running at `http://localhost:8080` (see the Java repo)

## Setup

```bash
bun install
cp .env.example .env
bun run dev
```

The SPA defaults to Vite on `http://localhost:5173`. CORS on the API already allows that origin with credentials.

## Docker

This compose file only serves the built SPA. PostgreSQL, Garage, Mailpit, and Spring still come from `java-spring-catalog`.

```bash
docker compose up --build
```

The image bakes `VITE_API_BASE_URL` and `VITE_PUBLIC_MEDIA_BASE_URL` at build time (defaults match `.env.example`) and runs `vite build` only. The container listens on host `5173` so the API CORS default still matches. Override with `WEB_PORT` if needed, and add that origin to `CORS_ALLOWED_ORIGINS` on the API.

## Environment

Copy `.env.example` to `.env`. Do not commit `.env`. These variables are independent of the backend `.env`.

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Spring origin, e.g. `http://localhost:8080`. JSON calls use `{VITE_API_BASE_URL}/api/v1/...` with `credentials: 'include'`. Mutations send `X-Catalog-Request: 1`. |
| `VITE_PUBLIC_MEDIA_BASE_URL` | Public Garage origin for catalog images when building a URL from an object key. Prefer `imageUrl` from the API when present. |

## Scripts

```bash
bun run dev
bun run test
bun run build
bun run preview
```

UI language is English only. Sessions use the HttpOnly `catalog_session` cookie from the API, not a token in `localStorage`.
