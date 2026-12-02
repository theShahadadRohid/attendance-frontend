import { platformApi } from "../../../lib/api";

import type {
  PlatformApiResponse,
  PlatformOrganization,
} from "./platform-organizations.types";

export interface UpdatePlatformOrganizationPayload {
  name?: string;
  slug?: string;
  settings?: {
    timezone?: string;
    currency?: string;
    officeLocation?: {
      latitude: number;
      longitude: number;
    };
    officeRadiusMeters?: number;
  };
}

export async function getPlatformOrganizationById(
  id: string,
): Promise<PlatformOrganization> {
  const response = await platformApi.get<
    PlatformApiResponse<PlatformOrganization>
  >(`/platform/organizations/${id}`);

  return response.data.data;
}

export async function updatePlatformOrganization(
  id: string,
  payload: UpdatePlatformOrganizationPayload,
): Promise<PlatformOrganization> {
  const response = await platformApi.patch<
    PlatformApiResponse<PlatformOrganization>
  >(`/platform/organizations/${id}`, payload);

  return response.data.data;
}

export async function updatePlatformOrganizationStatus(
  id: string,
  status: "active" | "suspended" | "cancelled",
): Promise<PlatformOrganization> {
  const response = await platformApi.patch<
    PlatformApiResponse<PlatformOrganization>
  >(`/platform/organizations/${id}`, { status });

  return response.data.data;
}
