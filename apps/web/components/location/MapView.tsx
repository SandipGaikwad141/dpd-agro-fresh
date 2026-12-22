"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface Zone {
  id: string;
  zone_name: string;
}

interface Area {
  id: string;
  name: string;
  parent_city_id: string;
  lat: number;
  lng: number;
}

interface MapViewProps {
  zones: Zone[];
  areas: Area[];
  cityCoords: Record<string, { lat: number; lng: number; radius_km: number }>;
  onSelectArea: (area: Area) => void;
  onPickPoint: (lat: number, lng: number) => void;
  pickedPoint: { lat: number; lng: number } | null;
  userLoc: { lat: number; lng: number } | null;
  selectedCityName?: string | null;
  focusPoint?: { lat: number; lng: number; zoom?: number } | null;
}

function createPinIcon(color: string, size = 18) {
  return L.divIcon({
    className: "dpd-custom-pin",
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${color};border:3px solid #ffffff;box-shadow:0 4px 14px rgba(20,61,36,0.35);"></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

function createCityLabelIcon(name: string, isSelected: boolean) {
  const bg = isSelected ? "#143D24" : "#FFFFFF";
  const fg = isSelected ? "#C5E86C" : "#143D24";
  const border = isSelected ? "#143D24" : "#2F6B3A";
  return L.divIcon({
    className: "dpd-city-label",
    html: `<div style="display:inline-flex;align-items:center;gap:5px;white-space:nowrap;padding:4px 10px;border-radius:9999px;background:${bg};color:${fg};border:1.5px solid ${border};font-size:12px;font-weight:700;font-family:Inter,system-ui,sans-serif;box-shadow:0 4px 12px rgba(20,61,36,0.18);cursor:pointer;">
      <span style="width:7px;height:7px;border-radius:9999px;background:${isSelected ? "#C5E86C" : "#6FAF3E"};display:inline-block;"></span>
      <span>${name}</span>
    </div>`,
    iconSize: [0, 0],
    iconAnchor: [40, 14],
  });
}

export default function MapView({
  zones,
  areas,
  cityCoords,
  onSelectArea,
  onPickPoint,
  pickedPoint,
  userLoc,
  selectedCityName,
  focusPoint,
}: MapViewProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const zonesLayerRef = useRef<L.LayerGroup | null>(null);
  const areasLayerRef = useRef<L.LayerGroup | null>(null);
  const markersLayerRef = useRef<L.LayerGroup | null>(null);

  // Store latest callbacks in refs so Leaflet handlers stay fresh without re-creating the map
  const onPickPointRef = useRef(onPickPoint);
  const onSelectAreaRef = useRef(onSelectArea);

  useEffect(() => {
    onPickPointRef.current = onPickPoint;
  }, [onPickPoint]);

  useEffect(() => {
    onSelectAreaRef.current = onSelectArea;
  }, [onSelectArea]);

  // Initialize Leaflet map once with StrictMode-safe cleanup
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // Clean any stale Leaflet instance attached to the DOM node (React 18 StrictMode / HMR)
    const anyEl = el as HTMLDivElement & { _leaflet_id?: number };
    if (anyEl._leaflet_id) {
      delete anyEl._leaflet_id;
    }

    const map = L.map(el, {
      center: [19.4, 73.5],
      zoom: 6,
      scrollWheelZoom: true,
      zoomControl: true,
    });

    // Clean, light, high-legibility OpenStreetMap tiles
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 18,
    }).addTo(map);

    const zonesLayer = L.layerGroup().addTo(map);
    const areasLayer = L.layerGroup().addTo(map);
    const markersLayer = L.layerGroup().addTo(map);

    map.on("click", (e: L.LeafletMouseEvent) => {
      onPickPointRef.current(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    zonesLayerRef.current = zonesLayer;
    areasLayerRef.current = areasLayer;
    markersLayerRef.current = markersLayer;

    // Ensure proper tile sizing after layout settles
    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      zonesLayerRef.current = null;
      areasLayerRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  // Draw the 6 serviceable city green circles & clean pill labels
  useEffect(() => {
    const layer = zonesLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    zones.forEach((zone) => {
      const c = cityCoords[zone.zone_name];
      if (!c) return;
      const isSelected = selectedCityName === zone.zone_name;

      L.circle([c.lat, c.lng], {
        radius: c.radius_km * 1000,
        color: isSelected ? "#143D24" : "#2F6B3A",
        fillColor: isSelected ? "#6FAF3E" : "#6FAF3E",
        fillOpacity: isSelected ? 0.22 : 0.11,
        weight: isSelected ? 3 : 2,
      })
        .on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          onPickPointRef.current(e.latlng.lat, e.latlng.lng);
        })
        .addTo(layer);

      L.marker([c.lat, c.lng], {
        icon: createCityLabelIcon(zone.zone_name, isSelected),
        zIndexOffset: isSelected ? 400 : 100,
      })
        .on("click", () => {
          onPickPointRef.current(c.lat, c.lng);
        })
        .addTo(layer);
    });
  }, [zones, cityCoords, selectedCityName]);

  // Draw optional seeded sub-areas as crisp small dots
  useEffect(() => {
    const layer = areasLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    areas.forEach((area) => {
      const lat = Number(area.lat);
      const lng = Number(area.lng);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;

      L.circleMarker([lat, lng], {
        radius: 5,
        color: "#143D24",
        fillColor: "#C5E86C",
        fillOpacity: 0.95,
        weight: 1.5,
      })
        .bindTooltip(area.name, { direction: "top", offset: [0, -6] })
        .on("click", (e) => {
          L.DomEvent.stopPropagation(e);
          onSelectAreaRef.current(area);
        })
        .addTo(layer);
    });
  }, [areas]);

  // Draw picked delivery point & user GPS point
  useEffect(() => {
    const layer = markersLayerRef.current;
    if (!layer) return;
    layer.clearLayers();

    if (userLoc) {
      L.marker([userLoc.lat, userLoc.lng], {
        icon: createPinIcon("#2563EB", 16),
        zIndexOffset: 500,
      })
        .bindTooltip("GPS", { direction: "top", offset: [0, -8] })
        .addTo(layer);
    }

    if (pickedPoint) {
      L.marker([pickedPoint.lat, pickedPoint.lng], {
        icon: createPinIcon("#E07A3F", 22),
        zIndexOffset: 600,
      })
        .bindPopup("Selected delivery point")
        .addTo(layer);
    }
  }, [pickedPoint, userLoc]);

  // Smoothly focus camera when a city pill or GPS point is selected
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusPoint) return;
    map.flyTo([focusPoint.lat, focusPoint.lng], focusPoint.zoom ?? 10, {
      duration: 0.7,
    });
  }, [focusPoint]);

  return (
    <div
      ref={containerRef}
      style={{ height: "100%", width: "100%" }}
      className="z-0 bg-[#EBF0E8]"
    />
  );
}
