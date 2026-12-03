export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

const TARGET_ACCURACY_METERS = 20;
const HIGH_ACCURACY_WAIT_MS = 18_000;
const MAX_WAIT_AFTER_FIRST_FIX_MS = 8_000;
const FALLBACK_TIMEOUT_MS = 12_000;
const MAX_LOCATION_AGE_MS = 30_000;

function getValidCoordinates(
  position: GeolocationPosition,
): Coordinates | null {
  const coordinates: Coordinates = {
    latitude: position.coords.latitude,
    longitude: position.coords.longitude,
    accuracy: position.coords.accuracy,
    timestamp: position.timestamp,
  };

  if (
    !Number.isFinite(coordinates.latitude) ||
    !Number.isFinite(coordinates.longitude) ||
    !Number.isFinite(coordinates.accuracy) ||
    coordinates.latitude < -90 ||
    coordinates.latitude > 90 ||
    coordinates.longitude < -180 ||
    coordinates.longitude > 180 ||
    coordinates.accuracy <= 0 ||
    Date.now() - coordinates.timestamp > MAX_LOCATION_AGE_MS
  ) {
    return null;
  }

  return coordinates;
}

function getLocationErrorMessage(error: GeolocationPositionError): string {
  switch (error.code) {
    case error.PERMISSION_DENIED:
      return "Location permission was denied. Allow location access for this website in your browser settings, then try again.";

    case error.POSITION_UNAVAILABLE:
      return "Your phone could not determine your location. Turn on GPS/location services, enable Wi-Fi or mobile data, and try again.";

    case error.TIMEOUT:
      return "Location detection took too long. Move to an open area and try again.";

    default:
      return "Unable to detect your location. Please check your phone's location settings and try again.";
  }
}

export function getCurrentLocation(): Promise<Coordinates> {
  return new Promise((resolve, reject) => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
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
    let highAccuracyTimer: ReturnType<typeof setTimeout> | null = null;
    let firstFixTimer: ReturnType<typeof setTimeout> | null = null;
    let settled = false;
    let fallbackStarted = false;

    let bestPosition: Coordinates | null = null;
    let lastLocationError: GeolocationPositionError | null = null;

    const stopWatching = () => {
      if (watchId !== null) {
        navigator.geolocation.clearWatch(watchId);
        watchId = null;
      }
    };

    const clearTimers = () => {
      if (highAccuracyTimer !== null) {
        clearTimeout(highAccuracyTimer);
        highAccuracyTimer = null;
      }

      if (firstFixTimer !== null) {
        clearTimeout(firstFixTimer);
        firstFixTimer = null;
      }
    };

    const cleanup = () => {
      stopWatching();
      clearTimers();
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

    const finishWithBestPosition = () => {
      if (bestPosition) {
        finish(bestPosition);
      }
    };

    const startFallback = () => {
      if (settled || fallbackStarted) return;

      fallbackStarted = true;
      stopWatching();
      clearTimers();

      // Try the phone's alternative location providers.
      // This can use Wi-Fi and mobile network positioning when
      // a fresh high-accuracy GPS fix is temporarily unavailable.
      try {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            if (settled) return;

            const coordinates = getValidCoordinates(position);

            if (coordinates) {
              if (
                !bestPosition ||
                coordinates.accuracy < bestPosition.accuracy
              ) {
                bestPosition = coordinates;
              }

              finishWithBestPosition();
              return;
            }

            if (bestPosition) {
              finishWithBestPosition();
              return;
            }

            fail(
              "Your phone returned an invalid or outdated location. Please try again.",
            );
          },
          (error) => {
            if (settled) return;

            if (bestPosition) {
              finishWithBestPosition();
              return;
            }

            fail(getLocationErrorMessage(error));
          },
          {
            enableHighAccuracy: false,
            timeout: FALLBACK_TIMEOUT_MS,
            maximumAge: 15_000,
          },
        );
      } catch {
        if (bestPosition) {
          finishWithBestPosition();
        } else {
          fail(
            "Unable to start location detection. Please check your browser's location permission and try again.",
          );
        }
      }
    };

    const handlePosition = (position: GeolocationPosition) => {
      if (settled || fallbackStarted) return;

      const coordinates = getValidCoordinates(position);

      if (!coordinates) return;

      if (!bestPosition || coordinates.accuracy < bestPosition.accuracy) {
        bestPosition = coordinates;
      }

      if (coordinates.accuracy <= TARGET_ACCURACY_METERS) {
        finish(coordinates);
        return;
      }

      if (firstFixTimer === null) {
        firstFixTimer = setTimeout(() => {
          finishWithBestPosition();
        }, MAX_WAIT_AFTER_FIRST_FIX_MS);
      }
    };

    const handleError = (error: GeolocationPositionError) => {
      if (settled || fallbackStarted) return;

      lastLocationError = error;

      if (error.code === error.PERMISSION_DENIED) {
        fail(getLocationErrorMessage(error));
        return;
      }

      // If a usable position was already received, keep it.
      if (bestPosition && error.code === error.TIMEOUT) {
        finishWithBestPosition();
        return;
      }

      // GPS may be temporarily unavailable. Try the fallback provider
      // instead of waiting indefinitely for another watchPosition update.
      if (
        error.code === error.POSITION_UNAVAILABLE ||
        error.code === error.TIMEOUT
      ) {
        startFallback();
      }
    };

    try {
      watchId = navigator.geolocation.watchPosition(
        handlePosition,
        handleError,
        {
          enableHighAccuracy: true,
          timeout: HIGH_ACCURACY_WAIT_MS,
          maximumAge: 0,
        },
      );

      highAccuracyTimer = setTimeout(() => {
        if (settled || fallbackStarted) return;

        if (bestPosition) {
          finishWithBestPosition();
        } else {
          startFallback();
        }
      }, HIGH_ACCURACY_WAIT_MS + 1_000);
    } catch {
      if (lastLocationError) {
        fail(getLocationErrorMessage(lastLocationError));
      } else {
        startFallback();
      }
    }
  });
}
