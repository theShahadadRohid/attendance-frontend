import { useCallback, useEffect, useState, type ReactNode } from "react";

import {
  clearPlatformAccessToken,
  getCurrentPlatformUser,
  getPlatformAccessToken,
  loginPlatformUser,
  logoutPlatformUser,
} from "./platform-auth.service";

import { PlatformAuthContext } from "./platform-auth.context";

import type { PlatformLoginCredentials } from "./platform-auth.types";

import type { PlatformUserSession } from "./platform-auth.context";

interface PlatformAuthProviderProps {
  children: ReactNode;
}

export function PlatformAuthProvider({ children }: PlatformAuthProviderProps) {
  const [platformUser, setPlatformUser] = useState<PlatformUserSession | null>(
    null,
  );

  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function initializePlatformAuth() {
      const token = getPlatformAccessToken();

      if (!token) {
        if (isMounted) {
          setIsInitializing(false);
        }
        return;
      }

      try {
        const user = await getCurrentPlatformUser();

        if (isMounted) {
          setPlatformUser(user);
        }
      } catch {
        clearPlatformAccessToken();

        if (isMounted) {
          setPlatformUser(null);
        }
      } finally {
        if (isMounted) {
          setIsInitializing(false);
        }
      }
    }

    void initializePlatformAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  const login = useCallback(async (credentials: PlatformLoginCredentials) => {
    const response = await loginPlatformUser(credentials);

    setPlatformUser({
      accountType: "platform",
      platformUserId: response.platformUser.id,
      role: response.platformUser.role,
      permissions: response.platformUser.permissions,
      fullName: response.platformUser.fullName,
      email: response.platformUser.email,
    });
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutPlatformUser();
    } finally {
      setPlatformUser(null);
    }
  }, []);

  return (
    <PlatformAuthContext.Provider
      value={{
        platformUser,
        isInitializing,
        login,
        logout,
      }}
    >
      {children}
    </PlatformAuthContext.Provider>
  );
}
