import { View, Text, ScrollView, TouchableOpacity, Alert, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Trash2, Send, Clock, FileText } from "lucide-react-native";
import { useBasket } from "../../lib/BasketContext";
import { supabase } from "../../lib/supabase";
import { useState, useCallback } from "react";
import { useFocusEffect } from "expo-router";

export default function EnquiriesScreen() {
  const { items, removeItem, clearBasket } = useBasket();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [history, setHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  // Fetch submitted enquiries AND their quotations from database
  const fetchHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("enquiries")
      .select(`
        id, status, created_at,
        enquiry_items ( quantity, unit, products ( name ) ),
        quotations ( id, status, total_amount, valid_until )
      `)
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false });

    if (!error && data) {
      setHistory(data);
    }
    setLoadingHistory(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchHistory();
    }, [])
  );

  const handleSubmit = async () => {
    if (items.length === 0) return;
    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // 1. Create Enquiry
      const { data: enquiry, error: enquiryError } = await supabase
        .from("enquiries")
        .insert([{ customer_id: user.id, status: "submitted", customer_notes: "Bulk order request from mobile app." }])
        .select()
        .single();

      if (enquiryError) throw enquiryError;

      // 2. Create Enquiry Items
      const enquiryItems = items.map((item) => ({
        enquiry_id: enquiry.id,
        product_id: item.id,
        quantity: item.quantity,
        unit: item.unit,
      }));

      const { error: itemsError } = await supabase.from("enquiry_items").insert(enquiryItems);
      if (itemsError) throw itemsError;

      clearBasket();
      Alert.alert("Success", "Your enquiry has been submitted! Our team will review it and send a quotation shortly.");
      fetchHistory();
      
    } catch (error: any) {
      Alert.alert("Error", error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "submitted": return "bg-blue-100 text-blue-700";
      case "quoted": return "bg-amber-100 text-amber-700";
      case "confirmed": return "bg-green-100 text-green-700";
      default: return "bg-neutral-100 text-neutral-700";
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-neutral-50">
      <View className="px-4 pt-6 pb-4 bg-white border-b border-neutral-200">
        <Text className="text-2xl font-bold text-forest-700">My Enquiries</Text>
      </View>

      <ScrollView className="flex-1 px-4 pt-4">
        
        {/* CURRENT BASKET */}
        {items.length > 0 && (
          <View className="mb-8">
            <Text className="text-lg font-bold text-neutral-900 mb-3">Current Basket</Text>
            <View className="space-y-4">
              {items.map((item) => (
                <View key={item.id} className="bg-white p-4 rounded-xl border border-neutral-200 flex-row items-center shadow-sm">
                  <View className="flex-1">
                    <Text className="font-bold text-neutral-900">{item.name}</Text>
                    <Text className="text-sm text-neutral-500 mt-1">{item.quantity} {item.unit} • {item.packaging}</Text>
                  </View>
                  <TouchableOpacity onPress={() => removeItem(item.id)} className="p-2 bg-red-50 rounded-lg">
                    <Trash2 size={20} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* HISTORY */}
        <View className="mb-10">
          <Text className="text-lg font-bold text-neutral-900 mb-3">Enquiry History</Text>
          
          {loadingHistory ? (
            <ActivityIndicator size="small" color="#2F6B3A" className="mt-4" />
          ) : history.length === 0 ? (
            <View className="bg-white p-6 rounded-xl border border-neutral-200 items-center">
              <Clock size={32} color="#A8A29E" className="mb-2" />
              <Text className="text-neutral-500">No past enquiries found.</Text>
            </View>
          ) : (
            <View className="space-y-4">
              {history.map((enquiry) => {
                const quote = enquiry.quotations?.[0]; // Get the first quotation if it exists

                return (
                  <View key={enquiry.id} className="bg-white p-4 rounded-xl border border-neutral-200 shadow-sm">
                    
                    {/* Header */}
                    <View className="flex-row justify-between items-center mb-2">
                      <Text className="text-sm font-bold text-neutral-500">
                        {new Date(enquiry.created_at).toLocaleDateString()}
                      </Text>
                      <View className={`px-2 py-1 rounded-md ${getStatusColor(enquiry.status)}`}>
                        <Text className="text-xs font-bold capitalize">{enquiry.status}</Text>
                      </View>
                    </View>
                    
                    {/* Items */}
                    <View className="border-t border-neutral-100 pt-2 mb-3">
                      {enquiry.enquiry_items.map((item: any, idx: number) => (
                        <Text key={idx} className="text-sm text-neutral-700 mb-1">
                          • {item.products?.name} ({item.quantity} {item.unit})
                        </Text>
                      ))}
                    </View>

                    {/* Quotation Box (Only shows if Admin has quoted) */}
                    {quote && (
                      <View className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2">
                        <View className="flex-row items-center gap-2 mb-1">
                          <FileText size={16} color="#b45309" />
                          <Text className="text-amber-800 font-bold text-sm">Quotation Received</Text>
                        </View>
                        <Text className="text-amber-700 text-xs mb-2">
                          Please review this quote. Our team will contact you to confirm the order.
                        </Text>
                        <View className="flex-row justify-between items-center border-t border-amber-200 pt-2 mt-1">
                          <Text className="text-amber-900 font-bold">Estimated Total:</Text>
                          <Text className="text-amber-900 font-bold text-lg">₹{quote.total_amount?.toLocaleString() || 0}</Text>
                        </View>
                        {quote.valid_until && (
                          <Text className="text-amber-600 text-xs text-right mt-1">
                            Valid until: {new Date(quote.valid_until).toLocaleDateString()}
                          </Text>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>

      {items.length > 0 && (
        <View className="p-4 bg-white border-t border-neutral-200 absolute bottom-0 w-full">
          <TouchableOpacity 
            onPress={handleSubmit}
            disabled={isSubmitting}
            className={`w-full flex-row justify-center items-center py-4 rounded-xl shadow-md ${isSubmitting ? 'bg-forest-400' : 'bg-forest-600 shadow-forest-600/20'}`}
          >
            <Send size={20} color="white" />
            <Text className="text-white font-bold text-lg ml-2">
              {isSubmitting ? "Submitting..." : "Submit Enquiry Request"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}