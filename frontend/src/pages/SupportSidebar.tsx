// // import React, { useState } from "react";

// // interface Problem {
// //   id: string;
// //   title: string;
// //   steps: string[];
// // }

// // const PROBLEMS: Problem[] = [
// //   {
// //     id: "login",
// //     title: "Login Problem",
// //     steps: [
// //       "Please follow the below steps to login",
// //       "Check your email and password",
// //       "Try resetting password",
// //       "Clear browser cache",
// //       "Contact admin if issue persists after following the above steps",
// //     ],
// //   },
// //   {
// //     id: "slow",
// //     title: "Slow Performance",
// //     steps: [
// //       "Check your internet connection",
// //       "Close unnecessary background applications",
// //       "Use incognito mode",
// //       "Update your browser",
// //       "Check internet speed",
// //       "Restart your system",
// //     ],
// //   },
// //   {
// //     id: "error",
// //     title: "Error Details",
// //     steps: [
// //       "Take a screenshot of the error",
// //       "Note the error details",
// //       "Try refreshing the page",
// //       "Report the issue to support",
// //     ],
// //   },
// //   {
// //     id: "loading",
// //     title: "Page Loading Issue",
// //     steps: [
// //       "Check your internet connection",
// //       "Try refreshing the page",
// //       "Clear browser cache",
// //       "Try opening in another browser",
// //     ],
// //   },
// // ];

// // type SupportSidebarProps = {
// //   isOpen: boolean;
// //   onClose: () => void;
// // };

// // export default function SupportSidebar({ isOpen, onClose }: SupportSidebarProps) {
// //   const [expandedProblem, setExpandedProblem] = useState<string | null>(null);
// //   const [supportOpen, setSupportOpen] = useState(false);

// //   // Support form state
// //   const [subject, setSubject] = useState("");
// //   const [description, setDescription] = useState("");
// //   const [status, setStatus] = useState("");

// //   const toggleProblem = (id: string) => {
// //     setExpandedProblem(expandedProblem === id ? null : id);
// //   };

// //   const handleSupportSubmit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     setStatus("Sending...");
// //     try {
// //       const res = await fetch("http://localhost:8000/send-email", {
// //         method: "POST",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ subject, description }),
// //       });
// //       const data = await res.json();
// //       setStatus(data.detail || (res.ok ? "Sent!" : "Error"));
// //       if (res.ok) {
// //         setSubject("");
// //         setDescription("");
// //       }
// //     } catch {
// //       setStatus("Error");
// //     }
// //   };

// //   return (
// //     <>
// //       {/* Sidebar - positioned by isOpen prop */}
// //       <div
// //         aria-hidden={!isOpen}
// //         style={{
// //           position: "fixed",
// //           top: 0,
// //           right: isOpen ? 0 : "-420px",
// //           width: "400px",
// //           maxWidth: "90vw",
// //           height: "100vh",
// //           background: "white",
// //           transition: "right 0.28s ease",
// //           padding: "20px",
// //           zIndex: 1001,
// //           boxShadow: "-4px 0 15px rgba(0,0,0,0.12)",
// //           fontFamily: "Arial, sans-serif",
// //           overflowY: "auto",
// //         }}
// //       >
// //         {/* Close Button */}
// //         <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 10 }}>
// //           <button
// //             onClick={onClose}
// //             aria-label="Close support"
// //             style={{
// //               cursor: "pointer",
// //               fontSize: 22,
// //               color: "#666",
// //               border: "none",
// //               background: "transparent",
// //             }}
// //           >
// //             ×
// //           </button>
// //         </div>

// //         {/* Problems Section */}
// //         <h3 style={{ marginBottom: 15, color: "#007bff" }}>Website Problems Instruction</h3>

// //         <div style={{ display: "flex", flexDirection: "column", gap: 15 }}>
// //           {PROBLEMS.map((problem) => (
// //             <div
// //               key={problem.id}
// //               style={{
// //                 border: "1px solid #eee",
// //                 borderRadius: 8,
// //                 padding: 15,
// //                 boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
// //                 background: "#fff",
// //               }}
// //             >
// //               <div
// //                 style={{
// //                   display: "flex",
// //                   justifyContent: "space-between",
// //                   alignItems: "center",
// //                   cursor: "pointer",
// //                 }}
// //                 onClick={() => toggleProblem(problem.id)}
// //               >
// //                 <h4 style={{ margin: 0 }}>{problem.title}</h4>
// //                 <span style={{ fontSize: 16, color: "#007bff" }}>
// //                   {expandedProblem === problem.id ? "▲" : "▼"}
// //                 </span>
// //               </div>

// //               {expandedProblem === problem.id && (
// //                 <ol style={{ marginTop: 10, paddingLeft: 20, lineHeight: 1.6 }}>
// //                   {problem.steps.map((step, i) => (
// //                     <li key={i}>{step}</li>
// //                   ))}
// //                 </ol>
// //               )}
// //             </div>
// //           ))}
// //         </div>

// //         {/* Support Form Section */}
// //         <div
// //           style={{
// //             marginTop: 25,
// //             border: "1px solid #eee",
// //             borderRadius: 8,
// //             padding: 15,
// //             boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
// //             background: "#fff",
// //           }}
// //         >
// //           <div
// //             style={{
// //               display: "flex",
// //               justifyContent: "space-between",
// //               alignItems: "center",
// //               cursor: "pointer",
// //             }}
// //             onClick={() => setSupportOpen(!supportOpen)}
// //           >
// //             <h4 style={{ margin: 0 }}>Support</h4>
// //             <span style={{ fontSize: 16, color: "#007bff" }}>{supportOpen ? "▲" : "▼"}</span>
// //           </div>

// //           {supportOpen && (
// //             <form onSubmit={handleSupportSubmit} style={{ marginTop: 15 }}>
// //               <label style={{ display: "block", marginBottom: 8, fontWeight: "bold" }}>
// //                 Subject
// //               </label>
// //               <input
// //                 type="text"
// //                 placeholder="Enter subject"
// //                 value={subject}
// //                 onChange={(e) => setSubject(e.target.value)}
// //                 required
// //                 style={{
// //                   width: "100%",
// //                   padding: "10px",
// //                   marginBottom: 15,
// //                   border: "1px solid #ddd",
// //                   borderRadius: 4,
// //                 }}
// //               />

// //               <label style={{ display: "block", marginBottom: 8, fontWeight: "bold" }}>
// //                 Description
// //               </label>
// //               <textarea
// //                 placeholder="Describe your issue..."
// //                 value={description}
// //                 onChange={(e) => setDescription(e.target.value)}
// //                 rows={6}
// //                 required
// //                 style={{
// //                   width: "100%",
// //                   padding: 10,
// //                   marginBottom: 15,
// //                   border: "1px solid #ddd",
// //                   borderRadius: 4,
// //                   resize: "vertical",
// //                 }}
// //               />

// //               <button
// //                 type="submit"
// //                 style={{
// //                   width: "100%",
// //                   padding: 12,
// //                   background: "#007bff",
// //                   color: "white",
// //                   border: "none",
// //                   borderRadius: 4,
// //                   fontWeight: "bold",
// //                   cursor: "pointer",
// //                 }}
// //               >
// //                 Send
// //               </button>

// //               {status && (
// //                 <p
// //                   style={{
// //                     marginTop: 15,
// //                     textAlign: "center",
// //                     fontWeight: "600",
// //                     color: status === "Error" ? "#dc3545" : "#28a745",
// //                   }}
// //                 >
// //                   {status}
// //                 </p>
// //               )}
// //             </form>
// //           )}
// //         </div>
// //       </div>
// //     </>
// //   );
// // }
// // src/pages/SupportTicketPage.tsx
// import React, { useState } from "react";

// interface Problem {
//   id: string;
//   title: string;
//   steps: string[];
// }

// const PROBLEMS: Problem[] = [
//   {
//     id: "login",
//     title: "Login Problem",
//     steps: [
//       "Please follow the below steps to login",
//       "Check your email and password",
//       "Try resetting password",
//       "Clear browser cache",
//       "Contact admin if issue persists after following the above steps",
//     ],
//   },
//   {
//     id: "slow",
//     title: "Slow Performance",
//     steps: [
//       "Check your internet connection",
//       "Close unnecessary background applications",
//       "Use incognito mode",
//       "Update your browser",
//       "Check internet speed",
//       "Restart your system",
//     ],
//   },
//   {
//     id: "error",
//     title: "Error Details",
//     steps: [
//       "Take a screenshot of the error",
//       "Note the error details",
//       "Try refreshing the page",
//       "Report the issue to support",
//     ],
//   },
//   {
//     id: "loading",
//     title: "Page Loading Issue",
//     steps: [
//       "Check your internet connection",
//       "Try refreshing the page",
//       "Clear browser cache",
//       "Try opening in another browser",
//     ],
//   },
// ];

// const SupportSidebar: React.FC = () => {
//   const [expandedProblem, setExpandedProblem] = useState<string | null>(null);

//   // Support form state
//   const [subject, setSubject] = useState("");
//   const [description, setDescription] = useState("");
//   const [status, setStatus] = useState("");
//   const [loading, setLoading] = useState(false);

//   const toggleProblem = (id: string) => {
//     setExpandedProblem((prev) => (prev === id ? null : id));
//   };

//   const handleSupportSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setStatus("");
//     setLoading(true);

//     try {
//       const res = await fetch("http://localhost:8000/send-email", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ subject, description }),
//       });

//       const data = await res.json();
//       setStatus(data.detail || (res.ok ? "Sent!" : "Error"));

//       if (res.ok) {
//         setSubject("");
//         setDescription("");
//       }
//     } catch (err) {
//       console.error(err);
//       setStatus("Error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const currentYear = new Date().getFullYear();

//   return (
//     <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
//       <div className="flex-1 py-8">
//         <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
//           {/* Page header */}
//           <div className="mb-8">
//             <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
//               Support & Help Center
//             </h1>
//             <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
//               Check the common issues and instructions, or raise a support
//               ticket with our team.
//             </p>
//           </div>

//           <div className="grid gap-8 lg:grid-cols-2">
//             {/* LEFT: Problem instructions */}
//             <section>
//               <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
//                 Website Problems Instruction
//               </h2>

//               <div className="space-y-4">
//                 {PROBLEMS.map((problem) => {
//                   const isOpen = expandedProblem === problem.id;
//                   return (
//                     <div
//                       key={problem.id}
//                       className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm"
//                     >
//                       <button
//                         type="button"
//                         onClick={() => toggleProblem(problem.id)}
//                         className="w-full flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 text-left"
//                       >
//                         <span className="font-medium text-sm sm:text-base text-slate-900 dark:text-slate-100">
//                           {problem.title}
//                         </span>
//                         <span className="text-xs sm:text-sm text-blue-600 dark:text-blue-400">
//                           {isOpen ? "Hide" : "View"}
//                         </span>
//                       </button>

//                       {isOpen && (
//                         <div className="px-5 pb-4 pt-1">
//                           <ol className="list-decimal list-inside space-y-1 text-sm text-slate-700 dark:text-slate-300">
//                             {problem.steps.map((step, i) => (
//                               <li key={i}>{step}</li>
//                             ))}
//                           </ol>
//                         </div>
//                       )}
//                     </div>
//                   );
//                 })}
//               </div>
//             </section>

//             {/* RIGHT: Support form */}
//             <section>
//               <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-4">
//                 Raise a Support Ticket
//               </h2>

//               <div className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 shadow-sm p-5 sm:p-6">
//                 <form onSubmit={handleSupportSubmit} className="space-y-4">
//                   <div>
//                     <label className="block text-sm font-medium text-slate-800 dark:text-slate-100 mb-1">
//                       Subject<span className="text-red-500">*</span>
//                     </label>
//                     <input
//                       type="text"
//                       placeholder="Enter subject"
//                       value={subject}
//                       onChange={(e) => setSubject(e.target.value)}
//                       required
//                       className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
//                     />
//                   </div>

//                   <div>
//                     <label className="block text-sm font-medium text-slate-800 dark:text-slate-100 mb-1">
//                       Description<span className="text-red-500">*</span>
//                     </label>
//                     <textarea
//                       placeholder="Describe your issue..."
//                       value={description}
//                       onChange={(e) => setDescription(e.target.value)}
//                       rows={7}
//                       required
//                       className="w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 px-3 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
//                     />
//                   </div>

//                   <button
//                     type="submit"
//                     disabled={loading}
//                     className="w-full inline-flex justify-center items-center rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 shadow-sm disabled:opacity-70 disabled:cursor-not-allowed"
//                   >
//                     {loading ? "Sending..." : "Send Ticket"}
//                   </button>

//                   {status && (
//                     <p
//                       className={`mt-1 text-xs font-semibold text-center ${
//                         status === "Error"
//                           ? "text-red-500"
//                           : "text-green-600 dark:text-green-400"
//                       }`}
//                     >
//                       {status}
//                     </p>
//                   )}
//                 </form>

//                 <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
//                   Our team will review your ticket and contact you via email as
//                   soon as possible.
//                 </p>
//               </div>
//             </section>
//           </div>
//         </div>
//       </div>

//       {/* Simple copyright footer for this page */}
//       <footer className="border-t border-slate-200 dark:border-slate-800 py-3 text-center text-xs text-slate-500 dark:text-slate-400">
//         © {currentYear} Sales2Signoff. All rights reserved.
//       </footer>
//     </div>
//   );
// };

// export default SupportSidebar;
// src/pages/SupportSidebar.tsx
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
  isOpen: boolean;          // from Home, not strictly needed for layout but kept for API
  onClose: () => void;
};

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
      const res = await fetch("http://localhost:8000/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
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
    <div className="h-full flex flex-col bg-slate-900/95 dark:bg-slate-950/95 text-slate-50">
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
                    status === "Error"
                      ? "text-red-400"
                      : "text-green-400"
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
