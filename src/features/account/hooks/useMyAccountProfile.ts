import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../auth/useAuth";

import {
  getMyAccountProfile,
  updateMyAccountProfile,
} from "../services/account.service";

import type { UpdateAccountProfileInput } from "../types/account.types";

export const myAccountProfileQueryKey = ["my-account-profile"] as const;

export function useMyAccountProfile() {
  const { admin } = useAuth();

  return useQuery({
    queryKey: myAccountProfileQueryKey,
    queryFn: getMyAccountProfile,
    enabled: Boolean(admin),
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateMyAccountProfile() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: (input: UpdateAccountProfileInput) =>
      updateMyAccountProfile(input),

    onSuccess: async (updatedProfile) => {
      queryClient.setQueryData(myAccountProfileQueryKey, updatedProfile);

      await queryClient.invalidateQueries({
        queryKey: myAccountProfileQueryKey,
      });
    },
  });

  return {
    updateProfile: mutation.mutateAsync,
    isUpdating: mutation.isPending,
    updateError: mutation.error,
    resetUpdateError: mutation.reset,
  };
}
