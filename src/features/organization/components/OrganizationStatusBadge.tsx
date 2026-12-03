import type { OrganizationMembershipStatus } from "../types/organization-member.types";

interface OrganizationStatusBadgeProps {
  status: OrganizationMembershipStatus;
  className?: string;
}

const STATUS_STYLES: Record<OrganizationMembershipStatus, string> = {
  active: "bg-green-50 text-green-700 ring-green-600/20",
  inactive: "bg-gray-100 text-gray-600 ring-gray-500/20",
};

export default function OrganizationStatusBadge({
  status,
  className = "",
}: OrganizationStatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${STATUS_STYLES[status]} ${className}`}
    >
      {status === "active" ? "Active" : "Inactive"}
    </span>
  );
}
