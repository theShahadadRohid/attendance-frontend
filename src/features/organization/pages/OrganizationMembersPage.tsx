import { useState } from "react";

import { useAuth } from "../../auth/useAuth";
import { useOrganizationMembers } from "../hooks/useOrganizationMembers";
import { useOrganizationMemberMutations } from "../hooks/useOrganizationMemberMutations";

import OrganizationMemberFilters from "../components/OrganizationMemberFilters";
import OrganizationMemberTable from "../components/OrganizationMemberTable";
import AddOrganizationMemberModal from "../components/AddOrganizationMemberModal";
import EditOrganizationMemberModal from "../components/EditOrganizationMemberModal";

import type {
  OrganizationMembership,
  OrganizationMembershipFilters,
} from "../types/organization-member.types";

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

export default function OrganizationMembersPage() {
  const { activeOrganizationId } = useAuth();

  const [filters, setFilters] = useState<OrganizationMembershipFilters>({
    page: 1,
    limit: 20,
  });

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMember, setEditingMember] =
    useState<OrganizationMembership | null>(null);

  const { data, isLoading, isError, error, refetch } =
    useOrganizationMembers(filters);

  const { updateMember, isUpdating, updateError, resetUpdateError } =
    useOrganizationMemberMutations(filters);

  const members = data?.memberships ?? [];
  const pagination = data?.pagination;

  function handleFilterChange(
    nextFilters: Partial<OrganizationMembershipFilters>,
  ) {
    setFilters((current) => ({
      ...current,
      ...nextFilters,
      page: 1,
    }));
  }

  async function handleDeactivate(membership: OrganizationMembership) {
    const memberName = membership.member?.fullName ?? "this member";

    const confirmed = window.confirm(
      `Deactivate ${memberName} from this organization?`,
    );

    if (!confirmed) return;

    resetUpdateError();

    try {
      await updateMember({
        membershipId: membership._id,
        input: { status: "inactive" },
      });
    } catch {
      // The mutation error is displayed below.
    }
  }

  function handleEdit(membership: OrganizationMembership) {
    setEditingMember(membership);
  }

  if (!activeOrganizationId) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-lg font-bold text-slate-900">
          No organization selected
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Select an organization to manage its members.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#030708]">
            Organization Members
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage the people who have access to this organization.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center rounded-lg bg-[#F40026] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F40026] focus-visible:ring-offset-2"
        >
          Add employee
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Total members</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {pagination?.total ?? members.length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Active members</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {members.filter((member) => member.status === "active").length}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-medium text-slate-500">Inactive members</p>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {members.filter((member) => member.status === "inactive").length}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Members list
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                View and manage organization memberships.
              </p>
            </div>

            <button
              type="button"
              onClick={() => void refetch()}
              className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Refresh
            </button>
          </div>

          <div className="mt-4">
            <OrganizationMemberFilters
              filters={filters}
              onChange={handleFilterChange}
            />
          </div>
        </div>

        {isError && (
          <div className="m-4 rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-medium text-red-700">
              Could not load organization members.
            </p>
            <p className="mt-1 text-xs text-red-600">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 text-xs font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {updateError && (
          <div className="mx-4 mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {getErrorMessage(updateError)}
          </div>
        )}

        <OrganizationMemberTable
          members={members}
          isLoading={isLoading || isUpdating}
          onEdit={handleEdit}
          onDeactivate={handleDeactivate}
        />

        {pagination && pagination.totalPages > 1 && (
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-slate-500">
              Page {pagination.page} of {pagination.totalPages}
              {" · "}
              {pagination.total} members
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    page: Math.max(1, (current.page ?? 1) - 1),
                  }))
                }
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() =>
                  setFilters((current) => ({
                    ...current,
                    page: Math.min(
                      pagination.totalPages,
                      (current.page ?? 1) + 1,
                    ),
                  }))
                }
                className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>

      {showAddModal && (
        <AddOrganizationMemberModal
          organizationId={activeOrganizationId}
          onClose={() => setShowAddModal(false)}
          onSuccess={() => setShowAddModal(false)}
        />
      )}

      {editingMember && (
        <EditOrganizationMemberModal
          organizationId={activeOrganizationId}
          membership={editingMember}
          onClose={() => setEditingMember(null)}
          onSuccess={() => setEditingMember(null)}
        />
      )}
    </div>
  );
}
