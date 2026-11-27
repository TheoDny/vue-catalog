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
