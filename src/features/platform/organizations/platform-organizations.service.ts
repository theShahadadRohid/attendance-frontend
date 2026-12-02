import { platformApi } from "../../../lib/api";

import type {
  PlatformApiResponse,
  PlatformOrganizationsQuery,
  PlatformOrganizationsResponse,
} from "./platform-organizations.types";

export async function getPlatformOrganizations(
  params: PlatformOrganizationsQuery,
): Promise<PlatformOrganizationsResponse> {
  const response = await platformApi.get<
    PlatformApiResponse<PlatformOrganizationsResponse>
  >("/platform/organizations", {
    params,
  });

  return response.data.data;
}
