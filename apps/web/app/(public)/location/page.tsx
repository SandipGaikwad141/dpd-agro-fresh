"use client";

import { useEffect, useState, Suspense } from "react";
import dynamic from "next/dynamic";
import { createClient } from "@/lib/supabase/client";
import { useLocation } from "@/lib/LocationContext";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, LocateFixed, AlertCircle, ArrowLeft, Check, MapPin } from "lucide-react";

const MapContainer = dynamic(() => import("react-leaflet").then(m => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import("react-leaflet").then(m => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import("react-leaflet").then(m => m.Marker), { ssr: false });
const Popup = dynamic(() => import("react-leaflet").then(m => m.Popup), { ssr: false });
const Circle = dynamic(() => import("react-leaflet").then(m => m.Circle), { ssr: false });

// Serviceable city coordinates with radius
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
  const { updateLocation } = useLocation();
  const supabase = createClient();

  const redirectTo = searchParams.get("redirect") || "/";
  const mode = searchParams.get("mode") || "";

  const [zones, setZones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedZone, setSelectedZone] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [userLoc, setUserLoc] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    supabase.from("delivery_zones").select("*").eq("is_active", true).then(({ data }) => {
      setZones(data || []);
      setLoading(false);
    });

    // Load Leaflet CSS
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    document.head.appendChild(link);

    // Fix Leaflet marker icons
    import("leaflet").then((L) => {
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });
    });

    return () => { if (link.parentNode) link.parentNode.removeChild(link); };
  }, [supabase]);

  const handleUseLocation = () => {
    if (!navigator.geolocation) { setError("Geolocation not supported by your browser."); return; }
    setIsLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLoc({ lat: latitude, lng: longitude });

        // Find which serviceable city this location belongs to
        let found = null;
        for (const z of zones) {
          const c = CITY_COORDS[z.zone_name];
          if (!c) continue;
          if (haversine(latitude, longitude, c.lat, c.lng) <= c.radius_km) {
            found = z;
            break;
          }
        }

        if (found) {
          setSelectedZone(found);
        } else {
          setError("We don't deliver to your current location yet. Please select another serviceable city from the map or list below.");
        }
        setIsLocating(false);
      },
      () => {
        setError("Could not get your location. Please select a serviceable city from the map.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );
  };

  const handleConfirm = async () => {
    if (!selectedZone) return;
    await updateLocation(selectedZone.id);
    if (mode === "register") {
      localStorage.setItem("register_zone_id", selectedZone.id);
    }
    router.push(redirectTo);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-forest-600" /></div>;

  return (
    <div className="min-h-screen bg-neutral-50">
      <div className="bg-white border-b p-4 flex items-center gap-3 sticky top-0 z-10">
        <button onClick={() => router.back()} className="p-2 hover:bg-neutral-100 rounded-full">
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-bold text-forest-700">Choose Delivery Location</h1>
      </div>

      <div className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Map */}
        <div className="rounded-xl overflow-hidden border border-neutral-200 h-96">
          <MapContainer center={[19.5, 74]} zoom={6} style={{ height: "100%", width: "100%" }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
            {zones.map((zone) => {
              const c = CITY_COORDS[zone.zone_name];
              if (!c) return null;
              return (
                <div key={zone.id}>
                  <Marker
                    position={[c.lat, c.lng]}
                    eventHandlers={{ click: () => setSelectedZone(zone) }}
                  >
                    <Popup>{zone.zone_name}</Popup>
                  </Marker>
                  <Circle
                    center={[c.lat, c.lng]}
                    radius={c.radius_km * 1000}
                    pathOptions={{ color: "#2F6B3A", fillOpacity: 0.1 }}
                  />
                </div>
              );
            })}
            {userLoc && <Marker position={[userLoc.lat, userLoc.lng]} />}
          </MapContainer>
        </div>

        {/* Use Current Location */}
        <button
          onClick={handleUseLocation}
          disabled={isLocating}
          className="w-full bg-white border border-neutral-300 rounded-lg py-3 flex items-center justify-center gap-2 font-medium hover:bg-neutral-50"
        >
          {isLocating ? <Loader2 className="animate-spin h-4 w-4" /> : <LocateFixed className="h-4 w-4" />}
          {isLocating ? "Detecting your location..." : "Use My Current Location"}
        </button>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 p-4 rounded-lg flex items-start gap-2">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-sm text-red-800 font-medium">{error}</p>
          </div>
        )}

        {/* Serviceable Cities */}
        <div className="bg-white rounded-xl border border-neutral-200 p-4">
          <h3 className="font-bold mb-1 text-neutral-900">Our Serviceable Cities</h3>
          <p className="text-xs text-neutral-500 mb-3">Green circles on the map show our delivery areas.</p>
          <div className="grid grid-cols-2 gap-2">
            {zones.map((zone) => (
              <button
                key={zone.id}
                onClick={() => setSelectedZone(zone)}
                className={`p-3 rounded-lg border-2 text-left transition ${
                  selectedZone?.id === zone.id
                    ? "border-forest-600 bg-forest-50"
                    : "border-neutral-200 hover:border-neutral-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    {zone.zone_name}
                  </span>
                  {selectedZone?.id === zone.id && <Check className="h-5 w-5 text-forest-600" />}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Confirm Button */}
        <button
          onClick={handleConfirm}
          disabled={!selectedZone}
          className={`w-full py-4 rounded-xl font-bold text-lg transition ${
            selectedZone
              ? "bg-forest-600 text-white hover:bg-forest-700"
              : "bg-neutral-300 text-neutral-500 cursor-not-allowed"
          }`}
        >
          {selectedZone ? `Confirm - Deliver to ${selectedZone.zone_name}` : "Select a Location"}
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