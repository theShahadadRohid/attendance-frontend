import { useState } from "react";
import { AxiosError } from "axios";
import { FiAlertCircle, FiUser } from "react-icons/fi";

import AccountProfileCard from "../components/AccountProfileCard";
import EditAccountProfileForm from "../components/EditAccountProfileForm";
import {
  useMyAccountProfile,
  useUpdateMyAccountProfile,
} from "../hooks/useMyAccountProfile";

import type { UpdateAccountProfileInput } from "../types/account.types";

interface ApiErrorResponse {
  message?: string;
}

export default function MyAccountPage() {
  const [isEditing, setIsEditing] = useState(false);

  const {
    data: profile,
    isLoading,
    isError,
    error,
    refetch,
  } = useMyAccountProfile();

  const { updateProfile, isUpdating, updateError, resetUpdateError } =
    useUpdateMyAccountProfile();

  async function handleUpdate(input: UpdateAccountProfileInput) {
    try {
      await updateProfile(input);
      setIsEditing(false);
    } catch {
      // The mutation error is displayed in the edit form.
    }
  }

  function handleEdit() {
    resetUpdateError();
    setIsEditing(true);
  }

  const updateErrorMessage =
    updateError instanceof AxiosError
      ? (updateError.response?.data as ApiErrorResponse | undefined)?.message
      : null;

  if (isLoading) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="h-56 animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  if (isError || !profile) {
    const errorMessage =
      error instanceof AxiosError
        ? (error.response?.data as ApiErrorResponse | undefined)?.message
        : null;

    return (
      <div className="rounded-xl border border-red-100 bg-white p-6">
        <div className="flex items-start gap-3">
          <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />
          <div>
            <h2 className="font-semibold text-gray-900">
              Unable to load your account
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {errorMessage ||
                "Something went wrong while loading your profile."}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-lg bg-[#F40026] px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700"
            >
              Try again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <FiUser className="h-5 w-5 text-[#F40026]" />
          <h1 className="text-2xl font-semibold text-gray-900">My Account</h1>
        </div>
        <p className="mt-1 text-sm text-gray-500">
          Manage your personal account information.
        </p>
      </div>

      <AccountProfileCard profile={profile} onEdit={handleEdit} />

      {isEditing && (
        <EditAccountProfileForm
          profile={profile}
          isSaving={isUpdating}
          errorMessage={updateErrorMessage || null}
          onClose={() => {
            if (!isUpdating) {
              setIsEditing(false);
              resetUpdateError();
            }
          }}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}
