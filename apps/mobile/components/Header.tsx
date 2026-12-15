import React from "react";
import { View, Text, TouchableOpacity, Image } from "react-native";
import { MapPin, ChevronDown, User, Zap, Sprout } from "lucide-react-native";
import { useRouter } from "expo-router";
import { useLocation } from "../lib/LocationContext";

export default function Header() {
  const router = useRouter();
  const { address } = useLocation();

  return (
    <View className="bg-white pt-12 pb-4 px-4 border-b border-neutral-100 shadow-sm">
      <View className="flex-row justify-between items-center mb-3">
        <View className="flex-row items-center">
          {/* Fallback to a native icon if your remote logo fails */}
          <View className="w-10 h-10 bg-forest-600 rounded-xl items-center justify-center mr-2">
            <Sprout size={24} color="white" />
          </View>
          <View>
            <Text className="text-forest-700 font-extrabold text-xl tracking-tight">DPD Agro Enterprises</Text>
            <Text className="text-neutral-500 text-[10px] uppercase font-bold tracking-wider">Wholesale B2B</Text>
          </View>
        </View>
        <TouchableOpacity onPress={() => router.push("/(tabs)/profile")} className="bg-neutral-100 p-2 rounded-full border border-neutral-200">
          <User size={20} color="#2F6B3A" />
        </TouchableOpacity>
      </View>

      <View className="mt-1">
        <View className="flex-row items-center mb-2">
          <Zap size={16} color="#2F6B3A" fill="#2F6B3A" />
          <Text className="text-forest-700 font-bold text-sm ml-1">Bulk Supply</Text>
          <Text className="text-neutral-400 text-xs ml-2 font-medium">Across India</Text>
        </View>
        
        <TouchableOpacity 
          onPress={() => router.push("/location")}
          className="flex-row items-center bg-neutral-50 p-2 rounded-lg border border-neutral-200"
        >
          <MapPin size={18} color="#2F6B3A" />
          <Text className="text-neutral-900 font-bold text-sm ml-2 flex-1" numberOfLines={1}>
            {address}
          </Text>
          <ChevronDown size={16} color="#57534E" />
        </TouchableOpacity>
      </View>
    </View>
  );
}