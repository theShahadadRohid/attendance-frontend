import { useEffect, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  FiCalendar,
  FiClock,
  FiEdit2,
  FiPlus,
  FiRefreshCw,
  FiSave,
  FiTrash2,
} from "react-icons/fi";

import { adminApi, organizationApiPath } from "../../lib/api";
import { useAuth } from "../auth/useAuth";

interface CheckoutPolicy {
  earlyCheckoutBefore: string;
  normalCheckoutUntil: string;
}

interface CompanySchedule {
  timeZone: string;
  workingDays: number[];
  checkIn: {
    officeStartTime: string;
    onTimeUntil: string;
    yellowLateUntil: string;
    redLateFrom: string;
    lateReasonRequired: boolean;
  };
  checkOut: {
    intern: CheckoutPolicy;
    normalEmployee: CheckoutPolicy;
    latestCheckoutTime: string;
    autoCheckoutEnabled: boolean;
    autoCheckoutTime: string;
    flagAutoCheckoutForReview: boolean;
  };
  absence: {
    autoMarkAbsent: boolean;
    markAbsentAfter: string;
  };
}

interface Holiday {
  _id: string;
  date: string;
  name: string;
  description?: string;
}

interface ApiResponse<T> {
  message: string;
  data: T;
}

interface ScheduleResponse {
  schedule: CompanySchedule;
}

interface HolidaysResponse {
  holidays: Holiday[];
}

interface HolidayForm {
  date: string;
  name: string;
  description: string;
}

const DAYS = [
  { value: 0, label: "Sun" },
  { value: 1, label: "Mon" },
  { value: 2, label: "Tue" },
  { value: 3, label: "Wed" },
  { value: 4, label: "Thu" },
  { value: 5, label: "Fri" },
  { value: 6, label: "Sat" },
];

const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-[#F40026] focus:ring-2 focus:ring-[#F40026]/10";

const labelClass = "mb-1 block text-xs font-semibold text-slate-600";

const defaultHolidayForm: HolidayForm = {
  date: "",
  name: "",
  description: "",
};

function getErrorMessage(error: unknown): string {
  const axiosError = error as {
    response?: {
      data?: {
        message?: unknown;
        error?: unknown;
      };
    };
  };

  const data = axiosError.response?.data;

  if (typeof data?.message === "string") {
    return data.message;
  }

  if (typeof data?.error === "string") {
    return data.error;
  }

  if (
    data?.error &&
    typeof data.error === "object" &&
    "message" in data.error &&
    typeof data.error.message === "string"
  ) {
    return data.error.message;
  }

  return "Something went wrong. Please check your input and try again.";
}

function Section({
  title,
  description,
  children,
  action,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <section className="min-w-0 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold text-[#030708]">{title}</h2>
          {description && (
            <p className="mt-0.5 text-xs text-slate-500">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-100 px-3 py-2.5 transition hover:bg-slate-50">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 shrink-0 cursor-pointer rounded border-slate-300 accent-[#F40026]"
      />
      <span className="text-xs font-medium text-slate-700">{label}</span>
    </label>
  );
}

function TimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label}>
      <input
        type="time"
        className={inputClass}
        value={value?.slice(0, 5) ?? ""}
        onChange={(event) => onChange(event.target.value)}
        required
      />
    </Field>
  );
}

export default function ScheduleManagementPage() {
  const queryClient = useQueryClient();
  const { activeOrganizationId } = useAuth();

  const organizationId = activeOrganizationId;

  const scheduleQueryKey = ["company-schedule", organizationId];
  const holidaysQueryKey = ["company-holidays", organizationId];

  const [scheduleForm, setScheduleForm] = useState<CompanySchedule | null>(
    null,
  );
  const [holidayForm, setHolidayForm] =
    useState<HolidayForm>(defaultHolidayForm);
  const [editingHolidayId, setEditingHolidayId] = useState<string | null>(null);
  const [pageError, setPageError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Fetch organization schedule.
  const scheduleQuery = useQuery({
    queryKey: scheduleQueryKey,
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) {
        throw new Error("An active organization is required.");
      }

      const response = await adminApi.get<ApiResponse<ScheduleResponse>>(
        organizationApiPath(organizationId, "schedules/"),
      );

      return response.data.data.schedule;
    },
  });

  // Fetch organization holidays.
  const holidaysQuery = useQuery({
    queryKey: holidaysQueryKey,
    enabled: Boolean(organizationId),
    queryFn: async () => {
      if (!organizationId) {
        throw new Error("An active organization is required.");
      }

      const response = await adminApi.get<ApiResponse<HolidaysResponse>>(
        organizationApiPath(organizationId, "schedules/holidays"),
      );

      return response.data.data.holidays;
    },
  });

  useEffect(() => {
    setScheduleForm(scheduleQuery.data ?? null);
  }, [organizationId, scheduleQuery.data]);

  useEffect(() => {
    setHolidayForm(defaultHolidayForm);
    setEditingHolidayId(null);
    setPageError("");
    setSuccessMessage("");
  }, [organizationId]);

  // Save schedule.
  const updateScheduleMutation = useMutation({
    mutationFn: async (input: CompanySchedule) => {
      if (!organizationId) {
        throw new Error("An active organization is required.");
      }

      const toHHmm = (value: string): string => {
        if (!value) return value;

        const match = value.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);

        if (!match) return value;

        return `${match[1].padStart(2, "0")}:${match[2]}`;
      };

      const payload = {
        workingDays: input.workingDays,
        checkIn: {
          ...input.checkIn,
          officeStartTime: toHHmm(input.checkIn.officeStartTime),
          onTimeUntil: toHHmm(input.checkIn.onTimeUntil),
          yellowLateUntil: toHHmm(input.checkIn.yellowLateUntil),
          redLateFrom: toHHmm(input.checkIn.redLateFrom),
        },
        checkOut: {
          intern: {
            earlyCheckoutBefore: toHHmm(
              input.checkOut.intern.earlyCheckoutBefore,
            ),
            normalCheckoutUntil: toHHmm(
              input.checkOut.intern.normalCheckoutUntil,
            ),
          },
          normalEmployee: {
            earlyCheckoutBefore: toHHmm(
              input.checkOut.normalEmployee.earlyCheckoutBefore,
            ),
            normalCheckoutUntil: toHHmm(
              input.checkOut.normalEmployee.normalCheckoutUntil,
            ),
          },
          latestCheckoutTime: toHHmm(input.checkOut.latestCheckoutTime),
          autoCheckoutEnabled: input.checkOut.autoCheckoutEnabled,
          autoCheckoutTime: toHHmm(input.checkOut.autoCheckoutTime),
          flagAutoCheckoutForReview: input.checkOut.flagAutoCheckoutForReview,
        },
        absence: {
          ...input.absence,
          markAbsentAfter: toHHmm(input.absence.markAbsentAfter),
        },
      };

      console.log("SCHEDULE FORM STATE:", scheduleForm);
      console.log("SCHEDULE PATCH PAYLOAD:", payload);

      for (const [section, fields] of Object.entries(payload)) {
        if (typeof fields !== "object" || fields === null) continue;

        for (const [field, value] of Object.entries(fields)) {
          if (typeof value === "string") {
            console.log(`${section}.${field} =`, JSON.stringify(value));
          }
        }
      }

      const response = await adminApi.patch<ApiResponse<ScheduleResponse>>(
        organizationApiPath(organizationId, "schedules/"),
        payload,
      );

      return response.data.data.schedule;
    },
    onSuccess: (schedule) => {
      queryClient.setQueryData(scheduleQueryKey, schedule);
      setScheduleForm(schedule);
      setPageError("");
      setSuccessMessage("Company schedule updated successfully.");
    },
    onError: (error) => {
      const response = (error as any).response?.data;

      console.error("Validation errors:");
      console.table(response?.error?.details);

      console.log(
        "Full validation response:",
        JSON.stringify(response, null, 2),
      );

      setPageError(response?.error?.message || "Schedule update failed.");
      setSuccessMessage("");
    },
  });

  // Create holiday.
  const createHolidayMutation = useMutation({
    mutationFn: async (input: HolidayForm) => {
      if (!organizationId) {
        throw new Error("An active organization is required.");
      }

      await adminApi.post(
        organizationApiPath(organizationId, "schedules/holidays"),
        {
          date: input.date,
          name: input.name.trim(),
          ...(input.description.trim() && {
            description: input.description.trim(),
          }),
        },
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: holidaysQueryKey,
      });

      setHolidayForm(defaultHolidayForm);
      setPageError("");
      setSuccessMessage("Holiday created successfully.");
    },
    onError: (error) => {
      setPageError(getErrorMessage(error));
      setSuccessMessage("");
    },
  });

  // Update holiday.
  const updateHolidayMutation = useMutation({
    mutationFn: async ({
      id,
      name,
      description,
    }: {
      id: string;
      name: string;
      description: string;
    }) => {
      if (!organizationId) {
        throw new Error("An active organization is required.");
      }

      await adminApi.patch(
        organizationApiPath(organizationId, `schedules/holidays/${id}`),
        {
          name: name.trim(),
          description: description.trim() || null,
        },
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: holidaysQueryKey,
      });

      setHolidayForm(defaultHolidayForm);
      setEditingHolidayId(null);
      setPageError("");
      setSuccessMessage("Holiday updated successfully.");
    },
    onError: (error) => {
      setPageError(getErrorMessage(error));
      setSuccessMessage("");
    },
  });

  // Delete holiday.
  const deleteHolidayMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!organizationId) {
        throw new Error("An active organization is required.");
      }

      await adminApi.delete(
        organizationApiPath(organizationId, `schedules/holidays/${id}`),
      );
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: holidaysQueryKey,
      });

      setPageError("");
      setSuccessMessage("Holiday deleted successfully.");
    },
    onError: (error) => {
      setPageError(getErrorMessage(error));
      setSuccessMessage("");
    },
  });

  function updateCheckIn(
    field: keyof CompanySchedule["checkIn"],
    value: string | boolean,
  ) {
    setScheduleForm((current) =>
      current
        ? {
            ...current,
            checkIn: { ...current.checkIn, [field]: value },
          }
        : current,
    );
  }

  function updateCheckoutPolicy(
    policy: keyof Pick<
      CompanySchedule["checkOut"],
      "intern" | "normalEmployee"
    >,
    field: keyof CheckoutPolicy,
    value: string,
  ) {
    setScheduleForm((current) =>
      current
        ? {
            ...current,
            checkOut: {
              ...current.checkOut,
              [policy]: {
                ...current.checkOut[policy],
                [field]: value,
              },
            },
          }
        : current,
    );
  }

  function updateCheckOut(
    field: keyof Omit<CompanySchedule["checkOut"], "intern" | "normalEmployee">,
    value: string | boolean,
  ) {
    setScheduleForm((current) =>
      current
        ? {
            ...current,
            checkOut: {
              ...current.checkOut,
              [field]: value,
            },
          }
        : current,
    );
  }

  function updateAbsence(
    field: keyof CompanySchedule["absence"],
    value: string | boolean,
  ) {
    setScheduleForm((current) =>
      current
        ? {
            ...current,
            absence: { ...current.absence, [field]: value },
          }
        : current,
    );
  }

  function toggleWorkingDay(day: number) {
    setScheduleForm((current) => {
      if (!current) return current;

      const exists = current.workingDays.includes(day);

      return {
        ...current,
        workingDays: exists
          ? current.workingDays.filter((item) => item !== day)
          : [...current.workingDays, day].sort((a, b) => a - b),
      };
    });
  }

  function handleScheduleSave() {
    if (!scheduleForm || !organizationId) return;

    setPageError("");
    setSuccessMessage("");

    updateScheduleMutation.mutate(scheduleForm);
  }

  function handleHolidaySubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!organizationId) return;

    setPageError("");
    setSuccessMessage("");

    if (editingHolidayId) {
      updateHolidayMutation.mutate({
        id: editingHolidayId,
        name: holidayForm.name,
        description: holidayForm.description,
      });
    } else {
      createHolidayMutation.mutate(holidayForm);
    }
  }

  function startEditingHoliday(holiday: Holiday) {
    setEditingHolidayId(holiday._id);
    setHolidayForm({
      date: holiday.date,
      name: holiday.name,
      description: holiday.description ?? "",
    });
    setPageError("");
    setSuccessMessage("");
  }

  function cancelHolidayEdit() {
    setEditingHolidayId(null);
    setHolidayForm(defaultHolidayForm);
  }

  function handleDeleteHoliday(holiday: Holiday) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${holiday.name}"?`,
    );

    if (confirmed) {
      setPageError("");
      setSuccessMessage("");
      deleteHolidayMutation.mutate(holiday._id);
    }
  }

  if (!organizationId) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="text-sm font-bold text-amber-800">
          No organization selected
        </h2>
        <p className="mt-1 text-xs text-amber-700">
          Select an organization to manage its schedule and holidays.
        </p>
      </div>
    );
  }

  if (scheduleQuery.isLoading || holidaysQuery.isLoading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
        <FiRefreshCw className="mr-2 animate-spin" />
        Loading schedule...
      </div>
    );
  }

  if (scheduleQuery.isError || holidaysQuery.isError) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <p>{getErrorMessage(scheduleQuery.error || holidaysQuery.error)}</p>
        <button
          type="button"
          onClick={() => {
            void scheduleQuery.refetch();
            void holidaysQuery.refetch();
          }}
          className="mt-2 font-semibold underline"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!scheduleForm) return null;

  const isSavingSchedule = updateScheduleMutation.isPending;
  const isSavingHoliday =
    createHolidayMutation.isPending || updateHolidayMutation.isPending;

  return (
    <div className="mx-auto w-full space-y-5 pb-8">
      {/* Page Heading */}
      <div>
        <h1 className="text-xl font-bold tracking-tight text-[#030708]">
          Schedule & Holidays
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Manage company settings, holidays and attendance rules.
        </p>
      </div>

      {/* Feedback */}
      {(pageError || successMessage) && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            pageError
              ? "border-red-200 bg-red-50 text-red-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {pageError || successMessage}
        </div>
      )}

      {/* MAIN ASYMMETRIC GRID */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-12">
        {/* LEFT TOP: COMPANY SETTINGS */}
        <div className="min-w-0 xl:col-span-5 xl:col-start-1 xl:row-start-1">
          <Section
            title="Company Settings"
            description="Configure your organization's timezone and working days."
          >
            <div className="space-y-5">
              <Field label="Company Timezone">
                <select
                  className={inputClass}
                  value={scheduleForm.timeZone}
                  onChange={(event) =>
                    setScheduleForm((current) =>
                      current
                        ? {
                            ...current,
                            timeZone: event.target.value,
                          }
                        : current,
                    )
                  }
                >
                  <option value="Asia/Dhaka">Asia/Dhaka (Bangladesh)</option>
                  <option value="UTC">UTC</option>
                </select>
              </Field>

              <div>
                <label className={labelClass}>Working Days</label>

                <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
                  {DAYS.map((day) => {
                    const selected = scheduleForm.workingDays.includes(
                      day.value,
                    );

                    return (
                      <button
                        key={day.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleWorkingDay(day.value)}
                        className={`rounded-lg border px-2 py-2.5 text-xs font-semibold transition ${
                          selected
                            ? "border-[#F40026] bg-[#F40026]/5 text-[#F40026]"
                            : "border-slate-200 bg-white text-slate-500 hover:border-slate-400 hover:bg-slate-50"
                        }`}
                      >
                        {day.label}
                      </button>
                    );
                  })}
                </div>

                {scheduleForm.workingDays.length === 0 && (
                  <p className="mt-2 text-xs text-red-600">
                    Select at least one working day.
                  </p>
                )}
              </div>
            </div>
          </Section>
        </div>

        {/* RIGHT: COMPANY HOLIDAYS */}
        <div className="min-w-0 xl:col-span-7 xl:col-start-6 xl:row-span-2 xl:row-start-1">
          <Section
            title="Company Holidays"
            description="Manage dates that should not count as employee absences."
            action={
              <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                {holidaysQuery.data?.length ?? 0} total
              </span>
            }
          >
            <div className="space-y-4">
              {/* ADD / EDIT HOLIDAY FORM */}
              <form
                onSubmit={handleHolidaySubmit}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3"
              >
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F40026]/10 text-[#F40026]">
                    {editingHolidayId ? (
                      <FiEdit2 size={15} />
                    ) : (
                      <FiPlus size={16} />
                    )}
                  </span>

                  <div>
                    <h3 className="text-sm font-bold text-[#030708]">
                      {editingHolidayId ? "Edit Holiday" : "Add New Holiday"}
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      {editingHolidayId
                        ? "Update holiday information"
                        : "Add a date to your holiday calendar"}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="Holiday Date">
                    <input
                      type="date"
                      className={inputClass}
                      value={holidayForm.date}
                      disabled={Boolean(editingHolidayId)}
                      onChange={(event) =>
                        setHolidayForm((current) => ({
                          ...current,
                          date: event.target.value,
                        }))
                      }
                      required={!editingHolidayId}
                    />
                  </Field>

                  <Field label="Holiday Name">
                    <input
                      type="text"
                      className={inputClass}
                      placeholder="e.g. Independence Day"
                      maxLength={100}
                      value={holidayForm.name}
                      onChange={(event) =>
                        setHolidayForm((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                      required
                    />
                  </Field>
                </div>

                <div className="mt-3">
                  <Field label="Description (Optional)">
                    <textarea
                      className={inputClass}
                      rows={2}
                      maxLength={500}
                      placeholder="Add a short description..."
                      value={holidayForm.description}
                      onChange={(event) =>
                        setHolidayForm((current) => ({
                          ...current,
                          description: event.target.value,
                        }))
                      }
                    />
                  </Field>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="submit"
                    disabled={
                      isSavingHoliday ||
                      deleteHolidayMutation.isPending ||
                      !holidayForm.name.trim() ||
                      (!editingHolidayId && !holidayForm.date)
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#F40026] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#d90022] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isSavingHoliday ? (
                      <FiRefreshCw className="animate-spin" />
                    ) : editingHolidayId ? (
                      <FiSave />
                    ) : (
                      <FiPlus />
                    )}

                    {isSavingHoliday
                      ? "Saving..."
                      : editingHolidayId
                        ? "Update Holiday"
                        : "Add Holiday"}
                  </button>

                  {editingHolidayId && (
                    <button
                      type="button"
                      onClick={cancelHolidayEdit}
                      className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>

              {/* HOLIDAY TABLE */}
              {holidaysQuery.data?.length ? (
                <div className="overflow-hidden rounded-lg border border-slate-200">
                  <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2.5">
                    <h3 className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                      Holiday Calendar
                    </h3>

                    <span className="text-[11px] text-slate-400">
                      {holidaysQuery.data.length} records
                    </span>
                  </div>

                  <div className="max-h-72 overflow-auto">
                    <table className="w-full min-w-[420px] text-left text-sm">
                      <thead className="sticky top-0 bg-white">
                        <tr className="border-b border-slate-100 text-[10px] uppercase tracking-wide text-slate-400">
                          <th className="px-3 py-2.5 font-semibold">Date</th>
                          <th className="px-3 py-2.5 font-semibold">Holiday</th>
                          <th className="px-3 py-2.5 font-semibold">
                            Description
                          </th>
                          <th className="px-3 py-2.5 text-right font-semibold">
                            Actions
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {holidaysQuery.data.map((holiday) => (
                          <tr
                            key={holiday._id}
                            className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70"
                          >
                            <td className="whitespace-nowrap px-3 py-3 text-[11px] text-slate-500">
                              {holiday.date}
                            </td>

                            <td className="px-3 py-3 text-xs font-semibold text-[#030708]">
                              {holiday.name}
                            </td>

                            <td className="max-w-[130px] px-3 py-3 text-[11px] text-slate-500">
                              <span className="block truncate">
                                {holiday.description || "—"}
                              </span>
                            </td>

                            <td className="px-2 py-2">
                              <div className="flex justify-end gap-0.5">
                                <button
                                  type="button"
                                  title="Edit holiday"
                                  aria-label={`Edit ${holiday.name}`}
                                  onClick={() => startEditingHoliday(holiday)}
                                  className="rounded-md p-2 text-slate-500 transition hover:bg-slate-100 hover:text-[#030708]"
                                >
                                  <FiEdit2 size={14} />
                                </button>

                                <button
                                  type="button"
                                  title="Delete holiday"
                                  aria-label={`Delete ${holiday.name}`}
                                  disabled={deleteHolidayMutation.isPending}
                                  onClick={() => handleDeleteHoliday(holiday)}
                                  className="rounded-md p-2 text-slate-500 transition hover:bg-red-50 hover:text-[#F40026] disabled:opacity-50"
                                >
                                  <FiTrash2 size={14} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="flex min-h-36 flex-col items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50/50 px-5 text-center">
                  <FiCalendar className="mb-2 text-xl text-slate-300" />

                  <p className="text-sm font-semibold text-slate-700">
                    No holidays added yet
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Add your organization's holidays using the form above.
                  </p>
                </div>
              )}
            </div>
          </Section>
        </div>

        {/* LEFT SECOND: CHECK-IN */}
        <div className="min-w-0 xl:col-span-5 xl:col-start-1 xl:row-start-2">
          <Section
            title="Check-in Rules"
            description="Configure office start time and late attendance thresholds."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <TimeField
                label="Office Start Time"
                value={scheduleForm.checkIn.officeStartTime}
                onChange={(value) => updateCheckIn("officeStartTime", value)}
              />

              <TimeField
                label="On-time Until"
                value={scheduleForm.checkIn.onTimeUntil}
                onChange={(value) => updateCheckIn("onTimeUntil", value)}
              />

              <TimeField
                label="Yellow Late Until"
                value={scheduleForm.checkIn.yellowLateUntil}
                onChange={(value) => updateCheckIn("yellowLateUntil", value)}
              />

              <TimeField
                label="Red Late From"
                value={scheduleForm.checkIn.redLateFrom}
                onChange={(value) => updateCheckIn("redLateFrom", value)}
              />
            </div>

            <div className="mt-4 border-t border-slate-100 pt-3">
              <Toggle
                label="Require a reason for late check-in"
                checked={scheduleForm.checkIn.lateReasonRequired}
                onChange={(value) => updateCheckIn("lateReasonRequired", value)}
              />
            </div>
          </Section>
        </div>

        {/* BOTTOM LEFT: CHECK-OUT */}
        {/* BOTTOM LEFT: CHECK-OUT */}
        <div className="min-w-0 xl:col-span-8 xl:col-start-1">
          <Section
            title="Check-out Rules"
            description="Configure designation-based checkout policies and automatic checkout."
          >
            <div className="space-y-5">
              {/* INTERN POLICY */}
              <div className="rounded-lg border border-slate-200 p-4">
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-[#030708]">Intern</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Expected checkout: 5:00 PM. Late checkout starts after the
                    normal checkout window.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <TimeField
                    label="Early Checkout Before"
                    value={scheduleForm.checkOut.intern.earlyCheckoutBefore}
                    onChange={(value) =>
                      updateCheckoutPolicy(
                        "intern",
                        "earlyCheckoutBefore",
                        value,
                      )
                    }
                  />

                  <TimeField
                    label="Normal Checkout Until"
                    value={scheduleForm.checkOut.intern.normalCheckoutUntil}
                    onChange={(value) =>
                      updateCheckoutPolicy(
                        "intern",
                        "normalCheckoutUntil",
                        value,
                      )
                    }
                  />
                </div>
              </div>

              {/* NORMAL EMPLOYEE POLICY */}
              <div className="rounded-lg border border-slate-200 p-4">
                <div className="mb-3">
                  <h3 className="text-sm font-bold text-[#030708]">
                    Normal Employee
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Expected checkout: 6:30 PM. Late checkout starts after the
                    normal checkout window.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <TimeField
                    label="Early Checkout Before"
                    value={
                      scheduleForm.checkOut.normalEmployee.earlyCheckoutBefore
                    }
                    onChange={(value) =>
                      updateCheckoutPolicy(
                        "normalEmployee",
                        "earlyCheckoutBefore",
                        value,
                      )
                    }
                  />

                  <TimeField
                    label="Normal Checkout Until"
                    value={
                      scheduleForm.checkOut.normalEmployee.normalCheckoutUntil
                    }
                    onChange={(value) =>
                      updateCheckoutPolicy(
                        "normalEmployee",
                        "normalCheckoutUntil",
                        value,
                      )
                    }
                  />
                </div>
              </div>

              {/* SHARED CHECKOUT SETTINGS */}
              <div className="border-t border-slate-100 pt-4">
                <h3 className="mb-3 text-sm font-bold text-[#030708]">
                  Shared Checkout Settings
                </h3>

                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <TimeField
                    label="Latest Checkout Time"
                    value={scheduleForm.checkOut.latestCheckoutTime}
                    onChange={(value) =>
                      updateCheckOut("latestCheckoutTime", value)
                    }
                  />

                  <TimeField
                    label="Automatic Checkout Time"
                    value={scheduleForm.checkOut.autoCheckoutTime}
                    onChange={(value) =>
                      updateCheckOut("autoCheckoutTime", value)
                    }
                  />
                </div>

                <div className="mt-4 space-y-2">
                  <Toggle
                    label="Enable automatic checkout"
                    checked={scheduleForm.checkOut.autoCheckoutEnabled}
                    onChange={(value) =>
                      updateCheckOut("autoCheckoutEnabled", value)
                    }
                  />

                  <Toggle
                    label="Flag automatic checkouts for admin review"
                    checked={scheduleForm.checkOut.flagAutoCheckoutForReview}
                    onChange={(value) =>
                      updateCheckOut("flagAutoCheckoutForReview", value)
                    }
                  />
                </div>
              </div>
            </div>
          </Section>
        </div>

        {/* BOTTOM RIGHT: ABSENCE RULES */}
        <div className="min-w-0 xl:col-span-4 xl:col-start-9">
          <Section
            title="Absence Rules"
            description="Configure automatic absence marking."
          >
            <div className="space-y-4">
              <TimeField
                label="Mark Absent After"
                value={scheduleForm.absence.markAbsentAfter}
                onChange={(value) => updateAbsence("markAbsentAfter", value)}
              />

              <Toggle
                label="Automatically mark employees absent"
                checked={scheduleForm.absence.autoMarkAbsent}
                onChange={(value) => updateAbsence("autoMarkAbsent", value)}
              />
            </div>
          </Section>
        </div>

        {/* FULL-WIDTH SAVE BUTTON */}
        <div className="xl:col-span-12">
          <button
            type="button"
            onClick={handleScheduleSave}
            disabled={isSavingSchedule || scheduleForm.workingDays.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#F40026] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#d90022] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSavingSchedule ? (
              <FiRefreshCw className="animate-spin" />
            ) : (
              <FiSave />
            )}

            {isSavingSchedule ? "Saving..." : "Save"}
          </button>
        </div>
      </div>

      {/* Timezone note */}
      <div className="flex items-center gap-2 px-1 text-[11px] text-slate-400">
        <FiClock size={13} />
        All schedule times use the configured organization timezone.
      </div>
    </div>
  );
}
