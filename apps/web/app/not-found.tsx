"use client"; // <-- Yeh line 404 crash ko rokti hai

import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-neutral-50 px-4">
      <h2 className="text-4xl font-bold text-forest-700 mb-4">404 - Page Not Found</h2>
      <p className="text-neutral-600 mb-8 text-center max-w-md">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link 
        href="/" 
        className="rounded-full bg-forest-600 px-8 py-3 text-sm font-semibold text-white transition hover:bg-forest-700"
      >
        Return to Homepage
      </Link>
    </div>
  );
} 