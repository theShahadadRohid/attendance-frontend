import { employeeApi } from "../../../lib/api";

import type { ApiResponse, Employee } from "../../auth/auth.types";

export interface EmployeeProfileUpdateInput {
  fullName?: string;
  nickname?: string | null;
  officialEmail?: string;
}

interface EmployeeProfileUpdateResponse {
  employee: Pick<
    Employee,
    "id" | "fullName" | "nickname" | "officialEmail" | "profilePhoto"
  >;
}

interface EmployeeProfilePhotoResponse {
  profilePhoto: {
    url: string;
  } | null;
}

export async function updateEmployeeProfile(
  input: EmployeeProfileUpdateInput,
): Promise<EmployeeProfileUpdateResponse["employee"]> {
  const response = await employeeApi.patch<
    ApiResponse<EmployeeProfileUpdateResponse>
  >("/employee/profile", input);

  return response.data.data.employee;
}

export async function uploadEmployeeProfilePhoto(
  file: File,
): Promise<{ url: string }> {
  const formData = new FormData();
  formData.append("photo", file);

  const response = await employeeApi.post<
    ApiResponse<EmployeeProfilePhotoResponse>
  >("/employee/profile/photo", formData, {
    headers: {
      "Content-Type": undefined,
    },
  });

  return response.data.data.profilePhoto!;
}

export async function removeEmployeeProfilePhoto(): Promise<void> {
  await employeeApi.delete<ApiResponse<EmployeeProfilePhotoResponse>>(
    "/employee/profile/photo",
  );
}
