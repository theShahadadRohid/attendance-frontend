export type PlatformRole =
  | "platform_owner"
  | "platform_admin"
  | "platform_support";

export interface AuthenticatedPlatformUser {
  accountType: "platform";
  platformUserId: string;
  role: PlatformRole;
  permissions: string[];
}

export interface PlatformLoginCredentials {
  email: string;
  password: string;
}

export interface PlatformLoginResponse {
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  platformUser: {
    id: string;
    fullName: string;
    email: string;
    role: PlatformRole;
    permissions: string[];
  };
}

export interface PlatformApiResponse<T> {
  success: boolean;
  data: T;
}
