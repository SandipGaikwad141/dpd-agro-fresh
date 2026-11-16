import { View, Text, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { supabase } from "../../lib/supabase";
import { useRouter } from "expo-router";
import { LogOut, User, Building2, Phone, Mail } from "lucide-react-native";
import { useEffect, useState } from "react";

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user);
    });
  }, []);

  const handleLogout = async () => {
    Alert.alert("Sign Out", "Are you sure you want to sign out?", [
      { text: "Cancel", style: "cancel" },
      { 
        text: "Sign Out", 
        style: "destructive",
        onPress: async () => {
          await supabase.auth.signOut();
          router.replace("/login");
        }
      }
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-4 pt-6 pb-4 bg-white border-b border-neutral-200">
        <Text className="text-2xl font-bold text-forest-700">My Profile</Text>
      </View>

      <View className="p-4 space-y-4 mt-4">
        <View className="bg-white p-6 rounded-2xl border border-neutral-200 shadow-sm items-center">
          <View className="bg-forest-100 p-4 rounded-full mb-4">
            <User size={40} color="#2F6B3A" />
          </View>
          <Text className="text-xl font-bold text-neutral-900">
            {user?.user_metadata?.full_name || "Valued Customer"}
          </Text>
          <Text className="text-neutral-500 text-sm mt-1">{user?.email}</Text>
        </View>

        <View className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden">
          <View className="flex-row items-center p-4 border-b border-neutral-100">
            <Building2 size={20} color="#A8A29E" />
            <View className="ml-3">
              <Text className="text-xs text-neutral-500 font-medium">Business Name</Text>
              <Text className="text-neutral-900 font-semibold">{user?.user_metadata?.business_name || "Not provided"}</Text>
            </View>
          </View>
          
          <View className="flex-row items-center p-4">
            <Phone size={20} color="#A8A29E" />
            <View className="ml-3">
              <Text className="text-xs text-neutral-500 font-medium">Phone Number</Text>
              <Text className="text-neutral-900 font-semibold">{user?.user_metadata?.phone || "Not provided"}</Text>
            </View>
          </View>
        </View>

        <TouchableOpacity 
          onPress={handleLogout}
          className="bg-red-50 p-4 rounded-xl flex-row items-center justify-center border border-red-100 mt-4"
        >
          <LogOut size={20} color="#ef4444" />
          <Text className="text-red-600 font-bold ml-2 text-lg">Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}