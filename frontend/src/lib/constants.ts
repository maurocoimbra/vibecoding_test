/**
 * Must match `DEFAULT_USER_ID` in backend `src/app/constants.py`.
 * Override locally with `NEXT_PUBLIC_DEFAULT_USER_ID` in `.env.local` if needed.
 */
export const DEFAULT_USER_ID =
  process.env.NEXT_PUBLIC_DEFAULT_USER_ID ??
  "a0000000-0000-4000-8000-000000000001";
