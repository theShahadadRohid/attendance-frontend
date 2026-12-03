import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { FiRefreshCw, FiSearch, FiX } from "react-icons/fi";

import { adminApi, organizationApiPath } from "../../../lib/api";

interface AddOrganizationMemberModalProps {
  organizationId: string;
  onClose: () => void;
  onSuccess?: () => void;
}

interface EmployeeOption {
  _id: string;
  employeeCode: string;
  fullName: string;
  designation: string;
  officialEmail: string;
  phoneNumber: string;
  isActive: boolean;
}

interface EmployeeListApiResponse {
  message: string;
  data: {
    employees: EmployeeOption[];
    pagination: {
      total: number;
      limit: number;
      skip: number;
      hasMore: boolean;
    };
  };
}

interface CreateMembershipApiResponse {
  success: boolean;
  message: string;
  data: {
    membership: {
      _id: string;
    };
  };
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ??
      error.response?.data?.error ??
      "Something went wrong. Please try again."
    );
  }

  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function AddOrganizationMemberModal({
  organizationId,
  onClose,
  onSuccess,
}: AddOrganizationMemberModalProps) {
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [formError, setFormError] = useState("");

  const employeesQuery = useQuery({
    queryKey: ["organization-member-employee-options", organizationId],
    enabled: Boolean(organizationId),
    queryFn: async () => {
      const response = await adminApi.get<EmployeeListApiResponse>(
        organizationApiPath(organizationId, "employees"),
        {
          params: {
            includeInactive: false,
            limit: 100,
            skip: 0,
          },
        },
      );

      return response.data.data.employees.filter(
        (employee) => employee.isActive,
      );
    },
  });

  const createMutation = useMutation({
    mutationFn: async (memberId: string) => {
      const response = await adminApi.post<CreateMembershipApiResponse>(
        organizationApiPath(organizationId, "members"),
        {
          memberType: "employee",
          memberId,
        },
      );

      return response.data.data.membership;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["organization-members", organizationId],
      });

      await queryClient.invalidateQueries({
        queryKey: ["organization-member-employee-options", organizationId],
      });

      onSuccess?.();
      onClose();
    },
  });

  const employees = employeesQuery.data ?? [];

  const filteredEmployees = useMemo(() => {
    const searchValue = search.trim().toLowerCase();

    if (!searchValue) return employees;

    return employees.filter((employee) =>
      [
        employee.fullName,
        employee.employeeCode,
        employee.designation,
        employee.officialEmail,
        employee.phoneNumber,
      ].some((value) => value.toLowerCase().includes(searchValue)),
    );
  }, [employees, search]);

  function handleSubmit() {
    setFormError("");

    if (!selectedEmployeeId) {
      setFormError("Select an employee to continue.");
      return;
    }

    createMutation.mutate(selectedEmployeeId);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="add-organization-member-title"
        className="max-h-[90vh] w-full max-w-xl overflow-hidden rounded-xl bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
          <div>
            <h2
              id="add-organization-member-title"
              className="text-lg font-bold text-[#030708]"
            >
              Add Organization Member
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Add an existing employee to this organization.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={createMutation.isPending}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
          >
            <FiX size={19} />
          </button>
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <div className="relative">
            <FiSearch
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, code, email or phone..."
              aria-label="Search employees"
              className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#F40026] focus:ring-2 focus:ring-[#F40026]/10"
            />
          </div>

          {formError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </p>
          )}

          {createMutation.isError && (
            <p className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
              {getErrorMessage(createMutation.error)}
            </p>
          )}

          <div className="max-h-80 overflow-y-auto rounded-lg border border-slate-200">
            {employeesQuery.isPending ? (
              <div className="flex items-center justify-center gap-2 p-10 text-sm text-slate-500">
                <FiRefreshCw className="animate-spin" />
                Loading employees...
              </div>
            ) : employeesQuery.isError ? (
              <div className="p-8 text-center">
                <p className="text-sm text-red-600">
                  {getErrorMessage(employeesQuery.error)}
                </p>
                <button
                  type="button"
                  onClick={() => void employeesQuery.refetch()}
                  className="mt-3 text-sm font-semibold text-[#F40026] hover:text-red-700"
                >
                  Try again
                </button>
              </div>
            ) : filteredEmployees.length === 0 ? (
              <div className="p-8 text-center">
                <p className="text-sm font-semibold text-slate-700">
                  No available employees found
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Create an employee first or try another search.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredEmployees.map((employee) => (
                  <label
                    key={employee._id}
                    className={`flex cursor-pointer items-center gap-3 p-4 transition hover:bg-slate-50 ${
                      selectedEmployeeId === employee._id ? "bg-red-50/60" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name="organization-employee"
                      value={employee._id}
                      checked={selectedEmployeeId === employee._id}
                      onChange={() => {
                        setSelectedEmployeeId(employee._id);
                        setFormError("");
                        createMutation.reset();
                      }}
                      className="h-4 w-4 accent-[#F40026]"
                    />

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                      {employee.fullName
                        .trim()
                        .split(/\s+/)
                        .slice(0, 2)
                        .map((part) => part.charAt(0).toUpperCase())
                        .join("")}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#030708]">
                        {employee.fullName}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-500">
                        {employee.employeeCode} · {employee.designation}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {employee.officialEmail}
                      </p>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={createMutation.isPending}
              className="h-10 rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={
                !selectedEmployeeId ||
                createMutation.isPending ||
                employeesQuery.isPending
              }
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#F40026] px-5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {createMutation.isPending && (
                <FiRefreshCw size={15} className="animate-spin" />
              )}
              {createMutation.isPending ? "Adding..." : "Add Member"}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
