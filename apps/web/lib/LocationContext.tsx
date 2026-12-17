"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";

type Area = { name: string; lat: number; lng: number };

type LocationContextType = {
  currentZone: any | null;
  currentArea: Area | null;
  allZones: any[];
  allAreas: any[];
  updateLocation: (cityId: string, areaName: string, lat: number, lng: number) => Promise<void>;
  isLoading: boolean;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [currentZone, setCurrentZone] = useState<any | null>(null);
  const [currentArea, setCurrentArea] = useState<Area | null>(null);
  const [allZones, setAllZones] = useState<any[]>([]);
  const [allAreas, setAllAreas] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const supabase = createClient();

  const fetchAll = async () => {
    setIsLoading(true);

    const [{ data: zonesData }, { data: areasData }] = await Promise.all([
      supabase.from("delivery_zones").select("*").eq("is_active", true).order("zone_name"),
      supabase.from("delivery_areas").select("*").eq("is_active", true),
    ]);

    if (zonesData) setAllZones(zonesData);
    if (areasData) setAllAreas(areasData);

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select(`
          delivery_zone_id, delivery_area_id, delivery_area_name,
          delivery_area_lat, delivery_area_lng,
          delivery_zones (*)
        `)
        .eq("id", user.id)
        .single();

      if (profile?.delivery_zones) setCurrentZone(profile.delivery_zones);
      if (profile?.delivery_area_name && profile?.delivery_area_lat && profile?.delivery_area_lng) {
        setCurrentArea({
          name: profile.delivery_area_name,
          lat: Number(profile.delivery_area_lat),
          lng: Number(profile.delivery_area_lng),
        });
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAll();
    const { data: authListener } = supabase.auth.onAuthStateChange(() => fetchAll());
    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  const updateLocation = async (cityId: string, areaName: string, lat: number, lng: number) => {
    const city = allZones.find(z => z.id === cityId);
    if (!city) return;

    setCurrentZone(city);
    setCurrentArea({ name: areaName, lat, lng });

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from("profiles")
        .update({
          delivery_zone_id: cityId,
          delivery_area_id: null,
          delivery_area_name: areaName,
          delivery_area_lat: lat,
          delivery_area_lng: lng,
        })
        .eq("id", user.id);
    }
  };

  return (
    <LocationContext.Provider value={{ currentZone, currentArea, allZones, allAreas, updateLocation, isLoading }}>
      {children}
    </LocationContext.Provider>
  );
}

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) throw new Error("useLocation must be used within LocationProvider");
  return context;
};