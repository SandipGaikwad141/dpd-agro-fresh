"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";

type LocationContextType = {
  currentZone: any | null;
  allZones: any[];
  updateLocation: (zoneId: string) => Promise<void>;
  isLoading: boolean;
};

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export function LocationProvider({ children }: { children: ReactNode }) {
  const [currentZone, setCurrentZone] = useState<any | null>(null);
  const [allZones, setAllZones] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const supabase = createClient();

  const fetchZonesAndProfile = async () => {
    setIsLoading(true);
    // 1. Fetch all available zones
    const { data: zonesData } = await supabase.from("delivery_zones").select("*").eq("is_active", true).order("zone_name");
    if (zonesData) setAllZones(zonesData);

    // 2. Fetch logged-in user's profile
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select(`*, delivery_zones ( * )`)
        .eq("id", user.id)
        .single();
      
      if (profile?.delivery_zones) {
        setCurrentZone(profile.delivery_zones);
      }
    }
    setIsLoading(false);
  };

  useEffect(() => {
    fetchZonesAndProfile();

    // Listen to auth changes to re-fetch location
    const { data: authListener } = supabase.auth.onAuthStateChange(() => {
      fetchZonesAndProfile();
    });

    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  const updateLocation = async (zoneId: string) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    // Update in Database
    await supabase.from("profiles").update({ delivery_zone_id: zoneId }).eq("id", user.id);
    
    // Update Global State
    const selected = allZones.find(z => z.id === zoneId);
    setCurrentZone(selected);
  };

  return (
    <LocationContext.Provider value={{ currentZone, allZones, updateLocation, isLoading }}>
      {children}
    </LocationContext.Provider>
  );
}

export const useLocation = () => {
  const context = useContext(LocationContext);
  if (!context) throw new Error("useLocation must be used within LocationProvider");
  return context;
};