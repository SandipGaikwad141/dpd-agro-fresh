"use client";

import { Fragment, useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";

// Fix default marker icons
if (typeof window !== "undefined") {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

interface Zone {
  id: string;
  zone_name: string;
}

interface MapViewProps {
  zones: Zone[];
  cityCoords: Record<string, { lat: number; lng: number; radius_km: number }>;
  onSelectZone: (zone: Zone) => void;
  userLoc: { lat: number; lng: number } | null;
}

export default function MapView({
  zones,
  cityCoords,
  onSelectZone,
  userLoc,
}: MapViewProps) {
  useEffect(() => {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);
    return () => {
      if (link.parentNode) link.parentNode.removeChild(link);
    };
  }, []);

  return (
    <MapContainer
      center={[19.5, 74]}
      zoom={6}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution="&copy; OpenStreetMap"
      />

      {zones.map((zone) => {
        const c = cityCoords[zone.zone_name];
        if (!c) return null;

        return (
          <Fragment key={zone.id}>
            <Marker
              position={[c.lat, c.lng]}
              eventHandlers={{ click: () => onSelectZone(zone) }}
            >
              <Popup>{zone.zone_name}</Popup>
            </Marker>
            <Circle
              center={[c.lat, c.lng]}
              radius={c.radius_km * 1000}
              pathOptions={{ color: "#2F6B3A", fillOpacity: 0.1 }}
            />
          </Fragment>
        );
      })}

      {userLoc && <Marker position={[userLoc.lat, userLoc.lng]} />}
    </MapContainer>
  );
}