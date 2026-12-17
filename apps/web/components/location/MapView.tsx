"use client";

import { Fragment, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMapEvents } from "react-leaflet";
import L from "leaflet";

if (typeof window !== "undefined") {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

interface Zone { id: string; zone_name: string; }
interface Area { id: string; name: string; parent_city_id: string; lat: number; lng: number; }

interface MapViewProps {
  zones: Zone[];
  areas: Area[];
  cityCoords: Record<string, { lat: number; lng: number; radius_km: number }>;
  onSelectArea: (area: Area) => void;
  onPickPoint: (lat: number, lng: number) => void;
  pickedPoint: { lat: number; lng: number } | null;
  userLoc: { lat: number; lng: number } | null;
}

function MapClickHandler({ onClick }: { onClick: (lat: number, lng: number) => void }) {
  useMapEvents({
    click: (e) => onClick(e.latlng.lat, e.latlng.lng),
  });
  return null;
}

export default function MapView({
  zones,
  areas,
  cityCoords,
  onSelectArea,
  onPickPoint,
  pickedPoint,
  userLoc,
}: MapViewProps) {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    return () => { if (link.parentNode) link.parentNode.removeChild(link); };
  }, []);

  return (
    <MapContainer center={[19.5, 74]} zoom={6} style={{ height: "100%", width: "100%" }}>
      <MapClickHandler onClick={onPickPoint} />

      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap"
      />

      {/* Serviceable cities — green circles */}
      {zones.map((zone) => {
        const c = cityCoords[zone.zone_name];
        if (!c) return null;
        return (
          <Fragment key={zone.id}>
            <Circle
              center={[c.lat, c.lng]}
              radius={c.radius_km * 1000}
              pathOptions={{ color: "#2F6B3A", fillOpacity: 0.08, weight: 2 }}
            />
            <Marker position={[c.lat, c.lng]}>
              <Popup>{zone.zone_name}</Popup>
            </Marker>
          </Fragment>
        );
      })}

      {/* Optional seeded areas — small dots */}
      {areas.map((area) => (
        <Marker
          key={area.id}
          position={[Number(area.lat), Number(area.lng)]}
          eventHandlers={{ click: () => onSelectArea(area) }}
        >
          <Popup>{area.name}</Popup>
        </Marker>
      ))}

      {/* User's picked point */}
      {pickedPoint && (
        <Marker position={[pickedPoint.lat, pickedPoint.lng]}>
          <Popup>Your location</Popup>
        </Marker>
      )}

      {userLoc && <Marker position={[userLoc.lat, userLoc.lng]} />}
    </MapContainer>
  );
}