import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

if (!API_BASE_URL) {
  throw new Error("VITE_API_BASE_URL is not configured.");
}

function createApiClient(tokenKey: string) {
  const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
      "Content-Type": "application/json",
    },
  });

  api.interceptors.request.use((config) => {
    const token = localStorage.getItem(tokenKey);

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  });

  return api;
}

// Organization admin authentication
export const adminApi = createApiClient("attendance_admin_token");

// Employee authentication
export const employeeApi = createApiClient("attendance_employee_token");

// Platform owner, admin and support authentication
export const platformApi = createApiClient("attendance_platform_token");

/**
 * Builds an organization-scoped API path.
 *
 * Example:
 * organizationApiPath("organizationId", "/employees")
 * => "/organizations/organizationId/employees"
 */
export function organizationApiPath(
  organizationId: string,
  path: string,
): string {
  if (!organizationId.trim()) {
    throw new Error("An active organization is required.");
  }

  const normalizedPath = path.replace(/^\/+/, "");

  if (!normalizedPath) {
    throw new Error("An organization API path is required.");
  }

  return `/organizations/${encodeURIComponent(organizationId)}/${normalizedPath}`;
}
