"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2, User, Mail, Phone, Lock, Eye, EyeOff, MapPin, Check } from "lucide-react";

export default function RegisterForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [areaId, setAreaId] = useState("");
  const [areaLabel, setAreaLabel] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const router = useRouter();
  const supabase = createClient();

  // Map page se select kiya area load karo
  useEffect(() => {
    const loadSavedArea = async () => {
      const savedAreaId = localStorage.getItem("register_area_id");
      if (!savedAreaId) return;

      setAreaId(savedAreaId);

      const { data } = await supabase
        .from("delivery_areas")
        .select("id, name, delivery_zones ( zone_name )")
        .eq("id", savedAreaId)
        .single();

      if (data) {
        const cityName = (data.delivery_zones as any)?.zone_name;
        setAreaLabel(cityName ? `${data.name}, ${cityName}` : data.name);
      }
    };
    loadSavedArea();
  }, [supabase]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      setLoading(false);
      return;
    }

    if (!areaId) {
      setError("Please select your delivery area on the map first.");
      setLoading(false);
      return;
    }

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, phone: phone },
      },
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
      return;
    }

    if (authData.user) {
      // Parent city ka id nikalo (pricing ke liye)
      const { data: areaRow } = await supabase
        .from("delivery_areas")
        .select("parent_city_id")
        .eq("id", areaId)
        .single();

      if (areaRow) {
        await supabase
          .from("profiles")
          .update({
            delivery_area_id: areaId,
            delivery_zone_id: areaRow.parent_city_id,
          })
          .eq("id", authData.user.id);
      }

      localStorage.removeItem("register_area_id");
      setSuccess("Account created successfully! Redirecting to login...");
      setTimeout(() => router.push("/auth/login"), 2000);
    }
  };

  return (
    <div className="w-full max-w-md space-y-8 rounded-3xl bg-white p-8 sm:p-10 shadow-xl border border-neutral-100">
      <div className="text-center">
        <div className="mx-auto mb-4 flex justify-center">
          <Image src="/logo.png" alt="Logo" width={80} height={80} className="object-contain" priority />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-forest-700">
          Create an Account
        </h2>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-100 text-center font-medium">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-xl bg-green-50 p-4 text-sm text-green-700 border border-green-100 text-center font-medium">
          {success}
        </div>
      )}

      <form className="mt-6 space-y-4" onSubmit={handleRegister}>
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Full Name *</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="block w-full rounded-xl border border-neutral-300 pl-10 pr-4 py-3 focus:border-forest-500 outline-none"
              placeholder="John Doe"
            />
          </div>
        </div>

        {/* MAP-BASED AREA PICKER */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Delivery Area *</label>
          <button
            type="button"
            onClick={() => router.push("/location?mode=register&redirect=/auth/register")}
            className={`w-full flex items-center gap-2 rounded-xl border px-4 py-3 bg-white text-left transition ${
              areaLabel ? "border-forest-500 bg-forest-50" : "border-neutral-300 hover:border-forest-500"
            }`}
          >
            <MapPin className={`h-5 w-5 shrink-0 ${areaLabel ? "text-forest-600" : "text-neutral-400"}`} />
            <span className={`flex-1 truncate ${areaLabel ? "text-forest-800 font-bold" : "text-neutral-400"}`}>
              {areaLabel || "Select area on map..."}
            </span>
            {areaLabel && <Check className="h-5 w-5 text-forest-600 shrink-0" />}
          </button>
          <p className="text-xs text-neutral-500 mt-1">
            We currently serve Mumbai, Pune, Kolhapur, Nashik, Surat, and Vadodara.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Email Address *</label>
          <div className="relative">
            <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full rounded-xl border border-neutral-300 pl-10 pr-4 py-3 focus:border-forest-500 outline-none"
              placeholder="you@example.com"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Phone Number</label>
          <div className="relative">
            <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="block w-full rounded-xl border border-neutral-300 pl-10 pr-4 py-3 focus:border-forest-500 outline-none"
              placeholder="+91 98765 43210"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Password *</label>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-400" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full rounded-xl border border-neutral-300 pl-10 pr-12 py-3 focus:border-forest-500 outline-none"
              placeholder="Min 6 characters"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-neutral-400"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full justify-center items-center gap-2 rounded-xl bg-forest-600 px-4 py-3.5 text-base font-bold text-white transition hover:bg-forest-700 disabled:opacity-70 mt-6"
        >
          {loading && <Loader2 className="h-5 w-5 animate-spin" />}
          {loading ? "Creating Account..." : "Sign Up"}
        </button>
      </form>

      <p className="text-center text-sm text-neutral-600 mt-4">
        Already have an account?{" "}
        <Link href="/auth/login" className="font-bold text-forest-600 hover:text-forest-800">
          Sign In
        </Link>
      </p>
    </div>
  );
}