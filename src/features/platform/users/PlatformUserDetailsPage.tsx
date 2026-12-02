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

function getRoleLabel(role: string): string {
  switch (role) {
    case "platform_owner":
      return "Platform Owner";
    case "platform_admin":
      return "Platform Admin";
    case "platform_support":
      return "Platform Support";
    default:
      return role;
  }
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

  const isOwner = user?.role === "platform_owner";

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
    if (isOwner) return;

    setPermissions((previous) => {
      const current =
        previous ?? (user?.permissions as PlatformPermission[]) ?? [];

      return current.includes(permission)
        ? current.filter((item) => item !== permission)
        : [...current, permission];
    });
  }

  function handleRoleChange(nextRole: EditablePlatformRole) {
    if (isOwner) return;
    setRole(nextRole);
  }

  if (userQuery.isLoading) {
    return (
      <div className="w-full p-6 text-sm text-gray-500">
        Loading platform user...
      </div>
    );
  }

  if (userQuery.isError || !user) {
    return (
      <div className="w-full space-y-4 p-4 sm:p-6">
        <p className="text-sm text-red-600">
          {getErrorMessage(userQuery.error)}
        </p>

        <Link
          to="/platform/users"
          className="text-sm font-medium text-red-600 hover:underline"
        >
          Back to platform users
        </Link>
      </div>
    );
  }

  const isSaving = updateMutation.isPending || statusMutation.isPending;

  const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const readOnlyInputClass =
    "w-full min-w-0 rounded-lg border border-gray-200 bg-gray-50 px-3.5 py-2.5 text-sm text-gray-700";

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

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
            Platform Users
          </Link>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Platform User Details
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            {isOwner
              ? "View the platform owner account and its permissions."
              : "View and manage account information and permissions."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOwner ? (
            <span className="inline-flex items-center rounded-full bg-purple-50 px-3 py-1.5 text-xs font-semibold text-purple-700">
              Platform Owner
            </span>
          ) : (
            <>
              <span
                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ${
                  user.isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {user.isActive ? "Active" : "Inactive"}
              </span>

              <span className="inline-flex items-center rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
                {getRoleLabel(user.role)}
              </span>
            </>
          )}
        </div>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {errorMessage}
        </div>
      )}

      {/* Account information */}
      <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="border-b border-gray-100 pb-4">
          <h2 className="text-base font-semibold text-gray-900">
            Account Information
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            {isOwner
              ? "Platform owner account details are protected and cannot be modified."
              : "Update the user's name, email address, and platform role."}
          </p>
        </div>

        <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 xl:grid-cols-2">
          <label className="block min-w-0">
            <span className={labelClass}>Full name</span>

            <input
              type="text"
              value={currentFullName}
              readOnly={isOwner}
              disabled={isOwner}
              onChange={(event) => setFullName(event.target.value)}
              minLength={2}
              maxLength={100}
              className={isOwner ? readOnlyInputClass : inputClass}
            />
          </label>

          <label className="block min-w-0">
            <span className={labelClass}>Email address</span>

            <input
              type="email"
              value={currentEmail}
              readOnly={isOwner}
              disabled={isOwner}
              onChange={(event) => setEmail(event.target.value)}
              maxLength={254}
              className={isOwner ? readOnlyInputClass : inputClass}
            />
          </label>

          <div className="min-w-0">
            <label className={labelClass}>Platform role</label>

            {isOwner ? (
              <div className="flex min-h-11 items-center rounded-lg border border-purple-100 bg-purple-50 px-3.5 py-2.5">
                <span className="text-sm font-semibold text-purple-700">
                  Platform Owner
                </span>
              </div>
            ) : (
              <select
                value={currentRole}
                onChange={(event) =>
                  handleRoleChange(event.target.value as EditablePlatformRole)
                }
                className={inputClass}
              >
                <option value="platform_admin">Platform Admin</option>
                <option value="platform_support">Platform Support</option>
              </select>
            )}
          </div>
        </div>

        <div className="mt-6 grid min-w-0 grid-cols-1 gap-3 border-t border-gray-100 pt-5 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Created
            </p>
            <p className="mt-1 text-gray-700">{formatDate(user.createdAt)}</p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Last updated
            </p>
            <p className="mt-1 text-gray-700">{formatDate(user.updatedAt)}</p>
          </div>
        </div>
      </section>

      {/* Permissions */}
      <section className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <div className="flex flex-col gap-3 border-b border-gray-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-gray-900">
              Permissions
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {isOwner
                ? "View the permissions assigned to this platform owner."
                : "Select the permissions this user should have."}
            </p>
          </div>

          <span className="inline-flex w-fit shrink-0 items-center rounded-full bg-gray-100 px-3 py-1.5 text-sm font-semibold text-gray-700">
            {currentPermissions.length} selected
          </span>
        </div>

        <div className="mt-5 grid min-w-0 grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
          {permissionGroups.map((group) => (
            <div
              key={group.title}
              className="min-w-0 rounded-lg border border-gray-200 p-4"
            >
              <h3 className="mb-3 text-sm font-semibold text-gray-900">
                {group.title}
              </h3>

              <div className="space-y-3">
                {group.permissions.map((permission) => {
                  const isSelected = currentPermissions.includes(
                    permission.value,
                  );

                  return (
                    <label
                      key={permission.value}
                      className={`flex min-w-0 items-start gap-2.5 text-sm ${
                        isOwner
                          ? "cursor-default text-gray-600"
                          : "cursor-pointer text-gray-700 hover:text-gray-900"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={isOwner}
                        onChange={() => togglePermission(permission.value)}
                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 accent-red-600 disabled:cursor-default disabled:opacity-100"
                      />

                      <span className="min-w-0 leading-5">
                        {permission.label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Account status: only editable for non-owner users */}
      {!isOwner && (
        <section className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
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
            className={`w-full rounded-lg px-4 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto ${
              user.isActive
                ? "border border-red-200 text-red-600 hover:bg-red-50"
                : "bg-green-600 text-white hover:bg-green-700"
            }`}
          >
            {statusMutation.isPending
              ? "Updating..."
              : user.isActive
                ? "Deactivate User"
                : "Activate User"}
          </button>
        </section>
      )}

      {/* Actions: owner is read-only */}
      <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => navigate("/platform/users")}
          disabled={isSaving}
          className="inline-flex items-center justify-center rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:opacity-50"
        >
          Back to users
        </button>

        {!isOwner && (
          <button
            type="button"
            onClick={() => {
              setErrorMessage("");

              if (currentFullName.trim().length < 2) {
                setErrorMessage(
                  "Full name must contain at least 2 characters.",
                );
                return;
              }

              if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(currentEmail.trim())) {
                setErrorMessage("Please enter a valid email address.");
                return;
              }

              updateMutation.mutate();
            }}
            disabled={isSaving}
            className="inline-flex items-center justify-center rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        )}
      </div>
    </div>
  );
}
