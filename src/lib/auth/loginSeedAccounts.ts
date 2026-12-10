/** API seeder emails that share `APP_SEED_PASSWORD`. */
export const SEED_USER_EMAILS = [
  'employee@localhost.com',
  'manager@localhost.com',
  'customer@localhost.com',
] as const

export type LoginSeedEnv = {
  adminEmail: string
  adminPassword: string
  seedPassword: string
}

/**
 * Reads seeder env names Vite exposes (`ADMIN_*`, `APP_SEED_PASSWORD`).
 * Falls back to `VITE_` copies of the same keys.
 */
export function readLoginSeedEnv(): LoginSeedEnv {
  return {
    adminEmail: envString(import.meta.env.ADMIN_EMAIL ?? import.meta.env.VITE_ADMIN_EMAIL),
    adminPassword: envString(import.meta.env.ADMIN_PASSWORD ?? import.meta.env.VITE_ADMIN_PASSWORD),
    seedPassword: envString(import.meta.env.APP_SEED_PASSWORD ?? import.meta.env.VITE_APP_SEED_PASSWORD),
  }
}

/** Visible copy for a missing seeder env value. */
export function loginSeedValue(value: string): string {
  return value || 'not set'
}

function envString(value: string | undefined): string {
  return value?.trim() ?? ''
}
