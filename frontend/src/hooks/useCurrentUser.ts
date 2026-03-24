"use client";

import { useGetUsersQuery } from "~/generated/graphql";

export function useCurrentUser() {
  const { data, loading, error } = useGetUsersQuery({ variables: { limit: 1 } });
  const user = data?.users?.[0] ?? null;
  return { user, userId: user?.id ?? null, loading, error };
}
