export interface AdminLoginInput {
  email: string;
  password: string;
}

export interface EmployeeLoginInput {
  phoneNumber: string;
  password: string;
}

export interface AuthTokenResponse {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
}

export interface Admin {
  id: string;
  fullName: string;
  email: string;
  role: string;
}

export type OrganizationRole = "owner" | "admin" | "moderator";

export interface AdminOrganizationContext {
  id: string;
  name: string;
  slug: string;
  role: OrganizationRole;
  permissions: string[];
}

export interface HomeLocation {
  latitude: number;
  longitude: number;
}

export interface EmployeeAttendanceLocation extends HomeLocation {
  radiusMeters: number;
  label: "office" | "approved home location";
}

export type EmploymentType = "office" | "remote";

export interface EmployeeProfilePhoto {
  url: string;
}

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  nickname?: string | null;
  designation: string;
  phoneNumber: string;
  officialEmail: string;
  profilePhoto?: EmployeeProfilePhoto | null;
  attendanceLocation?: EmployeeAttendanceLocation | null;
  employmentType: EmploymentType;
  homeLocation?: HomeLocation;
  mustChangePassword: boolean;
  department?: string;
}

export interface AdminLoginResponse extends AuthTokenResponse {
  admin: Admin;
  organizations: AdminOrganizationContext[];
  activeOrganizationId: string | null;
}

export interface EmployeeLoginResponse extends AuthTokenResponse {
  employee: Employee;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type AdminSession = Pick<Admin, "id" | "role"> &
  Partial<Pick<Admin, "fullName" | "email">> & {
    organizations: AdminOrganizationContext[];
    activeOrganizationId: string | null;
  };

export type EmployeeSession = Employee;
