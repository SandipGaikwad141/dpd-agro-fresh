import "../global.css";
import { useEffect, useState } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BasketProvider } from "../lib/BasketContext";
import { supabase } from "../lib/supabase";
import { Session } from "@supabase/supabase-js";
import { View, ActivityIndicator } from "react-native";

export default function RootLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [initialized, setInitialized] = useState(false);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setInitialized(true);
    });

    // Listen for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!initialized) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (session && inAuthGroup) {
      // If user is logged in, redirect away from auth screens to the main app
      router.replace("/(tabs)");
    } else if (!session && !inAuthGroup) {
      // If user is NOT logged in, redirect to login
      router.replace("/login");
    }
  }, [session, initialized, segments]);

  if (!initialized) {
    return (
      <View className="flex-1 items-center justify-center bg-warm-white">
        <ActivityIndicator size="large" color="#2F6B3A" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <BasketProvider>
        <Stack screenOptions={{ headerShown: false }} />
      </BasketProvider>
    </SafeAreaProvider>
  );
}