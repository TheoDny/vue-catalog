# Vercel deployment

Import this repository as a Vite project on the `develop` branch with the
repository root as the project root. Vercel's default Vite build and output
settings use `bun run build` and `dist` for this repository.

The production build leaves `VITE_API_BASE_URL` unset so the app calls
`/api/v1` on its own origin. `vercel.json` proxies `/api/:path*` to the
production Spring API at `https://java-spring-catalog.vercel.app`, then sends
other paths to the SPA entry point. The proxy keeps the session cookie on the
storefront origin; keep the API cookie configured as `Secure` and `SameSite=Lax`.

If the API project receives a different production domain, update the API
rewrite destination in `vercel.json` and redeploy this project.
