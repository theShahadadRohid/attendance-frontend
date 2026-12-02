import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { createPlatformUser } from "./platform-user-create.service";

import type {
  CreatablePlatformRole,
  PlatformPermission,
} from "./platform-user-create.types";

const PERMISSION_GROUPS: {
  title: string;
  permissions: {
    value: PlatformPermission;
    label: string;
  }[];
}[] = [
  {
    title: "Dashboard",
    permissions: [
      { value: "platform.dashboard.view", label: "View dashboard" },
    ],
  },
  {
    title: "Platform users",
    permissions: [
      { value: "platform.users.view", label: "View platform users" },
      { value: "platform.users.create", label: "Create platform users" },
      { value: "platform.users.update", label: "Update platform users" },
      {
        value: "platform.users.deactivate",
        label: "Deactivate platform users",
      },
    ],
  },
  {
    title: "Organizations",
    permissions: [
      { value: "platform.organizations.view", label: "View organizations" },
      { value: "platform.organizations.create", label: "Create organizations" },
      { value: "platform.organizations.update", label: "Update organizations" },
      {
        value: "platform.organizations.suspend",
        label: "Suspend organizations",
      },
      {
        value: "platform.organizations.activate",
        label: "Activate organizations",
      },
    ],
  },
  {
    title: "Subscriptions",
    permissions: [
      { value: "platform.subscriptions.view", label: "View subscriptions" },
      { value: "platform.subscriptions.manage", label: "Manage subscriptions" },
    ],
  },
  {
    title: "Audit logs",
    permissions: [
      { value: "platform.audit_logs.view", label: "View audit logs" },
    ],
  },
  {
    title: "Platform settings",
    permissions: [
      { value: "platform.settings.view", label: "View platform settings" },
      { value: "platform.settings.manage", label: "Manage platform settings" },
    ],
  },
];

const ADMIN_DEFAULT_PERMISSIONS: PlatformPermission[] = [
  "platform.dashboard.view",
  "platform.users.view",
  "platform.users.create",
  "platform.users.update",
  "platform.organizations.view",
  "platform.organizations.create",
  "platform.organizations.update",
  "platform.organizations.suspend",
  "platform.organizations.activate",
  "platform.subscriptions.view",
  "platform.subscriptions.manage",
  "platform.audit_logs.view",
  "platform.settings.view",
];

const SUPPORT_DEFAULT_PERMISSIONS: PlatformPermission[] = [
  "platform.dashboard.view",
  "platform.organizations.view",
  "platform.subscriptions.view",
  "platform.audit_logs.view",
];

function getDefaultPermissions(
  role: CreatablePlatformRole,
): PlatformPermission[] {
  return role === "platform_admin"
    ? [...ADMIN_DEFAULT_PERMISSIONS]
    : [...SUPPORT_DEFAULT_PERMISSIONS];
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ?? "Something went wrong. Please try again."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function CreatePlatformUserPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [role, setRole] = useState<CreatablePlatformRole>("platform_admin");

  const [permissions, setPermissions] = useState<PlatformPermission[]>(() =>
    getDefaultPermissions("platform_admin"),
  );

  const createMutation = useMutation({
    mutationFn: createPlatformUser,

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["platform-users"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-dashboard"],
        }),
      ]);

      navigate("/platform/users");
    },
  });

  function handleRoleChange(nextRole: CreatablePlatformRole) {
    setRole(nextRole);
    setPermissions(getDefaultPermissions(nextRole));
  }

  function togglePermission(permission: PlatformPermission) {
    setPermissions((current) =>
      current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission],
    );
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) return;

    createMutation.mutate({
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
      permissions,
    });
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  const passwordsMatch = password === confirmPassword;
  const isPasswordValid = password.length >= 12 && password.length <= 128;

  return (
    <div className="w-full min-w-0 space-y-6 pb-8">
      {/* Page header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Link
            to="/platform/users"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-red-600"
          >
            <span aria-hidden="true">←</span>
            Back to platform users
          </Link>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Create platform user
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
            Create a platform administrator or support account and configure the
            permissions they need.
          </p>
        </div>

        <div className="hidden shrink-0 sm:block">
          <span className="inline-flex items-center rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">
            New platform account
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Account information and role */}
        <div className="grid min-w-0 grid-cols-1 gap-6 xl:grid-cols-2">
          {/* Account information */}
          <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="border-b border-gray-100 pb-4">
              <h2 className="text-base font-semibold text-gray-900">
                Account information
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Enter the new user's login details.
              </p>
            </div>

            <div className="mt-5 grid min-w-0 grid-cols-1 gap-5">
              <div>
                <label htmlFor="platform-user-name" className={labelClass}>
                  Full name <span className="text-red-600">*</span>
                </label>

                <input
                  id="platform-user-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  placeholder="Enter full name"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="platform-user-email" className={labelClass}>
                  Email address <span className="text-red-600">*</span>
                </label>

                <input
                  id="platform-user-email"
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="user@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="platform-user-password" className={labelClass}>
                  Initial password <span className="text-red-600">*</span>
                </label>

                <input
                  id="platform-user-password"
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter initial password"
                  className={inputClass}
                />

                <p className="mt-1.5 text-xs text-gray-500">
                  Use between 12 and 128 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="platform-user-confirm-password"
                  className={labelClass}
                >
                  Confirm password <span className="text-red-600">*</span>
                </label>

                <input
                  id="platform-user-confirm-password"
                  type="password"
                  required
                  minLength={12}
                  maxLength={128}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Re-enter initial password"
                  className={inputClass}
                />

                {confirmPassword && !passwordsMatch && (
                  <p className="mt-1.5 text-xs text-red-600">
                    Passwords do not match.
                  </p>
                )}

                {confirmPassword && passwordsMatch && (
                  <p className="mt-1.5 text-xs text-green-600">
                    Passwords match.
                  </p>
                )}
              </div>
            </div>
          </section>

          {/* Platform role */}
          <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="border-b border-gray-100 pb-4">
              <h2 className="text-base font-semibold text-gray-900">
                Platform role
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Select the account's responsibility level.
              </p>
            </div>

            <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <label
                className={`flex min-w-0 cursor-pointer gap-3 rounded-xl border p-4 transition ${
                  role === "platform_admin"
                    ? "border-red-500 bg-red-50 ring-1 ring-red-100"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="platform-role"
                  value="platform_admin"
                  checked={role === "platform_admin"}
                  onChange={() => handleRoleChange("platform_admin")}
                  className="mt-1 h-4 w-4 shrink-0 accent-red-600"
                />

                <span className="min-w-0">
                  <span className="block font-semibold text-gray-900">
                    Platform Admin
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    Manage organizations, platform users, and other permitted
                    platform operations.
                  </span>
                </span>
              </label>

              <label
                className={`flex min-w-0 cursor-pointer gap-3 rounded-xl border p-4 transition ${
                  role === "platform_support"
                    ? "border-red-500 bg-red-50 ring-1 ring-red-100"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <input
                  type="radio"
                  name="platform-role"
                  value="platform_support"
                  checked={role === "platform_support"}
                  onChange={() => handleRoleChange("platform_support")}
                  className="mt-1 h-4 w-4 shrink-0 accent-red-600"
                />

                <span className="min-w-0">
                  <span className="block font-semibold text-gray-900">
                    Platform Support
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    Access dashboard, organizations, subscriptions, and audit
                    logs according to assigned permissions.
                  </span>
                </span>
              </label>
            </div>

            <div className="mt-5 rounded-lg bg-gray-50 p-4">
              <p className="text-sm font-medium text-gray-800">
                Role-based defaults
              </p>
              <p className="mt-1 text-sm leading-5 text-gray-500">
                Changing the role resets the permissions to that role's
                defaults. You can customize the permissions in the next section.
              </p>
            </div>
          </section>
        </div>

        {/* Permissions */}
        <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-gray-900">
                Permissions
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Customize what this user can access and manage.
              </p>
            </div>

            <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700">
              {permissions.length} selected
            </span>
          </div>

          <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
            {PERMISSION_GROUPS.map((group) => (
              <div
                key={group.title}
                className="min-w-0 rounded-lg border border-gray-200 p-4"
              >
                <h3 className="mb-3 text-sm font-semibold text-gray-900">
                  {group.title}
                </h3>

                <div className="space-y-3">
                  {group.permissions.map((permission) => (
                    <label
                      key={permission.value}
                      className="flex min-w-0 cursor-pointer items-start gap-2.5 text-sm text-gray-600 transition hover:text-gray-900"
                    >
                      <input
                        type="checkbox"
                        checked={permissions.includes(permission.value)}
                        onChange={() => togglePermission(permission.value)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 accent-red-600"
                      />

                      <span className="min-w-0 leading-5">
                        {permission.label}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Error */}
        {createMutation.isError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {getErrorMessage(createMutation.error)}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
          <Link
            to="/platform/users"
            className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={
              createMutation.isPending ||
              !fullName.trim() ||
              !email.trim() ||
              !isPasswordValid ||
              !confirmPassword ||
              !passwordsMatch
            }
            className="inline-flex items-center justify-center rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createMutation.isPending
              ? "Creating user..."
              : "Create platform user"}
          </button>
        </div>
      </form>
    </div>
  );
}
