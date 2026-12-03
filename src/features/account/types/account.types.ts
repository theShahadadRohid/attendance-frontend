export interface AccountProfile {
  id: string;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateAccountProfileInput {
  fullName?: string;
  email?: string;
}
