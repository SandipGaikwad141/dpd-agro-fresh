"use client";

import { useEffect, useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { useLocation } from "@/lib/LocationContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LocateFixed, AlertCircle, ArrowLeft, MapPin } from "lucide-react";

const MapView = dynamic(() => import("@/components/location/MapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full flex items-center justify-center bg-neutral-100">
      <Loader2 className="animate-spin h-8 w-8 text-forest-600" />
    </div>
  ),
});

const CITY_COORDS: Record<string, { lat: number; lng: number; radius_km: number }> = {
  Mumbai: { lat: 19.076, lng: 72.8777, radius_km: 60 },
  Pune: { lat: 18.5204, lng: 73.8567, radius_km: 50 },
  Kolhapur: { lat: 16.705, lng: 74.2433, radius_km: 50 },
  Nashik: { lat: 19.9975, lng: 73.7898, radius_km: 50 },
  Surat: { lat: 21.1702, lng: 72.8311, radius_km: 50 },
  Vadodara: { lat: 22.3072, lng: 73.1812, radius_km: 50 },
};

function haversine(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function LocationPickerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updateLocation, allZones, allAreas, isLoading } = useLocation();

  const redirectTo = searchParams.get("redirect") || "/";
  const mode = searchParams.get("mode") || "";

  const [selected, setSelected] = useState<{
    cityId: string;
    cityName: string;
    areaName: string;
    lat: number;
    lng: number;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=14&addressdetails=1`,
        { headers: { "User-Agent": "DPDAgroEnterprises/1.0" } }
      );
      if (!res.ok) return "Selected Location";
      const data = await res.json();
      const addr = data.address || {};
      return (
        addr.suburb ||
        addr.neighbourhood ||
        addr.village ||
        addr.town ||
        addr.city_district ||
        addr.city ||
        addr.county ||
        "Selected Location"
      );
    } catch {
      return "Selected Location";
    }
  };

  const findCityForPoint = (lat: number, lng: number) => {
    for (const z of allZones) {
      const c = CITY_COORDS[z.zone_name];
      if (!c) continue;
      if (haversine(lat, lng, c.lat, c.lng) <= c.radius_km) return z;
    }
    return null;
  };

  const handlePickPoint = async (lat: number, lng: number) => {
    setIsGeocoding(true);
    setError(null);

    const city = findCityForPoint(lat, lng);
    if (!city) {
      setSelected(null);
      setError(
        "This location is outside our serviceable areas. Please pick a point inside the green circles (Mumbai, Pune, Kolhapur, Nashik, Surat, Vadodara)."
      );
      setIsGeocoding(false);
      return;
    }

    const areaName = await reverseGeocode(lat, lng);
    setSelected({
      cityId: city.id,
      cityName: city.zone_name,
      areaName,
      lat,
      lng,
    });
    setIsGeocoding(false);
  };

  const handleSelectSeededArea = (area: any) => {
    const city = allZones.find((z) => z.id === area.parent_city_id);
    if (!city) return;
    setError(null);
    setSelected({
      cityId: city.id,
      cityName: city.zone_name,
      areaName: area.name,
      lat: Number(area.lat),
      lng: Number(area.lng),
    });
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported.");
      return;
    }
    setIsLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLoc({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        handlePickPoint(pos.coords.latitude, pos.coords.longitude).finally(() =>
          setIsLocating(false)
        );
      },
      () => {
        setError("Could not get your location. Please pick a point on the map.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handleConfirm = async () => {
    if (!selected) return;
    await updateLocation(selected.cityId, selected.areaName, selected.lat, selected.lng);

    if (mode === "register") {
      localStorage.setItem("register_area_id", selected.cityId);
      localStorage.setItem("register_area_name", `${selected.areaName}, ${selected.cityName}`);
      localStorage.setItem("register_area_lat", String(selected.lat));
      localStorage.setItem("register_area_lng", String(selected.lng));
    }
    router.push(redirectTo);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="animate-spin h-8 w-8 text-forest-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="bg-white border-b p-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-forest-700">Choose Delivery Location</h1>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <div className="rounded-xl overflow-hidden border border-neutral-200 h-[500px]">
          <MapView
            zones={allZones}
            areas={allAreas}
            cityCoords={CITY_COORDS}
            onSelectArea={handleSelectSeededArea}
            onPickPoint={handlePickPoint}
            pickedPoint={selected ? { lat: selected.lat, lng: selected.lng } : null}
            userLoc={userLoc}
          />
        </div>

        <p className="text-xs text-neutral-500 text-center">
          Click anywhere inside the green circles to select your exact area — or click a city marker / use GPS.
        </p>

        <button
          onClick={handleUseLocation}
          disabled={isLocating}
          className="w-full bg-white border border-neutral-300 rounded-lg py-3 flex items-center justify-center gap-2 font-medium hover:bg-neutral-50"
        >
          {isLocating ? <Loader2 className="animate-spin h-4 w-4" /> : <LocateFixed className="h-4 w-4" />}
          {isLocating ? "Detecting..." : "Use My Current Location"}
        </button>

        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 font-medium">{error}</p>
          </div>
        )}

        {selected && (
          <div className="bg-forest-50 border border-forest-200 rounded-lg p-4 flex items-start gap-3">
            <MapPin className="h-5 w-5 text-forest-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-neutral-500 uppercase">Selected Location</p>
              <p className="text-base font-bold text-forest-800">
                {selected.areaName}, {selected.cityName}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                {selected.lat.toFixed(4)}, {selected.lng.toFixed(4)}
              </p>
            </div>
          </div>
        )}

        <button
          onClick={handleConfirm}
          disabled={!selected || isGeocoding}
          className={`w-full py-4 rounded-xl font-bold text-lg transition ${
            selected && !isGeocoding
              ? "bg-forest-600 text-white hover:bg-forest-700"
              : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
          }`}
        >
          {isGeocoding
            ? "Getting location details..."
            : selected
            ? `Confirm - Deliver to ${selected.areaName}, ${selected.cityName}`
            : "Click on the map to select area"}
        </button>
      </div>
    </div>
  );
}

export default function LocationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin h-8 w-8 text-forest-600" />
        </div>
      }
    >
      <LocationPickerContent />
    </Suspense>
  );
}