import type {
  OrganizationMembershipFilters as Filters,
  OrganizationMemberRole,
  OrganizationMemberType,
  OrganizationMembershipStatus,
} from "../types/organization-member.types";

interface OrganizationMemberFiltersProps {
  filters: Filters;
  onChange: (filters: Partial<Filters>) => void;
}

const selectClassName =
  "w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm text-gray-700 outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100";

export default function OrganizationMemberFilters({
  filters,
  onChange,
}: OrganizationMemberFiltersProps) {
  const updateFilter = <K extends keyof Filters>(
    key: K,
    value: Filters[K] | undefined,
  ) => {
    onChange({ [key]: value });
  };

  const clearFilters = () => {
    onChange({
      memberType: undefined,
      role: undefined,
      status: undefined,
      page: 1,
    });
  };

  const hasFilters = Boolean(
    filters.memberType || filters.role || filters.status,
  );

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="mb-1.5 block text-xs font-semibold text-gray-500">
          Member type
        </label>
        <select
          value={filters.memberType ?? ""}
          onChange={(event) =>
            updateFilter(
              "memberType",
              event.target.value
                ? (event.target.value as OrganizationMemberType)
                : undefined,
            )
          }
          className={selectClassName}
        >
          <option value="">All member types</option>
          <option value="admin">Admin accounts</option>
          <option value="employee">Employees</option>
        </select>
      </div>

      <div className="flex-1">
        <label className="mb-1.5 block text-xs font-semibold text-gray-500">
          Role
        </label>
        <select
          value={filters.role ?? ""}
          onChange={(event) =>
            updateFilter(
              "role",
              event.target.value
                ? (event.target.value as OrganizationMemberRole)
                : undefined,
            )
          }
          className={selectClassName}
        >
          <option value="">All roles</option>
          <option value="owner">Owner</option>
          <option value="admin">Admin</option>
          <option value="moderator">Moderator</option>
          <option value="employee">Employee</option>
        </select>
      </div>

      <div className="flex-1">
        <label className="mb-1.5 block text-xs font-semibold text-gray-500">
          Status
        </label>
        <select
          value={filters.status ?? ""}
          onChange={(event) =>
            updateFilter(
              "status",
              event.target.value
                ? (event.target.value as OrganizationMembershipStatus)
                : undefined,
            )
          }
          className={selectClassName}
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <button
        type="button"
        onClick={clearFilters}
        disabled={!hasFilters}
        className="rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
      >
        Clear filters
      </button>
    </div>
  );
}
