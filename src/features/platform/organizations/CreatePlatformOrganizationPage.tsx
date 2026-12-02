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
    "w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

  const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/platform/organizations"
          className="text-sm font-medium text-gray-500 hover:text-red-600"
        >
          ← Back to organizations
        </Link>

        <h1 className="mt-3 text-2xl font-bold text-gray-900">
          Create organization
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create a new organization and its initial administrator account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Organization information
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Basic details used to identify this organization.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="organization-name" className={labelClass}>
                Organization name *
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

            <div className="sm:col-span-2">
              <label htmlFor="organization-slug" className={labelClass}>
                Organization slug *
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

              <p className="mt-1.5 text-xs text-gray-500">
                Lowercase letters, numbers and hyphens only. Automatically
                generated from the organization name.
              </p>
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Initial administrator
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              This account will become the organization owner and first admin.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="admin-name" className={labelClass}>
                Full name *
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
                Email address *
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
                Initial password *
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
                Confirm password *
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
              <label className="flex items-center gap-2 text-sm text-gray-600">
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

        <section className="rounded-xl border border-gray-200 bg-white p-5 sm:p-6">
          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Organization settings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Default regional and attendance settings.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="organization-timezone" className={labelClass}>
                Timezone *
              </label>

              <input
                id="organization-timezone"
                type="text"
                required
                maxLength={100}
                value={timezone}
                onChange={(event) => setTimezone(event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="organization-currency" className={labelClass}>
                Currency *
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
            </div>

            <div>
              <label htmlFor="office-radius" className={labelClass}>
                Default office radius (meters) *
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
            </div>
          </div>
        </section>

        {mutation.isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {getErrorMessage(mutation.error)}
          </div>
        )}

        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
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
              !timezone.trim()
            }
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {mutation.isPending
              ? "Creating organization..."
              : "Create organization"}
          </button>
        </div>
      </form>
    </div>
  );
}
