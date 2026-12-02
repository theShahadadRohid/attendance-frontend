import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  FiGrid,
  FiLayers,
  FiUsers,
  FiLogOut,
  FiMenu,
  FiX,
  FiShield,
} from "react-icons/fi";

import { usePlatformAuth } from "../../features/platform-auth/usePlatformAuth";

const navigation = [
  {
    label: "Dashboard",
    path: "/platform/dashboard",
    icon: FiGrid,
  },
  {
    label: "Organizations",
    path: "/platform/organizations",
    icon: FiLayers,
  },
  {
    label: "Platform Users",
    path: "/platform/users",
    icon: FiUsers,
  },
];

export default function PlatformLayout() {
  const navigate = useNavigate();
  const { platformUser, logout } = usePlatformAuth();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  function closeMobileMenu() {
    setIsMobileMenuOpen(false);
  }

  async function handleLogout() {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();
    } finally {
      navigate("/platform/login", { replace: true });
    }
  }

  const userInitial = platformUser?.fullName?.charAt(0)?.toUpperCase() || "P";

  const userRole = platformUser?.role?.replaceAll("_", " ") || "Platform user";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-slate-950/40 backdrop-blur-[2px] lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={[
          "fixed inset-y-0 left-0 z-50 flex w-[280px] max-w-[85vw] flex-col border-r border-slate-200 bg-white transition-transform duration-300 ease-in-out lg:w-64 lg:translate-x-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-600 text-sm font-bold text-white">
              A
            </div>

            <div>
              <h1 className="text-sm font-bold text-slate-900">Attendance</h1>

              <p className="text-[11px] font-medium text-slate-400">
                Platform Management
              </p>
            </div>
          </div>

          {/* Mobile close button */}
          <button
            type="button"
            onClick={closeMobileMenu}
            aria-label="Close menu"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <FiX size={20} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Platform
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={closeMobileMenu}
                  className={({ isActive }) =>
                    [
                      "flex min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-red-50 text-red-600"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                    ].join(" ")
                  }
                >
                  <Icon size={19} className="shrink-0" />

                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* User account and logout */}
        <div className="shrink-0 border-t border-slate-200 p-4">
          <div className="mb-4 flex min-w-0 items-center gap-3 px-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-sm font-bold text-red-600">
              {userInitial}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                {platformUser?.fullName || "Platform User"}
              </p>

              <p className="truncate text-xs capitalize text-slate-400">
                {userRole}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiLogOut size={18} />

            {isLoggingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            {/* Mobile menu button */}
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={isMobileMenuOpen}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
            >
              <FiMenu size={22} />
            </button>

            <div className="flex min-w-0 items-center gap-2">
              <FiShield
                size={18}
                className="hidden shrink-0 text-red-600 sm:block"
              />

              <p className="truncate text-sm font-semibold text-slate-800">
                Platform Administration
              </p>
            </div>
          </div>

          {/* Account information */}
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <div className="hidden min-w-0 text-right sm:block">
              <p className="max-w-[180px] truncate text-xs font-medium text-slate-700 md:max-w-[240px]">
                {platformUser?.email || ""}
              </p>

              <p className="text-[11px] text-slate-400">Platform account</p>
            </div>

            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-xs font-bold text-slate-600 sm:hidden">
              {userInitial}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="w-full min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
