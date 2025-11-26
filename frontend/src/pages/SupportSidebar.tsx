
import React, { useState } from "react";
import { FiArrowLeft } from "react-icons/fi";

interface Problem {
  id: string;
  title: string;
  steps: string[];
}

const PROBLEMS: Problem[] = [
  {
    id: "login",
    title: "Login Problem",
    steps: [
      "Please follow the below steps to login",
      "Check your email and password",
      "Try resetting password",
      "Clear browser cache",
      "Contact admin if issue persists after following the above steps",
    ],
  },
  {
    id: "slow",
    title: "Slow Performance",
    steps: [
      "Check your internet connection",
      "Close unnecessary background applications",
      "Use incognito mode",
      "Update your browser",
      "Check internet speed",
      "Restart your system",
    ],
  },
  {
    id: "error",
    title: "Error Details",
    steps: [
      "Take a screenshot of the error",
      "Note the error details",
      "Try refreshing the page",
      "Report the issue to support",
    ],
  },
  {
    id: "loading",
    title: "Page Loading Issue",
    steps: [
      "Check your internet connection",
      "Try refreshing the page",
      "Clear browser cache",
      "Try opening in another browser",
    ],
  },
];

type SupportSidebarProps = {
  isOpen: boolean; // from Home
  onClose: () => void;
};

// 👇 Base URL of your backend API
// For local dev: "https://smarthire-api.azurewebsites.net/api/v1"
// For your server: "http://98.70.241.194:8000/api/v1"
const API_BASE_URL = "https://smarthire-api.azurewebsites.net/api/v1";
const SUPPORT_EMAIL_URL = `${API_BASE_URL}/support/send-email`;

const SupportSidebar: React.FC<SupportSidebarProps> = ({ isOpen, onClose }) => {
  const [expandedProblem, setExpandedProblem] = useState<string | null>(null);

  // Support form state
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const toggleProblem = (id: string) => {
    setExpandedProblem((prev) => (prev === id ? null : id));
  };

  const handleSupportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("");
    setLoading(true);

    try {
      const res = await fetch(SUPPORT_EMAIL_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subject, description }),
      });

      const data = await res.json();
      setStatus(data.detail || (res.ok ? "Sent!" : "Error"));

      if (res.ok) {
        setSubject("");
        setDescription("");
      }
    } catch (err) {
      console.error(err);
      setStatus("Error");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    // Fill the sidebar area (Home already provides bg + width)
    <div className="h-full flex flex-col bg-slate-900 dark:bg-slate-950 text-slate-50">
      {/* Header with back arrow */}
      <header className="flex items-center justify-between px-4 py-4 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            aria-label="Back"
            className="inline-flex items-center justify-center rounded-full p-1.5 hover:bg-slate-800 transition-colors"
          >
            <FiArrowLeft className="w-4 h-4 text-slate-100" />
          </button>
          <div>
            <h1 className="text-lg font-semibold text-slate-50">
              Support &amp; Help Center
            </h1>
            <p className="text-[11px] text-slate-300">
              Check common issues or raise a support ticket.
            </p>
          </div>
        </div>
      </header>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto px-4 pb-6 pt-4 space-y-6">
        {/* Website Problems */}
        <section>
          <h2 className="text-sm font-semibold text-slate-100 mb-3">
            Website Problems Instruction
          </h2>

          <div className="space-y-3">
            {PROBLEMS.map((problem) => {
              const isOpenCard = expandedProblem === problem.id;
              return (
                <div
                  key={problem.id}
                  className="rounded-xl border border-slate-700 bg-slate-900 shadow-sm"
                >
                  <button
                    type="button"
                    onClick={() => toggleProblem(problem.id)}
                    className="w-full flex items-center justify-between px-3 py-3 text-left"
                  >
                    <span className="font-medium text-xs sm:text-sm text-slate-50">
                      {problem.title}
                    </span>
                    <span className="text-[11px] text-blue-400">
                      {isOpenCard ? "Hide" : "View"}
                    </span>
                  </button>

                  {isOpenCard && (
                    <div className="px-4 pb-3 pt-1">
                      <ol className="list-decimal list-inside space-y-1 text-xs text-slate-200">
                        {problem.steps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Support Ticket Form */}
        <section>
          <h2 className="text-sm font-semibold text-slate-100 mb-3">
            Raise a Support Ticket
          </h2>

          <div className="rounded-xl border border-slate-700 bg-slate-900 shadow-sm p-4 space-y-4">
            <form onSubmit={handleSupportSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-100 mb-1">
                  Subject<span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-100 mb-1">
                  Description<span className="text-red-500">*</span>
                </label>
                <textarea
                  placeholder="Describe your issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={5}
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center items-center rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2.5 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {loading ? "Sending..." : "Send Ticket"}
              </button>

              {status && (
                <p
                  className={`mt-1 text-[11px] font-semibold text-center ${
                    status === "Error" ? "text-red-400" : "text-green-400"
                  }`}
                >
                  {status}
                </p>
              )}
            </form>

            <p className="mt-1 text-[11px] text-slate-300">
              Our team will review your ticket and contact you via email as soon
              as possible.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default SupportSidebar;
