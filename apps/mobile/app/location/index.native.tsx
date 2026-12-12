import React, { useState, useEffect, useRef } from "react";
import { View, Text, TouchableOpacity, TextInput, Alert, ActivityIndicator } from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import * as Location from "expo-location";
import { useRouter } from "expo-router";
import { ArrowLeft, Search, LocateFixed } from "lucide-react-native";

export default function LocationScreenNative() {
  const router = useRouter();
  const mapRef = useRef<MapView>(null);
  
  const [region, setRegion] = useState<Region | null>(null);
  const [address, setAddress] = useState("Fetching address...");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "Allow location access to find your delivery address.");
        setLoading(false);
        return;
      }

      let currentLocation = await Location.getCurrentPositionAsync({});
      const initialRegion = {
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };
      
      setRegion(initialRegion);
      fetchAddress(initialRegion.latitude, initialRegion.longitude);
      setLoading(false);
    })();
  }, []);

  const fetchAddress = async (lat: number, lon: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=18&addressdetails=1`,
        { headers: { "User-Agent": "DPDAgroFresh/1.0" } }
      );
      const data = await response.json();
      if (data.display_name) {
        setAddress(data.display_name);
      } else {
        setAddress(`${lat}, ${lon}`);
      }
    } catch (error) {
      setAddress("Could not fetch address");
    }
  };

  const handleRegionChangeComplete = (newRegion: Region) => {
    setRegion(newRegion);
    fetchAddress(newRegion.latitude, newRegion.longitude);
  };

  const handleLocateMe = async () => {
    setLoading(true);
    let currentLocation = await Location.getCurrentPositionAsync({});
    const newRegion = {
      latitude: currentLocation.coords.latitude,
      longitude: currentLocation.coords.longitude,
      latitudeDelta: 0.005,
      longitudeDelta: 0.005,
    };
    mapRef.current?.animateToRegion(newRegion, 1000);
    setRegion(newRegion);
    fetchAddress(newRegion.latitude, newRegion.longitude);
    setLoading(false);
  };

  const handleConfirmLocation = () => {
    Alert.alert("Location Saved", `Delivery address set to:\n${address}`);
    router.back();
  };

  if (loading && !region) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#2F6B3A" />
        <Text className="mt-4 text-neutral-500">Finding your location...</Text>
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white">
      {/* Map Area */}
      <View className="flex-1 relative">
        <MapView
          ref={mapRef}
          style={{ width: "100%", height: "100%" }}
          provider={PROVIDER_GOOGLE}
          initialRegion={region || undefined}
          onRegionChangeComplete={handleRegionChangeComplete}
          showsUserLocation={true}
        />
        
        {/* Center Pin Overlay */}
        <View className="absolute top-1/2 left-1/2 -mt-10 -ml-4 items-center justify-center">
           <View className="w-8 h-8 bg-forest-600 rounded-full border-4 border-white shadow-lg" />
           <View className="w-1 h-4 bg-forest-600" />
        </View>

        {/* Top Bar Overlay */}
        <View className="absolute top-12 left-4 right-4 flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="bg-white p-3 rounded-full shadow-md mr-3">
            <ArrowLeft size={24} color="#1A3D21" />
          </TouchableOpacity>
          <View className="flex-1 flex-row items-center bg-white px-4 py-3 rounded-full shadow-md">
            <Search size={20} color="#A8A29E" />
            <TextInput 
              placeholder="Search for area, street name..." 
              className="flex-1 ml-2 text-neutral-800"
            />
          </View>
        </View>

        {/* Locate Me Button */}
        <TouchableOpacity 
          onPress={handleLocateMe}
          className="absolute bottom-48 right-4 bg-white p-3 rounded-full shadow-md"
        >
          <LocateFixed size={24} color="#2F6B3A" />
        </TouchableOpacity>
      </View>

      {/* Bottom Sheet for Address */}
      <View className="bg-white p-6 border-t border-neutral-200 rounded-t-3xl shadow-2xl absolute bottom-0 w-full">
        <Text className="text-lg font-bold text-neutral-900 mb-2">Confirm Delivery Location</Text>
        
        <View className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 mb-6">
          <Text className="text-xs text-neutral-500 font-medium mb-1">Selected Address</Text>
          <Text className="text-neutral-900 font-semibold" numberOfLines={3}>{address}</Text>
        </View>

        <TouchableOpacity 
          onPress={handleConfirmLocation}
          className="w-full bg-forest-600 py-4 rounded-xl items-center shadow-lg"
        >
          <Text className="text-white font-bold text-lg">Confirm & Set Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}