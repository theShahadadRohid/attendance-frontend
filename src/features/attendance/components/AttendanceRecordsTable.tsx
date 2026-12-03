import type { AdminAttendanceRecord } from "../types/attendance.types";

interface AttendanceRecordsTableProps {
  records: AdminAttendanceRecord[];
}

function formatTime(value?: string, timeZone = "Asia/Dhaka"): string {
  if (!value) return "—";

  return new Intl.DateTimeFormat("en-BD", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}

function formatDuration(start?: string, end?: string): string {
  if (!start) return "—";

  const startTime = new Date(start).getTime();
  const endTime = end ? new Date(end).getTime() : Date.now();

  if (!Number.isFinite(startTime) || !Number.isFinite(endTime)) {
    return "—";
  }

  const totalSeconds = Math.max(0, Math.floor((endTime - startTime) / 1000));

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);

  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;

  return `${totalSeconds}s`;
}

function getEmployeeInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function TypeBadge({
  label,
  variant,
}: {
  label: string;
  variant: "success" | "warning" | "danger";
}) {
  const styles = {
    success: "bg-green-50 text-green-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-red-50 text-[#F40026]",
  };

  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold ${styles[variant]}`}
    >
      {label}
    </span>
  );
}

function CheckInInfo({ record }: { record: AdminAttendanceRecord }) {
  if (record.status === "absent") {
    return <TypeBadge label="Absent" variant="danger" />;
  }

  if (!record.checkInStatus) return null;

  if (record.checkInStatus === "on_time") {
    return <TypeBadge label="On time" variant="success" />;
  }

  return (
    <div className="space-y-1">
      <TypeBadge
        label="Late"
        variant={record.checkInStatus === "late_red" ? "danger" : "warning"}
      />

      {record.checkInReason && (
        <p className="max-w-full whitespace-normal break-words text-xs leading-relaxed text-[#F40026]">
          Reason: {record.checkInReason}
        </p>
      )}
    </div>
  );
}

function CheckOutInfo({ record }: { record: AdminAttendanceRecord }) {
  if (record.isAutoCheckout) {
    return <TypeBadge label="Automatic checkout" variant="warning" />;
  }

  if (!record.checkOutStatus) return null;

  return record.checkOutStatus === "early" ? (
    <div className="space-y-1">
      <TypeBadge label="Early checkout" variant="danger" />

      {record.checkOutNote && (
        <p className="max-w-full whitespace-normal break-words text-xs leading-relaxed text-[#F40026]">
          Reason: {record.checkOutNote}
        </p>
      )}
    </div>
  ) : (
    <TypeBadge label="Normal checkout" variant="success" />
  );
}

function TimeInOffice({ record }: { record: AdminAttendanceRecord }) {
  if (!record.checkInAt || record.status === "absent") {
    return <span className="text-sm text-slate-400">—</span>;
  }

  return (
    <div className="space-y-1.5">
      <p className="font-semibold tabular-nums text-[#030708]">
        {formatDuration(record.checkInAt, record.checkOutAt)}
      </p>

      {!record.checkOutAt && (
        <TypeBadge label="In progress" variant="warning" />
      )}
    </div>
  );
}

export function AttendanceRecordsTable({
  records,
}: AttendanceRecordsTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[1050px] table-fixed text-left text-sm">
        <colgroup>
          <col className="w-[18%]" />
          <col className="w-[27%]" />
          <col className="w-[27%]" />
          <col className="w-[14%]" />
          <col className="w-[14%]" />
        </colgroup>

        <thead className="bg-slate-50/80">
          <tr className="border-b border-slate-100">
            <th className="px-5 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:px-6">
              Employee
            </th>

            <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Check-in
            </th>

            <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Check-out
            </th>

            <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Time in Office
            </th>

            <th className="px-4 py-3.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Review
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {records.map((record) => {
            const employee = record.employee;

            return (
              <tr
                key={record._id}
                className="transition-colors hover:bg-slate-50/70"
              >
                {/* Employee */}
                <td className="px-5 py-4 sm:px-6">
                  {employee ? (
                    <div className="flex items-center gap-2">
                      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-100 text-xs font-bold uppercase text-slate-600">
                        <span>
                          {getEmployeeInitials(
                            employee.nickname?.trim() || employee.fullName,
                          )}
                        </span>

                        {employee.profilePhoto?.url && (
                          <img
                            src={employee.profilePhoto.url}
                            alt={`${employee.fullName} profile`}
                            className="absolute inset-0 h-full w-full rounded-full object-cover"
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#030708]">
                          {employee.nickname?.trim() || employee.fullName}
                        </p>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {employee.employeeCode}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-slate-400">
                          {employee.phoneNumber}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400">
                      Employee unavailable
                    </span>
                  )}
                </td>

                {/* Check-in */}
                <td className="px-4 py-4 align-top">
                  <div className="space-y-1.5">
                    <p className="font-semibold tabular-nums text-[#030708]">
                      {formatTime(record.checkInAt, record.timeZone)}
                    </p>

                    <CheckInInfo record={record} />
                  </div>
                </td>

                {/* Check-out */}
                <td className="px-4 py-4 align-top">
                  <div className="space-y-1.5">
                    <p className="font-semibold tabular-nums text-[#030708]">
                      {formatTime(record.checkOutAt, record.timeZone)}
                    </p>

                    <CheckOutInfo record={record} />
                  </div>
                </td>

                {/* Time in Office */}
                <td className="px-4 py-4 align-top">
                  <TimeInOffice record={record} />
                </td>

                {/* Review */}
                <td className="px-4 py-4 align-top">
                  {record.needsReview ? (
                    <div className="space-y-1">
                      <TypeBadge label="Needs review" variant="danger" />

                      {record.reviewReason && (
                        <p className="whitespace-normal break-words text-xs leading-relaxed text-slate-600">
                          {record.reviewReason}
                        </p>
                      )}
                    </div>
                  ) : (
                    <span className="text-sm text-slate-400">—</span>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
