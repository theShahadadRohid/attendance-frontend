import { platformApi } from "../../../lib/api";

import type { PlatformDashboardData } from "./platform-dashboard.types";

interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export async function getPlatformDashboard(): Promise<PlatformDashboardData> {
  const response = await platformApi.get<ApiResponse<PlatformDashboardData>>(
    "/platform/dashboard",
  );

  return response.data.data;
}
