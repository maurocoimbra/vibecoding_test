/**
 * REST calls go through Next (`/api/rest/...`), which proxies to the FastAPI
 * `/api/*` routes using the same backend origin as `app/api/graphql/route.ts`
 * (`BACKEND_GRAPHQL_URL` → origin).
 */

/** Path suffix after FastAPI's `/api/` (e.g. `users`, `expenses`). */
export function apiUrl(suffix: string): string {
  const trimmed = suffix.replace(/^\/+/, "").replace(/^api\/?/, "");
  const path = trimmed ? `/${trimmed}` : "";
  return `/api/rest${path}`;
}

export async function apiFetch<T>(
  suffix: string,
  init?: RequestInit,
): Promise<T> {
  const res = await fetch(apiUrl(suffix), {
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
    ...init,
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || res.statusText);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}
