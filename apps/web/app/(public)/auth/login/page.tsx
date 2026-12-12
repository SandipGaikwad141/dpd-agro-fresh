import LoginForm from "@/components/auth/LoginForm";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export default async function CustomerLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  // Next.js 15 mein searchParams ek Promise hota hai
  const resolvedParams = await searchParams;
  const redirectUrl = resolvedParams.redirect || "/";

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 sm:px-6 lg:px-8">
      {/* Suspense boundary is still good practice here */}
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center p-10">
          <Loader2 className="h-10 w-10 animate-spin text-forest-600 mb-4" />
          <p className="text-neutral-500 font-medium">Loading...</p>
        </div>
      }>
        <LoginForm redirectUrl={redirectUrl} />
      </Suspense>
    </div>
  );
}