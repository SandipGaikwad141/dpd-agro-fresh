"use client";

import { Fragment, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, CircleMarker } from "react-leaflet";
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
  selectedAreaId?: string;
  userLoc: { lat: number; lng: number } | null;
}

export default function MapView({ zones, areas, cityCoords, onSelectArea, selectedAreaId, userLoc }: MapViewProps) {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    return () => { if (link.parentNode) link.parentNode.removeChild(link); };
  }, []);

  return (
    <MapContainer center={[19.5, 74]} zoom={6} style={{ height: "100%", width: "100%" }}>
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />

      {/* Cities: green circles */}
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
              <Popup>{zone.zone_name} (city)</Popup>
            </Marker>
          </Fragment>
        );
      })}

      {/* Sub-areas: clickable dots */}
      {areas.map((area) => (
        <CircleMarker
          key={area.id}
          center={[Number(area.lat), Number(area.lng)]}
          radius={selectedAreaId === area.id ? 10 : 6}
          pathOptions={{
            color: selectedAreaId === area.id ? "#B8933D" : "#1A3D21",
            fillColor: selectedAreaId === area.id ? "#B8933D" : "#2F6B3A",
            fillOpacity: 0.9,
            weight: 2,
          }}
          eventHandlers={{ click: () => onSelectArea(area) }}
        >
          <Popup>{area.name}</Popup>
        </CircleMarker>
      ))}

      {userLoc && <Marker position={[userLoc.lat, userLoc.lng]} />}
    </MapContainer>
  );
}