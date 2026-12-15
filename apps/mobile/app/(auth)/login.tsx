import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "expo-router";
import { Sprout } from "lucide-react-native";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      setErrorMsg("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    const { error } = await supabase.auth.signInWithPassword({ email, password });

    if (error) {
      setErrorMsg(error.message);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-warm-white"
    >
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }} className="px-6">
        <View className="items-center mb-10">
          <View className="bg-forest-600 p-4 rounded-2xl mb-4">
            <Sprout size={48} color="white" />
          </View>
          <Text className="text-3xl font-bold text-forest-700">DPD Agro Enterprises</Text>
          <Text className="text-neutral-500 mt-2">B2B Wholesale Portal</Text>
        </View>

        {/* ERROR MESSAGE BOX */}
        {errorMsg && (
          <View className="bg-red-50 border border-red-200 p-3 rounded-lg mb-4">
            <Text className="text-red-600 text-sm text-center font-medium">{errorMsg}</Text>
          </View>
        )}

        <View className="space-y-4">
          <View>
            <Text className="text-sm font-semibold text-neutral-700 mb-1">Email Address</Text>
            <TextInput
              className="bg-white border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="you@business.com"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-neutral-700 mb-1">Password</Text>
            <TextInput
              className="bg-white border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            onPress={handleLogin}
            disabled={loading}
            className={`w-full py-4 rounded-xl items-center mt-4 ${loading ? 'bg-forest-400' : 'bg-forest-600'}`}
          >
            <Text className="text-white font-bold text-lg">{loading ? "Signing In..." : "Sign In"}</Text>
          </TouchableOpacity>
        </View>

        <View className="flex-row justify-center mt-8 pb-8">
          <Text className="text-neutral-600">Don't have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/register")}>
            <Text className="text-forest-600 font-bold">Register</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}