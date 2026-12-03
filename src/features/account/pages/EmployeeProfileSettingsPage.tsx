import { useState, type FormEvent } from "react";

import { useAuth } from "../../auth/useAuth";
import EmployeeProfilePhotoCard from "../components/EmployeeProfilePhotoCard";
import { updateEmployeeProfile } from "../services/employee-profile.service";

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}

export default function EmployeeProfileSettingsPage() {
  const { employee, updateEmployee } = useAuth();

  const [fullName, setFullName] = useState(employee?.fullName ?? "");
  const [nickname, setNickname] = useState(employee?.nickname ?? "");
  const [officialEmail, setOfficialEmail] = useState(
    employee?.officialEmail ?? "",
  );

  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!employee) return null;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");

    const normalizedName = fullName.trim();
    const normalizedNickname = nickname.trim();
    const normalizedEmail = officialEmail.trim().toLowerCase();

    if (normalizedName.length < 2) {
      setError("Full name must contain at least 2 characters.");
      return;
    }

    if (normalizedNickname.length > 40) {
      setError("Nickname cannot exceed 40 characters.");
      return;
    }

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setError("Please enter a valid official email address.");
      return;
    }

    setIsSaving(true);

    try {
      const updatedEmployee = await updateEmployeeProfile({
        fullName: normalizedName,
        nickname: normalizedNickname || null,
        ...(normalizedEmail ? { officialEmail: normalizedEmail } : {}),
      });

      updateEmployee(updatedEmployee);

      setFullName(updatedEmployee.fullName);
      setNickname(updatedEmployee.nickname ?? "");
      setOfficialEmail(updatedEmployee.officialEmail ?? "");

      setSuccess("Your profile has been updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  const workMode = employee.employmentType === "remote" ? "Remote" : "Office";

  const approvedLocation =
    employee.employmentType === "remote" && employee.homeLocation
      ? `${employee.homeLocation.latitude.toFixed(6)}, ${employee.homeLocation.longitude.toFixed(6)}`
      : (employee.attendanceLocation?.label ?? "Not provided");

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Account Settings
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage your personal information and profile photo.
        </p>
      </div>

      <EmployeeProfilePhotoCard />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-slate-900">
            Personal information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Update the information you are allowed to manage.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="profile-full-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Full name
              </label>
              <input
                id="profile-full-name"
                type="text"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                required
                minLength={2}
                maxLength={100}
                autoComplete="name"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#F40026] focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div>
              <label
                htmlFor="profile-nickname"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Nickname
              </label>
              <input
                id="profile-nickname"
                type="text"
                value={nickname}
                onChange={(event) => setNickname(event.target.value)}
                maxLength={40}
                placeholder="Your preferred name"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#F40026] focus:ring-2 focus:ring-red-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="profile-official-email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Official email
              </label>
              <input
                id="profile-official-email"
                type="email"
                value={officialEmail}
                onChange={(event) => setOfficialEmail(event.target.value)}
                maxLength={254}
                autoComplete="email"
                placeholder="name@company.com"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-[#F40026] focus:ring-2 focus:ring-red-100"
              />
              <p className="mt-2 text-xs text-slate-500">
                Your employee login will continue to use your registered phone
                number.
              </p>
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700"
            >
              {success}
            </p>
          )}

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={isSaving}
              className="rounded-xl bg-[#F40026] px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving changes..." : "Save changes"}
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-base font-bold text-slate-900">
            Employment information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            These details are managed by your organization administrator.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <ReadOnlyField label="Employee ID" value={employee.employeeCode} />
          <ReadOnlyField label="Phone number" value={employee.phoneNumber} />
          <ReadOnlyField label="Designation" value={employee.designation} />
          <ReadOnlyField label="Department" value={employee.department ?? ""} />
          <ReadOnlyField label="Work mode" value={workMode} />
          <ReadOnlyField
            label={
              employee.employmentType === "remote"
                ? "Approved home location"
                : "Attendance location"
            }
            value={approvedLocation}
          />
        </div>
      </section>
    </div>
  );
}
