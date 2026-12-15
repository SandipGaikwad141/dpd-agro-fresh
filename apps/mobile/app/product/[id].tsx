import { View, Text, ScrollView, TouchableOpacity, ActivityIndicator, Alert, TextInput, Image, Platform, Modal } from "react-native";
import { useState, useEffect } from "react";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ChevronLeft, MapPin, Package, ShieldCheck, Scale, MessageCircle, Loader2, LocateFixed, Heart, QrCode, X, AlertCircle } from "lucide-react-native";
import * as Location from "expo-location";
import * as Linking from "expo-linking";
import AsyncStorage from "@react-native-async-storage/async-storage";
import QRCode from 'react-native-qrcode-svg';
import { supabase } from "../../lib/supabase";
import { useBasket } from "../../lib/BasketContext";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { addItem } = useBasket();
  const insets = useSafeAreaInsets();
  
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Form State
  const [quantity, setQuantity] = useState("100");
  const [location, setLocation] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  // Payment State
  const [upiId, setUpiId] = useState("dpdagrofresh@upi");
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      // 1. Fetch Product
      const { data: prodData, error } = await supabase
        .from("products")
        .select(`
          id, name, description, grade, origin, packaging, min_order_quantity, unit, price, image_url,
          categories ( name )
        `)
        .eq("id", id)
        .single();

      if (!error && prodData) {
        setProduct(prodData);
        setQuantity(prodData.min_order_quantity.toString());
        
        const saved = await AsyncStorage.getItem("dpd-wishlist");
        if (saved) {
          const wishlist = JSON.parse(saved);
          if (wishlist.includes(id)) setIsWishlisted(true);
        }
      }

      // 2. Fetch UPI ID from Settings
      const { data: settingsData } = await supabase
        .from("business_settings")
        .select("upi_id")
        .limit(1)
        .single();
      if (settingsData?.upi_id) setUpiId(settingsData.upi_id);

      setLoading(false);
    };

    if (id) fetchData();
  }, [id]);

  const toggleWishlist = async () => {
    try {
      const saved = await AsyncStorage.getItem("dpd-wishlist");
      let wishlist = saved ? JSON.parse(saved) : [];
      
      if (isWishlisted) {
        wishlist = wishlist.filter((item: string) => item !== id);
        Alert.alert("Wishlist", "Removed from Wishlist.");
      } else {
        wishlist.push(id);
        Alert.alert("Wishlist", "Added to Wishlist!");
      }
      
      await AsyncStorage.setItem("dpd-wishlist", JSON.stringify(wishlist));
      setIsWishlisted(!isWishlisted);
    } catch (error) {
      console.log(error);
    }
  };

  const handleGetLocation = async () => {
    setIsLocating(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Denied", "Allow location access to find your delivery address.");
      setIsLocating(false);
      return;
    }

    try {
      let currentLocation = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = currentLocation.coords;
      
      try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&zoom=18&addressdetails=1`, { headers: { "User-Agent": "DPDAgroFresh/1.0" } });
        if (response.ok) {
          const data = await response.json();
          setLocation(data.display_name || `${latitude}, ${longitude}`);
        } else {
          setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        }
      } catch (geoError) {
        setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (error) {
      Alert.alert("Location Unavailable", "Could not retrieve your location. Please type it manually.");
    } finally {
      setIsLocating(false);
    }
  };

  const handleAddToEnquiry = () => {
    const qty = parseFloat(quantity);
    if (isNaN(qty) || qty < (product.min_order_quantity || 100)) {
      Alert.alert("Invalid Quantity", `Minimum order is ${product.min_order_quantity} ${product.unit}.`);
      return;
    }

    addItem({
      id: product.id,
      name: product.name,
      quantity: qty,
      unit: product.unit,
      packaging: product.packaging || "Bulk",
    });

    Alert.alert("Added to Basket", `${qty} ${product.unit} of ${product.name} added.`);
  };

  const handleWhatsAppEnquiry = () => {
    if (!location || !quantity) {
      Alert.alert("Missing Details", "Please enter both quantity and delivery location.");
      return;
    }

    const whatsappNumber = "919999999999"; 
    const message = `Hello DPD Agro Enterprises, I would like to place a bulk order:\n\n*Product:* ${product.name}\n*Quantity:* ${quantity} ${product.unit}\n*Total Amount:* ₹${totalAmount}\n*Delivery Location:* ${location}\n\nPlease confirm the final price and availability.`;
    const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    
    if (Platform.OS === 'web') {
      window.open(url, '_blank');
    } else {
      Linking.openURL(url).catch(() => Alert.alert("Error", "WhatsApp is not installed."));
    }
  };

  if (loading) return <View className="flex-1 items-center justify-center bg-white"><ActivityIndicator size="large" color="#2F6B3A" /></View>;
  if (!product) return <View className="flex-1 items-center justify-center bg-white"><Text>Product not found.</Text></View>;

  // Validation & Calculations
  const minQty = product.min_order_quantity || 100;
  const parsedQuantity = Number(quantity);
  const isQuantityValid = parsedQuantity >= minQty;
  const isFormValid = location && quantity && isQuantityValid;
  
  const itemPrice = product.price || 0;
  const totalAmount = isQuantityValid ? (parsedQuantity * itemPrice) : 0;

  // UPI String
  const payeeName = "DPD Agro Enterprises";
  const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${totalAmount}&cu=INR&tn=${encodeURIComponent(`Order for ${product.name}`)}`;

  return (
    <View className="flex-1 bg-white" style={{ paddingTop: insets.top }}>
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 py-4 border-b border-neutral-200">
        <View className="flex-row items-center">
          <TouchableOpacity onPress={() => router.back()} className="p-2 -ml-2">
            <ChevronLeft size={24} color="#1A3D21" />
          </TouchableOpacity>
          <Text className="text-lg font-bold text-forest-700 ml-2">Product Details</Text>
        </View>
        <TouchableOpacity onPress={toggleWishlist} className="p-2">
          <Heart size={24} color={isWishlisted ? "#ef4444" : "#A8A29E"} fill={isWishlisted ? "#ef4444" : "transparent"} />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        <View className="w-full h-72 bg-neutral-50 p-4 border-b border-neutral-100">
          {product.image_url ? (
            <Image source={{ uri: product.image_url }} className="w-full h-full" resizeMode="contain" />
          ) : (
            <View className="flex-1 items-center justify-center"><Text className="text-neutral-400">No Image</Text></View>
          )}
        </View>

        <View className="p-6">
          <Text className="text-xs font-bold uppercase tracking-wider text-leaf-600 mb-2">
            {(product.categories as any)?.name || "Produce"}
          </Text>
          <Text className="text-3xl font-bold text-neutral-900 mb-2">{product.name}</Text>
          
          <View className="flex-row items-baseline gap-2 mb-4">
            <Text className="text-3xl font-bold text-forest-700">₹{itemPrice}</Text>
            <Text className="text-neutral-500 font-medium">/ {product.unit}</Text>
          </View>

          <Text className="text-neutral-600 leading-relaxed mb-6">
            {product.description || "Premium quality wholesale produce."}
          </Text>

          {/* Specs */}
          <View className="flex-row flex-wrap border-y border-neutral-200 py-6 mb-6 bg-neutral-50 rounded-xl px-4">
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
                <Text className="text-[10px] text-neutral-500 uppercase font-bold">Min. Order</Text>
                <Text className="text-sm font-semibold text-neutral-900">{minQty} {product.unit}</Text>
              </View>
            </View>
          </View>

          {/* Form */}
          <View className="bg-white p-5 rounded-2xl border border-neutral-200 mb-8 shadow-sm">
            <Text className="text-lg font-bold text-neutral-900 mb-4">Place Bulk Order</Text>
            
            <View className="space-y-4">
              <View>
                <Text className="text-sm font-semibold text-neutral-700 mb-1">Required Quantity ({product.unit}) *</Text>
                <TextInput
                  keyboardType="numeric"
                  value={quantity}
                  onChangeText={(val) => { setQuantity(val); setShowQRModal(false); }}
                  className={`border rounded-lg px-4 py-3 text-lg font-bold text-neutral-900 ${!isQuantityValid && quantity ? "border-red-500 bg-red-50" : "border-neutral-300 bg-neutral-50"}`}
                />
                {!isQuantityValid && quantity ? (
                  <View className="flex-row items-center gap-1 mt-1">
                    <AlertCircle size={12} color="#ef4444" />
                    <Text className="text-xs text-red-500 font-bold">Minimum order is {minQty} {product.unit}.</Text>
                  </View>
                ) : (
                  <Text className="text-xs text-neutral-500 mt-1">Minimum: {minQty} {product.unit}</Text>
                )}
              </View>

              <View>
                <Text className="text-sm font-semibold text-neutral-700 mb-1">Delivery Location *</Text>
                <View className="flex-row gap-2">
                  <TextInput
                    placeholder="e.g. Shop Name, City"
                    value={location}
                    onChangeText={setLocation}
                    className="flex-1 bg-neutral-50 border border-neutral-300 rounded-lg px-4 py-3 text-neutral-900"
                  />
                  <TouchableOpacity onPress={handleGetLocation} disabled={isLocating} className="bg-neutral-100 border border-neutral-300 px-4 justify-center items-center rounded-lg">
                    {isLocating ? <Loader2 size={20} color="#2F6B3A" className="animate-spin" /> : <LocateFixed size={20} color="#2F6B3A" />}
                  </TouchableOpacity>
                </View>
              </View>

              {/* Total Display */}
              {isFormValid && (
                <View className="bg-forest-50 border border-forest-200 p-4 rounded-xl mt-2 flex-row justify-between items-center">
                  <Text className="font-bold text-forest-900">Total Amount:</Text>
                  <Text className="text-2xl font-extrabold text-forest-800">₹{totalAmount.toLocaleString()}</Text>
                </View>
              )}
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View className="p-4 bg-white border-t border-neutral-200" style={{ paddingBottom: insets.bottom || 16 }}>
        <TouchableOpacity 
          onPress={handleAddToEnquiry}
          className="w-full bg-forest-600 py-3.5 rounded-xl items-center mb-3"
        >
          <Text className="text-white font-bold text-lg">Add to Enquiry Basket</Text>
        </TouchableOpacity>

        <View className="flex-row gap-3">
          <TouchableOpacity 
            onPress={() => setShowQRModal(true)}
            disabled={!isFormValid}
            className={`flex-1 py-3.5 rounded-xl flex-row justify-center items-center ${isFormValid ? "bg-forest-700" : "bg-neutral-400"}`}
          >
            <QrCode size={20} color="white" />
            <Text className="text-white font-bold ml-2">Pay UPI</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={handleWhatsAppEnquiry}
            disabled={!isFormValid}
            className={`flex-1 py-3.5 rounded-xl flex-row justify-center items-center ${isFormValid ? "bg-[#25D366]" : "bg-neutral-400"}`}
          >
            <MessageCircle size={20} color="white" />
            <Text className="text-white font-bold ml-2">WhatsApp</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* QR CODE MODAL */}
      <Modal visible={showQRModal} transparent animationType="slide">
        <View className="flex-1 bg-black/60 justify-center items-center px-6">
          <View className="bg-white w-full rounded-3xl p-6 items-center shadow-xl">
            <TouchableOpacity onPress={() => setShowQRModal(false)} className="absolute top-4 right-4 p-2 bg-neutral-100 rounded-full z-10">
              <X size={20} color="#57534E" />
            </TouchableOpacity>
            
            <Text className="text-2xl font-bold text-neutral-900 mb-2">Scan to Pay</Text>
            <Text className="text-sm text-neutral-500 mb-6">Amount: <Text className="font-bold text-forest-700 text-lg">₹{totalAmount.toLocaleString()}</Text></Text>
            
            <View className="p-4 bg-white border-2 border-forest-600 rounded-xl mb-6">
               <QRCode value={upiString} size={220} />
            </View>
            
            <Text className="text-xs text-center text-neutral-500">
              Open GPay, PhonePe, Paytm, or any UPI app to scan and pay the exact amount. The amount cannot be edited.
            </Text>
            
            <TouchableOpacity 
              onPress={() => setShowQRModal(false)}
              className="mt-6 w-full bg-neutral-200 py-3 rounded-xl items-center"
            >
              <Text className="text-neutral-800 font-bold">Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

    </View>
  );
}