import { useMemo } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Circle } from "react-leaflet";

import "leaflet/dist/leaflet.css";

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface LocationPickerMapProps {
  position: Coordinates;
  registeredLocation: Coordinates;
  radiusMeters: number;
}

export default function LocationPickerMap({
  position,
  registeredLocation,
  radiusMeters,
}: LocationPickerMapProps) {
  const employeeIcon = useMemo(
    () =>
      L.divIcon({
        className: "",
        html: `
          <div style="
            width: 20px;
            height: 20px;
            background: #ef4444;
            border: 3px solid white;
            border-radius: 50%;
            box-shadow: 0 1px 6px #555;
          "></div>
        `,
        iconSize: [20, 20],
        iconAnchor: [10, 10],
      }),
    [],
  );

  return (
    <div className="w-full">
      <div className="relative isolate z-0 h-[150px] w-full overflow-hidden rounded-xl sm:h-[180px]">
        <MapContainer
          key={`${registeredLocation.latitude}-${registeredLocation.longitude}`}
          center={[position.latitude, position.longitude]}
          zoom={18}
          scrollWheelZoom={false}
          dragging={false}
          zoomControl={false}
          doubleClickZoom={false}
          touchZoom={false}
          style={{
            height: "100%",
            width: "100%",
            zIndex: 0,
          }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Circle
            center={[registeredLocation.latitude, registeredLocation.longitude]}
            radius={radiusMeters}
            pathOptions={{
              color: "#2563eb",
              fillColor: "#3b82f6",
              fillOpacity: 0.12,
            }}
          />

          <Marker
            position={[position.latitude, position.longitude]}
            icon={employeeIcon}
            interactive={false}
          />
        </MapContainer>
      </div>
    </div>
  );
}
