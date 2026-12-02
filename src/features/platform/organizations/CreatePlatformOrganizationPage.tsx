import { useState, type FormEvent } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import { createPlatformOrganization } from "./platform-organization-create.service";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ??
      "Unable to create organization. Please try again."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function createSlug(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

export default function CreatePlatformOrganizationPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  const [adminFullName, setAdminFullName] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [timezone, setTimezone] = useState("Asia/Dhaka");
  const [currency, setCurrency] = useState("BDT");
  const [officeRadiusMeters, setOfficeRadiusMeters] = useState("40");

  const [showPassword, setShowPassword] = useState(false);

  const mutation = useMutation({
    mutationFn: createPlatformOrganization,
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["platform-organizations"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-dashboard"],
        }),
      ]);

      navigate("/platform/organizations", {
        replace: true,
      });
    },
  });

  function handleNameChange(value: string) {
    setName(value);

    if (!slugManuallyEdited) {
      setSlug(createSlug(value));
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (password !== confirmPassword) {
      return;
    }

    mutation.mutate({
      name: name.trim(),
      slug: slug.trim(),
      initialAdmin: {
        fullName: adminFullName.trim(),
        email: adminEmail.trim().toLowerCase(),
        password,
        confirmPassword,
      },
      settings: {
        timezone,
        currency: currency.toUpperCase(),
        officeRadiusMeters: Number(officeRadiusMeters),
      },
    });
  }

  const inputClass =
    "w-full min-w-0 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 hover:border-gray-400 focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-2 block text-sm font-medium text-gray-700";

  const sectionClass =
    "min-w-0 rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6 lg:p-7";

  return (
    <div className="w-full min-w-0 space-y-6 pb-8">
      {/* Page header */}
      <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-center">
        <div className="min-w-0">
          <Link
            to="/platform/organizations"
            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-red-600"
          >
            <span aria-hidden="true">←</span>
            Back to organizations
          </Link>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
            Create organization
          </h1>

          <p className="mt-1.5 text-sm text-gray-500">
            Set up a new organization and create its initial administrator
            account.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2 self-start rounded-lg border border-blue-100 bg-blue-50 px-3 py-2 sm:self-center">
          <span className="h-2 w-2 rounded-full bg-blue-500" />
          <span className="text-xs font-medium text-blue-700">
            New organization
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="w-full space-y-6">
        {/* Main form sections */}
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-2">
          {/* Organization information */}
          <section className={sectionClass}>
            <div className="mb-6 flex items-start gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1m4 0h1m-6 4h1m4 0h1m-5 8v-4h4v4" />
                </svg>
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-semibold text-gray-900">
                  Organization information
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Basic details used to identify this organization.
                </p>
              </div>
            </div>

            <div className="space-y-5">
              <div>
                <label htmlFor="organization-name" className={labelClass}>
                  Organization name <span className="text-red-500">*</span>
                </label>

                <input
                  id="organization-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={150}
                  value={name}
                  onChange={(event) => handleNameChange(event.target.value)}
                  placeholder="Example: Lead Bangladesh"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="organization-slug" className={labelClass}>
                  Organization slug <span className="text-red-500">*</span>
                </label>

                <input
                  id="organization-slug"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  value={slug}
                  onChange={(event) => {
                    setSlugManuallyEdited(true);
                    setSlug(createSlug(event.target.value));
                  }}
                  placeholder="lead-bangladesh"
                  className={inputClass}
                />

                <p className="mt-2 text-xs leading-relaxed text-gray-500">
                  Lowercase letters, numbers and hyphens only. Automatically
                  generated from the organization name.
                </p>
              </div>
            </div>
          </section>

          {/* Initial administrator */}
          <section className={sectionClass}>
            <div className="mb-6 flex items-start gap-3 border-b border-gray-100 pb-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  className="h-5 w-5"
                  aria-hidden="true"
                >
                  <circle cx="12" cy="8" r="4" />
                  <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
              </div>

              <div className="min-w-0">
                <h2 className="text-base font-semibold text-gray-900">
                  Initial administrator
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  This account becomes the organization owner and first admin.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="admin-name" className={labelClass}>
                  Full name <span className="text-red-500">*</span>
                </label>

                <input
                  id="admin-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={adminFullName}
                  onChange={(event) => setAdminFullName(event.target.value)}
                  placeholder="Administrator name"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="admin-email" className={labelClass}>
                  Email address <span className="text-red-500">*</span>
                </label>

                <input
                  id="admin-email"
                  type="email"
                  required
                  maxLength={254}
                  value={adminEmail}
                  onChange={(event) => setAdminEmail(event.target.value)}
                  placeholder="admin@example.com"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-password" className={labelClass}>
                  Initial password <span className="text-red-500">*</span>
                </label>

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Minimum 8 characters"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="admin-confirm-password" className={labelClass}>
                  Confirm password <span className="text-red-500">*</span>
                </label>

                <input
                  id="admin-confirm-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  placeholder="Enter password again"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-gray-600">
                  <input
                    type="checkbox"
                    checked={showPassword}
                    onChange={(event) => setShowPassword(event.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 accent-red-600"
                  />
                  Show passwords
                </label>

                {confirmPassword && password !== confirmPassword && (
                  <p className="mt-2 text-sm text-red-600">
                    Passwords do not match.
                  </p>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Organization settings */}
        <section className={sectionClass}>
          <div className="mb-6 flex items-start gap-3 border-b border-gray-100 pb-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="h-5 w-5"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5v.2h-2.4v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1L8 17l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H6.7v-2.4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9L8 8.6l1.7-1.7.1.1a1.7 1.7 0 0 0 1.9.3 1.7 1.7 0 0 0 1-1.5v-.2h2.4v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 0 0-.3 1.9 1.7 1.7 0 0 0 1.5 1h.2V14h-.2a1.7 1.7 0 0 0-1.5 1Z" />
              </svg>
            </div>

            <div className="min-w-0">
              <h2 className="text-base font-semibold text-gray-900">
                Organization settings
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Configure the default regional and attendance settings.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <div>
              <label htmlFor="organization-timezone" className={labelClass}>
                Timezone <span className="text-red-500">*</span>
              </label>

              <input
                id="organization-timezone"
                type="text"
                required
                maxLength={100}
                value={timezone}
                onChange={(event) => setTimezone(event.target.value)}
                placeholder="Asia/Dhaka"
                className={inputClass}
              />

              <p className="mt-2 text-xs text-gray-500">
                Used for attendance dates and working schedules.
              </p>
            </div>

            <div>
              <label htmlFor="organization-currency" className={labelClass}>
                Currency <span className="text-red-500">*</span>
              </label>

              <select
                id="organization-currency"
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                className={inputClass}
              >
                <option value="BDT">BDT - Bangladeshi Taka</option>
                <option value="USD">USD - US Dollar</option>
                <option value="EUR">EUR - Euro</option>
                <option value="GBP">GBP - British Pound</option>
                <option value="INR">INR - Indian Rupee</option>
              </select>

              <p className="mt-2 text-xs text-gray-500">
                Default currency for this organization.
              </p>
            </div>

            <div>
              <label htmlFor="office-radius" className={labelClass}>
                Default office radius (meters){" "}
                <span className="text-red-500">*</span>
              </label>

              <input
                id="office-radius"
                type="number"
                required
                min={1}
                max={1000}
                value={officeRadiusMeters}
                onChange={(event) => setOfficeRadiusMeters(event.target.value)}
                className={inputClass}
              />

              <p className="mt-2 text-xs text-gray-500">
                Default allowed distance for office attendance verification.
              </p>
            </div>
          </div>
        </section>

        {/* API error */}
        {mutation.isError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3.5 text-sm text-red-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              className="mt-0.5 h-5 w-5 shrink-0"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" />
              <path d="M12 8v5m0 3h.01" />
            </svg>

            <p>{getErrorMessage(mutation.error)}</p>
          </div>
        )}

        {/* Form actions */}
        <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:items-center">
          <p className="text-xs text-gray-500">
            Fields marked with <span className="text-red-500">*</span> are
            required.
          </p>

          <div className="flex flex-col-reverse gap-3 sm:flex-row">
            <Link
              to="/platform/organizations"
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={
                mutation.isPending ||
                password !== confirmPassword ||
                !name.trim() ||
                !slug.trim() ||
                !adminFullName.trim() ||
                !adminEmail.trim() ||
                !password ||
                !confirmPassword ||
                !timezone.trim() ||
                !officeRadiusMeters ||
                Number(officeRadiusMeters) < 1 ||
                Number(officeRadiusMeters) > 1000
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {mutation.isPending ? (
                <>
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="3"
                      opacity="0.25"
                    />
                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                  Creating organization...
                </>
              ) : (
                "Create organization"
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
