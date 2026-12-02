export type PlatformUserRole =
  | "platform_owner"
  | "platform_admin"
  | "platform_support";

export interface PlatformUser {
  _id: string;
  fullName: string;
  email: string;
  role: PlatformUserRole;
  permissions: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PlatformUsersPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PlatformUsersResponse {
  users: PlatformUser[];
  pagination: PlatformUsersPagination;
}

export interface PlatformUsersQuery {
  page: number;
  limit: number;
  search?: string;
  role?: Exclude<PlatformUserRole, "platform_owner">;
}

export interface PlatformUsersApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
