import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiLogIn,
  FiLogOut,
  FiMapPin,
  FiNavigation,
  FiRefreshCw,
} from "react-icons/fi";

import { MdOutlineLocationOff } from "react-icons/md";
import { IoIosLock } from "react-icons/io";

import LocationPickerMap from "../LocationPickerMap";
import type { Coordinates } from "../utils/geolocation";

type LocationStatus =
  | "idle"
  | "detecting"
  | "inside"
  | "outside"
  | "uncertain"
  | "error";

type RegisteredLocation = {
  latitude: number;
  longitude: number;
};

interface AttendanceActionsProps {
  hasCheckedIn: boolean;
  hasCheckedOut: boolean;
  isSubmitting: boolean;
  isCheckingIn: boolean;
  isCheckingOut: boolean;
  isDetectingLocation: boolean;

  checkoutRemainingMs: number;
  isCheckoutDelayComplete: boolean;

  locationStatus: LocationStatus;
  locationError: string;
  currentLocation: Coordinates | null;

  officeLocation: RegisteredLocation;
  officeRadiusMeters: number;

  locationLabel: string;
  locationConfigurationError: string;

  onRetryLocation: () => void;

  showCheckInReason: boolean;
  showCheckOutNote: boolean;

  checkInReason: string;
  checkInOtherDetails: string;
  checkOutNote: string;
  checkOutOtherDetails: string;

  actionError: string;

  onCheckInReasonChange: (value: string) => void;
  onCheckInOtherDetailsChange: (value: string) => void;
  onCheckOutNoteChange: (value: string) => void;
  onCheckOutOtherDetailsChange: (value: string) => void;

  onCheckIn: () => void;
  onCheckOut: () => void;
}

const CHECK_IN_REASONS = [
  "Sick issues",
  "Traffic",
  "Personal emergency",
  "Family emergency",
  "Medical emergency",
  "Others",
];

const CHECK_OUT_REASONS = [
  "Project deadline",
  "Urgent task assigned",
  "Client meeting / communication",
  "Additional workload",
  "Team collaboration",
  "Personal work",
  "Others",
];

function formatCountdown(milliseconds: number) {
  const totalSeconds = Math.ceil(milliseconds / 1000);

  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export function AttendanceActions({
  hasCheckedIn,
  hasCheckedOut,
  isSubmitting,
  isCheckingIn,
  isCheckingOut,
  isDetectingLocation,
  checkoutRemainingMs,
  isCheckoutDelayComplete,
  locationStatus,
  locationError,
  currentLocation,
  officeLocation,
  officeRadiusMeters,
  locationLabel,
  locationConfigurationError,
  onRetryLocation,
  showCheckInReason,
  showCheckOutNote,
  checkInReason,
  checkInOtherDetails,
  checkOutNote,
  checkOutOtherDetails,
  actionError,
  onCheckInReasonChange,
  onCheckInOtherDetailsChange,
  onCheckOutNoteChange,
  onCheckOutOtherDetailsChange,
  onCheckIn,
  onCheckOut,
}: AttendanceActionsProps) {
  const isInsideOffice = locationStatus === "inside";
  const isOutsideOffice = locationStatus === "outside";
  const isLocationUncertain = locationStatus === "uncertain";
  const isLocationError = locationStatus === "error";

  const isLocationDetecting =
    locationStatus === "detecting" || isDetectingLocation;

  const hasLocationConfigurationError = Boolean(locationConfigurationError);

  const canSubmitAttendance =
    isInsideOffice && !isLocationDetecting && !hasLocationConfigurationError;

  const selectClassName =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#030708] outline-none transition focus:border-[#F40026] focus:ring-2 focus:ring-[#F40026]/10";

  const textareaClassName =
    "mt-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-[#030708] outline-none transition placeholder:text-slate-400 focus:border-[#F40026] focus:ring-2 focus:ring-[#F40026]/10";

  const locationDescription = `permitted ${officeRadiusMeters}-metre ${locationLabel} area`;

  return (
    <div className="space-y-5">
      {/* Location status */}
      {!hasCheckedOut && (!hasCheckedIn || isCheckoutDelayComplete) && (
        <div className="rounded-2xl border border-slate-200 bg-[#F9FBFC] p-4 sm:p-5">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                isInsideOffice
                  ? "bg-emerald-100 text-emerald-700"
                  : isOutsideOffice || hasLocationConfigurationError
                    ? "bg-red-100 text-red-600"
                    : "bg-slate-100 text-slate-500"
              }`}
            >
              {isLocationDetecting ? (
                <FiNavigation className="animate-pulse text-xl" />
              ) : isInsideOffice ? (
                <FiCheckCircle className="text-xl" />
              ) : isOutsideOffice ||
                isLocationError ||
                hasLocationConfigurationError ? (
                <MdOutlineLocationOff className="text-xl" />
              ) : (
                <FiMapPin className="text-xl" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-[#030708]">
                {hasLocationConfigurationError
                  ? "Location setup required"
                  : isLocationDetecting
                    ? "Detecting your location..."
                    : isInsideOffice
                      ? "Your location is verified"
                      : isOutsideOffice
                        ? "You are outside the permitted area"
                        : isLocationUncertain
                          ? "Location accuracy is insufficient"
                          : isLocationError
                            ? "Unable to access your location"
                            : "Checking your location"}
              </h3>

              <p className="mt-1 text-xs leading-5 text-slate-500">
                {hasLocationConfigurationError
                  ? locationConfigurationError
                  : isLocationDetecting
                    ? "Please wait while we verify your current GPS location."
                    : isInsideOffice
                      ? `Your location is within the ${locationDescription}.`
                      : isOutsideOffice
                        ? `Please move within the permitted ${officeRadiusMeters}-metre ${locationLabel} area to use attendance.`
                        : isLocationUncertain
                          ? "GPS accuracy is insufficient to verify your location. Please try again in an open area."
                          : isLocationError
                            ? locationError ||
                              "Please enable location access in your browser settings to use attendance."
                            : "Your current GPS location is required for attendance."}
              </p>

              {!hasLocationConfigurationError &&
                (isLocationError ||
                  isLocationUncertain ||
                  locationStatus === "idle") && (
                  <button
                    type="button"
                    onClick={onRetryLocation}
                    disabled={isLocationDetecting}
                    className="mt-3 inline-flex items-center gap-2 text-xs font-bold text-[#F40026] transition hover:text-red-700 disabled:opacity-50"
                  >
                    <FiRefreshCw />
                    Enable location / Retry
                  </button>
                )}
            </div>
          </div>

          {currentLocation &&
            locationStatus !== "error" &&
            !hasLocationConfigurationError && (
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
                <LocationPickerMap
                  position={currentLocation}
                  officeLocation={officeLocation}
                  radiusMeters={officeRadiusMeters}
                />
              </div>
            )}
        </div>
      )}

      {/* Action errors */}
      {actionError && !isOutsideOffice && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <FiAlertCircle className="mt-0.5 shrink-0 text-base" />
          <p>{actionError}</p>
        </div>
      )}

      {/* Check-in */}
      {!hasCheckedIn && (
        <div className="space-y-4">
          {showCheckInReason && (
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-4">
              <div className="mb-3">
                <label className="block text-sm font-bold text-[#030708]">
                  Reason for late check-in
                  <span className="ml-1 text-[#F40026]">*</span>
                </label>

                <p className="mt-1 text-xs leading-5 text-slate-500">
                  Please select the reason for your late arrival.
                </p>
              </div>

              <select
                value={checkInReason}
                onChange={(event) => onCheckInReasonChange(event.target.value)}
                className={selectClassName}
              >
                <option value="">Select a reason</option>
                {CHECK_IN_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>

              {checkInReason === "Others" && (
                <textarea
                  value={checkInOtherDetails}
                  onChange={(event) =>
                    onCheckInOtherDetailsChange(event.target.value)
                  }
                  rows={3}
                  maxLength={500}
                  placeholder="Please explain your reason..."
                  className={textareaClassName}
                />
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onCheckIn}
            disabled={
              isSubmitting || isLocationDetecting || !canSubmitAttendance
            }
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F40026] px-5 py-4 text-base font-bold text-white shadow-sm transition hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-[#F40026]/40 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isCheckingIn || isLocationDetecting ? (
              <FiNavigation className="animate-pulse text-lg" />
            ) : (
              <FiLogIn className="text-lg" />
            )}

            {isLocationDetecting
              ? "Verifying location..."
              : isCheckingIn
                ? "Checking in..."
                : "Check In"}
          </button>

          {!canSubmitAttendance && !isLocationDetecting && (
            <p className="text-center text-xs text-slate-400">
              {hasLocationConfigurationError
                ? "Contact your administrator to configure your registered location."
                : `Check-in will be available after your ${locationLabel} location is verified.`}
            </p>
          )}
        </div>
      )}

      {/* Check-out */}
      {hasCheckedIn && !hasCheckedOut && (
        <div className="space-y-4">
          {!isCheckoutDelayComplete ? (
            <>
              {/* Minimum checkout period */}
              <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                  <FiClock className="text-lg" />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-amber-900">
                    Minimum attendance period
                  </p>

                  <p className="mt-1 text-xs leading-5 text-amber-800">
                    You can check out after completing 1 hour from check-in.
                  </p>

                  <p className="mt-2 text-lg font-bold tabular-nums text-amber-900">
                    {formatCountdown(checkoutRemainingMs)}
                  </p>

                  <p className="text-xs text-amber-700">Time remaining</p>
                </div>
              </div>

              <button
                type="button"
                disabled
                className="inline-flex w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-slate-200 px-5 py-4 text-base font-bold text-slate-500"
              >
                <IoIosLock className="text-lg" />
                Check Out Unavailable
              </button>
            </>
          ) : (
            <>
              {/* Checkout reason */}
              {showCheckOutNote && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3">
                    <label className="block text-sm font-bold text-[#030708]">
                      Reason for late checkout
                      <span className="ml-1 text-[#F40026]">*</span>
                    </label>

                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      Please select why you need to stay beyond regular working
                      hours.
                    </p>
                  </div>

                  <select
                    value={checkOutNote}
                    onChange={(event) =>
                      onCheckOutNoteChange(event.target.value)
                    }
                    className={selectClassName}
                  >
                    <option value="">Select a reason</option>
                    {CHECK_OUT_REASONS.map((reason) => (
                      <option key={reason} value={reason}>
                        {reason}
                      </option>
                    ))}
                  </select>

                  {checkOutNote === "Others" && (
                    <textarea
                      value={checkOutOtherDetails}
                      onChange={(event) =>
                        onCheckOutOtherDetailsChange(event.target.value)
                      }
                      rows={3}
                      maxLength={500}
                      placeholder="Please explain your reason..."
                      className={textareaClassName}
                    />
                  )}
                </div>
              )}

              {/* Checkout button */}
              <button
                type="button"
                onClick={onCheckOut}
                disabled={
                  isSubmitting || isLocationDetecting || !canSubmitAttendance
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#030708] px-5 py-4 text-base font-bold text-white transition hover:bg-[#202526] focus:outline-none focus:ring-2 focus:ring-[#030708]/30 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isCheckingOut || isLocationDetecting ? (
                  <FiNavigation className="animate-pulse text-lg" />
                ) : (
                  <FiLogOut className="text-lg" />
                )}

                {isLocationDetecting
                  ? "Verifying location..."
                  : isCheckingOut
                    ? "Checking out..."
                    : "Check Out"}
              </button>

              {!canSubmitAttendance && !isLocationDetecting && (
                <p className="text-center text-xs text-slate-400">
                  {hasLocationConfigurationError
                    ? "Contact your administrator to configure your registered location."
                    : `Check-out will be available after your ${locationLabel} location is verified.`}
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* Completed */}
      {hasCheckedOut && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-semibold text-emerald-800">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
            <FiCheckCircle className="text-lg" />
          </span>

          <span>Your attendance for today is complete.</span>
        </div>
      )}
    </div>
  );
}
