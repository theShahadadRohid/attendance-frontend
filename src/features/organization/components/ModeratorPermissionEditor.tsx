const PERMISSION_GROUPS = [
  {
    title: "Organization",
    permissions: [
      {
        value: "organization.dashboard.view",
        label: "View organization dashboard",
      },
      {
        value: "organization.members.view",
        label: "View organization members",
      },
      {
        value: "organization.members.manage",
        label: "Manage organization members",
      },
    ],
  },
  {
    title: "Employees",
    permissions: [
      { value: "employees.view", label: "View employees" },
      { value: "employees.create", label: "Create employees" },
      { value: "employees.update", label: "Update employees" },
      { value: "employees.deactivate", label: "Deactivate employees" },
    ],
  },
  {
    title: "Attendance",
    permissions: [
      { value: "attendance.view", label: "View attendance" },
      { value: "attendance.manage", label: "Manage attendance" },
      { value: "attendance.review", label: "Review attendance" },
      { value: "attendance.correct", label: "Correct attendance records" },
    ],
  },
  {
    title: "Schedules",
    permissions: [
      { value: "schedules.view", label: "View schedules" },
      { value: "schedules.manage", label: "Manage schedules" },
    ],
  },
  {
    title: "Departments",
    permissions: [
      { value: "departments.view", label: "View departments" },
      { value: "departments.manage", label: "Manage departments" },
    ],
  },
  {
    title: "Organization Settings",
    permissions: [
      {
        value: "organization.settings.view",
        label: "View organization settings",
      },
      {
        value: "organization.settings.manage",
        label: "Manage organization settings",
      },
    ],
  },
  {
    title: "Reports",
    permissions: [
      { value: "reports.view", label: "View reports" },
      { value: "reports.export", label: "Export reports" },
    ],
  },
] as const;

interface ModeratorPermissionEditorProps {
  permissions: string[];
  onChange: (permissions: string[]) => void;
  disabled?: boolean;
}

export default function ModeratorPermissionEditor({
  permissions,
  onChange,
  disabled = false,
}: ModeratorPermissionEditorProps) {
  function togglePermission(permission: string) {
    if (disabled) return;

    const nextPermissions = permissions.includes(permission)
      ? permissions.filter((item) => item !== permission)
      : [...permissions, permission];

    onChange(nextPermissions);
  }

  function selectAll() {
    if (disabled) return;

    onChange(
      PERMISSION_GROUPS.flatMap((group) =>
        group.permissions.map((permission) => permission.value),
      ),
    );
  }

  function clearAll() {
    if (disabled) return;
    onChange([]);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-[#030708]">
            Moderator Permissions
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Choose what this moderator can access and manage.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold">
          <button
            type="button"
            disabled={disabled}
            onClick={selectAll}
            className="text-[#F40026] transition hover:text-red-700 disabled:opacity-50"
          >
            Select all
          </button>
          <button
            type="button"
            disabled={disabled}
            onClick={clearAll}
            className="text-slate-500 transition hover:text-slate-800 disabled:opacity-50"
          >
            Clear all
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {PERMISSION_GROUPS.map((group) => (
          <section
            key={group.title}
            className="rounded-lg border border-slate-200 p-4"
          >
            <h4 className="mb-3 text-sm font-semibold text-[#030708]">
              {group.title}
            </h4>

            <div className="space-y-3">
              {group.permissions.map((permission) => (
                <label
                  key={permission.value}
                  className={`flex items-start gap-2.5 text-sm ${
                    disabled
                      ? "cursor-not-allowed opacity-60"
                      : "cursor-pointer"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={permissions.includes(permission.value)}
                    disabled={disabled}
                    onChange={() => togglePermission(permission.value)}
                    className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-[#F40026] focus:ring-[#F40026]"
                  />
                  <span className="leading-5 text-slate-700">
                    {permission.label}
                  </span>
                </label>
              ))}
            </div>
          </section>
        ))}
      </div>

      <p className="text-xs text-slate-500">
        {permissions.length} permission{permissions.length === 1 ? "" : "s"}{" "}
        selected
      </p>
    </div>
  );
}
