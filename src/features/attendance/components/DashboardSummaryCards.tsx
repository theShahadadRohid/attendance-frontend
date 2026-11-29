import { FaUser } from "react-icons/fa";
import { BiUserCheck, BiUserMinus, BiUserX } from "react-icons/bi";
import { LuClock3 } from "react-icons/lu";

import type { DashboardSummary } from "../types/dashboard.types";

interface DashboardSummaryCardsProps {
  summary: DashboardSummary;
}

const cards = [
  {
    key: "totalEmployees",
    label: "Total Employees",
    icon: FaUser,
    style: "bg-blue-100 border-blue-200 text-blue-800",
    iconStyle: "bg-blue-200/70 text-blue-700",
  },
  {
    key: "present",
    label: "On Time",
    icon: BiUserCheck,
    style: "bg-green-100 border-green-200 text-green-800",
    iconStyle: "bg-green-200/70 text-green-700",
  },
  {
    key: "late",
    label: "Late",
    icon: LuClock3,
    style: "bg-amber-100 border-amber-200 text-amber-800",
    iconStyle: "bg-amber-200/70 text-amber-700",
  },
  {
    key: "absent",
    label: "Absent",
    icon: BiUserX,
    style: "bg-red-100 border-red-200 text-red-800",
    iconStyle: "bg-red-200/70 text-red-700",
  },
  {
    key: "notCheckedIn",
    label: "Not Checked In",
    icon: BiUserMinus,
    style: "bg-slate-200 border-slate-300 text-slate-800",
    iconStyle: "bg-slate-300/70 text-slate-700",
  },
] as const;

export default function DashboardSummaryCards({
  summary,
}: DashboardSummaryCardsProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        const value = summary[card.key];

        return (
          <div
            key={card.key}
            className={`rounded-xl border p-5 transition duration-200 hover:-translate-y-0.5 hover:shadow-sm ${card.style}`}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="lg:text-lg text-[13px] lg:font-bold font-semibold opacity-80">
                {card.label}
              </p>

              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.iconStyle}`}
              >
                <Icon size={18} />
              </div>
            </div>

            <p className="mt-4 text-3xl font-bold tracking-tight tabular-nums">
              {value}
            </p>
          </div>
        );
      })}
    </div>
  );
}
