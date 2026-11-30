import { useCallback, useEffect, useRef, useState } from "react";
import { FiAlertCircle, FiCalendar } from "react-icons/fi";

import { useAuth } from "../auth/useAuth";

import { getErrorDetails } from "./utils/attendance-errors";
import { getCurrentLocation, type Coordinates } from "./utils/geolocation";

import { AttendanceSummary } from "./components/AttendanceSummary";
import { AttendanceActions } from "./components/AttendanceActions";
import { useTodayAttendance } from "./hooks/useTodayAttendance";
import { useAttendanceActions } from "./hooks/useAttendanceActions";
import { formatDate } from "./utils/attendance-formatters";

const OFFICE_LOCATION: RegisteredLocation = {
  latitude: 22.359923,
  longitude: 91.82385,
};

const OFFICE_RADIUS_METERS = 40;
const REMOTE_RADIUS_METERS = 25;
const MINIMUM_CHECKOUT_DELAY_MS = 60 * 60 * 1000;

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

function getDistanceMeters(first: Coordinates, second: RegisteredLocation) {
  const earthRadius = 6371000;

  const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

  const latitudeDifference = toRadians(second.latitude - first.latitude);
  const longitudeDifference = toRadians(second.longitude - first.longitude);

  const firstLatitude = toRadians(first.latitude);
  const secondLatitude = toRadians(second.latitude);

  const a =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(firstLatitude) *
      Math.cos(secondLatitude) *
      Math.sin(longitudeDifference / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getLocationStatus(
  location: Coordinates,
  registeredLocation: RegisteredLocation,
  radiusMeters: number,
): "inside" | "outside" | "uncertain" {
  const distance = getDistanceMeters(location, registeredLocation);
  const accuracy = Math.max(0, location.accuracy);

  if (distance + accuracy <= radiusMeters) {
    return "inside";
  }

  if (distance - accuracy > radiusMeters) {
    return "outside";
  }

  return "uncertain";
}

function getDhakaMinutes() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Dhaka",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());

  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? 0);

  const minute = Number(
    parts.find((part) => part.type === "minute")?.value ?? 0,
  );

  return hour * 60 + minute;
}

export default function EmployeeDashboardPage() {
  const { employee } = useAuth();

  console.log("EMPLOYEE SESSION:", employee);
  console.log("EMPLOYMENT TYPE:", employee?.employmentType);
  console.log("HOME LOCATION:", employee?.homeLocation);

  const isRemoteEmployee = employee?.employmentType === "remote";

  const registeredLocation = (() => {
    if (!employee) return null;

    if (isRemoteEmployee) {
      const homeLocation = employee.homeLocation;

      if (
        !homeLocation ||
        !Number.isFinite(homeLocation.latitude) ||
        !Number.isFinite(homeLocation.longitude)
      ) {
        return null;
      }

      return {
        latitude: homeLocation.latitude,
        longitude: homeLocation.longitude,
      };
    }

    return OFFICE_LOCATION;
  })();

  const locationRadiusMeters = isRemoteEmployee
    ? REMOTE_RADIUS_METERS
    : OFFICE_RADIUS_METERS;

  const locationLabel = isRemoteEmployee ? "approved home location" : "office";

  const locationConfigurationError = !employee
    ? "Employee information is unavailable. Please log in again."
    : isRemoteEmployee && !registeredLocation
      ? "Your home location has not been configured. Please contact your admin before using attendance."
      : "";

  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 1000);

    return () => window.clearInterval(interval);
  }, []);

  const [checkInReason, setCheckInReason] = useState("");
  const [checkInOtherDetails, setCheckInOtherDetails] = useState("");

  const [checkOutNote, setCheckOutNote] = useState("");
  const [checkOutOtherDetails, setCheckOutOtherDetails] = useState("");

  const [showCheckInReason, setShowCheckInReason] = useState(false);
  const [showCheckOutNote, setShowCheckOutNote] = useState(false);

  const [actionError, setActionError] = useState("");

  const [currentLocation, setCurrentLocation] = useState<Coordinates | null>(
    null,
  );

  const [locationStatus, setLocationStatus] = useState<LocationStatus>("idle");

  const [locationError, setLocationError] = useState("");

  const [isDetectingLocation, setIsDetectingLocation] = useState(false);

  const initialDetectionStarted = useRef(false);

  const {
    data: todayData,
    isLoading,
    isError,
    error,
    refetch,
  } = useTodayAttendance();

  const attendance = todayData?.attendance ?? null;
  const timeZone = todayData?.timeZone ?? "Asia/Dhaka";

  const hasCheckedIn = Boolean(attendance?.checkInAt);
  const hasCheckedOut = Boolean(attendance?.checkOutAt);

  const checkoutAvailableAt = attendance?.checkInAt
    ? new Date(attendance.checkInAt).getTime() + MINIMUM_CHECKOUT_DELAY_MS
    : null;

  const checkoutRemainingMs = checkoutAvailableAt
    ? Math.max(0, checkoutAvailableAt - currentTime)
    : 0;

  const isCheckoutDelayComplete = checkoutRemainingMs === 0;

  const isLateCheckIn = getDhakaMinutes() > 10 * 60;
  const requiresCheckoutNote = getDhakaMinutes() > 19 * 60;

  const detectLocation = useCallback(async () => {
    if (!registeredLocation) {
      setCurrentLocation(null);
      setLocationStatus("error");
      setLocationError(locationConfigurationError);
      setActionError(locationConfigurationError);
      return;
    }

    try {
      setActionError("");
      setLocationError("");
      setLocationStatus("detecting");
      setIsDetectingLocation(true);

      const location = await getCurrentLocation();

      console.log("CURRENT GPS LOCATION:", location);
      console.log(
        "DISTANCE FROM REGISTERED LOCATION:",
        getDistanceMeters(location, registeredLocation),
      );
      console.log(
        "LOCATION STATUS:",
        getLocationStatus(location, registeredLocation, locationRadiusMeters),
      );

      setCurrentLocation(location);

      setLocationStatus(
        getLocationStatus(location, registeredLocation, locationRadiusMeters),
      );
    } catch (error) {
      setCurrentLocation(null);
      setLocationStatus("error");

      setLocationError(
        error instanceof Error
          ? error.message
          : "Unable to detect your location.",
      );
    } finally {
      setIsDetectingLocation(false);
    }
  }, [registeredLocation, locationRadiusMeters, locationConfigurationError]);

  // Automatically detect location after today's attendance loads.
  useEffect(() => {
    if (isLoading || isError || !todayData || initialDetectionStarted.current) {
      return;
    }

    initialDetectionStarted.current = true;
    void detectLocation();
  }, [isLoading, isError, todayData, detectLocation]);

  // Clear old GPS results if the employee's registered location changes.
  const registeredLocationKey = registeredLocation
    ? `${registeredLocation.latitude},${registeredLocation.longitude},${locationRadiusMeters}`
    : "unconfigured";

  const previousLocationKey = useRef(registeredLocationKey);

  useEffect(() => {
    if (previousLocationKey.current === registeredLocationKey) {
      return;
    }

    previousLocationKey.current = registeredLocationKey;

    setCurrentLocation(null);
    setLocationStatus("idle");
    setLocationError("");
    setActionError("");

    initialDetectionStarted.current = false;
  }, [registeredLocationKey]);

  const { checkInMutation, checkOutMutation, isSubmitting } =
    useAttendanceActions({
      onError: setActionError,

      onCheckInReasonRequired: () => {
        setShowCheckInReason(true);
      },

      onCheckOutNoteRequired: () => {
        setShowCheckOutNote(true);
      },

      onCheckInSuccess: () => {
        setCheckInReason("");
        setCheckInOtherDetails("");
        setShowCheckInReason(false);
        setCurrentLocation(null);
        setLocationStatus("idle");

        void refetch();
      },

      onCheckOutSuccess: () => {
        setCheckOutNote("");
        setCheckOutOtherDetails("");
        setShowCheckOutNote(false);
        setCurrentLocation(null);
        setLocationStatus("idle");
      },
    });

  async function verifyFreshLocation(): Promise<Coordinates | null> {
    if (!registeredLocation) {
      setCurrentLocation(null);
      setLocationStatus("error");
      setLocationError(locationConfigurationError);
      setActionError(locationConfigurationError);
      return null;
    }

    try {
      setActionError("");
      setLocationError("");
      setLocationStatus("detecting");
      setIsDetectingLocation(true);

      const location = await getCurrentLocation();

      console.log("CURRENT GPS LOCATION:", location);
      console.log(
        "DISTANCE FROM REGISTERED LOCATION:",
        getDistanceMeters(location, registeredLocation),
      );
      console.log(
        "LOCATION STATUS:",
        getLocationStatus(location, registeredLocation, locationRadiusMeters),
      );

      setCurrentLocation(location);

      const status = getLocationStatus(
        location,
        registeredLocation,
        locationRadiusMeters,
      );

      setLocationStatus(status);

      if (status === "outside") {
        setActionError(
          `You are outside your registered ${locationLabel}. You must be within ${locationRadiusMeters} metres.`,
        );

        return null;
      }

      if (status === "uncertain") {
        setActionError(
          "Your GPS accuracy is insufficient to verify your location. Please move to an open area and try again.",
        );

        return null;
      }

      return location;
    } catch (error) {
      setCurrentLocation(null);
      setLocationStatus("error");

      const message =
        error instanceof Error
          ? error.message
          : "Unable to detect your location.";

      setLocationError(message);
      setActionError(message);

      return null;
    } finally {
      setIsDetectingLocation(false);
    }
  }

  async function handleCheckIn() {
    setActionError("");

    const needsReason = isLateCheckIn || showCheckInReason;

    if (needsReason && !checkInReason) {
      setShowCheckInReason(true);
      setActionError("Please select a reason for your late check-in.");
      return;
    }

    if (
      needsReason &&
      checkInReason === "Others" &&
      !checkInOtherDetails.trim()
    ) {
      setActionError("Please provide details for your reason.");
      return;
    }

    const location = await verifyFreshLocation();

    if (!location) return;

    const reason =
      checkInReason === "Others"
        ? `Others: ${checkInOtherDetails.trim()}`
        : checkInReason;

    checkInMutation.mutate({
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
      },
      ...(needsReason && reason ? { reason } : {}),
    });
  }

  async function handleCheckOut() {
    setActionError("");

    // Backend validation remains authoritative.
    if (!isCheckoutDelayComplete) {
      setActionError(
        "You can check out only after completing 1 hour from check-in.",
      );
      return;
    }

    const needsNote = requiresCheckoutNote || showCheckOutNote;

    if (needsNote && !checkOutNote) {
      setShowCheckOutNote(true);
      setActionError("Please select a reason for your checkout.");
      return;
    }

    if (
      needsNote &&
      checkOutNote === "Others" &&
      !checkOutOtherDetails.trim()
    ) {
      setActionError("Please provide details for your reason.");
      return;
    }

    const location = await verifyFreshLocation();

    if (!location) return;

    const note =
      checkOutNote === "Others"
        ? `Others: ${checkOutOtherDetails.trim()}`
        : checkOutNote;

    checkOutMutation.mutate({
      location: {
        latitude: location.latitude,
        longitude: location.longitude,
      },
      ...(needsNote && note ? { note } : {}),
    });
  }

  if (isLoading) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-white px-4">
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-6 py-5">
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-[#F40026]" />
          <p className="text-sm font-medium text-slate-600">
            Loading your attendance...
          </p>
        </div>
      </main>
    );
  }

  if (isError || !todayData) {
    const errorMessage = getErrorDetails(error).message;

    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-white px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border border-red-100 bg-red-50">
            <FiAlertCircle className="text-xl text-[#F40026]" />
          </div>

          <h1 className="mt-5 text-lg font-bold text-[#030708]">
            Unable to load attendance
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {errorMessage}
          </p>

          <button
            onClick={() => refetch()}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#F40026] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#D90022]"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-full w-full bg-white text-[#030708]">
      <div className="w-full">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#030708] sm:text-3xl">
              Welcome,{" "}
              {employee?.fullName?.trim().split(/\s+/)[0] ?? "Employee"}
            </h1>

            <p className="mt-1.5 text-sm text-slate-500">
              Manage your attendance and check your daily activity.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2 xl:gap-6">
          <section className="order-1 min-w-0 rounded-2xl border border-slate-200 p-5 shadow-sm sm:p-6 lg:order-2">
            <div className="flex items-center gap-2 pb-5 text-sm font-semibold text-[#030708]">
              <FiCalendar className="text-[#F40026]" />
              <h2>{formatDate(todayData.date, timeZone)}</h2>
            </div>

            <AttendanceActions
              hasCheckedIn={hasCheckedIn}
              hasCheckedOut={hasCheckedOut}
              isSubmitting={isSubmitting}
              isCheckingIn={checkInMutation.isPending}
              isCheckingOut={checkOutMutation.isPending}
              isDetectingLocation={isDetectingLocation}
              checkoutRemainingMs={checkoutRemainingMs}
              isCheckoutDelayComplete={isCheckoutDelayComplete}
              locationStatus={locationStatus}
              locationError={locationError}
              currentLocation={currentLocation}
              officeLocation={registeredLocation ?? OFFICE_LOCATION}
              officeRadiusMeters={locationRadiusMeters}
              locationLabel={locationLabel}
              locationConfigurationError={locationConfigurationError}
              onRetryLocation={detectLocation}
              showCheckInReason={showCheckInReason || isLateCheckIn}
              showCheckOutNote={showCheckOutNote || requiresCheckoutNote}
              checkInReason={checkInReason}
              checkInOtherDetails={checkInOtherDetails}
              checkOutNote={checkOutNote}
              checkOutOtherDetails={checkOutOtherDetails}
              actionError={actionError}
              onCheckInReasonChange={setCheckInReason}
              onCheckInOtherDetailsChange={setCheckInOtherDetails}
              onCheckOutNoteChange={setCheckOutNote}
              onCheckOutOtherDetailsChange={setCheckOutOtherDetails}
              onCheckIn={handleCheckIn}
              onCheckOut={handleCheckOut}
            />
          </section>

          <section className="order-2 min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:order-1">
            <AttendanceSummary
              attendance={attendance}
              date={todayData.date}
              timeZone={timeZone}
            />
          </section>
        </div>
      </div>
    </main>
  );
}
