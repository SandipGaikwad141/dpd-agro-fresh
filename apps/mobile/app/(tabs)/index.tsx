import { View, Text, ScrollView, TextInput, TouchableOpacity, ActivityIndicator, Image } from "react-native";
import { useState, useEffect } from "react";
import { Search, MapPin } from "lucide-react-native";
import { supabase } from "../../lib/supabase";
import { useRouter } from "expo-router";

export default function CatalogueScreen() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const { data, error } = await supabase
          .from("products")
          .select(`
            id, name, packaging, min_order_quantity, unit, origin, image_url,
            categories ( name )
          `)
          .eq("is_available", true)
          .limit(10);

        if (error) {
          setErrorMsg(error.message);
        } else if (data) {
          setProducts(data);
        }
      } catch (err: any) {
        setErrorMsg(err.message || "An unknown error occurred");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <View className="flex-1 bg-neutral-50">
      {/* Header */}
      <View className="bg-forest-600 px-4 pt-12 pb-6 rounded-b-3xl shadow-sm">
        <Text className="text-white text-2xl font-bold mb-4">DPD Agro Fresh</Text>
        
        {/* Search Bar */}
        <View className="flex-row items-center bg-white rounded-xl px-3 py-2 shadow-sm">
          <Search size={20} color="#A8A29E" />
          <TextInput
            placeholder="Search for wholesale produce..."
            className="flex-1 ml-2 text-neutral-800"
            placeholderTextColor="#A8A29E"
          />
        </View>
      </View>

      <ScrollView className="flex-1 px-4 pt-6" showsVerticalScrollIndicator={false}>
        <Text className="text-lg font-bold text-neutral-900 mb-4">Our Products</Text>

        {loading ? (
          <ActivityIndicator size="large" color="#2F6B3A" className="mt-10" />
        ) : errorMsg ? (
          <View className="bg-red-50 p-4 rounded-xl border border-red-200 mt-4">
            <Text className="text-red-700 font-bold text-lg mb-1">Database Error</Text>
            <Text className="text-red-600 text-sm">{errorMsg}</Text>
          </View>
        ) : products.length === 0 ? (
          <View className="bg-amber-50 p-4 rounded-xl border border-amber-200 mt-4">
            <Text className="text-amber-700 font-bold text-lg mb-1">No products found</Text>
            <Text className="text-amber-600 text-sm">Make sure you have added products in the Web Admin Dashboard.</Text>
          </View>
        ) : (
          <View className="space-y-4 pb-10">
            {products.map((product) => (
              <TouchableOpacity 
                key={product.id} 
                onPress={() => router.push({ pathname: "/product/[id]", params: { id: product.id } })}
                className="bg-white p-4 rounded-xl border border-neutral-200 flex-row shadow-sm"
              >
                {/* REAL IMAGE OR FALLBACK */}
                {product.image_url ? (
                  <Image 
                    source={{ uri: product.image_url }} 
                    className="w-20 h-20 rounded-lg mr-4 bg-neutral-100" 
                  />
                ) : (
                  <View className="w-20 h-20 bg-neutral-100 rounded-lg items-center justify-center mr-4">
                     <Text className="text-xs text-neutral-400">No Img</Text>
                  </View>
                )}

                {/* Details */}
                <View className="flex-1 justify-center">
                  <Text className="font-bold text-neutral-900 text-base">{product.name}</Text>
                  
                  <View className="flex-row items-center mt-1">
                    <MapPin size={12} color="#A8A29E" />
                    <Text className="text-xs text-neutral-500 ml-1">{product.origin || "India"}</Text>
                  </View>

                  <View className="flex-row items-center mt-2">
                    <View className="bg-neutral-100 px-2 py-1 rounded">
                      <Text className="text-[10px] text-neutral-600 font-medium">
                        MOQ: {product.min_order_quantity} {product.unit}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Request Button */}
                <View className="justify-center">
                  <View className="bg-forest-50 px-3 py-2 rounded-lg">
                    <Text className="text-forest-700 font-bold text-xs">View</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}