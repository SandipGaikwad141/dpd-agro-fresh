"use client";

import { useEffect, useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { useLocation } from "@/lib/LocationContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LocateFixed, AlertCircle, ArrowLeft, Check, MapPin, Search } from "lucide-react";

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
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function LocationPickerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updateLocation, allZones, allAreas, isLoading } = useLocation();

  const redirectTo = searchParams.get("redirect") || "/";
  const mode = searchParams.get("mode") || "";

  const [selectedArea, setSelectedArea] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [openCity, setOpenCity] = useState<string | null>(null);

  const getCity = (areaId: string) => {
    const area = allAreas.find(a => a.id === areaId);
    return allZones.find(z => z.id === area?.parent_city_id);
  };

  const handleSelectArea = (area: any) => {
    setSelectedArea(area);
    setError(null);
    const city = allZones.find(z => z.id === area.parent_city_id);
    if (city) setOpenCity(city.id);
  };

  const handleUseLocation = () => {
    if (!navigator.geolocation) { setError("Geolocation not supported."); return; }
    setIsLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLoc({ lat: latitude, lng: longitude });

        // Find nearest area within any serviceable city
        let nearestArea = null;
        let nearestDist = Infinity;
        for (const area of allAreas) {
          const city = allZones.find(z => z.id === area.parent_city_id);
          if (!city) continue;
          const cc = CITY_COORDS[city.zone_name];
          if (!cc) continue;
          const distToCity = haversine(latitude, longitude, cc.lat, cc.lng);
          if (distToCity > cc.radius_km) continue;
          const distToArea = haversine(latitude, longitude, Number(area.lat), Number(area.lng));
          if (distToArea < nearestDist) { nearestDist = distToArea; nearestArea = area; }
        }

        if (nearestArea) {
          handleSelectArea(nearestArea);
        } else {
          setError("We don't deliver to your current location yet. Please select another serviceable area from the map or list below.");
        }
        setIsLocating(false);
      },
      () => {
        setError("Could not get your location. Please select a serviceable area from the map.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handleConfirm = async () => {
    if (!selectedArea) return;
    await updateLocation(selectedArea.id);
    if (mode === "register") {
      localStorage.setItem("register_area_id", selectedArea.id);
    }
    router.push(redirectTo);
  };

  const filteredAreas = allAreas.filter(a => a.name.toLowerCase().includes(searchQuery.toLowerCase()));

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-forest-600" /></div>;
  }

  const selectedCity = selectedArea ? allZones.find(z => z.id === selectedArea.parent_city_id) : null;

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="bg-white border-b p-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-forest-700">Choose Your Area</h1>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        <div className="rounded-xl overflow-hidden border border-neutral-200 h-96">
          <MapView
            zones={allZones}
            areas={allAreas}
            cityCoords={CITY_COORDS}
            onSelectArea={handleSelectArea}
            selectedAreaId={selectedArea?.id}
            userLoc={userLoc}
          />
        </div>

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

        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <h3 className="font-bold mb-2 text-neutral-900">Search Area</h3>
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
            <input
              type="text"
              placeholder="Type area name (e.g. Baner, Dadar, Vashi)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 py-2 pl-9 pr-4 focus:border-forest-500 outline-none"
            />
          </div>

          {searchQuery && (
            <div className="space-y-1 max-h-60 overflow-y-auto mb-4">
              {filteredAreas.length === 0 ? (
                <p className="text-sm text-neutral-500 text-center py-3">No matching areas.</p>
              ) : (
                filteredAreas.map((area) => {
                  const city = getCity(area.id);
                  return (
                    <button
                      key={area.id}
                      onClick={() => handleSelectArea(area)}
                      className={`w-full p-3 rounded-lg border-2 text-left transition ${
                        selectedArea?.id === area.id ? "border-forest-600 bg-forest-50" : "border-neutral-200 hover:border-neutral-300"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold flex items-center gap-2">
                          <MapPin className="h-4 w-4" /> {area.name}
                        </span>
                        <span className="text-xs text-neutral-500">{city?.zone_name}</span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          )}

          <h3 className="font-bold mb-2 text-neutral-900 border-t pt-4">Or browse by city</h3>
          <div className="space-y-2">
            {allZones.map((city) => {
              const cityAreas = allAreas.filter(a => a.parent_city_id === city.id);
              const isOpen = openCity === city.id;
              return (
                <div key={city.id} className="border border-neutral-200 rounded-lg overflow-hidden">
                  <button
                    onClick={() => setOpenCity(isOpen ? null : city.id)}
                    className="w-full p-3 flex items-center justify-between bg-neutral-50 hover:bg-neutral-100 font-bold text-neutral-900"
                  >
                    <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-forest-600" /> {city.zone_name}</span>
                    <span className="text-xs text-neutral-500">{cityAreas.length} areas {isOpen ? "▲" : "▼"}</span>
                  </button>
                  {isOpen && (
                    <div className="grid grid-cols-2 gap-2 p-3">
                      {cityAreas.map((area) => (
                        <button
                          key={area.id}
                          onClick={() => handleSelectArea(area)}
                          className={`p-2 rounded-lg border text-left text-sm transition ${
                            selectedArea?.id === area.id ? "border-forest-600 bg-forest-50 font-bold text-forest-800" : "border-neutral-200 hover:border-neutral-300"
                          }`}
                        >
                          {area.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <button
          onClick={handleConfirm}
          disabled={!selectedArea}
          className={`w-full py-4 rounded-xl font-bold text-lg transition ${
            selectedArea ? "bg-forest-600 text-white hover:bg-forest-700" : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
          }`}
        >
          {selectedArea ? `Confirm - Deliver to ${selectedArea.name}, ${selectedCity?.zone_name}` : "Select an area"}
        </button>
      </div>
    </div>
  );
}

export default function LocationPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-forest-600" /></div>}>
      <LocationPickerContent />
    </Suspense>
  );
}