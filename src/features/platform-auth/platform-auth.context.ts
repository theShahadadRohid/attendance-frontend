import { createContext } from "react";

import type {
  AuthenticatedPlatformUser,
  PlatformLoginCredentials,
} from "./platform-auth.types";

export type PlatformUserSession = AuthenticatedPlatformUser & {
  fullName?: string;
  email?: string;
};

export interface PlatformAuthContextValue {
  platformUser: PlatformUserSession | null;
  isInitializing: boolean;
  login: (credentials: PlatformLoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
}

export const PlatformAuthContext = createContext<
  PlatformAuthContextValue | undefined
>(undefined);
