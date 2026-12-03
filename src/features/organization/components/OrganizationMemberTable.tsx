import OrganizationRoleBadge from "./OrganizationRoleBadge";
import OrganizationStatusBadge from "./OrganizationStatusBadge";

import type { OrganizationMembership } from "../types/organization-member.types";

interface OrganizationMemberTableProps {
  members: OrganizationMembership[];
  isLoading?: boolean;
  onEdit?: (membership: OrganizationMembership) => void;
  onDeactivate?: (membership: OrganizationMembership) => void;
}

function getMemberName(membership: OrganizationMembership) {
  return membership.member?.fullName ?? "Unknown member";
}

function getMemberEmail(membership: OrganizationMembership) {
  if (!membership.member) return "—";

  if ("email" in membership.member) {
    return membership.member.email || "—";
  }

  return membership.member.officialEmail || "—";
}

function getMemberIdentifier(membership: OrganizationMembership) {
  if (!membership.member) return "—";

  if ("employeeCode" in membership.member) {
    return membership.member.employeeCode || "—";
  }

  return membership.member.email || "Admin account";
}

function getMemberTypeLabel(membership: OrganizationMembership) {
  return membership.memberType === "admin" ? "Admin account" : "Employee";
}

function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function OrganizationMemberTable({
  members,
  isLoading = false,
  onEdit,
  onDeactivate,
}: OrganizationMemberTableProps) {
  if (isLoading) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-10 text-center text-sm text-gray-500">
        Loading organization members...
      </div>
    );
  }

  if (members.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white px-6 py-14 text-center">
        <h3 className="text-base font-semibold text-gray-800">
          No members found
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          No organization members match the selected filters.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="border-b border-gray-200 bg-gray-50">
            <tr>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Member
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Member type
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Role
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Status
              </th>
              <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wide text-gray-500">
                Added
              </th>
              {(onEdit || onDeactivate) && (
                <th className="px-5 py-3.5 text-right text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Actions
                </th>
              )}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100">
            {members.map((membership) => (
              <tr
                key={membership._id}
                className="transition hover:bg-gray-50/70"
              >
                <td className="px-5 py-4">
                  <div className="font-medium text-gray-900">
                    {getMemberName(membership)}
                  </div>
                  <div className="mt-0.5 text-xs text-gray-500">
                    {getMemberEmail(membership)}
                  </div>
                  <div className="mt-0.5 text-xs text-gray-400">
                    {getMemberIdentifier(membership)}
                  </div>
                </td>

                <td className="px-5 py-4 text-sm text-gray-600">
                  {getMemberTypeLabel(membership)}
                </td>

                <td className="px-5 py-4">
                  <OrganizationRoleBadge role={membership.role} />
                </td>

                <td className="px-5 py-4">
                  <OrganizationStatusBadge status={membership.status} />
                </td>

                <td className="px-5 py-4 text-sm text-gray-500">
                  {formatDate(membership.createdAt)}
                </td>

                {(onEdit || onDeactivate) && (
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-3">
                      {onEdit && membership.role !== "owner" && (
                        <button
                          type="button"
                          onClick={() => onEdit(membership)}
                          className="text-sm font-medium text-blue-600 hover:text-blue-800"
                        >
                          Edit
                        </button>
                      )}

                      {onDeactivate &&
                        membership.role !== "owner" &&
                        membership.status === "active" && (
                          <button
                            type="button"
                            onClick={() => onDeactivate(membership)}
                            className="text-sm font-medium text-red-600 hover:text-red-800"
                          >
                            Deactivate
                          </button>
                        )}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
