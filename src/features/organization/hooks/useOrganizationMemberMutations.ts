import { useMutation, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../auth/useAuth";
import {
  createOrganizationMember,
  updateOrganizationMember,
} from "../services/organization-members.service";
import { organizationMembersQueryKey } from "./useOrganizationMembers";
import type {
  CreateOrganizationMembershipInput,
  OrganizationMembershipFilters,
  UpdateOrganizationMembershipInput,
} from "../types/organization-member.types";

export function useOrganizationMemberMutations(
  filters: OrganizationMembershipFilters = {},
) {
  const queryClient = useQueryClient();
  const { activeOrganizationId } = useAuth();

  const invalidateMembers = async () => {
    if (!activeOrganizationId) return;

    await queryClient.invalidateQueries({
      queryKey: organizationMembersQueryKey(activeOrganizationId, filters),
    });

    await queryClient.invalidateQueries({
      queryKey: ["organization-members", activeOrganizationId],
    });
  };

  const createMutation = useMutation({
    mutationFn: (input: CreateOrganizationMembershipInput) => {
      if (!activeOrganizationId) {
        throw new Error("An active organization is required.");
      }

      return createOrganizationMember(activeOrganizationId, input);
    },
    onSuccess: invalidateMembers,
  });

  const updateMutation = useMutation({
    mutationFn: ({
      membershipId,
      input,
    }: {
      membershipId: string;
      input: UpdateOrganizationMembershipInput;
    }) => {
      if (!activeOrganizationId) {
        throw new Error("An active organization is required.");
      }

      return updateOrganizationMember(
        activeOrganizationId,
        membershipId,
        input,
      );
    },
    onSuccess: invalidateMembers,
  });

  return {
    createMember: createMutation.mutateAsync,
    updateMember: updateMutation.mutateAsync,

    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,

    createError: createMutation.error,
    updateError: updateMutation.error,

    resetCreateError: createMutation.reset,
    resetUpdateError: updateMutation.reset,
  };
}
