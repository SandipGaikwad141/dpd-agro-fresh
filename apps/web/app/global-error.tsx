"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-neutral-50 flex items-center justify-center min-h-screen p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl border border-neutral-200 max-w-md w-full text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Something went wrong!</h2>
          <p className="text-neutral-600 mb-6">
            A server error occurred. Please try again later.
          </p>
          <button
            onClick={() => reset()}
            className="w-full bg-forest-600 text-white font-bold py-3 rounded-xl hover:bg-forest-700 transition"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}