import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../../features/auth/useAuth";
import { useMyAccountProfile } from "../../features/account/hooks/useMyAccountProfile";
import leadLogo from "../../assets/lead.png";

import { LuCalendarDays, LuLayoutDashboard, LuMapPin } from "react-icons/lu";

import { FaRegUser, FaUsers } from "react-icons/fa6";

import { BiChevronRight, BiLogOut, BiMenu, BiX } from "react-icons/bi";

import { TbCalendarClock, TbEyeCog } from "react-icons/tb";

const navigation = [
  {
    label: "Overview",
    items: [
      {
        name: "Dashboard",
        path: "/admin/dashboard",
        icon: LuLayoutDashboard,
        permission: "organization.dashboard.view",
      },
    ],
  },
  {
    label: "Management",
    items: [
      {
        name: "Employees",
        path: "/admin/employees",
        icon: FaRegUser,
        permission: "employees.view",
      },
      {
        name: "Members",
        path: "/admin/members",
        icon: FaUsers,
        permission: "organization.members.view",
      },
      {
        name: "Locations",
        path: "/admin/locations",
        icon: LuMapPin,
        permission: "organization.settings.view",
      },
      {
        name: "Attendance",
        path: "/admin/attendance",
        icon: TbCalendarClock,
        permission: "attendance.view",
      },
      {
        name: "Attendance Reviews",
        path: "/admin/attendance/reviews",
        icon: TbEyeCog,
        permission: "attendance.review",
      },
    ],
  },
  {
    label: "Configuration",
    items: [
      {
        name: "Schedule & Holidays",
        path: "/admin/schedule",
        icon: LuCalendarDays,
        permission: "schedules.view",
      },
    ],
  },
];

function formatRole(role?: string) {
  if (!role) return "Admin";

  const labels: Record<string, string> = {
    owner: "Owner",
    admin: "Admin",
    moderator: "Manager",
  };

  return labels[role] ?? role.replaceAll("_", " ");
}

export default function AdminLayout() {
  const { admin, logoutAdmin, activeOrganizationId, selectOrganization } =
    useAuth();

  const { data: accountProfile } = useMyAccountProfile();

  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAccountPage = location.pathname === "/admin/account";

  const activeOrganization =
    admin?.organizations.find(
      (organization) => organization.id === activeOrganizationId,
    ) ?? null;

  const isOwnerOrAdmin =
    activeOrganization?.role === "owner" ||
    activeOrganization?.role === "admin";

  function hasPermission(permission?: string) {
    if (!activeOrganization) return false;

    if (isOwnerOrAdmin) return true;

    if (!permission) return false;

    return activeOrganization.permissions.includes(permission);
  }

  const visibleNavigation = navigation
    .map((section) => ({
      ...section,
      items: section.items.filter((item) => hasPermission(item.permission)),
    }))
    .filter((section) => section.items.length > 0);

  function handleLogout() {
    logoutAdmin();
    setMobileMenuOpen(false);
    navigate("/admin/login", { replace: true });
  }

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  function handleOrganizationChange(
    event: React.ChangeEvent<HTMLSelectElement>,
  ) {
    const organizationId = event.target.value;

    if (!organizationId) return;

    selectOrganization(organizationId);
    closeMobileMenu();
    navigate("/admin/dashboard", { replace: true });
  }

  const displayedName =
    accountProfile?.fullName || admin?.fullName || "Administrator";

  const adminInitial = displayedName.trim().charAt(0).toUpperCase() || "A";

  const sidebarContent = (
    <>
      <div className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl">
          <img src={leadLogo} alt="" />
        </div>

        <div className="min-w-0">
          <h1 className="text-[15px] font-bold tracking-tight text-white">
            Lead Bangladesh
          </h1>

          <p className="mt-0.5 text-[11px] font-medium text-slate-400">
            Management System
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-6">
        {activeOrganization ? (
          visibleNavigation.map((section) => (
            <div key={section.label} className="mb-7 last:mb-0">
              <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
                {section.label}
              </p>

              <nav className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={
                        item.path === "/admin/attendance" ||
                        item.path === "/admin/locations"
                      }
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        [
                          "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors duration-150",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F40026] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030708]",
                          isActive
                            ? "bg-[#F40026] text-white"
                            : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                        ].join(" ")
                      }
                    >
                      <Icon size={18} className="shrink-0" strokeWidth={1.8} />

                      <span className="min-w-0 flex-1">{item.name}</span>

                      <BiChevronRight
                        size={16}
                        className="shrink-0 opacity-0 transition group-hover:opacity-60"
                      />
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          ))
        ) : (
          <p className="px-3 text-xs leading-6 text-slate-500">
            Select an organization to access its workspace.
          </p>
        )}

        <div className="mb-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">
            Personal
          </p>

          <nav className="space-y-1">
            <NavLink
              to="/admin/account"
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                [
                  "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium transition-colors duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F40026] focus-visible:ring-offset-2 focus-visible:ring-offset-[#030708]",
                  isActive
                    ? "bg-[#F40026] text-white"
                    : "text-slate-400 hover:bg-white/[0.06] hover:text-white",
                ].join(" ")
              }
            >
              <FaRegUser size={18} className="shrink-0" />

              <span className="min-w-0 flex-1">My Account</span>

              <BiChevronRight
                size={16}
                className="shrink-0 opacity-0 transition group-hover:opacity-60"
              />
            </NavLink>
          </nav>
        </div>
      </div>

      <div className="shrink-0 border-t border-white/10 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F40026]"
        >
          <BiLogOut size={19} />
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#F7F7F8] text-[#030708]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#030708] lg:flex">
        {sidebarContent}
      </aside>

      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Close navigation overlay"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/60"
          />

          <aside
            id="admin-mobile-navigation"
            className="relative flex h-full w-[min(288px,85vw)] flex-col bg-[#030708] shadow-2xl"
          >
            <button
              type="button"
              onClick={closeMobileMenu}
              aria-label="Close menu"
              className="absolute right-3 top-5 z-10 rounded-lg p-2 text-slate-400 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F40026]"
            >
              <BiX size={21} />
            </button>

            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-20 flex min-h-[72px] items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              aria-expanded={mobileMenuOpen}
              aria-controls="admin-mobile-navigation"
              className="rounded-lg p-2 text-[#030708] transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F40026] lg:hidden"
            >
              <BiMenu size={22} />
            </button>

            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-[#030708]">
                {activeOrganization?.name ?? "Organization Workspace"}
              </p>

              <p className="mt-0.5 hidden text-xs text-slate-500 sm:block">
                Attendance Management System
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            {admin?.organizations && admin.organizations.length > 0 && (
              <select
                aria-label="Select organization"
                value={activeOrganizationId ?? ""}
                onChange={handleOrganizationChange}
                className="max-w-[150px] rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-[#F40026] focus:ring-2 focus:ring-[#F40026]/10 sm:max-w-[220px] sm:px-3 sm:text-sm"
              >
                {!activeOrganizationId && (
                  <option value="" disabled>
                    Select organization
                  </option>
                )}

                {admin.organizations.map((organization) => (
                  <option key={organization.id} value={organization.id}>
                    {organization.name}
                  </option>
                ))}
              </select>
            )}

            <div className="hidden text-right sm:block">
              <p className="text-[13px] font-semibold text-[#030708]">
                {displayedName}
              </p>

              <p className="mt-0.5 text-[11px] capitalize text-slate-500">
                {formatRole(activeOrganization?.role)}
              </p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#030708] text-sm font-bold uppercase text-white ring-2 ring-slate-100">
              {adminInitial}
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-72px)] w-full p-4 sm:p-6 lg:p-8">
          {!activeOrganization && !isAccountPage ? (
            <div className="mx-auto mt-12 max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <h2 className="text-lg font-bold text-[#030708]">
                Select an organization
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Choose an organization from the selector above to open its
                workspace and manage its attendance.
              </p>
            </div>
          ) : (
            <Outlet />
          )}
        </main>
      </div>
    </div>
  );
}
