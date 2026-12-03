export type OrganizationMemberType = "admin" | "employee";

export type OrganizationMemberRole =
  | "owner"
  | "admin"
  | "moderator"
  | "employee";

export type OrganizationMembershipStatus = "active" | "inactive";

export interface OrganizationAdminAccount {
  _id: string;
  fullName: string;
  email: string;
  role: "manager";
  isActive: boolean;
}

export interface OrganizationEmployeeAccount {
  _id: string;
  fullName: string;
  employeeCode: string;
  designation: string;
  officialEmail: string;
  phoneNumber: string;
  isActive: boolean;
}

export interface OrganizationMembership {
  _id: string;
  organizationId: string;
  memberType: OrganizationMemberType;
  memberId: string;
  role: OrganizationMemberRole;
  permissions: string[];
  status: OrganizationMembershipStatus;
  createdAt: string;
  updatedAt: string;
  member: OrganizationAdminAccount | OrganizationEmployeeAccount | null;
}

export interface OrganizationMembershipPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface OrganizationMembershipListResponse {
  memberships: OrganizationMembership[];
  pagination: OrganizationMembershipPagination;
}

export interface OrganizationMembershipFilters {
  memberType?: OrganizationMemberType;
  role?: OrganizationMemberRole;
  status?: OrganizationMembershipStatus;
  page?: number;
  limit?: number;
}

export interface CreateAdminMembershipInput {
  memberType: "admin";
  memberId: string;
  role: "admin" | "moderator";
  permissions?: string[];
  status?: OrganizationMembershipStatus;
}

export interface CreateEmployeeMembershipInput {
  memberType: "employee";
  memberId: string;
  status?: OrganizationMembershipStatus;
}

export type CreateOrganizationMembershipInput =
  | CreateAdminMembershipInput
  | CreateEmployeeMembershipInput;

export interface UpdateOrganizationMembershipInput {
  role?: Exclude<OrganizationMemberRole, "owner">;
  permissions?: string[];
  status?: OrganizationMembershipStatus;
}
