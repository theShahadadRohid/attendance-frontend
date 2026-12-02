import { useState, type FormEvent } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import axios from "axios";

import { getPlatformUsers } from "./platform-users.service";

import type { PlatformUser, PlatformUserRole } from "./platform-users.types";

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

function getRoleLabel(role: PlatformUserRole): string {
  switch (role) {
    case "platform_owner":
      return "Platform Owner";
    case "platform_admin":
      return "Platform Admin";
    case "platform_support":
      return "Platform Support";
  }
}

function getRoleClasses(role: PlatformUserRole): string {
  switch (role) {
    case "platform_owner":
      return "bg-purple-50 text-purple-700";
    case "platform_admin":
      return "bg-blue-50 text-blue-700";
    case "platform_support":
      return "bg-gray-100 text-gray-700";
  }
}

function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(new Date(date));
}

function UserRow({ user }: { user: PlatformUser }) {
  return (
    <tr className="border-t border-gray-100">
      <td className="px-5 py-4">
        <div className="font-medium text-gray-900">{user.fullName}</div>
        <div className="mt-1 text-sm text-gray-500">{user.email}</div>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${getRoleClasses(user.role)}`}
        >
          {getRoleLabel(user.role)}
        </span>
      </td>

      <td className="px-5 py-4">
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
            user.isActive
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {user.isActive ? "Active" : "Inactive"}
        </span>
      </td>

      <td className="px-5 py-4 text-sm text-gray-600">
        {formatDate(user.createdAt)}
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          to={`/platform/users/${user._id}`}
          className="text-sm font-semibold text-red-600 hover:text-red-700"
        >
          View details
        </Link>
      </td>
    </tr>
  );
}

export default function PlatformUsersPage() {
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");

  const limit = 20;

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["platform-users", page, limit, search, role],
    queryFn: () =>
      getPlatformUsers({
        page,
        limit,
        ...(search ? { search } : {}),
        ...(role
          ? {
              role: role as Exclude<PlatformUserRole, "platform_owner">,
            }
          : {}),
      }),
  });

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleRoleChange(value: string) {
    setPage(1);
    setRole(value);
  }

  const pagination = data?.pagination;
  const users = data?.users ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Platform users</h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage platform administrators and support users.
          </p>
        </div>

        <Link
          to="/platform/users/new"
          className="inline-flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          + Create platform user
        </Link>
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <form
          onSubmit={handleSearch}
          className="grid gap-3 sm:grid-cols-[1fr_200px_auto]"
        >
          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
          />

          <select
            value={role}
            onChange={(event) => handleRoleChange(event.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100"
          >
            <option value="">All roles</option>
            <option value="platform_admin">Platform Admin</option>
            <option value="platform_support">Platform Support</option>
          </select>

          <button
            type="submit"
            className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-gray-800"
          >
            Search
          </button>
        </form>
      </section>

      <section className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-semibold text-gray-900">All platform users</h2>
            {pagination && (
              <p className="mt-1 text-xs text-gray-500">
                {pagination.total} user{pagination.total === 1 ? "" : "s"} found
              </p>
            )}
          </div>

          {isFetching && !isPending && (
            <span className="text-xs text-gray-500">Updating...</span>
          )}
        </div>

        {isPending ? (
          <div className="flex min-h-56 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-red-600" />
          </div>
        ) : isError ? (
          <div className="px-5 py-16 text-center">
            <p className="text-sm text-red-600">{getErrorMessage(error)}</p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        ) : users.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <h3 className="font-semibold text-gray-900">
              No platform users found
            </h3>
            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or role filter.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left">
                <thead className="bg-gray-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    <th className="px-5 py-3">User</th>
                    <th className="px-5 py-3">Role</th>
                    <th className="px-5 py-3">Status</th>
                    <th className="px-5 py-3">Created</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <UserRow key={user._id} user={user} />
                  ))}
                </tbody>
              </table>
            </div>

            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-col justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row sm:items-center">
                <p className="text-sm text-gray-500">
                  Page {pagination.page} of {pagination.totalPages}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <button
                    type="button"
                    disabled={page >= pagination.totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </section>
    </div>
  );
}
