"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Loader2 } from "lucide-react";

export default function LoginForm({ redirectUrl }: { redirectUrl: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const router = useRouter();
  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    router.push(redirectUrl);
    router.refresh();
  };

  return (
    <div className="w-full max-w-md space-y-8 rounded-3xl bg-white p-8 sm:p-10 shadow-xl border border-neutral-100">
      
      <div className="text-center">
        <div className="mx-auto mb-6 flex justify-center">
          <Image src="/logo.png" alt="DPD Agro Enterprises Logo" width={100} height={100} className="object-contain" priority />
        </div>
        <h2 className="text-3xl font-extrabold tracking-tight text-forest-700">
          Welcome Back
        </h2>
        <p className="mt-2 text-sm text-neutral-500">
          Sign in to manage your orders.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 border border-red-100 text-center font-medium">
          {error}
        </div>
      )}

      <form className="mt-8 space-y-5" onSubmit={handleLogin}>
        <div className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-neutral-700 mb-1.5">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="block w-full rounded-xl border border-neutral-300 px-4 py-3 text-neutral-900 focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 outline-none transition"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-neutral-700 mb-1.5">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="block w-full rounded-xl border border-neutral-300 px-4 py-3 text-neutral-900 focus:border-forest-500 focus:ring-2 focus:ring-forest-500/20 outline-none transition"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex w-full justify-center items-center gap-2 rounded-xl bg-forest-600 px-4 py-3.5 text-base font-bold text-white transition hover:bg-forest-700 disabled:opacity-70 mt-4 shadow-md shadow-forest-600/20"
        >
          {loading && <Loader2 className="h-5 w-5 animate-spin" />}
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <p className="text-center text-sm text-neutral-600 mt-6">
        Don't have an account?{" "}
        <Link href="/auth/register" className="font-bold text-forest-600 hover:text-forest-800 transition">
          Create an account
        </Link>
      </p>
    </div>
  );
}