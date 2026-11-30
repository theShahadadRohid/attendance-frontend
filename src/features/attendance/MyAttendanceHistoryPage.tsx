import { useEffect, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  FiAlertCircle,
  FiCalendar,
  FiChevronLeft,
  FiChevronRight,
  FiClock,
  FiRefreshCw,
} from "react-icons/fi";
import { employeeApi } from "../../lib/api";

interface AttendanceRecord {
  _id: string;
  date: string;
  timeZone: string;
  status: "present" | "late" | "absent";
  checkInAt?: string;
  checkInStatus?: "on_time" | "late_yellow" | "late_red";
  checkInReason?: string;
  checkOutAt?: string;
  checkOutStatus?: "early" | "normal";
  checkOutNote?: string;
  isAutoCheckout: boolean;
  needsReview: boolean;
  reviewReason?: string;
  correctionReason?: string;
}

interface AttendanceHistoryResponse {
  employee: {
    _id: string;
    employeeCode: string;
    fullName: string;
    phoneNumber: string;
    employmentType: string;
    department?: string;
    isActive: boolean;
  };
  filters: {
    from: string | null;
    to: string | null;
  };
  monthlySummary: {
    totalRecords: number;
    onTime: number;
    late: number;
  };
  records: AttendanceRecord[];
  pagination: {
    page: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
  };
}

interface ApiResponse<T> {
  message: string;
  data: T;
}

function getDhakaDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    date: `${get("year")}-${get("month")}-${get("day")}`,
  };
}

function getCurrentMonthRange() {
  const { year, month, date } = getDhakaDateParts();

  return {
    from: `${year}-${String(month).padStart(2, "0")}-01`,
    to: date,
  };
}

function getDateDaysAgo(days: number) {
  const { year, month, day } = getDhakaDateParts();
  const date = new Date(Date.UTC(year, month - 1, day - days));

  return [
    date.getUTCFullYear(),
    String(date.getUTCMonth() + 1).padStart(2, "0"),
    String(date.getUTCDate()).padStart(2, "0"),
  ].join("-");
}

function formatMonth(date = new Date()) {
  return new Intl.DateTimeFormat("en-BD", {
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function formatFullDate(date = new Date()) {
  return new Intl.DateTimeFormat("en-BD", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(date);
}

function formatDate(date: string, timeZone: string) {
  return new Intl.DateTimeFormat("en-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).format(new Date(`${date}T12:00:00.000Z`));
}

function formatTime(value: string | undefined, timeZone: string) {
  if (!value) return "—";

  const parsedDate = new Date(value);

  if (!Number.isFinite(parsedDate.getTime())) return "—";

  return new Intl.DateTimeFormat("en-BD", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone,
  }).format(parsedDate);
}

function getTimeInOffice(record: AttendanceRecord, now: number) {
  if (!record.checkInAt) return null;

  const checkIn = new Date(record.checkInAt).getTime();
  const checkOut = record.checkOutAt
    ? new Date(record.checkOutAt).getTime()
    : now;

  const durationMs = checkOut - checkIn;

  if (
    !Number.isFinite(checkIn) ||
    !Number.isFinite(checkOut) ||
    durationMs < 0
  ) {
    return null;
  }

  const totalMinutes = Math.floor(durationMs / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return `${hours}h ${String(minutes).padStart(2, "0")}m`;
}

function getErrorMessage(error: unknown) {
  const response = (
    error as {
      response?: {
        data?: {
          message?: string;
          error?: { message?: string };
        };
      };
    }
  )?.response?.data;

  return (
    response?.message ??
    response?.error?.message ??
    "Unable to load attendance history."
  );
}

function CheckInBadge({
  status,
}: {
  status?: AttendanceRecord["checkInStatus"];
}) {
  if (!status) return <span className="text-slate-400">—</span>;

  const isOnTime = status === "on_time";

  return (
    <span
      className={`inline-flex rounded-md px-2 py-1 text-xs font-medium ${
        isOnTime
          ? "bg-emerald-50 text-emerald-700"
          : "bg-amber-50 text-amber-700"
      }`}
    >
      {isOnTime ? "On time" : status === "late_yellow" ? "Late" : "Very late"}
    </span>
  );
}

function SummaryCard({
  label,
  value,
  description,
  color,
}: {
  label: string;
  value: number;
  description: string;
  color: "blue" | "green" | "amber";
}) {
  const styles = {
    blue: {
      card: "border-blue-200 bg-blue-100",
      label: "text-blue-700",
      value: "text-blue-800",
    },
    green: {
      card: "border-emerald-200 bg-emerald-100",
      label: "text-emerald-700",
      value: "text-emerald-800",
    },
    amber: {
      card: "border-amber-200 bg-amber-100",
      label: "text-amber-700",
      value: "text-amber-800",
    },
  };

  const style = styles[color];

  return (
    <div className={`rounded-xl border p-4 sm:p-5 ${style.card}`}>
      <p className={`text-sm font-semibold ${style.label}`}>{label}</p>

      <p className={`mt-3 text-3xl font-semibold tabular-nums ${style.value}`}>
        {value.toLocaleString("en-BD")}
      </p>

      <p className={`mt-1 text-xs ${style.label}`}>{description}</p>
    </div>
  );
}

function AttendanceCard({
  record,
  now,
}: {
  record: AttendanceRecord;
  now: number;
}) {
  const duration = getTimeInOffice(record, now);
  const isInProgress = Boolean(record.checkInAt && !record.checkOutAt);

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-semibold text-slate-900">
            {formatDate(record.date, record.timeZone)}
          </p>
          <p className="mt-1 text-xs text-slate-400">{record.date}</p>
        </div>

        {record.needsReview && (
          <span className="rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
            Needs review
          </span>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-slate-500">Check-in</p>
          <p className="mt-1 font-semibold text-slate-900">
            {formatTime(record.checkInAt, record.timeZone)}
          </p>
          <div className="mt-1">
            <CheckInBadge status={record.checkInStatus} />
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-500">Check-out</p>
          <p className="mt-1 font-semibold text-slate-900">
            {formatTime(record.checkOutAt, record.timeZone)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {record.isAutoCheckout
              ? "Automatic"
              : record.checkOutStatus === "early"
                ? "Early"
                : record.checkOutStatus === "normal"
                  ? "Normal"
                  : "—"}
          </p>
        </div>

        <div className="col-span-2 border-t border-slate-100 pt-3">
          <p className="text-xs text-slate-500">Time in Office</p>

          <p className="mt-1 font-semibold text-slate-900">{duration ?? "—"}</p>

          {isInProgress && (
            <span className="mt-1 inline-flex rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
              In progress
            </span>
          )}

          {record.isAutoCheckout && duration && (
            <p className="mt-1 text-xs text-amber-700">
              Estimated · automatic checkout
            </p>
          )}
        </div>
      </div>

      {(record.checkInReason ||
        record.checkOutNote ||
        record.needsReview ||
        record.correctionReason ||
        record.isAutoCheckout) && (
        <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
          {record.checkInReason && (
            <p className="text-sm text-slate-600">
              <span className="font-semibold">Check-in reason:</span>{" "}
              {record.checkInReason}
            </p>
          )}

          {record.checkOutNote && (
            <p className="text-sm text-slate-600">
              <span className="font-semibold">Checkout note:</span>{" "}
              {record.checkOutNote}
            </p>
          )}

          {record.correctionReason && (
            <p className="text-sm text-blue-700">
              <span className="font-semibold">Correction:</span>{" "}
              {record.correctionReason}
            </p>
          )}

          {record.needsReview && (
            <p className="text-sm font-medium text-amber-700">
              Awaiting admin review
              {record.reviewReason ? `: ${record.reviewReason}` : ""}
            </p>
          )}

          {record.isAutoCheckout && (
            <p className="text-xs text-slate-500">Automatic checkout</p>
          )}
        </div>
      )}
    </article>
  );
}

export default function MyAttendanceHistoryPage() {
  const currentMonth = getCurrentMonthRange();

  const [from, setFrom] = useState(currentMonth.from);
  const [to, setTo] = useState(currentMonth.to);
  const [appliedFrom, setAppliedFrom] = useState(currentMonth.from);
  const [appliedTo, setAppliedTo] = useState(currentMonth.to);
  const [page, setPage] = useState(1);
  const [now, setNow] = useState(() => Date.now());

  // Update ongoing office duration every minute.
  useEffect(() => {
    const interval = window.setInterval(() => {
      setNow(Date.now());
    }, 60_000);

    return () => window.clearInterval(interval);
  }, []);

  const isInvalidRange = Boolean(from && to && from > to);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ["employee-attendance-history", appliedFrom, appliedTo, page],
    queryFn: async () => {
      const response = await employeeApi.get<
        ApiResponse<AttendanceHistoryResponse>
      >("/employee/attendance/history", {
        params: {
          ...(appliedFrom && { from: appliedFrom }),
          ...(appliedTo && { to: appliedTo }),
          page,
          limit: 20,
        },
      });

      return response.data.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });

  function applyFilters(nextFrom = from, nextTo = to) {
    if (nextFrom && nextTo && nextFrom > nextTo) return;

    setFrom(nextFrom);
    setTo(nextTo);
    setAppliedFrom(nextFrom);
    setAppliedTo(nextTo);
    setPage(1);
  }

  function selectLast7Days() {
    applyFilters(getDateDaysAgo(6), getDhakaDateParts().date);
  }

  function selectLast30Days() {
    applyFilters(getDateDaysAgo(29), getDhakaDateParts().date);
  }

  function selectAllRecords() {
    applyFilters("", "");
  }

  function resetFilters() {
    const range = getCurrentMonthRange();
    applyFilters(range.from, range.to);
  }

  const pagination = data?.pagination;
  const summary = data?.monthlySummary;

  const hasPreviousPage = page > 1;
  const hasNextPage = page < (pagination?.totalPages ?? 0);

  return (
    <main className="min-h-screen bg-white px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-none">
        {/* Page heading */}
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
              My Attendance
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              View your attendance records and daily activity.
            </p>
          </div>

          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <FiRefreshCw className={isFetching ? "animate-spin" : ""} />
            Refresh
          </button>
        </header>

        {/* Current date */}
        <div className="mb-5">
          <h2 className="text-base font-medium text-slate-800">
            {formatFullDate()}
          </h2>
        </div>

        {/* Monthly highlights */}
        <section className="mb-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-semibold text-slate-900">Monthly Overview</h2>
              <p className="mt-1 text-xs text-slate-500">
                {formatMonth()} · Current month only
              </p>
            </div>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
              <div className="h-32 animate-pulse rounded-xl bg-slate-100" />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <SummaryCard
                label="Total Records"
                value={summary?.totalRecords ?? 0}
                description="Attendance records this month"
                color="blue"
              />

              <SummaryCard
                label="On Time"
                value={summary?.onTime ?? 0}
                description="Checked in on time"
                color="green"
              />

              <SummaryCard
                label="Late"
                value={summary?.late ?? 0}
                description="Late check-ins"
                color="amber"
              />
            </div>
          )}
        </section>

        {/* Filters and attendance records */}
        <section className="mb-6 w-full overflow-hidden rounded-xl border border-slate-200 bg-white">
          {/* Filters */}
          <div className="p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <FiCalendar className="text-slate-500" />
              <h2 className="font-semibold text-slate-900">Filters</h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto_auto] lg:items-end">
              <div>
                <label
                  htmlFor="attendance-from"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  From date
                </label>
                <input
                  id="attendance-from"
                  type="date"
                  value={from}
                  max={to || undefined}
                  onChange={(event) => setFrom(event.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
              </div>

              <div>
                <label
                  htmlFor="attendance-to"
                  className="mb-1.5 block text-xs font-medium text-slate-600"
                >
                  To date
                </label>
                <input
                  id="attendance-to"
                  type="date"
                  value={to}
                  min={from || undefined}
                  onChange={(event) => setTo(event.target.value)}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
              </div>

              <button
                type="button"
                onClick={() => applyFilters()}
                disabled={isInvalidRange}
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Apply
              </button>

              <button
                type="button"
                onClick={resetFilters}
                className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Reset
              </button>
            </div>

            {isInvalidRange && (
              <p className="mt-2 text-xs text-red-600">
                The start date cannot be later than the end date.
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
              <span className="mr-1 text-xs font-medium text-slate-500">
                Quick filters:
              </span>

              <button
                type="button"
                onClick={selectLast7Days}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:bg-slate-50"
              >
                Last 7 days
              </button>

              <button
                type="button"
                onClick={selectLast30Days}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:bg-slate-50"
              >
                Last 30 days
              </button>

              <button
                type="button"
                onClick={selectAllRecords}
                className="rounded-full border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:bg-slate-50"
              >
                All records
              </button>
            </div>
          </div>

          {/* Attendance records */}
          <div className="w-full border-t border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-4 sm:px-5">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Attendance Records
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your check-in and check-out activity.
                </p>
              </div>

              {pagination && (
                <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-600">
                  {pagination.totalRecords} records
                </span>
              )}
            </div>

            {isError && !data ? (
              <div className="p-8 text-center">
                <FiAlertCircle className="mx-auto text-3xl text-red-500" />
                <p className="mt-3 text-sm text-red-700">
                  {getErrorMessage(error)}
                </p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-4 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
                >
                  Try again
                </button>
              </div>
            ) : data?.records.length ? (
              <>
                {isFetching && (
                  <div className="h-0.5 w-full overflow-hidden bg-slate-100">
                    <div className="h-full w-1/3 animate-pulse bg-slate-500" />
                  </div>
                )}

                {/* Mobile cards */}
                <div className="space-y-3 p-4 md:hidden">
                  {data.records.map((record) => (
                    <AttendanceCard
                      key={record._id}
                      record={record}
                      now={now}
                    />
                  ))}
                </div>

                {/* Desktop table */}
                <div className="hidden w-full overflow-x-auto md:block">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-4 font-semibold">Date</th>
                        <th className="px-5 py-4 font-semibold">Check-in</th>
                        <th className="px-5 py-4 font-semibold">Check-out</th>
                        <th className="whitespace-nowrap px-5 py-4 font-semibold">
                          Time in Office
                        </th>
                        <th className="px-5 py-4 font-semibold">Details</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {data.records.map((record) => {
                        const duration = getTimeInOffice(record, now);
                        const isInProgress = Boolean(
                          record.checkInAt && !record.checkOutAt,
                        );

                        return (
                          <tr
                            key={record._id}
                            className="transition hover:bg-slate-50"
                          >
                            <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-800">
                              {formatDate(record.date, record.timeZone)}
                            </td>

                            <td className="whitespace-nowrap px-5 py-4">
                              <p className="font-medium text-slate-900">
                                {formatTime(record.checkInAt, record.timeZone)}
                              </p>
                              <div className="mt-1">
                                <CheckInBadge status={record.checkInStatus} />
                              </div>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4">
                              <p className="font-medium text-slate-900">
                                {formatTime(record.checkOutAt, record.timeZone)}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {record.isAutoCheckout
                                  ? "Automatic"
                                  : record.checkOutStatus === "early"
                                    ? "Early"
                                    : record.checkOutStatus === "normal"
                                      ? "Normal"
                                      : "—"}
                              </p>
                            </td>

                            <td className="whitespace-nowrap px-5 py-4">
                              <p className="font-semibold text-slate-900">
                                {duration ?? "—"}
                              </p>

                              {isInProgress && (
                                <span className="mt-1 inline-flex rounded-md bg-amber-50 px-2 py-1 text-xs font-medium text-amber-700">
                                  In progress
                                </span>
                              )}

                              {record.isAutoCheckout && duration && (
                                <p className="mt-1 text-xs text-amber-700">
                                  Estimated · auto-checkout
                                </p>
                              )}
                            </td>

                            <td className="max-w-xs px-5 py-4 text-xs text-slate-600">
                              {record.needsReview && (
                                <p className="mb-1 font-semibold text-amber-700">
                                  Awaiting review
                                  {record.reviewReason
                                    ? `: ${record.reviewReason}`
                                    : ""}
                                </p>
                              )}

                              {record.checkInReason && (
                                <p className="mb-1">
                                  Check-in reason: {record.checkInReason}
                                </p>
                              )}

                              {record.checkOutNote && (
                                <p className="mb-1">
                                  Checkout note: {record.checkOutNote}
                                </p>
                              )}

                              {record.correctionReason && (
                                <p className="mb-1 text-blue-700">
                                  Correction: {record.correctionReason}
                                </p>
                              )}

                              {record.isAutoCheckout && (
                                <p className="mb-1">Automatic checkout</p>
                              )}

                              {!record.needsReview &&
                                !record.isAutoCheckout &&
                                !record.checkInReason &&
                                !record.checkOutNote &&
                                !record.correctionReason &&
                                "—"}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </>
            ) : (
              <div className="px-5 py-12 text-center">
                <FiClock className="mx-auto text-3xl text-slate-300" />
                <h3 className="mt-3 font-semibold text-slate-800">
                  No attendance records found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try another date range or reset your filters.
                </p>
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 px-4 py-4 sm:px-5">
                <p className="text-sm text-slate-500">
                  Page {pagination.page} of {pagination.totalPages}
                  <span className="ml-2 text-slate-400">
                    ({pagination.totalRecords} records)
                  </span>
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPage((current) => current - 1)}
                    disabled={!hasPreviousPage || isFetching}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <FiChevronLeft />
                    Previous
                  </button>

                  <button
                    type="button"
                    onClick={() => setPage((current) => current + 1)}
                    disabled={!hasNextPage || isFetching}
                    className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <FiChevronRight />
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}
