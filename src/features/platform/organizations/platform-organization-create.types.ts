export interface CreatePlatformOrganizationPayload {
  name: string;
  slug: string;
  initialAdmin: {
    fullName: string;
    email: string;
    password: string;
    confirmPassword: string;
  };
  settings: {
    timezone: string;
    currency: string;
    officeRadiusMeters: number;
  };
}

export interface CreatedPlatformOrganization {
  _id: string;
  name: string;
  slug: string;
  status: "active" | "suspended" | "cancelled";
  createdAt: string;
}

export interface CreateOrganizationApiResponse {
  success: boolean;
  data: CreatedPlatformOrganization;
  message?: string;
}
