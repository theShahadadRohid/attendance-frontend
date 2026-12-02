export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

const TARGET_ACCURACY_METERS = 20;
const MAX_WAIT_AFTER_FIRST_FIX_MS = 8_000;
const MAX_LOCATION_WAIT_MS = 25_000;

export function getCurrentLocation(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Your browser does not support location access."));
      return;
    }

    if (
      typeof window !== "undefined" &&
      !window.isSecureContext &&
      window.location.hostname !== "localhost"
    ) {
      reject(
        new Error(
          "Location access requires a secure connection. Please open the website using HTTPS.",
        ),
      );
      return;
    }

    let watchId: number | null = null;
    let maximumWaitTimer: ReturnType<typeof setTimeout> | null = null;
    let firstFixTimer: ReturnType<typeof setTimeout> | null = null;

    let bestPosition: Coordinates | null = null;
    let settled = false;

    const cleanup = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }

      if (maximumWaitTimer !== null) {
        clearTimeout(maximumWaitTimer);
        maximumWaitTimer = null;
      }

      if (firstFixTimer !== null) {
        clearTimeout(firstFixTimer);
        firstFixTimer = null;
      }
    };

    const finish = (position: Coordinates) => {
      if (settled) return;

      settled = true;
      cleanup();
      resolve(position);
    };

    const fail = (message: string) => {
      if (settled) return;

      settled = true;
      cleanup();
      reject(new Error(message));
    };

    const handleError = (error: GeolocationPositionError) => {
      if (error.code === error.PERMISSION_DENIED) {
        fail(
          "Enable location access for this website in your browser settings, then try again.",
        );
      }

      // Position unavailable and timeout errors may be temporary.
      // Keep listening for another location update until the maximum wait.
    };

    const handlePosition = (position: GeolocationPosition) => {
      if (settled) return;

      const coordinates: Coordinates = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp,
      };

      // Ignore invalid or stale readings.
      if (
        !Number.isFinite(coordinates.latitude) ||
        !Number.isFinite(coordinates.longitude) ||
        !Number.isFinite(coordinates.accuracy) ||
        coordinates.accuracy <= 0 ||
        Date.now() - coordinates.timestamp > 30_000
      ) {
        return;
      }

      // Keep the reading with the best reported accuracy.
      if (!bestPosition || coordinates.accuracy < bestPosition.accuracy) {
        bestPosition = coordinates;
      }

      // A sufficiently accurate reading can be used immediately.
      if (coordinates.accuracy <= TARGET_ACCURACY_METERS) {
        finish(coordinates);
        return;
      }

      // Otherwise, allow a few seconds for GPS accuracy to improve.
      if (firstFixTimer === null) {
        firstFixTimer = setTimeout(() => {
          if (bestPosition) {
            finish(bestPosition);
          }
        }, MAX_WAIT_AFTER_FIRST_FIX_MS);
      }
    };

    maximumWaitTimer = setTimeout(() => {
      if (bestPosition) {
        finish(bestPosition);
      } else {
        fail(
          "Your location could not be detected. Please check your GPS or internet connection and try again.",
        );
      }
    }, MAX_LOCATION_WAIT_MS);

    try {
      watchId = navigator.geolocation.watchPosition(
        handlePosition,
        handleError,
        {
          enableHighAccuracy: true,
          timeout: MAX_LOCATION_WAIT_MS,
          maximumAge: 0,
        },
      );
    } catch {
      fail("Unable to access your location. Please try again.");
    }
  });
}
