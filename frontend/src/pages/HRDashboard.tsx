
// src/pages/ManagementDashboard.tsx
import React, { useRef, useState } from "react";
import { RefreshCw, XCircle } from "lucide-react";

/**
 * ManagementDashboard
 * - Embed a Power BI iframe (replace POWER_BI_IFRAME_URL with your iframe src).
 * - Responsive container, refresh button, basic error UI if URL missing.
 *
 * Security note: ensure the iframe src is trusted. If your Power BI embed requires tokens,
 * use your backend to generate a secure embed link and return it to the frontend.
 */

const POWER_BI_IFRAME_URL = "https://app.fabric.microsoft.com/reportEmbed?reportId=d96ca13a-da1d-48d5-9d6c-d27f484c6186&autoAuth=true&ctid=008502d6-3f79-46f0-ab37-9354e3fe80ff" // <-- replace this with your Power BI iframe URL (required)

export default function HRDashboard() {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [loading, setLoading] = useState(true);
  const [url] = useState(POWER_BI_IFRAME_URL?.trim() || "");
  const [error, setError] = useState<string | null>(!POWER_BI_IFRAME_URL ? "Power BI iframe URL not configured." : null);

  function handleReload() {
    if (!iframeRef.current) return;
    setLoading(true);
    // reload iframe
    // Setting src to itself forces reload reliably
    const src = iframeRef.current.src;
    iframeRef.current.src = "";
    // small delay to allow browser to unload
    setTimeout(() => {
      iframeRef.current && (iframeRef.current.src = src);
    }, 50);
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-semibold">HR Dashboard</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Embedded Power BI report</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                setError(null);
                handleReload();
              }}
              title="Refresh report"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden p-4">
          {!url || error ? (
            <div className="flex flex-col items-center justify-center gap-3 py-12">
              <XCircle className="w-12 h-12 text-red-500" />
              <div className="text-sm font-medium text-red-600 dark:text-red-400">{error ?? "No iframe URL provided."}</div>
              <div className="text-xs text-gray-600 dark:text-gray-400 text-center max-w-xl">
                Add your Power BI iframe URL to <code className="bg-gray-100 dark:bg-gray-700 px-1 rounded">POWER_BI_IFRAME_URL</code> in <code>HRDashboard.tsx</code>.
              </div>
            </div>
          ) : (
            <div className="w-full">
              {/* Responsive wrapper: 16:9 aspect ratio by default, expands on large screens */}
              <div className="relative w-full" style={{ paddingTop: "56.25%" /* 16:9 */ }}>
                <iframe
                  ref={iframeRef}
                  title="Power BI Management Dashboard"
                  src={url}
                  onLoad={() => setLoading(false)}
                  className="absolute top-0 left-0 w-full h-full border-0 rounded-md"
                  // sandbox left off because many PowerBI embeds require features (remove or add restrictions as needed)
                  allow="clipboard-read; clipboard-write; autoplay; encrypted-media; fullscreen;"
                  allowFullScreen
                />
              </div>

              {loading && (
                <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">Loading report...</div>
              )}
              {!loading && (
                <div className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  If the report fails to load, check that your embed URL is correct and that any required embed tokens are valid.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

