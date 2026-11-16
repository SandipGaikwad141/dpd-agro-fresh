import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Image } from "react-native";
import { useState, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { ChevronLeft, MapPin, Package, ShieldCheck, Scale, MessageCircle } from "lucide-react-native";
import { supabase } from "../../lib/supabase";
import { useBasket } from "../../lib/BasketContext";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addItem } = useBasket();
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState("1");

  useEffect(() => {
    const fetchProduct = async () => {
      const { data, error } = await supabase
        .from("products")
        .select(`
          id, name, description, grade, origin, packaging, min_order_quantity, unit, image_url,
          categories ( name )
        `)
        .eq("id", id)
        .single();

      if (!error && data) {
        setProduct(data);
        setQuantity(data.min_order_quantity.toString());
      }
      setLoading(false);
    };

    if (id) fetchProduct();
  }, [id]);

  const handleAddToEnquiry = () => {
    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty <= 0) {
      Alert.alert("Invalid Quantity", "Please enter a valid quantity.");
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      quantity: qty,
      unit: product.unit,
      packaging: product.packaging || "Bulk",
    });

    Alert.alert(
      "Added to Enquiry",
      `${qty} ${product.unit} of ${product.name} has been added to your enquiry basket.`,
      [
        { text: "Continue Browsing", style: "cancel" },
        { text: "View Basket", onPress: () => router.push("/enquiries") }
      ]
    );
  };

  if (loading) {
    return (
      <View className="flex-1 bg-neutral-50 items-center justify-center">
        <ActivityIndicator size="large" color="#2F6B3A" />
      </View>
    );
  }

  if (!product) {
    return (
      <View className="flex-1 bg-neutral-50 items-center justify-center">
        <Text className="text-neutral-500">Product not found.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-warm-white">
      {/* Header */}
      <View className="flex-row items-center px-4 py-4 border-b border-neutral-200">
        <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
          <ChevronLeft size={24} color="#1A3D21" />
        </TouchableOpacity>
        <Text className="text-lg font-bold text-forest-700 ml-2">Product Details</Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* REAL IMAGE OR FALLBACK */}
        {product.image_url ? (
          <Image 
            source={{ uri: product.image_url }} 
            className="w-full h-72 bg-neutral-100"
            resizeMode="cover"
          />
        ) : (
          <View className="w-full h-72 bg-neutral-100 items-center justify-center">
            <Text className="text-neutral-400">No Image Uploaded</Text>
          </View>
        )}

        <View className="p-6">
          {/* Category & Title */}
          <Text className="text-xs font-bold uppercase tracking-wider text-leaf-600 mb-2">
            {(product.categories as any)?.name || "Produce"}
          </Text>
          <Text className="text-3xl font-bold text-neutral-900 mb-4">{product.name}</Text>
          
          <Text className="text-neutral-600 leading-relaxed mb-6">
            {product.description || "Premium quality wholesale produce, sourced directly from trusted farms and suppliers."}
          </Text>

          {/* Specs Grid */}
          <View className="flex-row flex-wrap border-y border-neutral-200 py-6 mb-6">
            <View className="w-1/2 mb-4 flex-row items-center">
              <MapPin size={18} color="#5A8F32" />
              <View className="ml-2">
                <Text className="text-[10px] text-neutral-500 uppercase font-bold">Origin</Text>
                <Text className="text-sm font-semibold text-neutral-900">{product.origin || "India"}</Text>
              </View>
            </View>
            
            <View className="w-1/2 mb-4 flex-row items-center">
              <ShieldCheck size={18} color="#5A8F32" />
              <View className="ml-2">
                <Text className="text-[10px] text-neutral-500 uppercase font-bold">Grade</Text>
                <Text className="text-sm font-semibold text-neutral-900">{product.grade || "Standard"}</Text>
              </View>
            </View>

            <View className="w-1/2 flex-row items-center">
              <Package size={18} color="#5A8F32" />
              <View className="ml-2">
                <Text className="text-[10px] text-neutral-500 uppercase font-bold">Packaging</Text>
                <Text className="text-sm font-semibold text-neutral-900">{product.packaging || "Bulk"}</Text>
              </View>
            </View>

            <View className="w-1/2 flex-row items-center">
              <Scale size={18} color="#5A8F32" />
              <View className="ml-2">
                <Text className="text-[10px] text-neutral-500 uppercase font-bold">MOQ</Text>
                <Text className="text-sm font-semibold text-neutral-900">{product.min_order_quantity} {product.unit}</Text>
              </View>
            </View>
          </View>

          {/* Quantity Input */}
          <View className="mt-2">
            <Text className="text-sm font-semibold text-neutral-900 mb-2">
              Required Quantity ({product.unit})
            </Text>
            <TextInput
              keyboardType="numeric"
              value={quantity}
              onChangeText={setQuantity}
              className="bg-white border border-neutral-300 rounded-lg px-4 py-3 text-lg font-bold text-neutral-900"
            />
          </View>

        </View>
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View className="p-4 bg-white border-t border-neutral-200">
        <TouchableOpacity 
          onPress={handleAddToEnquiry}
          className="w-full bg-forest-600 py-4 rounded-xl items-center mb-3 shadow-md shadow-forest-600/20"
        >
          <Text className="text-white font-bold text-lg">Add to Enquiry Basket</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          className="w-full bg-[#25D366] py-4 rounded-xl flex-row justify-center items-center"
        >
          <MessageCircle size={20} color="white" />
          <Text className="text-white font-bold text-lg ml-2">Enquire via WhatsApp</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}