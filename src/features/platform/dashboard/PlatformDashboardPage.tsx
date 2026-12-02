import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import axios from "axios";

import { getPlatformDashboard } from "./platform-dashboard.service";

function StatCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: string;
}) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:rounded-2xl sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 text-sm font-medium leading-5 text-slate-500">
          {title}
        </p>

        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-red-50 text-lg text-red-600 sm:h-10 sm:w-10">
          {icon}
        </div>
      </div>

      <p className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        {value.toLocaleString()}
      </p>

      <p className="mt-1 break-words text-xs leading-5 text-slate-400">
        {description}
      </p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    active: "bg-green-50 text-green-700",
    suspended: "bg-amber-50 text-amber-700",
    cancelled: "bg-red-50 text-red-700",
  };

  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
        styles[status] || "bg-slate-100 text-slate-600"
      }`}
    >
      {status}
    </span>
  );
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function LoadingSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <div className="h-7 w-48 max-w-full animate-pulse rounded bg-slate-200" />
        <div className="mt-2 h-4 w-64 max-w-full animate-pulse rounded bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="h-32 animate-pulse rounded-xl border border-slate-200 bg-white sm:h-36 sm:rounded-2xl"
          />
        ))}
      </div>

      <div className="h-56 animate-pulse rounded-xl border border-slate-200 bg-white sm:h-72 sm:rounded-2xl" />
    </div>
  );
}

function BreakdownCard({ title, value }: { title: string; value: number }) {
  return (
    <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      <p className="break-words text-sm text-slate-500">{title}</p>

      <p className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

export default function PlatformDashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["platform-dashboard"],
    queryFn: getPlatformDashboard,
  });

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (isError || !data) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.message || error.message
      : "Unable to load platform dashboard.";

    return (
      <div className="rounded-xl border border-red-200 bg-white p-5 sm:rounded-2xl sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">
          Dashboard unavailable
        </h2>

        <p className="mt-2 break-words text-sm text-red-600">{message}</p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-5 min-h-11 rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6 sm:space-y-8">
      {/* Page heading */}
      <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
            Platform Dashboard
          </h1>

          <p className="mt-1 text-sm leading-5 text-slate-500">
            Overview of your attendance SaaS platform.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex min-h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
        >
          <span className={isFetching ? "animate-spin" : ""}>↻</span>
          {isFetching ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      {/* Main statistics */}
      <section className="min-w-0">
        <h2 className="mb-3 text-sm font-semibold text-slate-700 sm:mb-4">
          Platform overview
        </h2>

        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <StatCard
            title="Total Organizations"
            value={data.organizations.total}
            description={`${data.organizations.active} currently active`}
            icon="▣"
          />

          <StatCard
            title="Platform Users"
            value={data.platformUsers.total}
            description={`${data.platformUsers.admins} admins · ${data.platformUsers.support} support`}
            icon="♙"
          />

          <StatCard
            title="Organization Members"
            value={data.organizationMembers.total}
            description={`${data.organizationMembers.admins} admins · ${data.organizationMembers.employees} employees`}
            icon="♧"
          />

          <StatCard
            title="Active Members"
            value={data.organizationMembers.active}
            description={`${data.organizationMembers.inactive} inactive members`}
            icon="✓"
          />
        </div>
      </section>

      {/* Organization status */}
      <section className="min-w-0">
        <h2 className="mb-3 text-sm font-semibold text-slate-700 sm:mb-4">
          Organization status
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-green-500" />
              <span className="text-sm font-medium text-slate-500">Active</span>
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.organizations.active.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-amber-500" />
              <span className="text-sm font-medium text-slate-500">
                Suspended
              </span>
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.organizations.suspended.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-red-500" />
              <span className="text-sm font-medium text-slate-500">
                Cancelled
              </span>
            </div>

            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.organizations.cancelled.toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      {/* Platform user breakdown */}
      <section className="min-w-0">
        <h2 className="mb-3 text-sm font-semibold text-slate-700 sm:mb-4">
          Platform user breakdown
        </h2>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
          <BreakdownCard
            title="Platform Owners"
            value={data.platformUsers.owners}
          />

          <BreakdownCard
            title="Platform Admins"
            value={data.platformUsers.admins}
          />

          <BreakdownCard
            title="Platform Support"
            value={data.platformUsers.support}
          />
        </div>
      </section>

      {/* Recent organizations */}
      <section className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm sm:rounded-2xl">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-5">
          <div className="min-w-0">
            <h2 className="font-bold text-slate-900">
              Recently created organizations
            </h2>

            <p className="mt-1 text-xs leading-5 text-slate-500">
              The five newest organizations on your platform.
            </p>
          </div>

          <Link
            to="/platform/organizations"
            className="inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50 sm:w-auto sm:border-0 sm:px-0 sm:py-0"
          >
            View all organizations →
          </Link>
        </div>

        {data.recentOrganizations.length === 0 ? (
          <div className="px-5 py-10 text-center sm:py-12">
            <p className="text-sm font-medium text-slate-600">
              No organizations yet.
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Organizations will appear here after they are created.
            </p>
          </div>
        ) : (
          <div className="w-full overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5">
                    Organization
                  </th>

                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5">
                    Slug
                  </th>

                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5">
                    Status
                  </th>

                  <th className="whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500 sm:px-5">
                    Created
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {data.recentOrganizations.map((organization) => (
                  <tr
                    key={organization._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="max-w-[220px] px-4 py-4 sm:px-5">
                      <p className="break-words text-sm font-semibold text-slate-800">
                        {organization.name}
                      </p>
                    </td>

                    <td className="max-w-[180px] break-all px-4 py-4 text-sm text-slate-500 sm:px-5">
                      {organization.slug}
                    </td>

                    <td className="px-4 py-4 sm:px-5">
                      <StatusBadge status={organization.status} />
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-500 sm:px-5">
                      {formatDate(organization.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
