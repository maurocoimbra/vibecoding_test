/** Must match backend `database/seed.py` UUIDs */
export const SEED_USER_ID = "00000000-0000-4000-8000-000000000001";
export const SEED_MANAGER_ID = "00000000-0000-4000-8000-000000000002";

export function defaultUserId(): string {
  return process.env.NEXT_PUBLIC_DEFAULT_USER_ID ?? SEED_USER_ID;
}

export function defaultManagerId(): string {
  return process.env.NEXT_PUBLIC_DEFAULT_MANAGER_ID ?? SEED_MANAGER_ID;
}
