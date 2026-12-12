import { View, Text, ScrollView, TouchableOpacity, Image, ActivityIndicator } from "react-native";
import { useState, useCallback } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Heart, MapPin } from "lucide-react-native";
import { supabase } from "../../lib/supabase";

export default function WishlistScreen() {
  const [wishlist, setWishlist] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const fetchWishlist = async () => {
    setLoading(true);
    const saved = await AsyncStorage.getItem("dpd-wishlist");
    const ids = saved ? JSON.parse(saved) : [];

    if (ids.length === 0) {
      setWishlist([]);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("products")
      .select(`id, name, slug, image_url, origin, min_order_quantity, unit, categories ( name )`)
      .in("id", ids);

    if (!error && data) {
      setWishlist(data);
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchWishlist();
    }, [])
  );

  const removeFromWishlist = async (id: string) => {
    const newWishlist = wishlist.filter((item) => item.id !== id);
    setWishlist(newWishlist);
    await AsyncStorage.setItem("dpd-wishlist", JSON.stringify(newWishlist.map((i) => i.id)));
  };

  return (
    <View className="flex-1 bg-neutral-50">
      <View className="px-4 pt-6 pb-4 bg-white border-b border-neutral-200">
        <Text className="text-2xl font-bold text-forest-700">My Wishlist</Text>
      </View>

      {loading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2F6B3A" />
        </View>
      ) : wishlist.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Heart size={60} color="#D6D3D1" />
          <Text className="text-lg font-bold text-neutral-900 mt-4">Your wishlist is empty</Text>
          <Text className="text-neutral-500 text-center mt-2 mb-6">Save your favorite products here to easily find them later.</Text>
          <TouchableOpacity onPress={() => router.push("/(tabs)")} className="bg-forest-600 px-8 py-3 rounded-lg">
            <Text className="text-white font-bold">Explore Products</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView className="flex-1 p-4">
          {wishlist.map((product) => (
            <View key={product.id} className="bg-white p-4 rounded-xl border border-neutral-200 flex-row items-center shadow-sm mb-4">
              <View className="w-20 h-20 bg-neutral-100 rounded-lg mr-4 p-2">
                {product.image_url ? (
                   <Image source={{ uri: product.image_url }} className="w-full h-full" resizeMode="contain" />
                ) : (
                   <View className="flex-1 items-center justify-center"><Text className="text-[10px] text-neutral-400">No Img</Text></View>
                )}
              </View>
              
              <View className="flex-1">
                <Text className="font-bold text-neutral-900 text-base">{product.name}</Text>
                <View className="flex-row items-center mt-1">
                  <MapPin size={12} color="#A8A29E" />
                  <Text className="text-xs text-neutral-500 ml-1">{product.origin || "India"}</Text>
                </View>
                <Text className="text-xs text-neutral-500 mt-1">MOQ: {product.min_order_quantity} {product.unit}</Text>
              </View>

              <View className="justify-center">
                <TouchableOpacity onPress={() => removeFromWishlist(product.id)} className="p-2 bg-red-50 rounded-lg">
                  <Heart size={20} color="#ef4444" fill="#ef4444" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}