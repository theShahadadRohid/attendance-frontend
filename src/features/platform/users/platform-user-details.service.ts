import { platformApi } from "../../../lib/api";
import type {
  PlatformUserDetailsApiResponse,
  UpdatePlatformUserPayload,
  UpdatePlatformUserStatusPayload,
} from "./platform-user-details.types";
import type { PlatformUser } from "./platform-users.types";

export async function getPlatformUserById(id: string): Promise<PlatformUser> {
  const response = await platformApi.get<PlatformUserDetailsApiResponse>(
    `/platform/users/${id}`,
  );

  return response.data.data;
}

export async function updatePlatformUser(
  id: string,
  payload: UpdatePlatformUserPayload,
): Promise<PlatformUser> {
  const response = await platformApi.patch<PlatformUserDetailsApiResponse>(
    `/platform/users/${id}`,
    payload,
  );

  return response.data.data;
}

export async function updatePlatformUserStatus(
  id: string,
  payload: UpdatePlatformUserStatusPayload,
): Promise<PlatformUser> {
  const response = await platformApi.patch<PlatformUserDetailsApiResponse>(
    `/platform/users/${id}/status`,
    payload,
  );

  return response.data.data;
}
