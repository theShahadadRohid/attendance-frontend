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

export interface HomeLocation {
  latitude: number;
  longitude: number;
}

export type EmploymentType = "office" | "remote";

export interface Employee {
  id: string;
  employeeCode: string;
  fullName: string;
  designation: string;
  phoneNumber: string;
  officialEmail: string;
  employmentType: EmploymentType;
  homeLocation?: HomeLocation;
  mustChangePassword: boolean;
  department?: string;
}

export interface AdminLoginResponse extends AuthTokenResponse {
  admin: Admin;
}

export interface EmployeeLoginResponse extends AuthTokenResponse {
  employee: Employee;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export type AdminSession = Pick<Admin, "id" | "role"> &
  Partial<Pick<Admin, "fullName" | "email">>;

export type EmployeeSession = Employee;
