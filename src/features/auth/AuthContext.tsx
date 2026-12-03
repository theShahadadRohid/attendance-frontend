import { useCallback, useEffect, useState, type ReactNode } from "react";

import { adminApi, employeeApi } from "../../lib/api";

import {
  loginAdmin as loginAdminRequest,
  loginEmployee as loginEmployeeRequest,
  logoutAdmin as logoutAdminRequest,
  logoutEmployee as logoutEmployeeRequest,
  getAdminToken,
  getEmployeeToken,
} from "./auth.service";

import { AuthContext } from "./auth.context";

import type {
  AdminLoginInput,
  EmployeeLoginInput,
  ApiResponse,
  AdminSession,
  EmployeeSession,
} from "./auth.types";

const ADMIN_ORGANIZATION_KEY = "attendance_active_organization_id";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [admin, setAdmin] = useState<AdminSession | null>(null);
  const [employee, setEmployee] = useState<EmployeeSession | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function restoreSessions() {
      const adminToken = getAdminToken();
      const employeeToken = getEmployeeToken();

      const tasks: Promise<void>[] = [];

      if (adminToken) {
        tasks.push(
          adminApi
            .get<ApiResponse<AdminSession>>("/auth/me")
            .then(({ data }) => {
              if (cancelled) return;

              const session = data.data;

              const savedOrganizationId = localStorage.getItem(
                ADMIN_ORGANIZATION_KEY,
              );

              const savedOrganizationIsValid =
                savedOrganizationId !== null &&
                session.organizations.some(
                  (organization) => organization.id === savedOrganizationId,
                );

              const activeOrganizationId =
                session.activeOrganizationId ??
                (savedOrganizationIsValid ? savedOrganizationId : null);

              if (activeOrganizationId) {
                localStorage.setItem(
                  ADMIN_ORGANIZATION_KEY,
                  activeOrganizationId,
                );
              } else {
                localStorage.removeItem(ADMIN_ORGANIZATION_KEY);
              }

              setAdmin({
                ...session,
                activeOrganizationId,
              });
            })
            .catch(() => {
              if (cancelled) return;

              logoutAdminRequest();
              localStorage.removeItem(ADMIN_ORGANIZATION_KEY);
            }),
        );
      }

      if (employeeToken) {
        tasks.push(
          employeeApi
            .get<ApiResponse<EmployeeSession>>("/auth/employee/me")
            .then(({ data }) => {
              if (!cancelled) {
                setEmployee(data.data);
              }
            })
            .catch(() => {
              if (!cancelled) {
                logoutEmployeeRequest();
              }
            }),
        );
      }

      await Promise.all(tasks);

      if (!cancelled) {
        setIsInitializing(false);
      }
    }

    void restoreSessions();

    return () => {
      cancelled = true;
    };
  }, []);

  const loginAdmin = useCallback(async (input: AdminLoginInput) => {
    const result = await loginAdminRequest(input);

    logoutEmployeeRequest();
    setEmployee(null);

    const activeOrganizationId = result.activeOrganizationId;

    if (activeOrganizationId) {
      localStorage.setItem(ADMIN_ORGANIZATION_KEY, activeOrganizationId);
    } else {
      localStorage.removeItem(ADMIN_ORGANIZATION_KEY);
    }

    setAdmin({
      ...result.admin,
      organizations: result.organizations,
      activeOrganizationId,
    });
  }, []);

  const loginEmployee = useCallback(async (input: EmployeeLoginInput) => {
    const result = await loginEmployeeRequest(input);

    logoutAdminRequest();
    localStorage.removeItem(ADMIN_ORGANIZATION_KEY);

    setEmployee(result.employee);
    setAdmin(null);
  }, []);

  const updateEmployee = useCallback((updates: Partial<EmployeeSession>) => {
    setEmployee((currentEmployee) => {
      if (!currentEmployee) return currentEmployee;

      return {
        ...currentEmployee,
        ...updates,
      };
    });
  }, []);

  const selectOrganization = useCallback((organizationId: string) => {
    setAdmin((currentAdmin) => {
      if (!currentAdmin) return currentAdmin;

      const hasAccess = currentAdmin.organizations.some(
        (organization) => organization.id === organizationId,
      );

      if (!hasAccess) return currentAdmin;

      localStorage.setItem(ADMIN_ORGANIZATION_KEY, organizationId);

      return {
        ...currentAdmin,
        activeOrganizationId: organizationId,
      };
    });
  }, []);

  const logoutAdmin = useCallback(() => {
    logoutAdminRequest();
    localStorage.removeItem(ADMIN_ORGANIZATION_KEY);
    setAdmin(null);
  }, []);

  const logoutEmployee = useCallback(() => {
    logoutEmployeeRequest();
    setEmployee(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        employee,
        activeOrganizationId: admin?.activeOrganizationId ?? null,
        isInitializing,
        loginAdmin,
        loginEmployee,
        updateEmployee,
        selectOrganization,
        logoutAdmin,
        logoutEmployee,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
