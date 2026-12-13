"use client";

import { FiRefreshCw } from "react-icons/fi";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="bg-gray-50 text-gray-900 antialiased">
        <div className="min-h-screen flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white rounded-2xl border border-gray-200 shadow-lg p-6 text-center space-y-4">
            <h1 className="text-xl font-bold text-gray-900">SpinPickOnline hit an unexpected error</h1>
            <p className="text-sm text-gray-600">
              Your locally saved wheels were not erased. Reload the page to continue.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                type="button"
                onClick={() => reset()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <FiRefreshCw className="w-4 h-4" />
                Retry
              </button>
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-[44px] px-4 py-2 rounded-xl bg-gray-100 text-gray-800 text-sm font-semibold cursor-pointer"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
