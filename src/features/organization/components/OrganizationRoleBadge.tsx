import type { OrganizationMemberRole } from "../types/organization-member.types";

interface OrganizationRoleBadgeProps {
  role: OrganizationMemberRole;
  className?: string;
}

const ROLE_LABELS: Record<OrganizationMemberRole, string> = {
  owner: "Owner",
  admin: "Admin",
  moderator: "Moderator",
  employee: "Employee",
};

const ROLE_STYLES: Record<OrganizationMemberRole, string> = {
  owner: "bg-purple-50 text-purple-700 ring-purple-600/20",
  admin: "bg-blue-50 text-blue-700 ring-blue-600/20",
  moderator: "bg-amber-50 text-amber-700 ring-amber-600/20",
  employee: "bg-gray-100 text-gray-700 ring-gray-500/20",
};

export default function OrganizationRoleBadge({
  role,
  className = "",
}: OrganizationRoleBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${ROLE_STYLES[role]} ${className}`}
    >
      {ROLE_LABELS[role]}
    </span>
  );
}
