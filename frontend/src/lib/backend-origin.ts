/**
 * Same host as GraphQL (`BACKEND_GRAPHQL_URL` in `app/api/graphql/route.ts`).
 */
export function getBackendOrigin(): string {
  const graphqlUrl =
    process.env.BACKEND_GRAPHQL_URL ?? "http://localhost:8000/graphql";
  try {
    return new URL(graphqlUrl).origin;
  } catch {
    return "http://localhost:8000";
  }
}
