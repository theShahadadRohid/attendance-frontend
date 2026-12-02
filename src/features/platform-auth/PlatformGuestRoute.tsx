import { Navigate, Outlet } from "react-router-dom";

import { usePlatformAuth } from "./usePlatformAuth";

export function PlatformGuestRoute() {
  const { platformUser, isInitializing } = usePlatformAuth();

  if (isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-red-600" />
      </div>
    );
  }

  if (platformUser) {
    return <Navigate to="/platform/dashboard" replace />;
  }

  return <Outlet />;
}
