import { adminApi, organizationApiPath } from "../../../lib/api";

import type {
  CreateOrganizationMembershipInput,
  OrganizationMembership,
  OrganizationMembershipFilters,
  OrganizationMembershipListResponse,
  UpdateOrganizationMembershipInput,
} from "../types/organization-member.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function getOrganizationMembers(
  organizationId: string,
  filters: OrganizationMembershipFilters = {},
): Promise<OrganizationMembershipListResponse> {
  const response = await adminApi.get<
    ApiResponse<OrganizationMembershipListResponse>
  >(organizationApiPath(organizationId, "/members"), {
    params: filters,
  });

  return response.data.data;
}

export async function createOrganizationMember(
  organizationId: string,
  input: CreateOrganizationMembershipInput,
): Promise<OrganizationMembership> {
  const response = await adminApi.post<
    ApiResponse<{ membership: OrganizationMembership }>
  >(organizationApiPath(organizationId, "/members"), input);

  return response.data.data.membership;
}

export async function updateOrganizationMember(
  organizationId: string,
  membershipId: string,
  input: UpdateOrganizationMembershipInput,
): Promise<OrganizationMembership> {
  const response = await adminApi.patch<
    ApiResponse<{ membership: OrganizationMembership }>
  >(
    organizationApiPath(
      organizationId,
      `/members/${encodeURIComponent(membershipId)}`,
    ),
    input,
  );

  return response.data.data.membership;
}
