import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import {
  FiPlus,
  FiRefreshCw,
  FiSearch,
  FiChevronLeft,
  FiChevronRight,
  FiEye,
} from "react-icons/fi";

import { getPlatformOrganizations } from "./platform-organizations.service";

import type { OrganizationStatus } from "./platform-organizations.types";

const STATUS_OPTIONS = [
  { label: "All statuses", value: "" },
  { label: "Active", value: "active" },
  { label: "Suspended", value: "suspended" },
  { label: "Cancelled", value: "cancelled" },
] as const;

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

function getStatusClasses(status: OrganizationStatus): string {
  switch (status) {
    case "active":
      return "bg-green-50 text-green-700";

    case "suspended":
      return "bg-amber-50 text-amber-700";

    case "cancelled":
      return "bg-red-50 text-red-700";

    default:
      return "bg-gray-100 text-gray-700";
  }
}

function LoadingState() {
  return (
    <div className="flex min-h-64 items-center justify-center">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-red-600" />
    </div>
  );
}

export default function PlatformOrganizationsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const { data, isPending, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["platform-organizations", page, search, status],
    queryFn: () =>
      getPlatformOrganizations({
        page,
        limit: 20,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status ? { status: status as OrganizationStatus } : {}),
      }),
  });

  const organizations = data?.organizations ?? [];
  const pagination = data?.pagination;

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-5 sm:space-y-6">
      {/* Page heading */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-gray-900 sm:text-2xl">
            Organizations
          </h1>

          <p className="mt-1 text-sm leading-5 text-gray-500">
            Manage all organizations registered on your platform.
          </p>
        </div>

        <Link
          to="/platform/organizations/new"
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 sm:w-auto"
        >
          <FiPlus size={18} />
          Create organization
        </Link>
      </div>

      {/* Search and filters */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 sm:rounded-2xl sm:p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="min-w-0">
            <label
              htmlFor="organization-search"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Search organizations
            </label>

            <div className="relative">
              <FiSearch
                size={17}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                id="organization-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by name or slug..."
                className="min-h-11 w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              />
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="organization-status"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Filter by status
            </label>

            <select
              id="organization-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value);
                setPage(1);
              }}
              className="min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* Organization directory */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white sm:rounded-2xl">
        {/* Section header */}
        <div className="flex flex-col gap-3 border-b border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h2 className="font-semibold text-gray-900">All organizations</h2>

            <p className="mt-1 text-xs text-gray-500">
              {pagination
                ? `${pagination.total.toLocaleString()} organizations found`
                : "Organization directory"}
            </p>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <FiRefreshCw
              size={15}
              className={isFetching ? "animate-spin" : ""}
            />
            {isFetching ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        {/* Loading */}
        {isPending ? (
          <LoadingState />
        ) : isError ? (
          /* Error */
          <div className="px-4 py-12 text-center sm:px-5 sm:py-16">
            <p className="font-medium text-red-600">
              Failed to load organizations.
            </p>

            <p className="mt-2 break-words text-sm text-gray-500">
              {error instanceof Error
                ? error.message
                : "Something went wrong. Please try again."}
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 min-h-10 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        ) : organizations.length === 0 ? (
          /* Empty state */
          <div className="px-4 py-12 text-center sm:px-5 sm:py-16">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gray-100 text-gray-400">
              <FiSearch size={21} />
            </div>

            <h3 className="mt-3 font-semibold text-gray-900">
              No organizations found
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Try changing your search or status filter.
            </p>
          </div>
        ) : (
          <>
            {/* Table */}
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:px-5">
                      Organization
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:px-5">
                      Slug
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:px-5">
                      Status
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500 sm:px-5">
                      Created
                    </th>

                    <th className="whitespace-nowrap px-4 py-3 text-right text-xs font-semibold uppercase tracking-wide text-gray-500 sm:px-5">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {organizations.map((organization) => (
                    <tr
                      key={organization._id}
                      className="transition hover:bg-gray-50"
                    >
                      <td className="max-w-[240px] px-4 py-4 sm:px-5">
                        <p className="break-words font-semibold text-gray-900">
                          {organization.name}
                        </p>

                        <p className="mt-1 text-xs text-gray-500">
                          {organization.settings?.timezone ??
                            "Timezone not set"}
                        </p>
                      </td>

                      <td className="max-w-[180px] break-all px-4 py-4 text-gray-600 sm:px-5">
                        {organization.slug}
                      </td>

                      <td className="px-4 py-4 sm:px-5">
                        <span
                          className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getStatusClasses(organization.status)}`}
                        >
                          {organization.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-4 py-4 text-gray-600 sm:px-5">
                        {formatDate(organization.createdAt)}
                      </td>

                      <td className="px-4 py-4 text-right sm:px-5">
                        <Link
                          to={`/platform/organizations/${organization._id}`}
                          className="inline-flex min-h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-2 py-1.5 font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-700"
                        >
                          <FiEye size={15} />
                          View details
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-4 border-t border-gray-200 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
              <p className="text-center text-xs text-gray-500 sm:text-left sm:text-sm">
                Page {pagination?.page ?? page} of {pagination?.totalPages ?? 1}
                {" · "}
                {(pagination?.total ?? 0).toLocaleString()} total organizations
              </p>

              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center">
                <button
                  type="button"
                  disabled={!pagination || page <= 1}
                  onClick={() => setPage((current) => current - 1)}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiChevronLeft size={16} />
                  Previous
                </button>

                <button
                  type="button"
                  disabled={!pagination || page >= pagination.totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <FiChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
