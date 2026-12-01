import { useContext, useMemo, useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  Marker,
  Circle,
  Popup,
  useMap,
} from "react-leaflet";

import { AuthContext } from "../../auth/auth.context";
import { adminApi } from "../../../lib/api";

import "leaflet/dist/leaflet.css";

const OFFICE_LOCATION = {
  latitude: 22.359923,
  longitude: 91.82385,
};

const OFFICE_RADIUS_METERS = 40;
const REMOTE_RADIUS_METERS = 25;
const PAGE_SIZE = 20;

interface HomeLocation {
  latitude: number;
  longitude: number;
}

interface EmployeeRecord {
  id?: string;
  _id?: string;
  employeeCode?: string;
  fullName?: string;
  designation?: string;
  department?: string;
  employmentType?: "office" | "remote";
  homeLocation?: HomeLocation;
}

interface MapEmployee extends EmployeeRecord {
  mapId: string;
  homeLocation: HomeLocation;
}

function extractEmployees(value: unknown): EmployeeRecord[] {
  if (Array.isArray(value)) {
    return value as EmployeeRecord[];
  }

  if (!value || typeof value !== "object") {
    return [];
  }

  const record = value as Record<string, unknown>;

  for (const key of ["employees", "items", "results"]) {
    if (Array.isArray(record[key])) {
      return record[key] as EmployeeRecord[];
    }
  }

  if (record.data !== undefined) {
    return extractEmployees(record.data);
  }

  if (record.result !== undefined) {
    return extractEmployees(record.result);
  }

  return [];
}

function isValidHomeLocation(
  location?: HomeLocation,
): location is HomeLocation {
  return (
    !!location &&
    Number.isFinite(location.latitude) &&
    Number.isFinite(location.longitude) &&
    location.latitude >= -90 &&
    location.latitude <= 90 &&
    location.longitude >= -180 &&
    location.longitude <= 180
  );
}

async function fetchAllEmployees(
  organizationId: string,
  includeInactive: boolean,
) {
  const employees: EmployeeRecord[] = [];
  let skip = 0;

  while (true) {
    const response = await adminApi.get(
      `/organizations/${organizationId}/employees`,
      {
        params: {
          includeInactive,
          limit: PAGE_SIZE,
          skip,
        },
      },
    );

    const page = extractEmployees(response.data);

    employees.push(...page);

    if (page.length < PAGE_SIZE) {
      break;
    }

    skip += page.length;
  }

  return employees;
}

function MapAutoFit({ locations }: { locations: Array<[number, number]> }) {
  const map = useMap();

  useEffect(() => {
    if (locations.length === 0) {
      map.setView([OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude], 16);
      return;
    }

    if (locations.length === 1) {
      map.setView(locations[0], 16);
      return;
    }

    const bounds = L.latLngBounds(locations);

    map.fitBounds(bounds, {
      padding: [45, 45],
      maxZoom: 17,
    });
  }, [map, locations]);

  return null;
}

export default function AdminLocationsMap() {
  const auth = useContext(AuthContext);
  const organizationId = auth?.activeOrganizationId ?? null;

  const [includeInactive, setIncludeInactive] = useState(false);

  const {
    data: employees = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["admin-location-employees", organizationId, includeInactive],
    enabled: Boolean(organizationId),
    queryFn: () => {
      if (!organizationId) {
        throw new Error("No organization selected.");
      }

      return fetchAllEmployees(organizationId, includeInactive);
    },
  });

  const remoteEmployees = useMemo<MapEmployee[]>(() => {
    return employees
      .filter(
        (employee) =>
          employee.employmentType === "remote" &&
          isValidHomeLocation(employee.homeLocation),
      )
      .map((employee, index) => ({
        ...employee,
        mapId:
          employee.id ??
          employee._id ??
          employee.employeeCode ??
          `remote-${index}`,
        homeLocation: employee.homeLocation!,
      }));
  }, [employees]);

  const officeIcon = useMemo(
    () =>
      L.divIcon({
        className: "",
        html: `
          <div style="
            width: 30px;
            height: 30px;
            background: #2563eb;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 8px rgba(0,0,0,.35);
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-size: 15px;
            font-weight: 700;
          ">O</div>
        `,
        iconSize: [30, 30],
        iconAnchor: [15, 15],
      }),
    [],
  );

  const remoteIcon = useMemo(
    () =>
      L.divIcon({
        className: "",
        html: `
          <div style="
            width: 24px;
            height: 24px;
            background: #16a34a;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 2px 7px rgba(0,0,0,.35);
          "></div>
        `,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      }),
    [],
  );

  const mapLocations = useMemo(
    () => [
      [OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude] as [number, number],
      ...remoteEmployees.map(
        (employee) =>
          [employee.homeLocation.latitude, employee.homeLocation.longitude] as [
            number,
            number,
          ],
      ),
    ],
    [remoteEmployees],
  );

  const errorMessage =
    error instanceof Error
      ? error.message
      : "Unable to load employee locations.";

  if (!organizationId) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-center">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            No organization selected
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Select an organization to view its registered employee locations.
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <p className="text-sm font-medium text-slate-500">
          Loading registered locations...
        </p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
        <h2 className="text-lg font-bold text-slate-900">
          Could not load locations
        </h2>
        <p className="mt-2 text-sm text-red-600">{errorMessage}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-5 rounded-lg bg-[#F40026] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#030708]">
            Employee Locations
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            View the office and registered remote employee locations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isFetching}
          className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isFetching ? "Refreshing..." : "Refresh locations"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <span className="h-3.5 w-3.5 rounded-full bg-blue-600" />
            <p className="text-sm font-medium text-slate-500">Company office</p>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">1</p>
          <p className="mt-1 text-xs text-slate-500">
            {OFFICE_RADIUS_METERS}m geofence radius
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <span className="h-3.5 w-3.5 rounded-full bg-green-600" />
            <p className="text-sm font-medium text-slate-500">
              Remote employees
            </p>
          </div>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {remoteEmployees.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {REMOTE_RADIUS_METERS}m geofence radius each
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <p className="text-sm font-medium text-slate-500">Employees loaded</p>
          <p className="mt-3 text-2xl font-bold text-slate-900">
            {employees.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {includeInactive
              ? "Including inactive employees"
              : "Active employees only"}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Employee visibility
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Choose which employees to include on the map.
          </p>
        </div>

        <div className="flex rounded-lg bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setIncludeInactive(false)}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
              !includeInactive
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Active only
          </button>
          <button
            type="button"
            onClick={() => setIncludeInactive(true)}
            className={`rounded-md px-4 py-2 text-xs font-semibold transition ${
              includeInactive
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Include inactive
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-blue-600" />
            <span className="text-xs font-medium text-slate-700">
              Company office
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="h-3.5 w-3.5 rounded-full bg-green-600" />
            <span className="text-xs font-medium text-slate-700">
              Remote employee
            </span>
          </div>

          <p className="text-xs text-slate-400">
            Circles show the permitted attendance radius.
          </p>
        </div>

        <div className="relative z-0 h-[520px] w-full">
          <MapContainer
            center={[OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude]}
            zoom={16}
            scrollWheelZoom
            style={{ height: "100%", width: "100%" }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapAutoFit locations={mapLocations} />

            <Circle
              center={[OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude]}
              radius={OFFICE_RADIUS_METERS}
              pathOptions={{
                color: "#2563eb",
                fillColor: "#3b82f6",
                fillOpacity: 0.14,
                weight: 2,
              }}
            />

            <Marker
              position={[OFFICE_LOCATION.latitude, OFFICE_LOCATION.longitude]}
              icon={officeIcon}
            >
              <Popup>
                <div className="min-w-[150px]">
                  <p className="font-bold text-slate-900">Company Office</p>
                  <p className="mt-1 text-xs text-slate-600">
                    Registered office location
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    Geofence: {OFFICE_RADIUS_METERS} metres
                  </p>
                </div>
              </Popup>
            </Marker>

            {remoteEmployees.map((employee) => (
              <span key={employee.mapId}>
                <Circle
                  center={[
                    employee.homeLocation.latitude,
                    employee.homeLocation.longitude,
                  ]}
                  radius={REMOTE_RADIUS_METERS}
                  pathOptions={{
                    color: "#16a34a",
                    fillColor: "#22c55e",
                    fillOpacity: 0.14,
                    weight: 2,
                  }}
                />

                <Marker
                  position={[
                    employee.homeLocation.latitude,
                    employee.homeLocation.longitude,
                  ]}
                  icon={remoteIcon}
                >
                  <Popup>
                    <div className="min-w-[180px]">
                      <p className="font-bold text-slate-900">
                        {employee.fullName || "Unnamed employee"}
                      </p>
                      <p className="mt-1 text-xs text-slate-600">
                        ID: {employee.employeeCode || "Not available"}
                      </p>
                      {employee.designation && (
                        <p className="mt-1 text-xs text-slate-600">
                          {employee.designation}
                        </p>
                      )}
                      {employee.department && (
                        <p className="mt-1 text-xs text-slate-600">
                          Department: {employee.department}
                        </p>
                      )}
                      <p className="mt-2 text-xs font-semibold text-green-700">
                        Remote · {REMOTE_RADIUS_METERS}m radius
                      </p>
                    </div>
                  </Popup>
                </Marker>
              </span>
            ))}
          </MapContainer>
        </div>

        <div className="border-t border-slate-100 px-5 py-3">
          <p className="text-xs text-slate-500">
            Showing {remoteEmployees.length} remote employee location
            {remoteEmployees.length === 1 ? "" : "s"} and one company office.
          </p>
        </div>
      </div>

      {remoteEmployees.length === 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-semibold text-amber-900">
            No remote employee locations found
          </p>
          <p className="mt-1 text-xs leading-5 text-amber-800">
            Remote employees will appear here after an admin registers their
            approved home coordinates.
          </p>
        </div>
      )}
    </div>
  );
}
