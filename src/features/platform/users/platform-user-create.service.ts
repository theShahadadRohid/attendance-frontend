import { platformApi } from "../../../lib/api";

import type {
  CreatePlatformUserApiResponse,
  CreatePlatformUserPayload,
} from "./platform-user-create.types";

import type { PlatformUser } from "./platform-users.types";

export async function createPlatformUser(
  payload: CreatePlatformUserPayload,
): Promise<PlatformUser> {
  const response = await platformApi.post<CreatePlatformUserApiResponse>(
    "/platform/users",
    payload,
  );

  return response.data.data;
}
