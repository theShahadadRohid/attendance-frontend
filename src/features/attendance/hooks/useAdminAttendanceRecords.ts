import { useQuery } from "@tanstack/react-query";

import { adminApi, organizationApiPath } from "../../../lib/api";

import type {
  ApiResponse,
  AttendanceRecordsData,
} from "../types/attendance.types";

interface UseAdminAttendanceRecordsOptions {
  organizationId: string | null;
  date: string;
  status: string;
  search: string;
  page: number;
}

export function useAdminAttendanceRecords({
  organizationId,
  date,
  status,
  search,
  page,
}: UseAdminAttendanceRecordsOptions) {
  return useQuery({
    queryKey: ["admin-attendance", organizationId, date, status, search, page],
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) {
        throw new Error("No active organization selected.");
      }

      const response = await adminApi.get<ApiResponse<AttendanceRecordsData>>(
        organizationApiPath(organizationId, "attendance/records"),
        {
          params: {
            date,
            ...(status && { status }),
            ...(search.trim() && { search: search.trim() }),
            page,
            limit: 20,
          },
        },
      );

      return response.data.data;
    },
  });
}
