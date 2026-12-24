"use client";

import { useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { useLocation } from "@/lib/LocationContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  LocateFixed,
  MapPin,
} from "lucide-react";

const MapView = dynamic(() => import("@/components/location/MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center bg-cream">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="h-7 w-7 animate-spin text-forest-600" />
        <span className="text-xs font-medium text-muted">Loading map...</span>
      </div>
    </div>
  ),
});

const CITY_COORDS: Record<
  string,
  { lat: number; lng: number; radius_km: number }
> = {
  Mumbai: { lat: 19.076, lng: 72.8777, radius_km: 60 },
  Pune: { lat: 18.5204, lng: 73.8567, radius_km: 50 },
  Kolhapur: { lat: 16.705, lng: 74.2433, radius_km: 50 },
  Nashik: { lat: 19.9975, lng: 73.7898, radius_km: 50 },
  Surat: { lat: 21.1702, lng: 72.8311, radius_km: 50 },
  Vadodara: { lat: 22.3072, lng: 73.1812, radius_km: 50 },
};

const SERVICEABLE_CITIES = [
  "Mumbai",
  "Pune",
  "Kolhapur",
  "Nashik",
  "Surat",
  "Vadodara",
] as const;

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
  const { t } = useLanguage();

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
  const [isSaving, setIsSaving] = useState(false);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(
    null
  );
  const [focusPoint, setFocusPoint] = useState<{
    lat: number;
    lng: number;
    zoom?: number;
  } | null>(null);

  const reverseGeocode = async (
    lat: number,
    lng: number,
    fallbackName: string
  ): Promise<string> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json&zoom=14&addressdetails=1`,
        { headers: { "User-Agent": "DPDAgroEnterprises/1.0" } }
      );
      if (!res.ok) return fallbackName;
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
        fallbackName
      );
    } catch {
      return fallbackName;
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
      setError(t("locOutsideError"));
      setIsGeocoding(false);
      return;
    }

    const areaName = await reverseGeocode(lat, lng, city.zone_name);
    setSelected({
      cityId: city.id,
      cityName: city.zone_name,
      areaName,
      lat,
      lng,
    });
    setIsGeocoding(false);
  };

  const handleCitySelect = (cityName: string) => {
    const coords = CITY_COORDS[cityName];
    if (!coords) return;
    setError(null);
    setFocusPoint({ lat: coords.lat, lng: coords.lng, zoom: 10 });
    const city = allZones.find((z) => z.zone_name === cityName);
    if (city) {
      setSelected({
        cityId: city.id,
        cityName: city.zone_name,
        areaName: city.zone_name,
        lat: coords.lat,
        lng: coords.lng,
      });
    } else {
      handlePickPoint(coords.lat, coords.lng);
    }
  };

  const handleSelectSeededArea = (area: any) => {
    const city = allZones.find((z) => z.id === area.parent_city_id);
    if (!city) return;
    setError(null);
    setFocusPoint({ lat: Number(area.lat), lng: Number(area.lng), zoom: 12 });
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
      setError(t("locGeoNotSupported"));
      return;
    }
    setIsLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nextLoc = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLoc(nextLoc);
        setFocusPoint({ ...nextLoc, zoom: 11 });
        handlePickPoint(nextLoc.lat, nextLoc.lng).finally(() =>
          setIsLocating(false)
        );
      },
      () => {
        setError(t("locGeoFailed"));
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handleConfirm = async () => {
    if (!selected) return;
    setIsSaving(true);
    await updateLocation(
      selected.cityId,
      selected.areaName,
      selected.lat,
      selected.lng
    );

    if (mode === "register") {
      localStorage.setItem("register_area_id", selected.cityId);
      localStorage.setItem(
        "register_area_name",
        `${selected.areaName}, ${selected.cityName}`
      );
      localStorage.setItem("register_area_lat", String(selected.lat));
      localStorage.setItem("register_area_lng", String(selected.lng));
    }

    router.push(redirectTo);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-cream flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream py-8 sm:py-10">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        {/* Clean Header with Explicit Back Navigation */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                if (window.history.length > 1) {
                  router.back();
                } else {
                  router.push(redirectTo);
                }
              }}
              aria-label="Go back to previous page"
              className="flex items-center gap-2 rounded-full border border-hairline bg-white px-3.5 py-2 text-xs font-semibold text-forest-900 shadow-sm transition hover:bg-forest-50 hover:border-forest-600/40 focus:outline-none"
            >
              <ArrowLeft className="h-4 w-4 text-forest-600" />
              <span>{t("home")}</span>
            </button>
            <div>
              <h1 className="font-display text-2xl font-semibold text-forest-900 sm:text-3xl">
                {t("locTitle")}
              </h1>
              <p className="mt-0.5 text-xs sm:text-sm text-muted">{t("locSubtitle")}</p>
            </div>
          </div>
        </div>

        {/* Step 1: Clean 6-City Selector Grid */}
        <div className="mb-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {SERVICEABLE_CITIES.map((city) => {
            const isSelected = selected?.cityName === city;
            return (
              <button
                key={city}
                type="button"
                onClick={() => handleCitySelect(city)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                  isSelected
                    ? "border-forest-900 bg-forest-900 text-lime shadow-sm"
                    : "border-hairline bg-white text-forest-900 hover:border-forest-600/50 hover:bg-forest-50"
                }`}
              >
                <MapPin
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isSelected ? "text-lime" : "text-leaf-600"
                  }`}
                />
                <span>{city}</span>
              </button>
            );
          })}
        </div>

        {/* Step 2: Interactive Clear Map */}
        <div className="overflow-hidden rounded-2xl border border-hairline bg-white shadow-sm">
          <div className="relative h-[440px] w-full sm:h-[500px]">
            <MapView
              zones={allZones}
              areas={allAreas}
              cityCoords={CITY_COORDS}
              onSelectArea={handleSelectSeededArea}
              onPickPoint={handlePickPoint}
              pickedPoint={
                selected ? { lat: selected.lat, lng: selected.lng } : null
              }
              userLoc={userLoc}
              selectedCityName={selected?.cityName}
              focusPoint={focusPoint}
            />
          </div>
        </div>

        {/* Legend + Hint */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-muted px-1">
          <span>{t("locMapHint")}</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-leaf-500 inline-block" />
            {t("locGreenLegend")}
          </span>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-red-800">{error}</p>
          </div>
        )}

        {/* Selected Location Summary */}
        {selected && !error && (
          <div className="mt-4 flex items-center gap-3.5 rounded-2xl border border-forest-200 bg-forest-50 p-4">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-forest-900 text-lime">
              <MapPin className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-forest-600">
                {t("locSelectedLabel")}
              </p>
              <p className="text-base font-bold text-forest-900 truncate">
                {selected.areaName === selected.cityName
                  ? selected.cityName
                  : `${selected.areaName}, ${selected.cityName}`}
              </p>
              <p className="text-xs text-muted">
                {t("locPricingParent")}: <strong className="text-forest-900">{selected.cityName}</strong>
              </p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleUseLocation}
            disabled={isLocating}
            className="flex items-center justify-center gap-2 rounded-xl border border-hairline bg-white px-5 py-3.5 text-sm font-semibold text-forest-900 shadow-sm transition hover:bg-forest-50 disabled:opacity-60"
          >
            {isLocating ? (
              <Loader2 className="h-4 w-4 animate-spin text-forest-600" />
            ) : (
              <LocateFixed className="h-4 w-4 text-forest-600" />
            )}
            <span>{isLocating ? t("locDetecting") : t("locUseCurrent")}</span>
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            disabled={!selected || isGeocoding || isSaving}
            className={`flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition ${
              selected && !isGeocoding && !isSaving
                ? "bg-forest-600 text-white shadow-sm hover:bg-forest-900"
                : "cursor-not-allowed bg-neutral-200 text-neutral-500"
            }`}
          >
            {isGeocoding || isSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : selected ? (
              <CheckCircle2 className="h-4 w-4 text-lime" />
            ) : null}
            <span className="truncate">
              {isGeocoding
                ? t("locFindingArea")
                : isSaving
                ? t("locSaving")
                : selected
                ? `${t("locConfirm")} — ${selected.areaName === selected.cityName ? selected.cityName : `${selected.areaName}, ${selected.cityName}`}`
                : t("locPickPrompt")}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LocationPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-cream flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-forest-600" />
        </div>
      }
    >
      <LocationPickerContent />
    </Suspense>
  );
}
