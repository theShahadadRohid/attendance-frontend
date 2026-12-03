import { adminApi } from "../../../lib/api";

import type {
  AccountProfile,
  UpdateAccountProfileInput,
} from "../types/account.types";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function getMyAccountProfile(): Promise<AccountProfile> {
  const response =
    await adminApi.get<ApiResponse<AccountProfile>>("/account/me");

  return response.data.data;
}

export async function updateMyAccountProfile(
  input: UpdateAccountProfileInput,
): Promise<AccountProfile> {
  const response = await adminApi.patch<ApiResponse<AccountProfile>>(
    "/account/me",
    input,
  );

  return response.data.data;
}
