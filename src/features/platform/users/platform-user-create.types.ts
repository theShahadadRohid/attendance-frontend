import type { PlatformUser, PlatformUserRole } from "./platform-users.types";

export type PlatformPermission =
  | "platform.dashboard.view"
  | "platform.users.view"
  | "platform.users.create"
  | "platform.users.update"
  | "platform.users.deactivate"
  | "platform.organizations.view"
  | "platform.organizations.create"
  | "platform.organizations.update"
  | "platform.organizations.suspend"
  | "platform.organizations.activate"
  | "platform.subscriptions.view"
  | "platform.subscriptions.manage"
  | "platform.audit_logs.view"
  | "platform.settings.view"
  | "platform.settings.manage";

export type CreatablePlatformRole = Extract<
  PlatformUserRole,
  "platform_admin" | "platform_support"
>;

export interface CreatePlatformUserPayload {
  fullName: string;
  email: string;
  password: string;
  role: CreatablePlatformRole;
  permissions?: PlatformPermission[];
}

export interface CreatePlatformUserApiResponse {
  success: boolean;
  data: PlatformUser;
  message?: string;
}
