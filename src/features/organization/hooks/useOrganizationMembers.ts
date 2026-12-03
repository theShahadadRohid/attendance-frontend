import { useQuery } from "@tanstack/react-query";

import { useAuth } from "../../auth/useAuth";
import { getOrganizationMembers } from "../services/organization-members.service";
import type { OrganizationMembershipFilters } from "../types/organization-member.types";

export const organizationMembersQueryKey = (
  organizationId: string | null,
  filters: OrganizationMembershipFilters,
) => ["organization-members", organizationId, filters] as const;

export function useOrganizationMembers(
  filters: OrganizationMembershipFilters = {},
) {
  const { activeOrganizationId } = useAuth();

  return useQuery({
    queryKey: organizationMembersQueryKey(activeOrganizationId, filters),
    queryFn: () => {
      if (!activeOrganizationId) {
        throw new Error("An active organization is required.");
      }

      return getOrganizationMembers(activeOrganizationId, filters);
    },
    enabled: Boolean(activeOrganizationId),
    placeholderData: (previousData) => previousData,
  });
}
