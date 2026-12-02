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
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-lg text-red-600">
          {icon}
        </div>
      </div>

      <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
        {value.toLocaleString()}
      </p>

      <p className="mt-1 text-xs text-slate-400">{description}</p>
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
      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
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

export default function PlatformDashboardPage() {
  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["platform-dashboard"],
    queryFn: getPlatformDashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="h-7 w-52 animate-pulse rounded bg-slate-200" />
          <div className="mt-2 h-4 w-72 animate-pulse rounded bg-slate-100" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white"
            />
          ))}
        </div>

        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    );
  }

  if (isError || !data) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.message || error.message
      : "Unable to load platform dashboard.";

    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8">
        <h2 className="text-lg font-bold text-slate-900">
          Dashboard unavailable
        </h2>

        <p className="mt-2 text-sm text-red-600">{message}</p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-5 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Platform Dashboard
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Overview of your attendance SaaS platform.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <span className={isFetching ? "animate-spin" : ""}>↻</span>
          Refresh
        </button>
      </div>

      {/* Main statistics */}
      <section>
        <h2 className="mb-4 text-sm font-semibold text-slate-700">
          Platform overview
        </h2>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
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
      <section>
        <h2 className="mb-4 text-sm font-semibold text-slate-700">
          Organization status
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-green-500" />
              <span className="text-sm font-medium text-slate-500">Active</span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.organizations.active}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
              <span className="text-sm font-medium text-slate-500">
                Suspended
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.organizations.suspended}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
              <span className="text-sm font-medium text-slate-500">
                Cancelled
              </span>
            </div>
            <p className="mt-3 text-2xl font-bold text-slate-900">
              {data.organizations.cancelled}
            </p>
          </div>
        </div>
      </section>

      {/* Platform user breakdown */}
      <section>
        <h2 className="mb-4 text-sm font-semibold text-slate-700">
          Platform user breakdown
        </h2>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Platform Owners</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {data.platformUsers.owners}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Platform Admins</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {data.platformUsers.admins}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Platform Support</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {data.platformUsers.support}
            </p>
          </div>
        </div>
      </section>

      {/* Recent organizations */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-900">
              Recently created organizations
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              The five newest organizations on your platform.
            </p>
          </div>

          <Link
            to="/platform/organizations"
            className="text-sm font-semibold text-red-600 hover:text-red-700"
          >
            View all organizations →
          </Link>
        </div>

        {data.recentOrganizations.length === 0 ? (
          <div className="px-5 py-12 text-center">
            <p className="text-sm font-medium text-slate-600">
              No organizations yet.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Organizations will appear here after they are created.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Organization
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Slug
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Status
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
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
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {organization.name}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
                      {organization.slug}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={organization.status} />
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-500">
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
