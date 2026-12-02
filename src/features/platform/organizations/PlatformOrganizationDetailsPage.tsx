import { useState, type FormEvent } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import axios from "axios";

import {
  getPlatformOrganizationById,
  updatePlatformOrganization,
} from "./platform-organization-details.service";

import type { UpdatePlatformOrganizationPayload } from "./platform-organization-details.service";

import type {
  OrganizationStatus,
  PlatformOrganization,
} from "./platform-organizations.types";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ?? "Something went wrong. Please try again."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function getStatusClasses(status: OrganizationStatus): string {
  switch (status) {
    case "active":
      return "bg-green-50 text-green-700";
    case "suspended":
      return "bg-amber-50 text-amber-700";
    case "cancelled":
      return "bg-red-50 text-red-700";
    default:
      return "bg-gray-100 text-gray-700";
  }
}

const inputClass =
  "w-full min-w-0 rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none transition focus:border-red-500 focus:ring-2 focus:ring-red-100";

const labelClass = "mb-1.5 block text-sm font-medium text-gray-700";

export default function PlatformOrganizationDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const {
    data: organization,
    isPending,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["platform-organization", id],
    queryFn: () => getPlatformOrganizationById(id!),
    enabled: Boolean(id),
  });

  if (isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-red-600" />
      </div>
    );
  }

  if (isError || !organization) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white px-5 py-16 text-center">
        <h2 className="font-semibold text-gray-900">
          Unable to load organization
        </h2>

        <p className="mt-2 text-sm text-gray-500">{getErrorMessage(error)}</p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
        >
          Try again
        </button>

        <div>
          <Link
            to="/platform/organizations"
            className="mt-4 inline-block text-sm font-medium text-gray-600 hover:text-red-600"
          >
            Back to organizations
          </Link>
        </div>
      </div>
    );
  }

  return (
    <OrganizationDetailsForm
      key={organization._id}
      organization={organization}
    />
  );
}

function OrganizationDetailsForm({
  organization,
}: {
  organization: PlatformOrganization;
}) {
  const queryClient = useQueryClient();
  const id = organization._id;

  const [name, setName] = useState(organization.name);
  const [slug, setSlug] = useState(organization.slug);
  const [timezone, setTimezone] = useState(
    organization.settings?.timezone ?? "Asia/Dhaka",
  );
  const [currency, setCurrency] = useState(
    organization.settings?.currency ?? "BDT",
  );
  const [officeRadiusMeters, setOfficeRadiusMeters] = useState(
    String(organization.settings?.officeRadiusMeters ?? 40),
  );
  const [latitude, setLatitude] = useState(
    organization.settings?.officeLocation
      ? String(organization.settings.officeLocation.latitude)
      : "",
  );
  const [longitude, setLongitude] = useState(
    organization.settings?.officeLocation
      ? String(organization.settings.officeLocation.longitude)
      : "",
  );

  const updateMutation = useMutation({
    mutationFn: (payload: UpdatePlatformOrganizationPayload) =>
      updatePlatformOrganization(id, payload),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["platform-organization", id],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-organizations"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["platform-dashboard"],
        }),
      ]);
    },
  });

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const hasLatitude = latitude.trim() !== "";
    const hasLongitude = longitude.trim() !== "";

    if (hasLatitude !== hasLongitude) return;

    const settings: NonNullable<UpdatePlatformOrganizationPayload["settings"]> =
      {
        timezone: timezone.trim(),
        currency: currency.trim().toUpperCase(),
        officeRadiusMeters: Number(officeRadiusMeters),
      };

    if (hasLatitude && hasLongitude) {
      settings.officeLocation = {
        latitude: Number(latitude),
        longitude: Number(longitude),
      };
    }

    updateMutation.mutate({
      name: name.trim(),
      slug: slug.trim(),
      settings,
    });
  }

  const hasInvalidLocation =
    (latitude.trim() === "") !== (longitude.trim() === "");

  const hasInvalidCoordinates =
    (latitude.trim() !== "" &&
      (!Number.isFinite(Number(latitude)) ||
        Number(latitude) < -90 ||
        Number(latitude) > 90)) ||
    (longitude.trim() !== "" &&
      (!Number.isFinite(Number(longitude)) ||
        Number(longitude) < -180 ||
        Number(longitude) > 180));

  const hasInvalidRadius =
    !officeRadiusMeters ||
    !Number.isFinite(Number(officeRadiusMeters)) ||
    Number(officeRadiusMeters) < 1 ||
    Number(officeRadiusMeters) > 1000;

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* Page heading */}
      <div>
        <Link
          to="/platform/organizations"
          className="text-sm font-medium text-gray-500 transition hover:text-red-600"
        >
          ← Back to organizations
        </Link>

        <div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0">
            <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">
              Organization details
            </h1>

            <p className="mt-1 text-sm text-gray-500">
              View and update organization information.
            </p>
          </div>

          <span
            className={`inline-flex w-fit shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusClasses(organization.status)}`}
          >
            {organization.status}
          </span>
        </div>
      </div>

      {/* Organization overview */}
      <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
        <h2 className="font-semibold text-gray-900">Organization overview</h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase text-gray-500">
              Organization ID
            </p>
            <p className="mt-1 break-all text-sm text-gray-900">
              {organization._id}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase text-gray-500">
              Created
            </p>
            <p className="mt-1 text-sm text-gray-900">
              {new Intl.DateTimeFormat("en", {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(organization.createdAt))}
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-xs font-medium uppercase text-gray-500">
              Subscription
            </p>
            <p className="mt-1 break-all text-sm text-gray-900">
              {organization.subscriptionId ?? "No subscription assigned"}
            </p>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="w-full min-w-0 space-y-6">
        {/* Organization information */}
        <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
          <div>
            <h2 className="font-semibold text-gray-900">Edit organization</h2>

            <p className="mt-1 text-sm text-gray-500">
              Update the organization's name and identifier.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
            <div className="min-w-0">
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
                onChange={(event) => setName(event.target.value)}
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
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
                onChange={(event) => setSlug(event.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </section>

        {/* Regional and attendance settings */}
        <section className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
          <div>
            <h2 className="font-semibold text-gray-900">
              Attendance and regional settings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Configure timezone, currency and office geolocation.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            <div className="min-w-0">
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

            <div className="min-w-0">
              <label htmlFor="organization-currency" className={labelClass}>
                Currency *
              </label>

              <input
                id="organization-currency"
                type="text"
                required
                minLength={3}
                maxLength={3}
                value={currency}
                onChange={(event) => setCurrency(event.target.value)}
                className={inputClass}
              />
            </div>

            <div className="min-w-0">
              <label htmlFor="office-radius" className={labelClass}>
                Office radius (meters) *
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

          {/* Office location */}
          <div className="mt-6 border-t border-gray-100 pt-5">
            <h3 className="text-sm font-semibold text-gray-900">
              Office location
            </h3>

            <p className="mt-1 text-xs text-gray-500">
              Enter both coordinates to set or update the office location. Leave
              both unchanged to retain the current location.
            </p>

            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label htmlFor="office-latitude" className={labelClass}>
                  Latitude
                </label>

                <input
                  id="office-latitude"
                  type="number"
                  step="any"
                  min={-90}
                  max={90}
                  value={latitude}
                  onChange={(event) => setLatitude(event.target.value)}
                  placeholder="22.359923"
                  className={inputClass}
                />
              </div>

              <div className="min-w-0">
                <label htmlFor="office-longitude" className={labelClass}>
                  Longitude
                </label>

                <input
                  id="office-longitude"
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  value={longitude}
                  onChange={(event) => setLongitude(event.target.value)}
                  placeholder="91.823850"
                  className={inputClass}
                />
              </div>
            </div>

            {(hasInvalidLocation || hasInvalidCoordinates) && (
              <p className="mt-3 text-sm text-red-600">
                Enter both valid coordinates. Latitude must be between -90 and
                90, and longitude between -180 and 180.
              </p>
            )}
          </div>
        </section>

        {/* Mutation feedback */}
        {updateMutation.isError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {getErrorMessage(updateMutation.error)}
          </div>
        )}

        {updateMutation.isSuccess && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            Organization updated successfully.
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-gray-200 pt-5 sm:flex-row">
          <Link
            to="/platform/organizations"
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-center text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
          >
            Back
          </Link>

          <button
            type="submit"
            disabled={
              updateMutation.isPending ||
              hasInvalidLocation ||
              hasInvalidCoordinates ||
              !name.trim() ||
              !slug.trim() ||
              !timezone.trim() ||
              currency.trim().length !== 3 ||
              hasInvalidRadius
            }
            className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateMutation.isPending ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
