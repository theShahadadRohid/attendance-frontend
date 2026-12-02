export type OrganizationStatus = "active" | "suspended" | "cancelled";

export interface PlatformOrganization {
  _id: string;
  name: string;
  slug: string;
  status: OrganizationStatus;
  ownerAdminId: string;
  subscriptionId: string | null;
  settings: {
    timezone: string;
    currency: string;
    officeLocation?: {
      latitude: number;
      longitude: number;
    };
    officeRadiusMeters: number;
  };
  createdAt: string;
  updatedAt: string;
}

export interface PlatformOrganizationsPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PlatformOrganizationsResponse {
  organizations: PlatformOrganization[];
  pagination: PlatformOrganizationsPagination;
}

export interface PlatformOrganizationsQuery {
  page: number;
  limit: number;
  search?: string;
  status?: OrganizationStatus;
}

export interface PlatformApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
