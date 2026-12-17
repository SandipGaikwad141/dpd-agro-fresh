"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";

type LocationContextType = {
  currentZone: any | null;   // parent main city (used for pricing)
  currentArea: any | null;   // sub-area (used for display)
  allZones: any[];
  allAreas: any[];
  updateLocation: (areaId: string) => Promise<void>;
  isLoading: boolean;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [currentZone, setCurrentZone] = useState<any | null>(null);
  const [currentArea, setCurrentArea] = useState<any | null>(null);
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
        .select(`delivery_zone_id, delivery_area_id, delivery_zones ( * ), delivery_areas ( * )`)
        .eq("id", user.id)
        .single();

      if (profile?.delivery_zones) setCurrentZone(profile.delivery_zones);
      if (profile?.delivery_areas) setCurrentArea(profile.delivery_areas);
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchAll();
    const { data: authListener } = supabase.auth.onAuthStateChange(() => fetchAll());
    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  const updateLocation = async (areaId: string) => {
    const area = allAreas.find(a => a.id === areaId);
    if (!area) return;

    const city = allZones.find(z => z.id === area.parent_city_id);
    if (!city) return;

    setCurrentArea(area);
    setCurrentZone(city);

    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase
        .from("profiles")
        .update({
          delivery_zone_id: area.parent_city_id,
          delivery_area_id: area.id,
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