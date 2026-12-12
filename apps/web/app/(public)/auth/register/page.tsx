import RegisterForm from "@/components/auth/RegisterForm";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

// --- YEH LINE NEXT.JS KO BOLTI HAI KI IS PAGE KO BUILD KE WAQT STATIC MAT BANAO ---
export const dynamic = 'force-dynamic'; 

export default function CustomerRegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 sm:px-6 lg:px-8">
      <Suspense fallback={
        <div className="flex flex-col items-center justify-center p-10">
          <Loader2 className="h-10 w-10 animate-spin text-forest-600 mb-4" />
          <p className="text-neutral-500 font-medium">Loading...</p>
        </div>
      }>
        <RegisterForm />
      </Suspense>
    </div>
  );
}