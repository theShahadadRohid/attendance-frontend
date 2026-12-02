import { platformApi } from "../../../lib/api";

import type {
  PlatformUsersApiResponse,
  PlatformUsersQuery,
  PlatformUsersResponse,
} from "./platform-users.types";

export async function getPlatformUsers(
  params: PlatformUsersQuery,
): Promise<PlatformUsersResponse> {
  const response = await platformApi.get<
    PlatformUsersApiResponse<PlatformUsersResponse>
  >("/platform/users", {
    params,
  });

  return response.data.data;
}
