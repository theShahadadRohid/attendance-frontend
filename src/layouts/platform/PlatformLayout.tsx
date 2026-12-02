import { NavLink, Outlet, useNavigate } from "react-router-dom";

import { usePlatformAuth } from "../../features/platform-auth/usePlatformAuth";

const navigation = [
  {
    label: "Dashboard",
    path: "/platform/dashboard",
    icon: "▦",
  },
  {
    label: "Organizations",
    path: "/platform/organizations",
    icon: "▣",
  },
  {
    label: "Platform Users",
    path: "/platform/users",
    icon: "♙",
  },
];

export default function PlatformLayout() {
  const navigate = useNavigate();
  const { platformUser, logout } = usePlatformAuth();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate("/platform/login", { replace: true });
    }
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-600 text-sm font-bold text-white">
            A
          </div>

          <div>
            <h1 className="text-sm font-bold text-slate-900">Attendance</h1>
            <p className="text-[11px] font-medium text-slate-400">
              Platform Management
            </p>
          </div>
        </div>

        <div className="px-4 py-6">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Platform
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  [
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition",
                    isActive
                      ? "bg-red-50 text-red-600"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
                  ].join(" ")
                }
              >
                <span className="w-5 text-center text-base">{item.icon}</span>

                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="mt-auto border-t border-slate-200 p-4">
          <div className="mb-4 flex items-center gap-3 px-2">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600">
              {platformUser?.fullName?.charAt(0)?.toUpperCase() || "P"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-slate-800">
                {platformUser?.fullName || "Platform User"}
              </p>

              <p className="truncate text-xs capitalize text-slate-400">
                {platformUser?.role?.replaceAll("_", " ")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-red-50 hover:text-red-600"
          >
            <span className="w-5 text-center">↪</span>
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="ml-64 flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-8">
          <div>
            <p className="text-sm font-semibold text-slate-800">
              Platform Administration
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-medium text-slate-700">
              {platformUser?.email}
            </p>
            <p className="text-[11px] text-slate-400">Platform account</p>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
