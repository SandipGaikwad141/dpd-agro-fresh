import { View, Text, TextInput, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import { useState } from "react";
import { supabase } from "../../lib/supabase";
import { useRouter } from "expo-router";

export default function RegisterScreen() {
  const [fullName, setFullName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const router = useRouter();

  const handleRegister = async () => {
    if (!email || !password || !fullName) {
      setErrorMsg("Please fill in all required fields (Name, Email, Password).");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password must be at least 6 characters long.");
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          business_name: businessName,
          phone: phone,
        },
      },
    });

    if (error) {
      setErrorMsg(error.message);
    } else {
      setSuccessMsg("Account created successfully! Redirecting to login...");
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    }
    setLoading(false);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-warm-white"
    >
      <ScrollView className="flex-1 px-6 pt-20 pb-10">
        <Text className="text-3xl font-bold text-forest-700 mb-2">Create Account</Text>
        <Text className="text-neutral-500 mb-8">Register your business for wholesale quoting.</Text>

        {/* ERROR MESSAGE BOX */}
        {errorMsg && (
          <View className="bg-red-50 border border-red-200 p-3 rounded-lg mb-4">
            <Text className="text-red-600 text-sm text-center font-medium">{errorMsg}</Text>
          </View>
        )}

        {/* SUCCESS MESSAGE BOX */}
        {successMsg && (
          <View className="bg-green-50 border border-green-200 p-3 rounded-lg mb-4">
            <Text className="text-green-700 text-sm text-center font-medium">{successMsg}</Text>
          </View>
        )}

        <View className="space-y-4">
          <View>
            <Text className="text-sm font-semibold text-neutral-700 mb-1">Contact Name *</Text>
            <TextInput
              className="bg-white border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="John Doe"
              value={fullName}
              onChangeText={setFullName}
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-neutral-700 mb-1">Business Name</Text>
            <TextInput
              className="bg-white border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="Your Company"
              value={businessName}
              onChangeText={setBusinessName}
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-neutral-700 mb-1">Phone Number</Text>
            <TextInput
              className="bg-white border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="+91 XXXXX XXXXX"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
          </View>

          <View>
            <Text className="text-sm font-semibold text-neutral-700 mb-1">Email Address *</Text>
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
            <Text className="text-sm font-semibold text-neutral-700 mb-1">Password * (Min 6 chars)</Text>
            <TextInput
              className="bg-white border border-neutral-300 rounded-xl px-4 py-3 text-neutral-900"
              placeholder="••••••••"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />
          </View>

          <TouchableOpacity 
            onPress={handleRegister}
            disabled={loading}
            className={`w-full py-4 rounded-xl items-center mt-6 ${loading ? 'bg-forest-400' : 'bg-forest-600'}`}
          >
            <Text className="text-white font-bold text-lg">{loading ? "Creating Account..." : "Register"}</Text>
          </TouchableOpacity>
        </View>

        <View className="flex-row justify-center mt-8">
          <Text className="text-neutral-600">Already have an account? </Text>
          <TouchableOpacity onPress={() => router.push("/login")}>
            <Text className="text-forest-600 font-bold">Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}