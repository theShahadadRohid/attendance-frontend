import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams } from "react-router-dom";
import { AxiosError } from "axios";

import {
  getPlatformUserById,
  updatePlatformUser,
  updatePlatformUserStatus,
} from "./platform-user-details.service";

import type {
  EditablePlatformRole,
  PlatformPermission,
} from "./platform-user-details.types";

const permissionGroups: {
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
    title: "Platform Users",
    permissions: [
      { value: "platform.users.view", label: "View users" },
      { value: "platform.users.create", label: "Create users" },
      { value: "platform.users.update", label: "Update users" },
      {
        value: "platform.users.deactivate",
        label: "Activate / deactivate users",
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
    title: "Audit Logs",
    permissions: [
      { value: "platform.audit_logs.view", label: "View audit logs" },
    ],
  },
  {
    title: "Platform Settings",
    permissions: [
      { value: "platform.settings.view", label: "View settings" },
      { value: "platform.settings.manage", label: "Manage settings" },
    ],
  },
];

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return (
      error.response?.data?.message || error.message || "Something went wrong."
    );
  }

  return error instanceof Error ? error.message : "Something went wrong.";
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

export default function PlatformUserDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [fullName, setFullName] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);
  const [role, setRole] = useState<EditablePlatformRole | null>(null);
  const [permissions, setPermissions] = useState<PlatformPermission[] | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState("");

  const userQuery = useQuery({
    queryKey: ["platform-user", id],
    queryFn: () => getPlatformUserById(id!),
    enabled: Boolean(id),
  });

  const user = userQuery.data;

  const currentFullName = fullName ?? user?.fullName ?? "";
  const currentEmail = email ?? user?.email ?? "";
  const currentRole: EditablePlatformRole =
    role ??
    (user?.role === "platform_admin" ? "platform_admin" : "platform_support");
  const currentPermissions =
    permissions ?? (user?.permissions as PlatformPermission[]) ?? [];

  const updateMutation = useMutation({
    mutationFn: () => {
      if (!id) throw new Error("User ID is missing.");

      return updatePlatformUser(id, {
        fullName: currentFullName.trim(),
        email: currentEmail.trim(),
        role: currentRole,
        permissions: currentPermissions,
      });
    },
    onSuccess: async () => {
      setErrorMessage("");
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["platform-user", id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-users"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-dashboard"],
        }),
      ]);
      setFullName(null);
      setEmail(null);
      setRole(null);
      setPermissions(null);
    },
    onError: (error) => setErrorMessage(getErrorMessage(error)),
  });

  const statusMutation = useMutation({
    mutationFn: (isActive: boolean) => {
      if (!id) throw new Error("User ID is missing.");
      return updatePlatformUserStatus(id, { isActive });
    },
    onSuccess: async () => {
      setErrorMessage("");
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["platform-user", id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-users"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-dashboard"],
        }),
      ]);
    },
    onError: (error) => setErrorMessage(getErrorMessage(error)),
  });

  function togglePermission(permission: PlatformPermission) {
    setPermissions((previous) => {
      const current =
        previous ?? (user?.permissions as PlatformPermission[]) ?? [];

      return current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission];
    });
  }

  function handleRoleChange(nextRole: EditablePlatformRole) {
    setRole(nextRole);
  }

  if (userQuery.isLoading) {
    return (
      <div className="p-6 text-sm text-gray-500">Loading platform user...</div>
    );
  }

  if (userQuery.isError || !user) {
    return (
      <div className="space-y-4 p-6">
        <p className="text-sm text-red-600">
          {getErrorMessage(userQuery.error)}
        </p>
        <Link
          to="/platform/users"
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Back to platform users
        </Link>
      </div>
    );
  }

  const isSaving = updateMutation.isPending || statusMutation.isPending;

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            to="/platform/users"
            className="text-sm text-gray-500 hover:text-gray-900"
          >
            ← Platform Users
          </Link>
          <h1 className="mt-2 text-2xl font-semibold text-gray-900">
            Platform User Details
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage account information and permissions.
          </p>
        </div>

        <span
          className={`rounded-full px-3 py-1 text-xs font-medium ${
            user.isActive
              ? "bg-green-100 text-green-700"
              : "bg-red-100 text-red-700"
          }`}
        >
          {user.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      {errorMessage && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {errorMessage}
        </div>
      )}

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-gray-900">
          Account Information
        </h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-gray-700">
              Full name
            </span>
            <input
              value={currentFullName}
              onChange={(event) => setFullName(event.target.value)}
              minLength={2}
              maxLength={100}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-gray-700">
              Email address
            </span>
            <input
              type="email"
              value={currentEmail}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-gray-700">
              Platform role
            </span>
            <select
              value={currentRole}
              onChange={(event) =>
                handleRoleChange(event.target.value as EditablePlatformRole)
              }
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="platform_admin">Platform Admin</option>
              <option value="platform_support">Platform Support</option>
            </select>
          </label>
        </div>

        <div className="mt-5 grid gap-3 border-t border-gray-100 pt-4 text-xs text-gray-500 sm:grid-cols-2">
          <p>Created: {formatDate(user.createdAt)}</p>
          <p>Last updated: {formatDate(user.updatedAt)}</p>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Permissions
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Select the permissions this user should have.
            </p>
          </div>
          <span className="text-xs text-gray-500">
            {currentPermissions.length} selected
          </span>
        </div>

        <div className="mt-5 space-y-5">
          {permissionGroups.map((group) => (
            <div key={group.title}>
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
                      checked={currentPermissions.includes(permission.value)}
                      onChange={() => togglePermission(permission.value)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    {permission.label}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {user.role !== "platform_owner" && (
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Account Status
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {user.isActive
                ? "This user can currently sign in."
                : "This user cannot currently sign in."}
            </p>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => {
              const action = user.isActive ? "deactivate" : "activate";
              const confirmed = window.confirm(
                `Are you sure you want to ${action} this platform user?`,
              );

              if (confirmed) {
                statusMutation.mutate(!user.isActive);
              }
            }}
            className={`rounded-lg px-4 py-2.5 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
              user.isActive
                ? "border border-red-200 text-red-600 hover:bg-red-50"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            {user.isActive ? "Deactivate User" : "Activate User"}
          </button>
        </section>
      )}

      <div className="flex flex-wrap justify-end gap-3">
        <button
          type="button"
          onClick={() => navigate("/platform/users")}
          disabled={isSaving}
          className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={() => {
            setErrorMessage("");

            if (currentFullName.trim().length < 2) {
              setErrorMessage("Full name must contain at least 2 characters.");
              return;
            }

            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentEmail.trim())) {
              setErrorMessage("Please enter a valid email address.");
              return;
            }

            updateMutation.mutate();
          }}
          disabled={isSaving}
          className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {updateMutation.isPending ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </div>
  );
}
