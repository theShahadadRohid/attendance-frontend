import { platformApi } from "../../../lib/api";

import type {
  CreateOrganizationApiResponse,
  CreatePlatformOrganizationPayload,
  CreatedPlatformOrganization,
} from "./platform-organization-create.types";

export async function createPlatformOrganization(
  payload: CreatePlatformOrganizationPayload,
): Promise<CreatedPlatformOrganization> {
  const response = await platformApi.post<CreateOrganizationApiResponse>(
    "/platform/organizations",
    payload,
  );

  return response.data.data;
}
