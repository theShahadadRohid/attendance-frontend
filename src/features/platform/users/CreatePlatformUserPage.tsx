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
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  const passwordsMatch = password === confirmPassword;
  const isPasswordValid = password.length >= 12 && password.length <= 128;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/platform/users"
          className="text-sm font-medium text-gray-500 hover:text-red-600"
        >
          ← Back to platform users
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-gray-900">
          Create platform user
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create a platform administrator or support account and assign its
          permissions.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900">Account information</h2>

          <div className="mt-5 grid gap-5">
            <div>
              <label htmlFor="platform-user-name" className={labelClass}>
                Full name *
              </label>

              <input
                id="platform-user-name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                placeholder="Enter full name"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="platform-user-email" className={labelClass}>
                Email address *
              </label>

              <input
                id="platform-user-email"
                type="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="user@example.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="platform-user-password" className={labelClass}>
                Initial password *
              </label>

              <input
                id="platform-user-password"
                type="password"
                required
                minLength={12}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Minimum 12 characters"
                className={inputClass}
              />

              <p className="mt-1.5 text-xs text-gray-500">
                Password must contain between 12 and 128 characters.
              </p>
            </div>

            <div>
              <label
                htmlFor="platform-user-confirm-password"
                className={labelClass}
              >
                Confirm password *
              </label>

              <input
                id="platform-user-confirm-password"
                type="password"
                required
                minLength={12}
                maxLength={128}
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
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900">Platform role</h2>

          <p className="mt-1 text-sm text-gray-500">
            Select the account's responsibility level.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <label
              className={`cursor-pointer rounded-xl border p-4 transition ${
                role === "platform_admin"
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="platform-role"
                value="platform_admin"
                checked={role === "platform_admin"}
                onChange={() => handleRoleChange("platform_admin")}
                className="sr-only"
              />

              <span className="font-semibold text-gray-900">
                Platform Admin
              </span>

              <span className="mt-1 block text-sm text-gray-500">
                Manage organizations, users, subscriptions and platform
                operations.
              </span>
            </label>

            <label
              className={`cursor-pointer rounded-xl border p-4 transition ${
                role === "platform_support"
                  ? "border-red-500 bg-red-50"
                  : "border-gray-200 hover:border-gray-300"
              }`}
            >
              <input
                type="radio"
                name="platform-role"
                value="platform_support"
                checked={role === "platform_support"}
                onChange={() => handleRoleChange("platform_support")}
                className="sr-only"
              />

              <span className="font-semibold text-gray-900">
                Platform Support
              </span>

              <span className="mt-1 block text-sm text-gray-500">
                View dashboard, organizations, subscriptions and audit logs.
              </span>
            </label>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-semibold text-gray-900">Permissions</h2>
              <p className="mt-1 text-sm text-gray-500">
                Default permissions are selected for the chosen role. You can
                customize them below.
              </p>
            </div>

            <span className="text-sm font-medium text-gray-600">
              {permissions.length} selected
            </span>
          </div>

          <div className="mt-5 space-y-5">
            {PERMISSION_GROUPS.map((group) => (
              <div
                key={group.title}
                className="border-t border-gray-100 pt-4 first:border-0 first:pt-0"
              >
                <h3 className="mb-3 text-sm font-semibold text-gray-800">
                  {group.title}
                </h3>

                <div className="grid gap-3 sm:grid-cols-2">
                  {group.permissions.map((permission) => (
                    <label
                      key={permission.value}
                      className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700"
                    >
                      <input
                        type="checkbox"
                        checked={permissions.includes(permission.value)}
                        onChange={() => togglePermission(permission.value)}
                        className="h-4 w-4 rounded border-gray-300 accent-red-600"
                      />

                      {permission.label}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        {createMutation.isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {getErrorMessage(createMutation.error)}
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
          <Link
            to="/platform/users"
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-semibold text-gray-700 hover:bg-gray-50"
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
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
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
