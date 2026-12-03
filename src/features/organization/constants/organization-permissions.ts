import type { OrganizationMemberRole } from "../types/organization-member.types";

export const ORGANIZATION_PERMISSIONS = [
  "organization.dashboard.view",

  "organization.members.view",
  "organization.members.manage",

  "employees.view",
  "employees.create",
  "employees.update",
  "employees.deactivate",

  "attendance.view",
  "attendance.manage",
  "attendance.review",
  "attendance.correct",

  "schedules.view",
  "schedules.manage",

  "departments.view",
  "departments.manage",

  "organization.settings.view",
  "organization.settings.manage",

  "reports.view",
  "reports.export",
] as const;

export type OrganizationPermission = (typeof ORGANIZATION_PERMISSIONS)[number];

export const ORGANIZATION_PERMISSION_LABELS: Record<
  OrganizationPermission,
  string
> = {
  "organization.dashboard.view": "View dashboard",

  "organization.members.view": "View organization members",
  "organization.members.manage": "Manage organization members",

  "employees.view": "View employees",
  "employees.create": "Create employees",
  "employees.update": "Update employees",
  "employees.deactivate": "Deactivate employees",

  "attendance.view": "View attendance",
  "attendance.manage": "Manage attendance",
  "attendance.review": "Review attendance",
  "attendance.correct": "Correct attendance",

  "schedules.view": "View schedules",
  "schedules.manage": "Manage schedules",

  "departments.view": "View departments",
  "departments.manage": "Manage departments",

  "organization.settings.view": "View organization settings",
  "organization.settings.manage": "Manage organization settings",

  "reports.view": "View reports",
  "reports.export": "Export reports",
};

export const ORGANIZATION_PERMISSION_GROUPS = [
  {
    label: "Dashboard",
    permissions: ["organization.dashboard.view"],
  },
  {
    label: "Organization Members",
    permissions: ["organization.members.view", "organization.members.manage"],
  },
  {
    label: "Employees",
    permissions: [
      "employees.view",
      "employees.create",
      "employees.update",
      "employees.deactivate",
    ],
  },
  {
    label: "Attendance",
    permissions: [
      "attendance.view",
      "attendance.manage",
      "attendance.review",
      "attendance.correct",
    ],
  },
  {
    label: "Schedules",
    permissions: ["schedules.view", "schedules.manage"],
  },
  {
    label: "Departments",
    permissions: ["departments.view", "departments.manage"],
  },
  {
    label: "Organization Settings",
    permissions: ["organization.settings.view", "organization.settings.manage"],
  },
  {
    label: "Reports",
    permissions: ["reports.view", "reports.export"],
  },
] as const satisfies {
  label: string;
  permissions: readonly OrganizationPermission[];
}[];

export const ORGANIZATION_ROLE_DEFAULT_PERMISSIONS: Record<
  OrganizationMemberRole,
  readonly OrganizationPermission[]
> = {
  owner: ORGANIZATION_PERMISSIONS,
  admin: ORGANIZATION_PERMISSIONS,
  moderator: [],
  employee: [],
};
