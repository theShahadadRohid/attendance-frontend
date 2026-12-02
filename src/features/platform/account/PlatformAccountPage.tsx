import { useState, type FormEvent } from "react";
import { AxiosError } from "axios";
import { FiLock, FiShield, FiUser } from "react-icons/fi";

import { usePlatformAuth } from "../../platform-auth/usePlatformAuth";
import {
  changePlatformPassword,
  type ChangePlatformPasswordPayload,
} from "../../platform-auth/platform-auth.service";

function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    return (
      error.response?.data?.message ??
      "Unable to update your password. Please try again."
    );
  }

  return "Something went wrong. Please try again.";
}

function formatRole(role: string): string {
  return role
    .replaceAll("_", " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export default function PlatformAccountPage() {
  const { platformUser } = usePlatformAuth();

  const [form, setForm] = useState<ChangePlatformPasswordPayload>({
    currentPassword: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function updateField(
    field: keyof ChangePlatformPasswordPayload,
    value: string,
  ) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSuccessMessage("");
    setErrorMessage("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (form.newPassword.length < 12) {
      setErrorMessage("New password must contain at least 12 characters.");
      return;
    }

    if (form.newPassword !== form.confirmNewPassword) {
      setErrorMessage("New password and confirmation do not match.");
      return;
    }

    if (form.currentPassword === form.newPassword) {
      setErrorMessage(
        "New password must be different from your current password.",
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await changePlatformPassword(form);

      setForm({
        currentPassword: "",
        newPassword: "",
        confirmNewPassword: "",
      });

      setSuccessMessage("Your password has been changed successfully.");
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  const permissions = platformUser?.permissions ?? [];

  return (
    <div className="w-full min-w-0 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Account</h1>
        <p className="mt-1 text-sm text-slate-500">
          View your platform account information and manage your password.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-50 text-[#F40026]">
            <FiUser size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Profile information
            </h2>
            <p className="text-xs text-slate-500">
              Your platform account details
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
          <div>
            <p className="text-xs font-medium text-slate-500">Full name</p>
            <p className="mt-1 break-words text-sm font-semibold text-slate-900">
              {platformUser?.fullName || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Email address</p>
            <p className="mt-1 break-all text-sm font-semibold text-slate-900">
              {platformUser?.email || "Not available"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Account role</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              {platformUser?.role
                ? formatRole(platformUser.role)
                : "Not available"}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-500">Account type</p>
            <p className="mt-1 text-sm font-semibold text-slate-900">
              Platform account
            </p>
          </div>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FiShield size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Account permissions
            </h2>
            <p className="text-xs text-slate-500">
              Permissions assigned to your account
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6">
          {permissions.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {permissions.map((permission) => (
                <span
                  key={permission}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700"
                >
                  {permission}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No permissions are currently available in this session.
            </p>
          )}
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <FiLock size={19} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">Change password</h2>
            <p className="text-xs text-slate-500">
              Choose a strong password with at least 12 characters.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="md:col-span-2">
              <label
                htmlFor="currentPassword"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Current password
              </label>
              <input
                id="currentPassword"
                type="password"
                autoComplete="current-password"
                required
                maxLength={128}
                value={form.currentPassword}
                onChange={(event) =>
                  updateField("currentPassword", event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#F40026] focus:ring-2 focus:ring-red-100"
                placeholder="Enter your current password"
              />
            </div>

            <div>
              <label
                htmlFor="newPassword"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                New password
              </label>
              <input
                id="newPassword"
                type="password"
                autoComplete="new-password"
                required
                minLength={12}
                maxLength={128}
                value={form.newPassword}
                onChange={(event) =>
                  updateField("newPassword", event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#F40026] focus:ring-2 focus:ring-red-100"
                placeholder="At least 12 characters"
              />
            </div>

            <div>
              <label
                htmlFor="confirmNewPassword"
                className="mb-1.5 block text-sm font-medium text-slate-700"
              >
                Confirm new password
              </label>
              <input
                id="confirmNewPassword"
                type="password"
                autoComplete="new-password"
                required
                maxLength={128}
                value={form.confirmNewPassword}
                onChange={(event) =>
                  updateField("confirmNewPassword", event.target.value)
                }
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-[#F40026] focus:ring-2 focus:ring-red-100"
                placeholder="Confirm your new password"
              />
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              {successMessage}
            </div>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center rounded-xl bg-[#F40026] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Updating..." : "Update password"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
