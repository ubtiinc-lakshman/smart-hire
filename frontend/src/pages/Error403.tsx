// src/pages/Forbidden403.tsx
import React from "react";
import { useNavigate } from "react-router-dom";

const ErrorForbidden403: React.FC = () => {
  const navigate = useNavigate();

  const goBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        {/* Card */}
        <div className="bg-slate-900/70 backdrop-blur-md border border-slate-700/70 rounded-3xl shadow-2xl shadow-black/50 p-8 sm:p-10 text-center">
          {/* Icon */}
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-500/10 border border-red-500/40">
            <svg
              className="h-8 w-8 text-red-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="10" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              <line x1="12" y1="15" x2="12" y2="18" />
            </svg>
          </div>

          {/* Code + Title */}
          <p className="text-sm tracking-[0.2em] uppercase text-slate-400 mb-2">
            Error 403
          </p>
          <h1 className="text-2xl sm:text-3xl font-semibold text-slate-50 mb-3">
            Access Forbidden
          </h1>

          {/* Description */}
          <p className="text-slate-400 text-sm sm:text-base mb-8">
            You don’t have permission to view this page.
            <br className="hidden sm:block" />
            If you think this is a mistake, please contact your administrator.
          </p>

          {/* Info badge */}
          <div className="flex items-center justify-center gap-2 text-xs sm:text-sm text-slate-400 mb-8">
            <span className="inline-flex items-center rounded-full border border-slate-700/80 bg-slate-900/60 px-3 py-1">
              <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              Restricted resource
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
            <button
              onClick={goBack}
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium 
                         bg-slate-100 text-slate-900 hover:bg-white transition-colors
                         focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-200 focus:ring-offset-slate-900"
            >
              ← Go Back
            </button>
            <button
              onClick={() => navigate("/")}
              className="inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium
                         bg-slate-800 text-slate-100 border border-slate-600/80 hover:bg-slate-700
                         transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2
                         focus:ring-slate-700 focus:ring-offset-slate-900"
            >
              Go to Home
            </button>
          </div>
        </div>

        {/* Footer hint */}
        <p className="mt-6 text-center text-xs text-slate-500">
          If the issue persists, reach out to your system administrator.
        </p>
      </div>
    </div>
  );
};

export default ErrorForbidden403;
