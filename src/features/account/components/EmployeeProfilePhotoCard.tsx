import { useRef, useState } from "react";

import { useAuth } from "../../auth/useAuth";
import {
  uploadEmployeeProfilePhoto,
  removeEmployeeProfilePhoto,
} from "../services/employee-profile.service";
import { compressProfilePhoto } from "../utils/compress-profile-photo";

export default function EmployeeProfilePhotoCard() {
  const { employee, updateEmployee } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);
  const [error, setError] = useState("");

  if (!employee) return null;

  const photoUrl = employee.profilePhoto?.url;

  async function handlePhotoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");
    setIsUploading(true);

    try {
      const compressedFile = await compressProfilePhoto(file);
      const result = await uploadEmployeeProfilePhoto(compressedFile);

      updateEmployee({
        profilePhoto: { url: result.url },
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload your profile photo.",
      );
    } finally {
      setIsUploading(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleRemovePhoto() {
    setError("");
    setIsRemoving(true);

    try {
      await removeEmployeeProfilePhoto();
      updateEmployee({ profilePhoto: null });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to remove your profile photo.",
      );
    } finally {
      setIsRemoving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-slate-100">
          {photoUrl ? (
            <img
              src={photoUrl}
              alt="Employee profile"
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="text-3xl font-bold text-slate-400">
              {employee.fullName.charAt(0).toUpperCase()}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-base font-bold text-slate-900">Profile photo</h2>

          <p className="mt-1 text-sm leading-6 text-slate-500">
            Upload a JPG, PNG, or WebP image. Images are automatically
            compressed before upload.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading || isRemoving}
              className="rounded-lg bg-[#F40026] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isUploading
                ? "Uploading..."
                : photoUrl
                  ? "Change photo"
                  : "Upload photo"}
            </button>

            {photoUrl && (
              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={isUploading || isRemoving}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isRemoving ? "Removing..." : "Remove photo"}
              </button>
            )}
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
