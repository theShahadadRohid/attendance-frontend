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

export type EditablePlatformRole = Extract<
  PlatformUserRole,
  "platform_admin" | "platform_support"
>;

export interface UpdatePlatformUserPayload {
  fullName?: string;
  email?: string;
  role?: EditablePlatformRole;
  permissions?: PlatformPermission[];
}

export interface UpdatePlatformUserStatusPayload {
  isActive: boolean;
}

export interface PlatformUserDetailsApiResponse {
  success: boolean;
  data: PlatformUser;
  message?: string;
}
