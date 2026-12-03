import { FiCalendar, FiMail, FiUser } from "react-icons/fi";

import type { AccountProfile } from "../types/account.types";

interface AccountProfileCardProps {
  profile: AccountProfile;
  onEdit: () => void;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not available";
  }

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function AccountProfileCard({
  profile,
  onEdit,
}: AccountProfileCardProps) {
  const initial = profile.fullName.trim().charAt(0).toUpperCase() || "A";

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-red-50 text-2xl font-semibold text-[#F40026]">
            {initial}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-lg font-semibold text-gray-900">
              {profile.fullName}
            </h2>
            <p className="mt-1 text-sm capitalize text-gray-500">
              {profile.role.replaceAll("_", " ")}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center justify-center rounded-lg bg-[#F40026] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-red-700"
        >
          Edit profile
        </button>
      </div>

      <div className="mt-6 grid gap-5 border-t border-gray-100 pt-6 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <FiUser className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Full name
            </p>
            <p className="mt-1 break-words text-sm font-medium text-gray-800">
              {profile.fullName}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <FiMail className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Email address
            </p>
            <p className="mt-1 break-all text-sm font-medium text-gray-800">
              {profile.email}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <FiCalendar className="mt-0.5 h-5 w-5 shrink-0 text-gray-400" />
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
              Account created
            </p>
            <p className="mt-1 text-sm font-medium text-gray-800">
              {formatDate(profile.createdAt)}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
