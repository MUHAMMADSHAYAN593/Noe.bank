import { useQuery, useQueryClient } from "@tanstack/react-query";
import { neobankApi } from "@/lib/api";

export const accountsQueryKey = ["accounts"];

export function useAccounts() {
  return useQuery({
    queryKey: accountsQueryKey,
    queryFn: neobankApi.getAccounts,
  });
}

export function useInvalidateAccounts() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: accountsQueryKey });
}

