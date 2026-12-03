import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { FiRefreshCw, FiX } from "react-icons/fi";

import { adminApi, organizationApiPath } from "../../../lib/api";

import ModeratorPermissionEditor from "./ModeratorPermissionEditor";
import type {
  OrganizationMembership,
  OrganizationMembershipStatus,
  UpdateOrganizationMembershipInput,
} from "../types/organization-member.types";

interface EditOrganizationMemberModalProps {
  organizationId: string;
  membership: OrganizationMembership;
  onClose: () => void;
  onSuccess?: () => void;
}

interface UpdateMembershipApiResponse {
  success: boolean;
  message: string;
  data: {
    membership: OrganizationMembership;
  };
}

type EditableAdminRole = "admin" | "moderator";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ??
      error.response?.data?.error ??
      "Something went wrong. Please try again."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function getMemberName(membership: OrganizationMembership): string {
  return membership.member?.fullName ?? "Unknown member";
}

export default function EditOrganizationMemberModal({
  organizationId,
  membership,
  onClose,
  onSuccess,
}: EditOrganizationMemberModalProps) {
  const queryClient = useQueryClient();

  const [role, setRole] = useState<EditableAdminRole>(
    membership.memberType === "admin" && membership.role === "moderator"
      ? "moderator"
      : "admin",
  );

  const [status, setStatus] = useState<OrganizationMembershipStatus>(
    membership.status,
  );

  const [permissions, setPermissions] = useState<string[]>(
    membership.permissions ?? [],
  );

  useEffect(() => {
    setRole(
      membership.memberType === "admin" && membership.role === "moderator"
        ? "moderator"
        : "admin",
    );
    setStatus(membership.status);
    setPermissions(membership.permissions ?? []);
  }, [membership]);

  const updateMutation = useMutation({
    mutationFn: async (payload: UpdateOrganizationMembershipInput) => {
      const response = await adminApi.patch<UpdateMembershipApiResponse>(
        organizationApiPath(
          organizationId,
          `members/${encodeURIComponent(membership._id)}`,
        ),
        payload,
      );

      return response.data.data.membership;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["organization-members", organizationId],
      });

      onSuccess?.();
      onClose();
    },
  });

  function handleSave() {
    const payload: UpdateOrganizationMembershipInput = {
      status,
      ...(membership.memberType === "admin"
        ? {
            role,
            ...(role === "moderator" ? { permissions } : {}),
          }
        : {}),
    };

    updateMutation.mutate(payload);
  }

  if (membership.role === "owner") {
    return null;
  }

  const isAdminMember = membership.memberType === "admin";
  const memberName = getMemberName(membership);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-organization-member-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="edit-organization-member-title"
              className="text-lg font-bold text-[#030708]"
            >
              Edit Organization Member
            </h2>
            <p className="mt-1 text-sm text-slate-500">{memberName}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updateMutation.isPending}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <FiX size={19} />
          </button>
        </div>

        <div className="max-h-[calc(90vh-145px)] space-y-6 overflow-y-auto p-5 sm:p-6">
          {updateMutation.isError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {getErrorMessage(updateMutation.error)}
            </p>
          )}

          <section>
            <h3 className="text-sm font-semibold text-[#030708]">
              Membership Information
            </h3>

            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Member type
                </p>
                <p className="mt-1 text-sm font-semibold capitalize text-slate-800">
                  {membership.memberType}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-500">Member</p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {memberName}
                </p>
              </div>
            </div>
          </section>

          {isAdminMember && (
            <section>
              <label
                htmlFor="organization-member-role"
                className="mb-2 block text-sm font-semibold text-[#030708]"
              >
                Organization Role
              </label>

              <select
                id="organization-member-role"
                value={role}
                onChange={(event) => {
                  setRole(event.target.value as EditableAdminRole);
                  updateMutation.reset();
                }}
                className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#F40026] focus:ring-2 focus:ring-[#F40026]/10"
              >
                <option value="admin">Admin</option>
                <option value="moderator">Moderator</option>
              </select>

              <p className="mt-1.5 text-xs text-slate-500">
                Admins have full organization permissions. Moderators receive
                only the permissions selected below.
              </p>
            </section>
          )}

          {isAdminMember && role === "moderator" && (
            <ModeratorPermissionEditor
              permissions={permissions}
              onChange={(nextPermissions) => {
                setPermissions(nextPermissions);
                updateMutation.reset();
              }}
            />
          )}

          <section>
            <label
              htmlFor="organization-member-status"
              className="mb-2 block text-sm font-semibold text-[#030708]"
            >
              Membership Status
            </label>

            <select
              id="organization-member-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as OrganizationMembershipStatus);
                updateMutation.reset();
              }}
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition focus:border-[#F40026] focus:ring-2 focus:ring-[#F40026]/10"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <p className="mt-1.5 text-xs text-slate-500">
              Inactive members will no longer have access through this
              organization membership.
            </p>
          </section>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
          <button
            type="button"
            onClick={onClose}
            disabled={updateMutation.isPending}
            className="h-10 rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F40026] px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateMutation.isPending && (
              <FiRefreshCw size={15} className="animate-spin" />
            )}
            {updateMutation.isPending ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </section>
    </div>
  );
}
