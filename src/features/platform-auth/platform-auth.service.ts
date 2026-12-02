import { platformApi } from "../../lib/api";

import type {
  AuthenticatedPlatformUser,
  PlatformApiResponse,
  PlatformLoginCredentials,
  PlatformLoginResponse,
} from "./platform-auth.types";

const PLATFORM_TOKEN_KEY = "attendance_platform_token";

export interface ChangePlatformPasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export async function loginPlatformUser(
  credentials: PlatformLoginCredentials,
): Promise<PlatformLoginResponse> {
  const response = await platformApi.post<
    PlatformApiResponse<PlatformLoginResponse>
  >("/platform/auth/login", credentials);

  const data = response.data.data;
  localStorage.setItem(PLATFORM_TOKEN_KEY, data.accessToken);
  return data;
}

export async function getCurrentPlatformUser(): Promise<AuthenticatedPlatformUser> {
  const response =
    await platformApi.get<PlatformApiResponse<AuthenticatedPlatformUser>>(
      "/platform/auth/me",
    );

  return response.data.data;
}

export async function changePlatformPassword(
  payload: ChangePlatformPasswordPayload,
): Promise<void> {
  await platformApi.patch("/platform/users/me/password", payload);
}

export async function logoutPlatformUser(): Promise<void> {
  try {
    await platformApi.post("/platform/auth/logout");
  } finally {
    localStorage.removeItem(PLATFORM_TOKEN_KEY);
  }
}

export function getPlatformAccessToken(): string | null {
  return localStorage.getItem(PLATFORM_TOKEN_KEY);
}

export function clearPlatformAccessToken(): void {
  localStorage.removeItem(PLATFORM_TOKEN_KEY);
}
