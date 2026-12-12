import React, { useState } from "react";
import { View, Text, TouchableOpacity, TextInput, Alert } from "react-native";
import { useRouter } from "expo-router";
import { ArrowLeft, Search, LocateFixed, MapPin } from "lucide-react-native";
import { useLocation } from "../../lib/LocationContext";

export default function LocationScreenWeb() {
  const router = useRouter();
  const { setAddress } = useLocation();
  const [input, setInput] = useState("");

  const handleLocateMe = () => {
    setInput("Market Yard, Gultekadi, Pune, Maharashtra");
  };

  const handleSave = () => {
    if (!input) {
      Alert.alert("Error", "Please enter a valid address.");
      return;
    }
    setAddress(input); // Save globally
    Alert.alert("Location Saved", `Delivery address set to: ${input}`);
    router.back();
  };

  return (
    <View className="flex-1 bg-neutral-50">
      <View className="flex-1 bg-neutral-200 items-center justify-center relative">
         <Text className="text-neutral-400 font-bold text-lg">Map View (Web Preview)</Text>
         <View className="absolute top-12 left-4 right-4 flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="bg-white p-3 rounded-full shadow-md mr-3">
            <ArrowLeft size={24} color="#1A3D21" />
          </TouchableOpacity>
          <View className="flex-1 flex-row items-center bg-white px-4 py-3 rounded-full shadow-md">
            <Search size={20} color="#A8A29E" />
            <TextInput 
              placeholder="Search for area, street name..." 
              value={input}
              onChangeText={setInput}
              className="flex-1 ml-2 text-neutral-800"
            />
          </View>
        </View>
        <TouchableOpacity onPress={handleLocateMe} className="absolute bottom-40 right-4 bg-white p-3 rounded-full shadow-md">
          <LocateFixed size={24} color="#2F6B3A" />
        </TouchableOpacity>
      </View>

      <View className="bg-white p-6 border-t border-neutral-200 rounded-t-3xl shadow-xl absolute bottom-0 w-full">
        <Text className="text-lg font-bold text-neutral-900 mb-2">Confirm Delivery Location</Text>
        <View className="bg-neutral-50 p-4 rounded-xl border border-neutral-200 mb-6 flex-row items-center">
          <MapPin size={20} color="#2F6B3A" />
          <Text className="text-neutral-900 font-semibold ml-2 flex-1" numberOfLines={2}>
            {input || "Click 'Locate Me' or type address..."}
          </Text>
        </View>
        <TouchableOpacity onPress={handleSave} className="w-full bg-forest-600 py-4 rounded-xl items-center shadow-lg">
          <Text className="text-white font-bold text-lg">Confirm & Set Location</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}