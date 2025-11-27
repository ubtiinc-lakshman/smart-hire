// // import React, { useEffect, useMemo, useRef, useState } from "react";
// // import ReactDOM from "react-dom";
// // import { useNavigate, useParams, useLocation } from "react-router-dom";
// // import { Search, X, Calendar, XCircle, Loader2, CheckCircle } from "lucide-react";
// // import ScheduleTimeline from "./ScheduleTimeline";

// // type Applicant = Record<string, any>;

// // const ALL_APPLICANTS_URL =
// //   "https://smarthire-api.azurewebsites.net/api/v1/applicants/applicants/"; // endpoint that returns all applicants

// // // ✅ Confirmed candidates endpoint (update URL if needed)
// // const CONFIRMED_CANDIDATES_URL =
// //   "https://smarthire-api.azurewebsites.net/api/v1/confirmed-candidates/";

// // /* ------------------------------- Helpers ----------------------------------- */

// // const formatDate = (iso?: string) => {
// //   if (!iso) return "-";
// //   try {
// //     return new Date(iso).toLocaleDateString("en-US", {
// //       month: "short",
// //       day: "numeric",
// //       year: "numeric",
// //     });
// //   } catch {
// //     return iso;
// //   }
// // };

// // // format to dd-mm-yyyy for display readout
// // const formatDateDisplay = (iso?: string) => {
// //   if (!iso) return "";
// //   try {
// //     const d = new Date(iso);
// //     const dd = String(d.getDate()).padStart(2, "0");
// //     const mm = String(d.getMonth() + 1).padStart(2, "0");
// //     const yyyy = d.getFullYear();
// //     return `${dd}-${mm}-${yyyy}`;
// //   } catch {
// //     return iso;
// //   }
// // };

// // /** Determine interview / screening stage for display */
// // function determineCurrentStage(applicant: any): "Screening" | "L1" | "L2" | "L3" {
// //   const status = applicant.application_status?.toLowerCase();
// //   const interviewStage = applicant.interview_stage?.toLowerCase();

// //   if (interviewStage?.includes("l1")) return "L1";
// //   if (interviewStage?.includes("l2")) return "L2";
// //   if (interviewStage?.includes("l3")) return "L3";

// //   if (status?.includes("screening") || status === "applied") return "Screening";
// //   if (status?.includes("l1") || status === "shortlisted") return "L1";
// //   if (status?.includes("l2")) return "L2";
// //   if (status?.includes("l3") || status === "interview") return "L3";

// //   return "Screening";
// // }

// // function getStageStatusDisplay(applicant: any) {
// //   const currentStage = determineCurrentStage(applicant);
// //   const status = applicant.application_status?.toLowerCase();
// //   const interviewStatus = applicant.interview_status?.toLowerCase();

// //   if (interviewStatus === "completed" && currentStage === "L3") {
// //     return {
// //       text: "L3 Completed",
// //       color:
// //         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
// //     };
// //   }
// //   if (interviewStatus === "completed" && currentStage === "L2") {
// //     return {
// //       text: "L2 Completed",
// //       color:
// //         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
// //     };
// //   }
// //   if (interviewStatus === "completed" && currentStage === "L1") {
// //     return {
// //       text: "L1 Completed",
// //       color:
// //         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
// //     };
// //   }
// //   if (interviewStatus === "scheduled") {
// //     return {
// //       text: `${currentStage} Scheduled`,
// //       color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
// //     };
// //   }
// //   if (status === "screening" || currentStage === "Screening") {
// //     return {
// //       text: "Screening",
// //       color: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
// //     };
// //   }
// //   return {
// //     text: currentStage,
// //     color:
// //       "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
// //   };
// // }

// // /* --------------------------- Name normalization ---------------------------- */

// // function getApplicantName(a: any): string {
// //   if (!a) return "Unknown Applicant";

// //   const first = (a.first_name || a.firstname || a.given_name || "")
// //     .toString()
// //     .trim();
// //   const last = (a.last_name || a.lastname || a.surname || "")
// //     .toString()
// //     .trim();
// //   if (first || last) {
// //     return `${first} ${last}`.trim();
// //   }

// //   const candidates = [
// //     a.name,
// //     a.full_name,
// //     a.fullName,
// //     a.applicant_name,
// //     a.display_name,
// //     a.username,
// //     a.user?.name,
// //     a.profile?.name,
// //   ];
// //   for (const c of candidates) {
// //     if (typeof c === "string" && c.trim()) return c.trim();
// //   }

// //   if (typeof a.email === "string" && a.email.includes("@")) {
// //     const local = a.email.split("@")[0];
// //     if (local) return local;
// //   }

// //   return "Unknown Applicant";
// // }

// // function normalizeApplicant(raw: any): Applicant {
// //   if (!raw) return raw;
// //   const display = getApplicantName(raw);
// //   const parts = display.split(" ").filter(Boolean);
// //   const first =
// //     raw.first_name ??
// //     raw.firstname ??
// //     (parts.length ? parts.slice(0, -1).join(" ") || parts[0] : "");
// //   const last =
// //     raw.last_name ??
// //     raw.lastname ??
// //     (parts.length > 1 ? parts[parts.length - 1] : "");
// //   return {
// //     ...raw,
// //     first_name: first ?? "",
// //     last_name: last ?? "",
// //     __displayName: display,
// //   };
// // }

// // /* ----------------------------- Portal + FilterDropdown ---------------------- */

// // function Portal({ children }: { children: React.ReactNode }) {
// //   const ref = useRef<HTMLDivElement | null>(null);
// //   if (!ref.current) ref.current = document.createElement("div");
// //   useEffect(() => {
// //     const node = ref.current!;
// //     document.body.appendChild(node);
// //     return () => {
// //       node.parentElement?.removeChild(node);
// //     };
// //   }, []);
// //   return ReactDOM.createPortal(children, ref.current!);
// // }

// // function ChevronDownIcon({ open }: { open: boolean }) {
// //   return (
// //     <svg
// //       className={`w-3 h-3 flex-shrink-0 transition-transform ${
// //         open ? "rotate-180" : ""
// //       }`}
// //       viewBox="0 0 16 16"
// //       fill="none"
// //     >
// //       <path
// //         d="M4 6l4 4 4-4"
// //         stroke="currentColor"
// //         strokeWidth="1.2"
// //         strokeLinecap="round"
// //         strokeLinejoin="round"
// //       />
// //     </svg>
// //   );
// // }

// // function FilterDropdown({
// //   label,
// //   options,
// //   value,
// //   onChange,
// // }: {
// //   label: string;
// //   options: string[];
// //   value?: string;
// //   onChange: (v: string) => void;
// // }) {
// //   const [open, setOpen] = useState(false);
// //   const buttonRef = useRef<HTMLButtonElement | null>(null);

// //   useEffect(() => {
// //     if (!open) return;
// //     const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
// //     window.addEventListener("keydown", onKey);
// //     return () => window.removeEventListener("keydown", onKey);
// //   }, [open]);

// //   const sorted = useMemo(() => [...options].sort(), [options]);

// //   const getDefaultText = () => {
// //     switch (label) {
// //       case "status":
// //         return "All statuses";
// //       case "employment type":
// //         return "All types";
// //       default:
// //         return `All ${label}s`;
// //     }
// //   };

// //   return (
// //     <div className="relative">
// //       <button
// //         ref={buttonRef}
// //         onClick={() => setOpen((s) => !s)}
// //         className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
// //       >
// //         <span className="truncate">{value || getDefaultText()}</span>
// //         <ChevronDownIcon open={open} />
// //       </button>
// //       {open && (
// //         <Portal>
// //           <div
// //             style={{
// //               position: "fixed",
// //               top: buttonRef.current
// //                 ? buttonRef.current.getBoundingClientRect().bottom + 4
// //                 : 100,
// //               left: buttonRef.current
// //                 ? Math.max(8, buttonRef.current.getBoundingClientRect().left)
// //                 : 40,
// //               zIndex: 9999,
// //               width: buttonRef.current ? buttonRef.current.offsetWidth : 200,
// //             }}
// //             className="rounded-lg shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
// //           >
// //             <div className="p-1 max-h-48 overflow-auto">
// //               <button
// //                 className="w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
// //                 onClick={() => {
// //                   onChange("");
// //                   setOpen(false);
// //                 }}
// //               >
// //                 {getDefaultText()}
// //               </button>
// //               {sorted.map((opt) => (
// //                 <button
// //                   key={opt}
// //                   onClick={() => {
// //                     onChange(opt);
// //                     setOpen(false);
// //                   }}
// //                   className={`w-full text-left px-2 py-1.5 text-xs rounded-md transition-colors ${
// //                     value === opt
// //                       ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
// //                       : "hover:bg-gray-100 dark:hover:bg-gray-700"
// //                   }`}
// //                 >
// //                   {opt}
// //                 </button>
// //               ))}
// //             </div>
// //           </div>
// //         </Portal>
// //       )}
// //     </div>
// //   );
// // }

// // /* ----------------------------- Result helpers --------------------------- */

// // type ResultKey = "selected" | "rejected" | "on-hold" | "in-progress";

// // function normalizeResultKey(resultRaw: any): ResultKey {
// //   const value = (resultRaw || "").toString().toLowerCase().trim();

// //   if (value === "selected" || value === "yes" || value === "strong_yes") {
// //     return "selected";
// //   }
// //   if (value === "reject" || value === "no") {
// //     return "rejected";
// //   }
// //   if (
// //     value === "hold" ||
// //     value === "on-hold" ||
// //     value === "onhold" ||
// //     value === "maybe"
// //   ) {
// //     return "on-hold";
// //   }
// //   // default
// //   return "in-progress";
// // }

// // function getResultLabel(resultRaw: any): string {
// //   const key = normalizeResultKey(resultRaw);
// //   switch (key) {
// //     case "selected":
// //       return "Selected";
// //     case "rejected":
// //       return "Rejected";
// //     case "on-hold":
// //       return "On-hold";
// //     case "in-progress":
// //     default:
// //       return "In-progress";
// //   }
// // }

// // // small helper to style result badge
// // function getResultBadgeClasses(resultRaw: any): string {
// //   const key = normalizeResultKey(resultRaw);

// //   if (key === "selected") {
// //     return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
// //   }
// //   if (key === "rejected") {
// //     return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
// //   }
// //   if (key === "on-hold") {
// //     return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
// //   }
// //   // in-progress
// //   return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
// // }

// // /* ----------------------------- Applicants Page --------------------------- */

// // type ActivityFilter = "all" | "active" | "inactive";

// // export default function Applicants() {
// //   const { jobId } = useParams<{ jobId?: string }>();
// //   const navigate = useNavigate();
// //   const location = useLocation();
// //   const jobTitleFromState = (location.state as any)?.jobTitle as
// //     | string
// //     | undefined;

// //   const [backendApplicants, setBackendApplicants] = useState<Applicant[]>([]);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState<string | null>(null);

// //   // filters / search / single date
// //   const [searchQuery, setSearchQuery] = useState("");
// //   const [filters, setFilters] = useState({ status: "" });
// //   const [appliedDate, setAppliedDate] = useState<string | "">("");

// //   // NEW: active / inactive toggle
// //   const [activityFilter, setActivityFilter] =
// //     useState<ActivityFilter>("all");

// //   // schedule modal
// //   const [showTimeline, setShowTimeline] = useState(false);
// //   const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);

// //   // pagination: 10 per page as requested
// //   const [currentPage, setCurrentPage] = useState(1);
// //   const pageSize = 10;
// //   const [rawPayload, setRawPayload] = useState<any>(null);

// //   // ref for hidden native date input
// //   const nativeDateRef = useRef<HTMLInputElement | null>(null);

// //   // ✅ confirm button loading state
// //   const [confirmingId, setConfirmingId] = useState<number | null>(null);

// //   // FETCH ALL APPLICANTS then filter client-side by jobId (if present)
// //   useEffect(() => {
// //     let cancelled = false;
// //     (async () => {
// //       setLoading(true);
// //       setError(null);
// //       setRawPayload(null);

// //       try {
// //         const res = await fetch(ALL_APPLICANTS_URL, {
// //           method: "GET",
// //           headers: { "Content-Type": "application/json" },
// //         });
// //         if (!res.ok) {
// //           const txt = await res.text();
// //           throw new Error(txt || `HTTP ${res.status}`);
// //         }

// //         const data = await res.json();
// //         setRawPayload(data);

// //         // normalize base array if response is wrapped
// //         let arr: any[] = [];
// //         if (Array.isArray(data)) arr = data;
// //         else if (Array.isArray(data.applicants)) arr = data.applicants;
// //         else if (Array.isArray(data.data)) arr = data.data;
// //         else if (Array.isArray(data.items)) arr = data.items;
// //         else {
// //           // try to detect arrays inside common nested properties
// //           const possible = [
// //             data.result && data.result.data,
// //             data.payload && data.payload.applicants,
// //             data.payload && data.payload.data,
// //             data.meta && data.meta.items,
// //           ];
// //           for (const p of possible) {
// //             if (Array.isArray(p)) {
// //               arr = p;
// //               break;
// //             }
// //           }
// //         }

// //         // if jobId present, filter by many candidate keys
// //         if (jobId) {
// //           const jobIdNum = Number(jobId);
// //           arr = arr.filter((appl: any) => {
// //             const candidates = [
// //               appl.application?.job_id,
// //               appl.job_id,
// //               appl.application?.job?.job_id,
// //               appl.job?.job_id,
// //               appl.application?.job_id,
// //               appl.jd_id,
// //               appl.job?.id,
// //               appl.position_id,
// //               appl.application?.job_ref,
// //             ];
// //             return candidates.some(
// //               (k) => k !== undefined && k !== null && Number(k) === jobIdNum
// //             );
// //           });
// //         }

// //         // normalize and set
// //         const normalized = arr.map((r: any) => normalizeApplicant(r));
// //         if (!cancelled) setBackendApplicants(normalized);
// //       } catch (err: any) {
// //         if (!cancelled)
// //           setError(err instanceof Error ? err.message : String(err));
// //         if (!cancelled) setBackendApplicants([]);
// //       } finally {
// //         if (!cancelled) setLoading(false);
// //       }
// //     })();

// //     return () => {
// //       cancelled = true;
// //     };
// //   }, [jobId]);

// //   // refresh uses the same ALL_APPLICANTS_URL approach and reapplies the job filter
// //   function refreshApplicants() {
// //     setCurrentPage(1);
// //     (async () => {
// //       setLoading(true);
// //       setError(null);
// //       try {
// //         const res = await fetch(ALL_APPLICANTS_URL, {
// //           method: "GET",
// //           headers: { "Content-Type": "application/json" },
// //         });
// //         if (!res.ok) {
// //           const txt = await res.text();
// //           throw new Error(txt || `HTTP ${res.status}`);
// //         }
// //         const data = await res.json();
// //         setRawPayload(data);

// //         let arr: any[] = [];
// //         if (Array.isArray(data)) arr = data;
// //         else if (Array.isArray(data.applicants)) arr = data.applicants;
// //         else if (Array.isArray(data.data)) arr = data.data;
// //         else if (Array.isArray(data.items)) arr = data.items;
// //         else {
// //           const possible = [
// //             data.result && data.result.data,
// //             data.payload && data.payload.applicants,
// //             data.payload && data.payload.data,
// //             data.meta && data.meta.items,
// //           ];
// //           for (const p of possible) {
// //             if (Array.isArray(p)) {
// //               arr = p;
// //               break;
// //             }
// //           }
// //         }

// //         if (jobId) {
// //           const jobIdNum = Number(jobId);
// //           arr = arr.filter((appl: any) => {
// //             const candidates = [
// //               appl.application?.job_id,
// //               appl.job_id,
// //               appl.application?.job?.job_id,
// //               appl.job?.job_id,
// //               appl.application?.job_id,
// //               appl.jd_id,
// //               appl.job?.id,
// //               appl.position_id,
// //               appl.application?.job_ref,
// //             ];
// //             return candidates.some(
// //               (k) => k !== undefined && k !== null && Number(k) === jobIdNum
// //             );
// //           });
// //         }

// //         const normalized = arr.map((r: any) => normalizeApplicant(r));
// //         setBackendApplicants(normalized);
// //       } catch (err: any) {
// //         setError(err instanceof Error ? err.message : String(err));
// //         setBackendApplicants([]);
// //       } finally {
// //         setLoading(false);
// //       }
// //     })();
// //   }

// //   const unique = useMemo(() => {
// //     const status = Array.from(
// //       new Set(
// //         backendApplicants
// //           .map((a) => (a.application_status || "").toString())
// //           .filter(Boolean)
// //       )
// //     ).sort();
// //     return { status };
// //   }, [backendApplicants]);

// //   // helpers for date comparisons (normalize times)
// //   function startOfDay(d: Date) {
// //     return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
// //   }
// //   function endOfDay(d: Date) {
// //     return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
// //   }

// //   // filter + search + single date + activity filter
// //   const filteredApplicants = useMemo(() => {
// //     const q = searchQuery.trim().toLowerCase();
// //     const date = appliedDate ? startOfDay(new Date(appliedDate)) : null;

// //     return backendApplicants.filter((a) => {
// //       // status filter
// //       if (
// //         filters.status &&
// //         String(a.application_status || "").toLowerCase() !==
// //           String(filters.status || "").toLowerCase()
// //       ) {
// //         return false;
// //       }

// //       // activity filter using result & application_status
// //       const resultKey = normalizeResultKey(a.result);
// //       const appStatus = (a.application_status || "").toString().toLowerCase();
// //       const isRejectedOrInactive =
// //         resultKey === "rejected" ||
// //         appStatus === "rejected" ||
// //         appStatus === "inactive";

// //       if (activityFilter === "active" && isRejectedOrInactive) {
// //         return false;
// //       }
// //       if (activityFilter === "inactive" && !isRejectedOrInactive) {
// //         return false;
// //       }

// //       // search query across a few fields (include normalized display name)
// //       if (q) {
// //         const fields = [
// //           (a.first_name || "").toString(),
// //           (a.last_name || "").toString(),
// //           (a.__displayName || "").toString(),
// //           (a.email || "").toString(),
// //           (a.applicant_id || "").toString(),
// //           (a.application_id || "").toString(),
// //         ];
// //         if (!fields.some((f) => f.toLowerCase().includes(q))) return false;
// //       }

// //       // single date filter (applied_date)
// //       if (date) {
// //         if (!a.applied_date) return false;
// //         const applied = new Date(a.applied_date);
// //         if (applied < date || applied > endOfDay(date)) return false;
// //       }

// //       return true;
// //     });
// //   }, [
// //     backendApplicants,
// //     searchQuery,
// //     filters.status,
// //     appliedDate,
// //     activityFilter,
// //   ]);

// //   const totalPages = Math.max(1, Math.ceil(filteredApplicants.length / pageSize));
// //   useEffect(() => {
// //     if (currentPage > totalPages) setCurrentPage(totalPages);
// //   }, [currentPage, totalPages]);

// //   const pageItems = useMemo(() => {
// //     const start = (currentPage - 1) * pageSize;
// //     return filteredApplicants.slice(start, start + pageSize);
// //   }, [filteredApplicants, currentPage]);

// //   const getJobTitle = () => {
// //     if (jobTitleFromState) return jobTitleFromState;
// //     if (jobId) return `Job #${jobId}`;
// //     return "All Applicants";
// //   };

// //   // open native date picker by clicking visible readout
// //   function openDatePicker() {
// //     nativeDateRef.current?.showPicker?.(); // modern browsers
// //     nativeDateRef.current?.focus();
// //     nativeDateRef.current?.click();
// //   }

// //   // ✅ confirm candidate handler
// //   async function confirmCandidate(applicant: Applicant) {
// //     const applicationId = applicant.application_id;
// //     const applicantId = applicant.applicant_id;

// //     if (!applicationId) {
// //       alert("Application ID not found for this applicant.");
// //       return;
// //     }

// //     const ok = window.confirm(
// //       `Confirm this candidate?\n\nApplication ID: ${applicationId}${
// //         applicantId ? `\nApplicant ID: ${applicantId}` : ""
// //       }`
// //     );
// //     if (!ok) return;

// //     try {
// //       setConfirmingId(Number(applicationId));

// //       const params = new URLSearchParams();
// //       params.append("application_id", String(applicationId));
// //       if (applicantId) params.append("applicant_id", String(applicantId));

// //       const res = await fetch(
// //         `${CONFIRMED_CANDIDATES_URL}?${params.toString()}`,
// //         {
// //           method: "POST",
// //           headers: { "Content-Type": "application/json" },
// //           body: JSON.stringify({
// //             application_id: applicationId,
// //             applicant_id: applicantId,
// //           }),
// //         }
// //       );

// //       if (!res.ok) {
// //         let msg = `Failed to confirm candidate (HTTP ${res.status})`;
// //         try {
// //           const data = await res.json();
// //           if (data?.detail) msg = data.detail;
// //         } catch {
// //           // ignore
// //         }
// //         alert(msg);
// //         return;
// //       }

// //       alert("Candidate confirmed successfully.");
// //     } catch (err: any) {
// //       alert(err?.message || "Failed to confirm candidate.");
// //     } finally {
// //       setConfirmingId(null);
// //     }
// //   }

// //   return (
// //     <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
// //       <div className="max-w-7xl mx-auto">
// //         {/* Header */}
// //         <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
// //           <div>
// //             {/* Back button when opened from JobList */}
// //             {jobId && (
// //               <button
// //                 onClick={() => navigate(-1)}
// //                 className="inline-flex items-center gap-1 text-md text-blue-600 dark:text-blue-400 mb-2 hover:underline"
// //               >
// //                 <span className="text-lg leading-none">←</span>
// //                 <span>Back</span>
// //               </button>
// //             )}

// //             <h1 className="text-2xl font-semibold">
// //               Applicants - {getJobTitle()}
// //             </h1>
// //             <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
// //               Manage and review applicants
// //             </p>
// //           </div>

// //           <div className="flex gap-3 items-center">
// //             {/* Offer Letter Button */}
           
// //             <button
// //               onClick={() => refreshApplicants()}
// //               className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm shadow-sm disabled:opacity-70"
// //               disabled={loading}
// //             >
// //               {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
// //               {loading ? "Refreshing..." : "Refresh"}
// //             </button>
// //           </div>
// //         </div>

// //         {/* Search + Filters */}
// //         <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-3 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
// //           {/* Left: search */}
// //           <div className="relative w-full sm:flex-1 max-w-xl">
// //             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
// //             <input
// //               value={searchQuery}
// //               onChange={(e) => {
// //                 setSearchQuery(e.target.value);
// //                 setCurrentPage(1);
// //               }}
// //               placeholder="Search applicants by name, email or id"
// //               className="w-full pl-9 pr-9 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
// //             />
// //             {searchQuery && (
// //               <button
// //                 className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
// //                 onClick={() => setSearchQuery("")}
// //               >
// //                 <X className="w-3 h-3 text-gray-500" />
// //               </button>
// //             )}
// //           </div>

// //           {/* Right: status + activity toggle + date */}
// //           <div className="flex items-center gap-3">
// //             <div className="w-44">
// //               <FilterDropdown
// //                 label="status"
// //                 options={unique.status}
// //                 value={filters.status}
// //                 onChange={(v) => {
// //                   setFilters((p) => ({ ...p, status: v }));
// //                   setCurrentPage(1);
// //                 }}
// //               />
// //             </div>

// //             {/* Activity toggle */}
// //             <div className="hidden md:flex items-center gap-1 text-[11px]">
// //               <span className="text-gray-500 dark:text-gray-400">Candidates:</span>
// //               <div className="inline-flex rounded-full bg-gray-100 dark:bg-gray-700 p-1">
// //                 <button
// //                   type="button"
// //                   onClick={() => {
// //                     setActivityFilter("all");
// //                     setCurrentPage(1);
// //                   }}
// //                   className={`px-2 py-1 rounded-full ${
// //                     activityFilter === "all"
// //                       ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
// //                       : "text-gray-600 dark:text-gray-300"
// //                   } text-[11px]`}
// //                 >
// //                   All
// //                 </button>
// //                 <button
// //                   type="button"
// //                   onClick={() => {
// //                     setActivityFilter("active");
// //                     setCurrentPage(1);
// //                   }}
// //                   className={`px-2 py-1 rounded-full ${
// //                     activityFilter === "active"
// //                       ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
// //                       : "text-gray-600 dark:text-gray-300"
// //                   } text-[11px]`}
// //                 >
// //                   Active
// //                 </button>
// //                 <button
// //                   type="button"
// //                   onClick={() => {
// //                     setActivityFilter("inactive");
// //                     setCurrentPage(1);
// //                   }}
// //                   className={`px-2 py-1 rounded-full ${
// //                     activityFilter === "inactive"
// //                       ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
// //                       : "text-gray-600 dark:text-gray-300"
// //                   } text-[11px]`}
// //                 >
// //                   Inactive
// //                 </button>
// //               </div>
// //             </div>

// //             {/* Date readout + hidden native date input */}
// //             <div className="flex items-center gap-2">
// //               <div
// //                 onClick={() => openDatePicker()}
// //                 className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 cursor-pointer min-w-[160px]"
// //                 aria-hidden
// //               >
// //                 <div className="text-xs text-gray-600 dark:text-gray-300 hidden sm:block">
// //                   Date
// //                 </div>
// //                 <div className="flex-1 text-sm text-gray-700 dark:text-gray-200">
// //                   {appliedDate ? formatDateDisplay(appliedDate) : "dd-mm-yyyy"}
// //                 </div>
// //                 <Calendar className="w-5 h-5 text-gray-400" />
// //               </div>

// //               <input
// //                 ref={nativeDateRef}
// //                 type="date"
// //                 value={appliedDate as string}
// //                 onChange={(e) => {
// //                   setAppliedDate(e.target.value || "");
// //                   setCurrentPage(1);
// //                 }}
// //                 className="sr-only"
// //                 aria-hidden
// //               />

// //               {appliedDate ? (
// //                 <button
// //                   onClick={() => {
// //                     setAppliedDate("");
// //                     setCurrentPage(1);
// //                   }}
// //                   title="Clear date"
// //                   className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
// //                 >
// //                   <X className="w-4 h-4 text-gray-500" />
// //                 </button>
// //               ) : null}
// //             </div>
// //           </div>
// //         </div>

// //         {/* Table card */}
// //         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
// //           <div className="overflow-x-auto">
// //             <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
// //               <thead className="bg-gray-50 dark:bg-gray-900">
// //                 <tr>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                     Applicant Name
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                     Contact
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                     Applied Date
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                     Status
// //                   </th>
// //                   {/* Result column header */}
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                     Result
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                     Scores
// //                   </th>
// //                   <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                     Actions
// //                   </th>
// //                 </tr>
// //               </thead>

// //               <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
// //                 {loading && (
// //                   <tr>
// //                     <td
// //                       colSpan={7}
// //                       className="px-6 py-10 text-center text-sm text-gray-600 dark:text-gray-300"
// //                     >
// //                       <div className="flex flex-col items-center justify-center gap-2">
// //                         <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
// //                         <span>Loading applicants...</span>
// //                       </div>
// //                     </td>
// //                   </tr>
// //                 )}

// //                 {!loading &&
// //                   pageItems.length > 0 &&
// //                   pageItems.map((a) => {
// //                     const name =
// //                       (a.__displayName && a.__displayName.toString().trim()) ||
// //                       getApplicantName(a);

// //                     const resultLabel = getResultLabel(a.result);
// //                     const resultClasses = getResultBadgeClasses(a.result);

// //                     return (
// //                       <tr
// //                         key={
// //                           a.application_id ??
// //                           `${a.applicant_id}_${Math.random()}`
// //                         }
// //                         className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
// //                       >
// //                         {/* Applicant Name */}
// //                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
// //                           <div className="font-semibold">{name}</div>
// //                         </td>

// //                         {/* Contact */}
// //                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
// //                           <div>{a.email || "N/A"}</div>
// //                           <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
// //                             {a.phone || "-"}
// //                           </div>
// //                         </td>

// //                         {/* Applied Date */}
// //                         <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
// //                           {formatDate(a.applied_date)}
// //                         </td>

// //                         {/* Application Status */}
// //                         <td className="px-6 py-4">
// //                           <span
// //                             className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
// //                               a.application_status === "applied"
// //                                 ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
// //                                 : a.application_status === "shortlisted"
// //                                 ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
// //                                 : a.application_status === "reject"
// //                                 ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
// //                                 : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
// //                             }`}
// //                           >
// //                             {a.application_status || "-"}
// //                           </span>
// //                         </td>

// //                         {/* Result */}
// //                         <td className="px-6 py-4">
// //                           <span
// //                             className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${resultClasses}`}
// //                           >
// //                             {resultLabel}
// //                           </span>
// //                         </td>

// //                         {/* Scores */}
// //                         <td className="px-6 py-4 text-xs">
// //                           <div className="space-y-1">
// //                             <div className="flex justify-between gap-2">
// //                               <span className="text-gray-500">JD Match:</span>
// //                               <span className="font-medium">
// //                                 {a.jd_matching_score ?? "0.00"}
// //                               </span>
// //                             </div>
// //                             <div className="flex justify-between gap-2">
// //                               <span className="text-gray-500">Skills:</span>
// //                               <span className="font-medium">
// //                                 {a.skills_matching_score ?? "0.00"}
// //                               </span>
// //                             </div>
// //                             <div className="flex justify-between gap-2">
// //                               <span className="text-gray-500">Resume:</span>
// //                               <span className="font-medium">
// //                                 {a.resume_overall_score ?? "0.00"}
// //                               </span>
// //                             </div>
// //                           </div>
// //                         </td>

// //                         {/* Actions */}
// //                         <td className="px-6 py-4 text-left">
// //                           <div className="flex items-center justify-center gap-3 flex-wrap">
// //                             <button
// //                               onClick={() => {
// //                                 const currentStage = determineCurrentStage(a);
// //                                 setSelectedApplicant({
// //                                   id: a.application_id,
// //                                   name,
// //                                   jobId: jobId ? Number(jobId) : undefined,
// //                                   currentStage,
// //                                   email: a.email,
// //                                 });
// //                                 setShowTimeline(true);
// //                               }}
// //                               className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-105 active:scale-95 inline-flex items-center gap-2"
// //                             >
// //                               <Calendar className="w-4 h-4 text-blue-600" />
// //                               <span className="text-xs">Schedule</span>
// //                             </button>

// //                             <button
// //                               type="button"
// //                               onClick={() => confirmCandidate(a)}
// //                               disabled={
// //                                 !a.application_id ||
// //                                 confirmingId === Number(a.application_id)
// //                               }
// //                               className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition hover:scale-105 active:scale-95 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
// //                               title={
// //                                 a.application_id
// //                                   ? "Confirm this candidate"
// //                                   : "Application ID missing"
// //                               }
// //                             >
// //                               <CheckCircle className="w-4 h-4" />
// //                               <span className="text-xs">
// //                                 {confirmingId === Number(a.application_id)
// //                                   ? "Confirming..."
// //                                   : "Confirm"}
// //                               </span>
// //                             </button>
// //                           </div>
// //                         </td>
// //                       </tr>
// //                     );
// //                   })}

// //                 {!loading && pageItems.length === 0 && (
// //                   <tr>
// //                     <td
// //                       colSpan={7}
// //                       className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
// //                     >
// //                       <div className="flex flex-col items-center gap-2">
// //                         <Search className="w-8 h-8 text-gray-300" />
// //                         <div className="text-sm font-medium">
// //                           No applicants found
// //                         </div>
// //                         <div className="text-xs">
// //                           Try adjusting your search, filters or date
// //                         </div>
// //                       </div>
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>

// //           {/* footer with pagination */}
// //           <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
// //             <div className="text-sm text-gray-700 dark:text-gray-300">
// //               Showing{" "}
// //               {filteredApplicants.length === 0
// //                 ? "0"
// //                 : `${(currentPage - 1) * pageSize + 1} to ${Math.min(
// //                     currentPage * pageSize,
// //                     filteredApplicants.length
// //                   )}`}{" "}
// //               of {filteredApplicants.length} applicants
// //             </div>

// //             <div className="mt-3 sm:mt-0 flex items-center gap-1">
// //               <button
// //                 onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
// //                 disabled={currentPage === 1}
// //                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// //               >
// //                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
// //                   <path
// //                     d="M15 18l-6-6 6-6"
// //                     stroke="currentColor"
// //                     strokeWidth="2"
// //                     strokeLinecap="round"
// //                     strokeLinejoin="round"
// //                   />
// //                 </svg>
// //               </button>

// //               {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
// //                 let page = i + 1;
// //                 if (totalPages > 5 && currentPage > 3) {
// //                   page = currentPage - 3 + i;
// //                   if (page > totalPages) page = totalPages;
// //                 }
// //                 if (page < 1) page = 1;
// //                 return page <= totalPages ? (
// //                   <button
// //                     key={page}
// //                     onClick={() => setCurrentPage(page)}
// //                     className={`px-3 py-1.5 rounded text-sm font-medium transition ${
// //                       currentPage === page
// //                         ? "bg-blue-600 text-white"
// //                         : "hover:bg-gray-200 dark:hover:bg-gray-700"
// //                     }`}
// //                   >
// //                     {page}
// //                   </button>
// //                 ) : null;
// //               }).filter(Boolean)}

// //               <button
// //                 onClick={() =>
// //                   setCurrentPage((p) => Math.min(totalPages, p + 1))
// //                 }
// //                 disabled={currentPage === totalPages}
// //                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// //               >
// //                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
// //                   <path
// //                     d="M9 18l6-6-6-6"
// //                     stroke="currentColor"
// //                     strokeWidth="2"
// //                     strokeLinecap="round"
// //                     strokeLinejoin="round"
// //                   />
// //                 </svg>
// //               </button>
// //             </div>
// //           </div>
// //         </div>

// //         {/* Debug payload if no applicants returned */}
// //         {!loading && !error && backendApplicants.length === 0 && rawPayload && (
// //           <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900 rounded-lg text-xs">
// //             <div className="font-medium mb-1">
// //               Debug: Backend returned no applicants
// //             </div>
// //             <pre className="max-h-32 overflow-auto whitespace-pre-wrap">
// //               {JSON.stringify(rawPayload, null, 2)}
// //             </pre>
// //           </div>
// //         )}

// //         {error && (
// //           <div className="text-center py-12 text-red-600 dark:text-red-400">
// //             <XCircle className="w-10 h-10 mx-auto mb-3" />
// //             <div className="text-sm font-medium">Error loading applicants</div>
// //             <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">
// //               {error}
// //             </div>
// //           </div>
// //         )}
// //       </div>

// //       {showTimeline && selectedApplicant && (
// //         <ScheduleTimeline
// //           applicantId={selectedApplicant.id}
// //           applicantName={selectedApplicant.name}
// //           applicantEmail={selectedApplicant.email}
// //           jobId={selectedApplicant.jobId}
// //           currentStage={selectedApplicant.currentStage}
// //           open={showTimeline}
// //           onClose={() => {
// //             setShowTimeline(false);
// //             setSelectedApplicant(null);
// //           }}
// //           refreshCallback={refreshApplicants}
// //         />
// //       )}
// //     </div>
// //   );
// // }
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import ReactDOM from "react-dom";
// import { useNavigate, useParams, useLocation } from "react-router-dom";
// import { Search, X, Calendar, XCircle, Loader2, CheckCircle } from "lucide-react";
// import ScheduleTimeline from "./ScheduleTimeline";
// import Swal from "sweetalert2";
// import "sweetalert2/dist/sweetalert2.min.css";

// type Applicant = Record<string, any>;

// const ALL_APPLICANTS_URL =
//   "https://smarthire-api.azurewebsites.net/api/v1/applicants/applicants/"; // endpoint that returns all applicants

// // ✅ Confirmed candidates endpoint (update URL if needed)
// const CONFIRMED_CANDIDATES_URL =
//   "https://smarthire-api.azurewebsites.net/api/v1/confirmed-candidates/";

// /* ------------------------------- Helpers ----------------------------------- */

// const formatDate = (iso?: string) => {
//   if (!iso) return "-";
//   try {
//     return new Date(iso).toLocaleDateString("en-US", {
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     });
//   } catch {
//     return iso;
//   }
// };

// // format to dd-mm-yyyy for display readout
// const formatDateDisplay = (iso?: string) => {
//   if (!iso) return "";
//   try {
//     const d = new Date(iso);
//     const dd = String(d.getDate()).padStart(2, "0");
//     const mm = String(d.getMonth() + 1).padStart(2, "0");
//     const yyyy = d.getFullYear();
//     return `${dd}-${mm}-${yyyy}`;
//   } catch {
//     return iso;
//   }
// };

// /** Determine interview / screening stage for display */
// function determineCurrentStage(applicant: any): "Screening" | "L1" | "L2" | "L3" {
//   const status = applicant.application_status?.toLowerCase();
//   const interviewStage = applicant.interview_stage?.toLowerCase();

//   if (interviewStage?.includes("l1")) return "L1";
//   if (interviewStage?.includes("l2")) return "L2";
//   if (interviewStage?.includes("l3")) return "L3";

//   if (status?.includes("screening") || status === "applied") return "Screening";
//   if (status?.includes("l1") || status === "shortlisted") return "L1";
//   if (status?.includes("l2")) return "L2";
//   if (status?.includes("l3") || status === "interview") return "L3";

//   return "Screening";
// }

// function getStageStatusDisplay(applicant: any) {
//   const currentStage = determineCurrentStage(applicant);
//   const status = applicant.application_status?.toLowerCase();
//   const interviewStatus = applicant.interview_status?.toLowerCase();

//   if (interviewStatus === "completed" && currentStage === "L3") {
//     return {
//       text: "L3 Completed",
//       color:
//         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
//     };
//   }
//   if (interviewStatus === "completed" && currentStage === "L2") {
//     return {
//       text: "L2 Completed",
//       color:
//         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
//     };
//   }
//   if (interviewStatus === "completed" && currentStage === "L1") {
//     return {
//       text: "L1 Completed",
//       color:
//         "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
//     };
//   }
//   if (interviewStatus === "scheduled") {
//     return {
//       text: `${currentStage} Scheduled`,
//       color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
//     };
//   }
//   if (status === "screening" || currentStage === "Screening") {
//     return {
//       text: "Screening",
//       color: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
//     };
//   }
//   return {
//     text: currentStage,
//     color:
//       "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
//   };
// }

// /* --------------------------- Name normalization ---------------------------- */

// function getApplicantName(a: any): string {
//   if (!a) return "Unknown Applicant";

//   const first = (a.first_name || a.firstname || a.given_name || "")
//     .toString()
//     .trim();
//   const last = (a.last_name || a.lastname || a.surname || "")
//     .toString()
//     .trim();
//   if (first || last) {
//     return `${first} ${last}`.trim();
//   }

//   const candidates = [
//     a.name,
//     a.full_name,
//     a.fullName,
//     a.applicant_name,
//     a.display_name,
//     a.username,
//     a.user?.name,
//     a.profile?.name,
//   ];
//   for (const c of candidates) {
//     if (typeof c === "string" && c.trim()) return c.trim();
//   }

//   if (typeof a.email === "string" && a.email.includes("@")) {
//     const local = a.email.split("@")[0];
//     if (local) return local;
//   }

//   return "Unknown Applicant";
// }

// function normalizeApplicant(raw: any): Applicant {
//   if (!raw) return raw;
//   const display = getApplicantName(raw);
//   const parts = display.split(" ").filter(Boolean);
//   const first =
//     raw.first_name ??
//     raw.firstname ??
//     (parts.length ? parts.slice(0, -1).join(" ") || parts[0] : "");
//   const last =
//     raw.last_name ??
//     raw.lastname ??
//     (parts.length > 1 ? parts[parts.length - 1] : "");
//   return {
//     ...raw,
//     first_name: first ?? "",
//     last_name: last ?? "",
//     __displayName: display,
//   };
// }

// /* ----------------------------- Portal + FilterDropdown ---------------------- */

// function Portal({ children }: { children: React.ReactNode }) {
//   const ref = useRef<HTMLDivElement | null>(null);
//   if (!ref.current) ref.current = document.createElement("div");
//   useEffect(() => {
//     const node = ref.current!;
//     document.body.appendChild(node);
//     return () => {
//       node.parentElement?.removeChild(node);
//     };
//   }, []);
//   return ReactDOM.createPortal(children, ref.current!);
// }

// function ChevronDownIcon({ open }: { open: boolean }) {
//   return (
//     <svg
//       className={`w-3 h-3 flex-shrink-0 transition-transform ${
//         open ? "rotate-180" : ""
//       }`}
//       viewBox="0 0 16 16"
//       fill="none"
//     >
//       <path
//         d="M4 6l4 4 4-4"
//         stroke="currentColor"
//         strokeWidth="1.2"
//         strokeLinecap="round"
//         strokeLinejoin="round"
//       />
//     </svg>
//   );
// }

// function FilterDropdown({
//   label,
//   options,
//   value,
//   onChange,
// }: {
//   label: string;
//   options: string[];
//   value?: string;
//   onChange: (v: string) => void;
// }) {
//   const [open, setOpen] = useState(false);
//   const buttonRef = useRef<HTMLButtonElement | null>(null);

//   useEffect(() => {
//     if (!open) return;
//     const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
//     window.addEventListener("keydown", onKey);
//     return () => window.removeEventListener("keydown", onKey);
//   }, [open]);

//   const sorted = useMemo(() => [...options].sort(), [options]);

//   const getDefaultText = () => {
//     switch (label) {
//       case "status":
//         return "All statuses";
//       case "employment type":
//         return "All types";
//       default:
//         return `All ${label}s`;
//     }
//   };

//   return (
//     <div className="relative">
//       <button
//         ref={buttonRef}
//         onClick={() => setOpen((s) => !s)}
//         className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
//       >
//         <span className="truncate">{value || getDefaultText()}</span>
//         <ChevronDownIcon open={open} />
//       </button>
//       {open && (
//         <Portal>
//           <div
//             style={{
//               position: "fixed",
//               top: buttonRef.current
//                 ? buttonRef.current.getBoundingClientRect().bottom + 4
//                 : 100,
//               left: buttonRef.current
//                 ? Math.max(8, buttonRef.current.getBoundingClientRect().left)
//                 : 40,
//               zIndex: 9999,
//               width: buttonRef.current ? buttonRef.current.offsetWidth : 200,
//             }}
//             className="rounded-lg shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
//           >
//             <div className="p-1 max-h-48 overflow-auto">
//               <button
//                 className="w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
//                 onClick={() => {
//                   onChange("");
//                   setOpen(false);
//                 }}
//               >
//                 {getDefaultText()}
//               </button>
//               {sorted.map((opt) => (
//                 <button
//                   key={opt}
//                   onClick={() => {
//                     onChange(opt);
//                     setOpen(false);
//                   }}
//                   className={`w-full text-left px-2 py-1.5 text-xs rounded-md transition-colors ${
//                     value === opt
//                       ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
//                       : "hover:bg-gray-100 dark:hover:bg-gray-700"
//                   }`}
//                 >
//                   {opt}
//                 </button>
//               ))}
//             </div>
//           </div>
//         </Portal>
//       )}
//     </div>
//   );
// }

// /* ----------------------------- Result helpers --------------------------- */

// type ResultKey = "selected" | "rejected" | "on-hold" | "in-progress";

// function normalizeResultKey(resultRaw: any): ResultKey {
//   const value = (resultRaw || "").toString().toLowerCase().trim();

//   if (value === "selected" || value === "yes" || value === "strong_yes") {
//     return "selected";
//   }
//   if (value === "reject" || value === "no") {
//     return "rejected";
//   }
//   if (
//     value === "hold" ||
//     value === "on-hold" ||
//     value === "onhold" ||
//     value === "maybe"
//   ) {
//     return "on-hold";
//   }
//   // default
//   return "in-progress";
// }

// function getResultLabel(resultRaw: any): string {
//   const key = normalizeResultKey(resultRaw);
//   switch (key) {
//     case "selected":
//       return "Selected";
//     case "rejected":
//       return "Rejected";
//     case "on-hold":
//       return "On-hold";
//     case "in-progress":
//     default:
//       return "In-progress";
//   }
// }

// // small helper to style result badge
// function getResultBadgeClasses(resultRaw: any): string {
//   const key = normalizeResultKey(resultRaw);

//   if (key === "selected") {
//     return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
//   }
//   if (key === "rejected") {
//     return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
//   }
//   if (key === "on-hold") {
//     return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
//   }
//   // in-progress
//   return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
// }

// /* ----------------------------- Applicants Page --------------------------- */

// type ActivityFilter = "all" | "active" | "inactive";

// export default function Applicants() {
//   const params = useParams<{ jobId?: string }>();
//   const navigate = useNavigate();
//   const location = useLocation();

//   // jobId may come from URL OR from navigation state
//   const jobIdFromRoute = params.jobId;
//   const jobIdFromState = (location.state as any)?.jobId as
//     | string
//     | number
//     | undefined;
//   const jobTitleFromState = (location.state as any)?.jobTitle as
//     | string
//     | undefined;

//   const effectiveJobId =
//     jobIdFromRoute ??
//     (jobIdFromState !== undefined ? String(jobIdFromState) : undefined);

//   const [backendApplicants, setBackendApplicants] = useState<Applicant[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // filters / search / single date
//   const [searchQuery, setSearchQuery] = useState("");
//   const [filters, setFilters] = useState({ status: "" });
//   const [appliedDate, setAppliedDate] = useState<string | "">("");

//   // NEW: active / inactive toggle
//   const [activityFilter, setActivityFilter] =
//     useState<ActivityFilter>("all");

//   // schedule modal
//   const [showTimeline, setShowTimeline] = useState(false);
//   const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);

//   // pagination: 10 per page as requested
//   const [currentPage, setCurrentPage] = useState(1);
//   const pageSize = 10;
//   const [rawPayload, setRawPayload] = useState<any>(null);

//   // ref for hidden native date input
//   const nativeDateRef = useRef<HTMLInputElement | null>(null);

//   // ✅ confirm button loading state
//   const [confirmingId, setConfirmingId] = useState<number | null>(null);

//   // ------------------------- Fetch Applicants -------------------------
//   async function fetchApplicants(applyJobFilter: boolean) {
//     setLoading(true);
//     setError(null);
//     if (applyJobFilter) setCurrentPage(1);
//     setRawPayload(null);

//     try {
//       const res = await fetch(ALL_APPLICANTS_URL, {
//         method: "GET",
//         headers: { "Content-Type": "application/json" },
//       });
//       if (!res.ok) {
//         const txt = await res.text();
//         throw new Error(txt || `HTTP ${res.status}`);
//       }

//       const data = await res.json();
//       setRawPayload(data);

//       let arr: any[] = [];
//       if (Array.isArray(data)) arr = data;
//       else if (Array.isArray(data.applicants)) arr = data.applicants;
//       else if (Array.isArray(data.data)) arr = data.data;
//       else if (Array.isArray(data.items)) arr = data.items;
//       else {
//         const possible = [
//           data.result && data.result.data,
//           data.payload && data.payload.applicants,
//           data.payload && data.payload.data,
//           data.meta && data.meta.items,
//         ];
//         for (const p of possible) {
//           if (Array.isArray(p)) {
//             arr = p;
//             break;
//           }
//         }
//       }

//       // if jobId present, filter by many candidate keys
//       if (effectiveJobId) {
//         const jobIdNum = Number(effectiveJobId);
//         arr = arr.filter((appl: any) => {
//           const candidates = [
//             appl.application?.job_id,
//             appl.job_id,
//             appl.application?.job?.job_id,
//             appl.job?.job_id,
//             appl.application?.job_id,
//             appl.jd_id,
//             appl.job?.id,
//             appl.position_id,
//             appl.application?.job_ref,
//           ];
//           return candidates.some(
//             (k) => k !== undefined && k !== null && Number(k) === jobIdNum
//           );
//         });
//       }

//       const normalized = arr.map((r: any) => normalizeApplicant(r));
//       setBackendApplicants(normalized);
//     } catch (err: any) {
//       setError(err instanceof Error ? err.message : String(err));
//       setBackendApplicants([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   // initial load
//   useEffect(() => {
//     fetchApplicants(true);
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [effectiveJobId]);

//   // refresh uses the same fetch but doesn't change jobId
//   function refreshApplicants() {
//     fetchApplicants(false);
//   }

//   const unique = useMemo(() => {
//     const status = Array.from(
//       new Set(
//         backendApplicants
//           .map((a) => (a.application_status || "").toString())
//           .filter(Boolean)
//       )
//     ).sort();
//     return { status };
//   }, [backendApplicants]);

//   // helpers for date comparisons (normalize times)
//   function startOfDay(d: Date) {
//     return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
//   }
//   function endOfDay(d: Date) {
//     return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
//   }

//   // filter + search + single date + activity filter
//   const filteredApplicants = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     const date = appliedDate ? startOfDay(new Date(appliedDate)) : null;

//     return backendApplicants.filter((a) => {
//       // status filter
//       if (
//         filters.status &&
//         String(a.application_status || "").toLowerCase() !==
//           String(filters.status || "").toLowerCase()
//       ) {
//         return false;
//       }

//       // activity filter using result & application_status
//       const resultKey = normalizeResultKey(a.result);
//       const appStatus = (a.application_status || "").toString().toLowerCase();
//       const isRejectedOrInactive =
//         resultKey === "rejected" ||
//         appStatus === "rejected" ||
//         appStatus === "inactive";

//       if (activityFilter === "active" && isRejectedOrInactive) {
//         return false;
//       }
//       if (activityFilter === "inactive" && !isRejectedOrInactive) {
//         return false;
//       }

//       // search query across a few fields (include normalized display name)
//       if (q) {
//         const fields = [
//           (a.first_name || "").toString(),
//           (a.last_name || "").toString(),
//           (a.__displayName || "").toString(),
//           (a.email || "").toString(),
//           (a.applicant_id || "").toString(),
//           (a.application_id || "").toString(),
//         ];
//         if (!fields.some((f) => f.toLowerCase().includes(q))) return false;
//       }

//       // single date filter (applied_date)
//       if (date) {
//         if (!a.applied_date) return false;
//         const applied = new Date(a.applied_date);
//         if (applied < date || applied > endOfDay(date)) return false;
//       }

//       return true;
//     });
//   }, [
//     backendApplicants,
//     searchQuery,
//     filters.status,
//     appliedDate,
//     activityFilter,
//   ]);

//   const totalPages = Math.max(1, Math.ceil(filteredApplicants.length / pageSize));
//   useEffect(() => {
//     if (currentPage > totalPages) setCurrentPage(totalPages);
//   }, [currentPage, totalPages]);

//   const pageItems = useMemo(() => {
//     const start = (currentPage - 1) * pageSize;
//     return filteredApplicants.slice(start, start + pageSize);
//   }, [filteredApplicants, currentPage]);

//   const getJobTitle = () => {
//     if (jobTitleFromState) return jobTitleFromState;
//     if (effectiveJobId) return `Job #${effectiveJobId}`;
//     return "All Applicants";
//   };

//   // open native date picker by clicking visible readout
//   function openDatePicker() {
//     nativeDateRef.current?.showPicker?.(); // modern browsers
//     nativeDateRef.current?.focus();
//     nativeDateRef.current?.click();
//   }

//   // ✅ confirm candidate handler with Swal and proper error handling
//   async function confirmCandidate(applicant: Applicant) {
//     const applicationId = applicant.application_id;
//     const applicantId = applicant.applicant_id;

//     if (!applicationId) {
//       await Swal.fire({
//         icon: "warning",
//         title: "Application ID not found",
//         text: "Application ID not found for this applicant.",
//       });
//       return;
//     }

//     const name = getApplicantName(applicant);

//     const confirmRes = await Swal.fire({
//       title: "Confirm this candidate?",
//       html: `<div style="text-align:left;font-size:13px">
//               <div><b>Name:</b> ${name}</div>
//               <div><b>Application ID:</b> ${applicationId}</div>
//               ${
//                 applicantId
//                   ? `<div><b>Applicant ID:</b> ${applicantId}</div>`
//                   : ""
//               }
//             </div>`,
//     icon: "question",
//       showCancelButton: true,
//       confirmButtonText: "Yes, confirm",
//       cancelButtonText: "Cancel",
//       confirmButtonColor: "#059669",
//     });

//     if (!confirmRes.isConfirmed) return;

//     try {
//       setConfirmingId(Number(applicationId));

//       const params = new URLSearchParams();
//       params.append("application_id", String(applicationId));
//       if (applicantId) params.append("applicant_id", String(applicantId));

//       const res = await fetch(
//         `${CONFIRMED_CANDIDATES_URL}?${params.toString()}`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({
//             application_id: applicationId,
//             applicant_id: applicantId,
//           }),
//         }
//       );

//       if (!res.ok) {
//         let msg = `Failed to confirm candidate (HTTP ${res.status})`;
//         try {
//           const data = await res.json();
//           if (data?.detail) msg = data.detail;
//         } catch {
//           // ignore JSON parse error
//         }

//         await Swal.fire({
//           icon: "error",
//           title: "Confirmation failed",
//           text: msg,
//         });
//         return;
//       }

//       await Swal.fire({
//         icon: "success",
//         title: "Candidate confirmed",
//         text: "The candidate was confirmed successfully.",
//         confirmButtonColor: "#059669",
//       });

//       // Refresh list after successful confirmation
//       refreshApplicants();
//     } catch (err: any) {
//       await Swal.fire({
//         icon: "error",
//         title: "Unexpected error",
//         text: err?.message || "Failed to confirm candidate.",
//       });
//     } finally {
//       setConfirmingId(null);
//     }
//   }

//   return (
//     <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
//       <div className="max-w-7xl mx-auto">
//         {/* Header */}
//         <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
//           <div>
//             {/* Back button when opened from JobList */}
//             {effectiveJobId && (
//               <button
//                 onClick={() => navigate(-1)}
//                 className="inline-flex items-center gap-1 text-md text-blue-600 dark:text-blue-400 mb-2 hover:underline"
//               >
//                 <span className="text-lg leading-none">←</span>
//                 <span>Back</span>
//               </button>
//             )}

//             <h1 className="text-2xl font-semibold">
//               Applicants - {getJobTitle()}
//             </h1>
//             <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
//               Manage and review applicants
//             </p>
//           </div>

//           <div className="flex gap-3 items-center">
//             <button
//               onClick={() => refreshApplicants()}
//               className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm shadow-sm disabled:opacity-70"
//               disabled={loading}
//             >
//               {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
//               {loading ? "Refreshing..." : "Refresh"}
//             </button>
//           </div>
//         </div>

//         {/* Search + Filters */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-3 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
//           {/* Left: search */}
//           <div className="relative w-full sm:flex-1 max-w-xl">
//             <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//             <input
//               value={searchQuery}
//               onChange={(e) => {
//                 setSearchQuery(e.target.value);
//                 setCurrentPage(1);
//               }}
//               placeholder="Search applicants by name, email or id"
//               className="w-full pl-9 pr-9 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
//             />
//             {searchQuery && (
//               <button
//                 className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
//                 onClick={() => setSearchQuery("")}
//               >
//                 <X className="w-3 h-3 text-gray-500" />
//               </button>
//             )}
//           </div>

//           {/* Right: status + activity toggle + date */}
//           <div className="flex items-center gap-3">
//             <div className="w-44">
//               <FilterDropdown
//                 label="status"
//                 options={unique.status}
//                 value={filters.status}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, status: v }));
//                   setCurrentPage(1);
//                 }}
//               />
//             </div>

//             {/* Activity toggle */}
//             <div className="hidden md:flex items-center gap-1 text-[11px]">
//               <span className="text-gray-500 dark:text-gray-400">Candidates:</span>
//               <div className="inline-flex rounded-full bg-gray-100 dark:bg-gray-700 p-1">
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setActivityFilter("all");
//                     setCurrentPage(1);
//                   }}
//                   className={`px-2 py-1 rounded-full ${
//                     activityFilter === "all"
//                       ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
//                       : "text-gray-600 dark:text-gray-300"
//                   } text-[11px]`}
//                 >
//                   All
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setActivityFilter("active");
//                     setCurrentPage(1);
//                   }}
//                   className={`px-2 py-1 rounded-full ${
//                     activityFilter === "active"
//                       ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
//                       : "text-gray-600 dark:text-gray-300"
//                   } text-[11px]`}
//                 >
//                   Active
//                 </button>
//                 <button
//                   type="button"
//                   onClick={() => {
//                     setActivityFilter("inactive");
//                     setCurrentPage(1);
//                   }}
//                   className={`px-2 py-1 rounded-full ${
//                     activityFilter === "inactive"
//                       ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
//                       : "text-gray-600 dark:text-gray-300"
//                   } text-[11px]`}
//                 >
//                   Inactive
//                 </button>
//               </div>
//             </div>

//             {/* Date readout + hidden native date input */}
//             <div className="flex items-center gap-2">
//               <div
//                 onClick={() => openDatePicker()}
//                 className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 cursor-pointer min-w-[160px]"
//                 aria-hidden
//               >
//                 <div className="text-xs text-gray-600 dark:text-gray-300 hidden sm:block">
//                   Date
//                 </div>
//                 <div className="flex-1 text-sm text-gray-700 dark:text-gray-200">
//                   {appliedDate ? formatDateDisplay(appliedDate) : "dd-mm-yyyy"}
//                 </div>
//                 <Calendar className="w-5 h-5 text-gray-400" />
//               </div>

//               <input
//                 ref={nativeDateRef}
//                 type="date"
//                 value={appliedDate as string}
//                 onChange={(e) => {
//                   setAppliedDate(e.target.value || "");
//                   setCurrentPage(1);
//                 }}
//                 className="sr-only"
//                 aria-hidden
//               />

//               {appliedDate ? (
//                 <button
//                   onClick={() => {
//                     setAppliedDate("");
//                     setCurrentPage(1);
//                   }}
//                   title="Clear date"
//                   className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
//                 >
//                   <X className="w-4 h-4 text-gray-500" />
//                 </button>
//               ) : null}
//             </div>
//           </div>
//         </div>

//         {/* Table card */}
//         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
//               <thead className="bg-gray-50 dark:bg-gray-900">
//                 <tr>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                     Applicant Name
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                     Contact
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                     Applied Date
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                     Status
//                   </th>
//                   {/* Result column header */}
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                     Result
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                     Scores
//                   </th>
//                   <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
//                 {loading && (
//                   <tr>
//                     <td
//                       colSpan={7}
//                       className="px-6 py-10 text-center text-sm text-gray-600 dark:text-gray-300"
//                     >
//                       <div className="flex flex-col items-center justify-center gap-2">
//                         <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
//                         <span>Loading applicants...</span>
//                       </div>
//                     </td>
//                   </tr>
//                 )}

//                 {!loading &&
//                   pageItems.length > 0 &&
//                   pageItems.map((a) => {
//                     const name =
//                       (a.__displayName && a.__displayName.toString().trim()) ||
//                       getApplicantName(a);

//                     const resultLabel = getResultLabel(a.result);
//                     const resultClasses = getResultBadgeClasses(a.result);

//                     return (
//                       <tr
//                         key={
//                           a.application_id ??
//                           `${a.applicant_id}_${Math.random()}`
//                         }
//                         className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
//                       >
//                         {/* Applicant Name */}
//                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
//                           <div className="font-semibold">{name}</div>
//                         </td>

//                         {/* Contact */}
//                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
//                           <div>{a.email || "N/A"}</div>
//                           <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
//                             {a.phone || "-"}
//                           </div>
//                         </td>

//                         {/* Applied Date */}
//                         <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
//                           {formatDate(a.applied_date)}
//                         </td>

//                         {/* Application Status */}
//                         <td className="px-6 py-4">
//                           <span
//                             className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                               a.application_status === "applied"
//                                 ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
//                                 : a.application_status === "shortlisted"
//                                 ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
//                                 : a.application_status === "reject"
//                                 ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
//                                 : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
//                             }`}
//                           >
//                             {a.application_status || "-"}
//                           </span>
//                         </td>

//                         {/* Result */}
//                         <td className="px-6 py-4">
//                           <span
//                             className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${resultClasses}`}
//                           >
//                             {resultLabel}
//                           </span>
//                         </td>

//                         {/* Scores */}
//                         <td className="px-6 py-4 text-xs">
//                           <div className="space-y-1">
//                             <div className="flex justify-between gap-2">
//                               <span className="text-gray-500">JD Match:</span>
//                               <span className="font-medium">
//                                 {a.jd_matching_score ?? "0.00"}
//                               </span>
//                             </div>
//                             <div className="flex justify-between gap-2">
//                               <span className="text-gray-500">Skills:</span>
//                               <span className="font-medium">
//                                 {a.skills_matching_score ?? "0.00"}
//                               </span>
//                             </div>
//                             <div className="flex justify-between gap-2">
//                               <span className="text-gray-500">Resume:</span>
//                               <span className="font-medium">
//                                 {a.resume_overall_score ?? "0.00"}
//                               </span>
//                             </div>
//                           </div>
//                         </td>

//                         {/* Actions */}
//                         <td className="px-6 py-4 text-left">
//                           <div className="flex items-center justify-center gap-3 flex-wrap">
//                             <button
//                               onClick={() => {
//                                 const currentStage = determineCurrentStage(a);
//                                 setSelectedApplicant({
//                                   id: a.application_id,
//                                   name,
//                                   jobId: effectiveJobId
//                                     ? Number(effectiveJobId)
//                                     : undefined,
//                                   currentStage,
//                                   email: a.email,
//                                 });
//                                 setShowTimeline(true);
//                               }}
//                               className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-105 active:scale-95 inline-flex items-center gap-2"
//                             >
//                               <Calendar className="w-4 h-4 text-blue-600" />
//                               <span className="text-xs">Schedule</span>
//                             </button>

//                             <button
//                               type="button"
//                               onClick={() => confirmCandidate(a)}
//                               disabled={
//                                 !a.application_id ||
//                                 confirmingId === Number(a.application_id)
//                               }
//                               className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition hover:scale-105 active:scale-95 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
//                               title={
//                                 a.application_id
//                                   ? "Confirm this candidate"
//                                   : "Application ID missing"
//                               }
//                             >
//                               <CheckCircle className="w-4 h-4" />
//                               <span className="text-xs">
//                                 {confirmingId === Number(a.application_id)
//                                   ? "Confirming..."
//                                   : "Confirm"}
//                               </span>
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     );
//                   })}

//                 {!loading && pageItems.length === 0 && (
//                   <tr>
//                     <td
//                       colSpan={7}
//                       className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
//                     >
//                       <div className="flex flex-col items-center gap-2">
//                         <Search className="w-8 h-8 text-gray-300" />
//                         <div className="text-sm font-medium">
//                           No applicants found
//                         </div>
//                         <div className="text-xs">
//                           {effectiveJobId
//                             ? "There are no applicants for this job yet."
//                             : "Try adjusting your search, filters or date."}
//                         </div>
//                       </div>
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* footer with pagination */}
//           <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
//             <div className="text-sm text-gray-700 dark:text-gray-300">
//               Showing{" "}
//               {filteredApplicants.length === 0
//                 ? "0"
//                 : `${(currentPage - 1) * pageSize + 1} to ${Math.min(
//                     currentPage * pageSize,
//                     filteredApplicants.length
//                   )}`}{" "}
//               of {filteredApplicants.length} applicants
//             </div>

//             <div className="mt-3 sm:mt-0 flex items-center gap-1">
//               <button
//                 onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                 disabled={currentPage === 1}
//                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
//                   <path
//                     d="M15 18l-6-6 6-6"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   />
//                 </svg>
//               </button>

//               {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                 let page = i + 1;
//                 if (totalPages > 5 && currentPage > 3) {
//                   page = currentPage - 3 + i;
//                   if (page > totalPages) page = totalPages;
//                 }
//                 if (page < 1) page = 1;
//                 return page <= totalPages ? (
//                   <button
//                     key={page}
//                     onClick={() => setCurrentPage(page)}
//                     className={`px-3 py-1.5 rounded text-sm font-medium transition ${
//                       currentPage === page
//                         ? "bg-blue-600 text-white"
//                         : "hover:bg-gray-200 dark:hover:bg-gray-700"
//                     }`}
//                   >
//                     {page}
//                   </button>
//                 ) : null;
//               }).filter(Boolean)}

//               <button
//                 onClick={() =>
//                   setCurrentPage((p) => Math.min(totalPages, p + 1))
//                 }
//                 disabled={currentPage === totalPages}
//                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
//                   <path
//                     d="M9 18l6-6-6-6"
//                     stroke="currentColor"
//                     strokeWidth="2"
//                     strokeLinecap="round"
//                     strokeLinejoin="round"
//                   />
//                 </svg>
//               </button>
//             </div>
//           </div>
//         </div>

//         {/* Debug payload if no applicants returned at all */}
//         {!loading && !error && backendApplicants.length === 0 && rawPayload && (
//           <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900 rounded-lg text-xs">
//             <div className="font-medium mb-1">
//               Debug: Backend returned no applicants for this request
//             </div>
//             <pre className="max-h-32 overflow-auto whitespace-pre-wrap">
//               {JSON.stringify(rawPayload, null, 2)}
//             </pre>
//           </div>
//         )}

//         {error && (
//           <div className="text-center py-12 text-red-600 dark:text-red-400">
//             <XCircle className="w-10 h-10 mx-auto mb-3" />
//             <div className="text-sm font-medium">Error loading applicants</div>
//             <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">
//               {error}
//             </div>
//           </div>
//         )}
//       </div>

//       {showTimeline && selectedApplicant && (
//         <ScheduleTimeline
//           applicantId={selectedApplicant.id}
//           applicantName={selectedApplicant.name}
//           applicantEmail={selectedApplicant.email}
//           jobId={selectedApplicant.jobId}
//           currentStage={selectedApplicant.currentStage}
//           open={showTimeline}
//           onClose={() => {
//             setShowTimeline(false);
//             setSelectedApplicant(null);
//           }}
//           refreshCallback={refreshApplicants}
//         />
//       )}
//     </div>
//   );
// }
import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { Search, X, Calendar, XCircle, Loader2, CheckCircle } from "lucide-react";
import ScheduleTimeline from "./ScheduleTimeline";
import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

type Applicant = Record<string, any>;

const ALL_APPLICANTS_URL =
  "https://smarthire-api.azurewebsites.net/api/v1/applicants/applicants/";

// ✅ Confirmed candidates endpoint
const CONFIRMED_CANDIDATES_URL =
  "https://smarthire-api.azurewebsites.net/api/v1/confirmed-candidates/";

/* ------------------------------- Helpers ----------------------------------- */

const formatDate = (iso?: string) => {
  if (!iso) return "-";
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
};

// format to dd-mm-yyyy for display readout
const formatDateDisplay = (iso?: string) => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}-${mm}-${yyyy}`;
  } catch {
    return iso;
  }
};

/** Determine interview / screening stage for display */
function determineCurrentStage(applicant: any): "Screening" | "L1" | "L2" | "L3" {
  const status = applicant.application_status?.toLowerCase();
  const interviewStage = applicant.interview_stage?.toLowerCase();

  if (interviewStage?.includes("l1")) return "L1";
  if (interviewStage?.includes("l2")) return "L2";
  if (interviewStage?.includes("l3")) return "L3";

  if (status?.includes("screening") || status === "applied") return "Screening";
  if (status?.includes("l1") || status === "shortlisted") return "L1";
  if (status?.includes("l2")) return "L2";
  if (status?.includes("l3") || status === "interview") return "L3";

  return "Screening";
}

function getStageStatusDisplay(applicant: any) {
  const currentStage = determineCurrentStage(applicant);
  const status = applicant.application_status?.toLowerCase();
  const interviewStatus = applicant.interview_status?.toLowerCase();

  if (interviewStatus === "completed" && currentStage === "L3") {
    return {
      text: "L3 Completed",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    };
  }
  if (interviewStatus === "completed" && currentStage === "L2") {
    return {
      text: "L2 Completed",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    };
  }
  if (interviewStatus === "completed" && currentStage === "L1") {
    return {
      text: "L1 Completed",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
    };
  }
  if (interviewStatus === "scheduled") {
    return {
      text: `${currentStage} Scheduled`,
      color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
    };
  }
  if (status === "screening" || currentStage === "Screening") {
    return {
      text: "Screening",
      color: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
    };
  }
  return {
    text: currentStage,
    color:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  };
}

/* --------------------------- Name normalization ---------------------------- */

function getApplicantName(a: any): string {
  if (!a) return "Unknown Applicant";

  const first = (a.first_name || a.firstname || a.given_name || "")
    .toString()
    .trim();
  const last = (a.last_name || a.lastname || a.surname || "")
    .toString()
    .trim();
  if (first || last) {
    return `${first} ${last}`.trim();
  }

  const candidates = [
    a.name,
    a.full_name,
    a.fullName,
    a.applicant_name,
    a.display_name,
    a.username,
    a.user?.name,
    a.profile?.name,
  ];
  for (const c of candidates) {
    if (typeof c === "string" && c.trim()) return c.trim();
  }

  if (typeof a.email === "string" && a.email.includes("@")) {
    const local = a.email.split("@")[0];
    if (local) return local;
  }

  return "Unknown Applicant";
}

function normalizeApplicant(raw: any): Applicant {
  if (!raw) return raw;
  const display = getApplicantName(raw);
  const parts = display.split(" ").filter(Boolean);
  const first =
    raw.first_name ??
    raw.firstname ??
    (parts.length ? parts.slice(0, -1).join(" ") || parts[0] : "");
  const last =
    raw.last_name ??
    raw.lastname ??
    (parts.length > 1 ? parts[parts.length - 1] : "");
  return {
    ...raw,
    first_name: first ?? "",
    last_name: last ?? "",
    __displayName: display,
  };
}

/* ----------------------------- Portal + FilterDropdown ---------------------- */

function Portal({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement | null>(null);
  if (!ref.current) ref.current = document.createElement("div");
  useEffect(() => {
    const node = ref.current!;
    document.body.appendChild(node);
    return () => {
      node.parentElement?.removeChild(node);
    };
  }, []);
  return ReactDOM.createPortal(children, ref.current!);
}

function ChevronDownIcon({ open }: { open: boolean }) {
  return (
    <svg
      className={`w-3 h-3 flex-shrink-0 transition-transform ${
        open ? "rotate-180" : ""
      }`}
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M4 6l4 4 4-4"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FilterDropdown({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value?: string;
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const sorted = useMemo(() => [...options].sort(), [options]);

  const getDefaultText = () => {
    switch (label) {
      case "status":
        return "All statuses";
      case "employment type":
        return "All types";
      default:
        return `All ${label}s`;
    }
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-xs font-medium"
      >
        <span className="truncate">{value || getDefaultText()}</span>
        <ChevronDownIcon open={open} />
      </button>
      {open && (
        <Portal>
          <div
            style={{
              position: "fixed",
              top: buttonRef.current
                ? buttonRef.current.getBoundingClientRect().bottom + 4
                : 100,
              left: buttonRef.current
                ? Math.max(8, buttonRef.current.getBoundingClientRect().left)
                : 40,
              zIndex: 9999,
              width: buttonRef.current ? buttonRef.current.offsetWidth : 200,
            }}
            className="rounded-lg shadow-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700"
          >
            <div className="p-1 max-h-48 overflow-auto">
              <button
                className="w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                {getDefaultText()}
              </button>
              {sorted.map((opt) => (
                <button
                  key={opt}
                  onClick={() => {
                    onChange(opt);
                    setOpen(false);
                  }}
                  className={`w-full text-left px-2 py-1.5 text-xs rounded-md transition-colors ${
                    value === opt
                      ? "bg-blue-50 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                      : "hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        </Portal>
      )}
    </div>
  );
}

/* ----------------------------- Result helpers --------------------------- */

type ResultKey = "selected" | "rejected" | "on-hold" | "in-progress";

function normalizeResultKey(resultRaw: any): ResultKey {
  const value = (resultRaw || "").toString().toLowerCase().trim();

  if (value === "selected" || value === "yes" || value === "strong_yes") {
    return "selected";
  }
  if (value === "reject" || value === "no") {
    return "rejected";
  }
  if (
    value === "hold" ||
    value === "on-hold" ||
    value === "onhold" ||
    value === "maybe"
  ) {
    return "on-hold";
  }
  // default
  return "in-progress";
}

function getResultLabel(resultRaw: any): string {
  const key = normalizeResultKey(resultRaw);
  switch (key) {
    case "selected":
      return "Selected";
    case "rejected":
      return "Rejected";
    case "on-hold":
      return "On-hold";
    case "in-progress":
    default:
      return "In-progress";
  }
}

// small helper to style result badge
function getResultBadgeClasses(resultRaw: any): string {
  const key = normalizeResultKey(resultRaw);

  if (key === "selected") {
    return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
  }
  if (key === "rejected") {
    return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  }
  if (key === "on-hold") {
    return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200";
  }
  // in-progress
  return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
}

/* ----------------------------- Applicants Page --------------------------- */

type ActivityFilter = "all" | "active" | "inactive";

export default function Applicants() {
  const params = useParams<{ jobId?: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // jobId may come from URL OR from navigation state
  const jobIdFromRoute = params.jobId;
  const jobIdFromState = (location.state as any)?.jobId as
    | string
    | number
    | undefined;
  const jobTitleFromState = (location.state as any)?.jobTitle as
    | string
    | undefined;

  const effectiveJobId =
    jobIdFromRoute ??
    (jobIdFromState !== undefined ? String(jobIdFromState) : undefined);

  const [backendApplicants, setBackendApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // filters / search / single date
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({ status: "" });
  const [appliedDate, setAppliedDate] = useState<string | "">("");

  // NEW: active / inactive toggle
  const [activityFilter, setActivityFilter] =
    useState<ActivityFilter>("all");

  // schedule modal
  const [showTimeline, setShowTimeline] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState<any | null>(null);

  // pagination: 10 per page as requested
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // ref for hidden native date input
  const nativeDateRef = useRef<HTMLInputElement | null>(null);

  // ✅ confirm button loading state
  const [confirmingId, setConfirmingId] = useState<number | null>(null);

  // ------------------------- Fetch Applicants -------------------------
  async function fetchApplicants(resetPage: boolean) {
    setLoading(true);
    setError(null);
    if (resetPage) setCurrentPage(1);

    try {
      const res = await fetch(ALL_APPLICANTS_URL, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }

      const data = await res.json();

      let arr: any[] = [];
      if (Array.isArray(data)) arr = data;
      else if (Array.isArray(data.applicants)) arr = data.applicants;
      else if (Array.isArray(data.data)) arr = data.data;
      else if (Array.isArray(data.items)) arr = data.items;
      else {
        const possible = [
          data.result && data.result.data,
          data.payload && data.payload.applicants,
          data.payload && data.payload.data,
          data.meta && data.meta.items,
        ];
        for (const p of possible) {
          if (Array.isArray(p)) {
            arr = p;
            break;
          }
        }
      }

      // if jobId present, filter by many candidate keys
      if (effectiveJobId) {
        const jobIdNum = Number(effectiveJobId);
        arr = arr.filter((appl: any) => {
          const candidates = [
            appl.application?.job_id,
            appl.job_id,
            appl.application?.job?.job_id,
            appl.job?.job_id,
            appl.application?.job_id,
            appl.jd_id,
            appl.job?.id,
            appl.position_id,
            appl.application?.job_ref,
          ];
          return candidates.some(
            (k) => k !== undefined && k !== null && Number(k) === jobIdNum
          );
        });
      }

      const normalized = arr.map((r: any) => normalizeApplicant(r));
      setBackendApplicants(normalized);
    } catch (err: any) {
      setError(err instanceof Error ? err.message : String(err));
      setBackendApplicants([]);
    } finally {
      setLoading(false);
    }
  }

  // initial load
  useEffect(() => {
    fetchApplicants(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveJobId]);

  // refresh uses the same fetch but doesn't change jobId
  function refreshApplicants() {
    fetchApplicants(false);
  }

  const unique = useMemo(() => {
    const status = Array.from(
      new Set(
        backendApplicants
          .map((a) => (a.application_status || "").toString())
          .filter(Boolean)
      )
    ).sort();
    return { status };
  }, [backendApplicants]);

  // helpers for date comparisons (normalize times)
  function startOfDay(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
  }
  function endOfDay(d: Date) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
  }

  // filter + search + single date + activity filter
  const filteredApplicants = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const date = appliedDate ? startOfDay(new Date(appliedDate)) : null;

    return backendApplicants.filter((a) => {
      // status filter
      if (
        filters.status &&
        String(a.application_status || "").toLowerCase() !==
          String(filters.status || "").toLowerCase()
      ) {
        return false;
      }

      // activity filter using result & application_status
      const resultKey = normalizeResultKey(a.result);
      const appStatus = (a.application_status || "").toString().toLowerCase();
      const isRejectedOrInactive =
        resultKey === "rejected" ||
        appStatus === "rejected" ||
        appStatus === "inactive";

      if (activityFilter === "active" && isRejectedOrInactive) {
        return false;
      }
      if (activityFilter === "inactive" && !isRejectedOrInactive) {
        return false;
      }

      // search query across a few fields (include normalized display name)
      if (q) {
        const fields = [
          (a.first_name || "").toString(),
          (a.last_name || "").toString(),
          (a.__displayName || "").toString(),
          (a.email || "").toString(),
          (a.applicant_id || "").toString(),
          (a.application_id || "").toString(),
        ];
        if (!fields.some((f) => f.toLowerCase().includes(q))) return false;
      }

      // single date filter (applied_date)
      if (date) {
        if (!a.applied_date) return false;
        const applied = new Date(a.applied_date);
        if (applied < date || applied > endOfDay(date)) return false;
      }

      return true;
    });
  }, [
    backendApplicants,
    searchQuery,
    filters.status,
    appliedDate,
    activityFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredApplicants.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredApplicants.slice(start, start + pageSize);
  }, [filteredApplicants, currentPage]);

  const getJobTitle = () => {
    if (jobTitleFromState) return jobTitleFromState;
    if (effectiveJobId) return `Job #${effectiveJobId}`;
    return "All Applicants";
  };

  // open native date picker by clicking visible readout
  function openDatePicker() {
    nativeDateRef.current?.showPicker?.(); // modern browsers
    nativeDateRef.current?.focus();
    nativeDateRef.current?.click();
  }

  // ✅ confirm candidate handler with Swal and proper error handling
  async function confirmCandidate(applicant: Applicant) {
    const applicationId = applicant.application_id;
    const applicantId = applicant.applicant_id;

    if (!applicationId) {
      await Swal.fire({
        icon: "warning",
        title: "Application ID not found",
        text: "Application ID not found for this applicant.",
      });
      return;
    }

    const name = getApplicantName(applicant);

    const confirmRes = await Swal.fire({
      title: "Confirm this candidate?",
      html: `<div style="text-align:left;font-size:13px">
              <div><b>Name:</b> ${name}</div>
              <div><b>Application ID:</b> ${applicationId}</div>
              ${
                applicantId
                  ? `<div><b>Applicant ID:</b> ${applicantId}</div>`
                  : ""
              }
            </div>`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, confirm",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#059669",
    });

    if (!confirmRes.isConfirmed) return;

    try {
      setConfirmingId(Number(applicationId));

      const params = new URLSearchParams();
      params.append("application_id", String(applicationId));
      if (applicantId) params.append("applicant_id", String(applicantId));

      const res = await fetch(
        `${CONFIRMED_CANDIDATES_URL}?${params.toString()}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            application_id: applicationId,
            applicant_id: applicantId,
          }),
        }
      );

      if (!res.ok) {
        let msg = `Failed to confirm candidate (HTTP ${res.status})`;
        try {
          const data = await res.json();
          if (data?.detail) msg = data.detail;
        } catch {
          // ignore JSON parse error
        }

        await Swal.fire({
          icon: "error",
          title: "Confirmation failed",
          text: msg,
        });
        return;
      }

      await Swal.fire({
        icon: "success",
        title: "Candidate confirmed",
        text: "The candidate was confirmed successfully.",
        confirmButtonColor: "#059669",
      });

      // Refresh list after successful confirmation
      refreshApplicants();
    } catch (err: any) {
      await Swal.fire({
        icon: "error",
        title: "Unexpected error",
        text: err?.message || "Failed to confirm candidate.",
      });
    } finally {
      setConfirmingId(null);
    }
  }

  return (
    <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            {/* Back button when opened from JobList */}
            {effectiveJobId && (
              <button
                onClick={() => navigate(-1)}
                className="inline-flex items-center gap-1 text-md text-blue-600 dark:text-blue-400 mb-2 hover:underline"
              >
                <span className="text-lg leading-none">←</span>
                <span>Back</span>
              </button>
            )}

            <h1 className="text-2xl font-semibold">
              Applicants - {getJobTitle()}
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              Manage and review applicants
            </p>
          </div>

          <div className="flex gap-3 items-center">
            <button
              onClick={() => refreshApplicants()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm shadow-sm disabled:opacity-70"
              disabled={loading}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              {loading ? "Refreshing..." : "Refresh"}
            </button>
          </div>
        </div>

        {/* Search + Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-3 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Left: search */}
          <div className="relative w-full sm:flex-1 max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search applicants by name, email or id"
              className="w-full pl-9 pr-9 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {searchQuery && (
              <button
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
                onClick={() => setSearchQuery("")}
              >
                <X className="w-3 h-3 text-gray-500" />
              </button>
            )}
          </div>

          {/* Right: status + activity toggle + date */}
          <div className="flex items-center gap-3">
            <div className="w-44">
              <FilterDropdown
                label="status"
                options={unique.status}
                value={filters.status}
                onChange={(v) => {
                  setFilters((p) => ({ ...p, status: v }));
                  setCurrentPage(1);
                }}
              />
            </div>

            {/* Activity toggle */}
            <div className="hidden md:flex items-center gap-1 text-[11px]">
              <span className="text-gray-500 dark:text-gray-400">Candidates:</span>
              <div className="inline-flex rounded-full bg-gray-100 dark:bg-gray-700 p-1">
                <button
                  type="button"
                  onClick={() => {
                    setActivityFilter("all");
                    setCurrentPage(1);
                  }}
                  className={`px-2 py-1 rounded-full ${
                    activityFilter === "all"
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
                      : "text-gray-600 dark:text-gray-300"
                  } text-[11px]`}
                >
                  All
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivityFilter("active");
                    setCurrentPage(1);
                  }}
                  className={`px-2 py-1 rounded-full ${
                    activityFilter === "active"
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
                      : "text-gray-600 dark:text-gray-300"
                  } text-[11px]`}
                >
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActivityFilter("inactive");
                    setCurrentPage(1);
                  }}
                  className={`px-2 py-1 rounded-full ${
                    activityFilter === "inactive"
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-50 shadow-sm"
                      : "text-gray-600 dark:text-gray-300"
                  } text-[11px]`}
                >
                  Inactive
                </button>
              </div>
            </div>

            {/* Date readout + hidden native date input */}
            <div className="flex items-center gap-2">
              <div
                onClick={() => openDatePicker()}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 cursor-pointer min-w-[160px]"
                aria-hidden
              >
                <div className="text-xs text-gray-600 dark:text-gray-300 hidden sm:block">
                  Date
                </div>
                <div className="flex-1 text-sm text-gray-700 dark:text-gray-200">
                  {appliedDate ? formatDateDisplay(appliedDate) : "dd-mm-yyyy"}
                </div>
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>

              <input
                ref={nativeDateRef}
                type="date"
                value={appliedDate as string}
                onChange={(e) => {
                  setAppliedDate(e.target.value || "");
                  setCurrentPage(1);
                }}
                className="sr-only"
                aria-hidden
              />

              {appliedDate ? (
                <button
                  onClick={() => {
                    setAppliedDate("");
                    setCurrentPage(1);
                  }}
                  title="Clear date"
                  className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {/* Table card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Applicant Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Contact
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Applied Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Result
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Scores
                  </th>
                  <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
                {loading && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-sm text-gray-600 dark:text-gray-300"
                    >
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                        <span>Loading applicants...</span>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading &&
                  pageItems.length > 0 &&
                  pageItems.map((a) => {
                    const name =
                      (a.__displayName && a.__displayName.toString().trim()) ||
                      getApplicantName(a);

                    const resultLabel = getResultLabel(a.result);
                    const resultClasses = getResultBadgeClasses(a.result);

                    return (
                      <tr
                        key={
                          a.application_id ??
                          `${a.applicant_id}_${Math.random()}`
                        }
                        className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                      >
                        {/* Applicant Name */}
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          <div className="font-semibold">{name}</div>
                        </td>

                        {/* Contact */}
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          <div>{a.email || "N/A"}</div>
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {a.phone || "-"}
                          </div>
                        </td>

                        {/* Applied Date */}
                        <td className="px-6 py-4 text-xs text-gray-600 dark:text-gray-400 whitespace-nowrap">
                          {formatDate(a.applied_date)}
                        </td>

                        {/* Application Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              a.application_status === "applied"
                                ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                                : a.application_status === "shortlisted"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : a.application_status === "reject"
                                ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                            }`}
                          >
                            {a.application_status || "-"}
                          </span>
                        </td>

                        {/* Result */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${resultClasses}`}
                          >
                            {resultLabel}
                          </span>
                        </td>

                        {/* Scores */}
                        <td className="px-6 py-4 text-xs">
                          <div className="space-y-1">
                            <div className="flex justify-between gap-2">
                              <span className="text-gray-500">JD Match:</span>
                              <span className="font-medium">
                                {a.jd_matching_score ?? "0.00"}
                              </span>
                            </div>
                            <div className="flex justify-between gap-2">
                              <span className="text-gray-500">Skills:</span>
                              <span className="font-medium">
                                {a.skills_matching_score ?? "0.00"}
                              </span>
                            </div>
                            <div className="flex justify-between gap-2">
                              <span className="text-gray-500">Resume:</span>
                              <span className="font-medium">
                                {a.resume_overall_score ?? "0.00"}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-left">
                          <div className="flex items-center justify-center gap-3 flex-wrap">
                            <button
                              onClick={() => {
                                const currentStage = determineCurrentStage(a);
                                setSelectedApplicant({
                                  id: a.application_id,
                                  name,
                                  jobId: effectiveJobId
                                    ? Number(effectiveJobId)
                                    : undefined,
                                  currentStage,
                                  email: a.email,
                                });
                                setShowTimeline(true);
                              }}
                              className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-105 active:scale-95 inline-flex items-center gap-2"
                            >
                              <Calendar className="w-4 h-4 text-blue-600" />
                              <span className="text-xs">Schedule</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => confirmCandidate(a)}
                              disabled={
                                !a.application_id ||
                                confirmingId === Number(a.application_id)
                              }
                              className="p-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition hover:scale-105 active:scale-95 inline-flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                              title={
                                a.application_id
                                  ? "Confirm this candidate"
                                  : "Application ID missing"
                              }
                            >
                              <CheckCircle className="w-4 h-4" />
                              <span className="text-xs">
                                {confirmingId === Number(a.application_id)
                                  ? "Confirming..."
                                  : "Confirm"}
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}

                {!loading && pageItems.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Search className="w-8 h-8 text-gray-300" />
                        <div className="text-sm font-medium">
                          No applicants found
                        </div>
                        <div className="text-xs">
                          {effectiveJobId
                            ? "There are no applicants for this job yet."
                            : "Try adjusting your search, filters or date."}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* footer with pagination */}
          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing{" "}
              {filteredApplicants.length === 0
                ? "0"
                : `${(currentPage - 1) * pageSize + 1} to ${Math.min(
                    currentPage * pageSize,
                    filteredApplicants.length
                  )}`}{" "}
              of {filteredApplicants.length} applicants
            </div>

            <div className="mt-3 sm:mt-0 flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 18l-6-6 6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let page = i + 1;
                if (totalPages > 5 && currentPage > 3) {
                  page = currentPage - 3 + i;
                  if (page > totalPages) page = totalPages;
                }
                if (page < 1) page = 1;
                return page <= totalPages ? (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`px-3 py-1.5 rounded text-sm font-medium transition ${
                      currentPage === page
                        ? "bg-blue-600 text-white"
                        : "hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {page}
                  </button>
                ) : null;
              }).filter(Boolean)}

              <button
                onClick={() =>
                  setCurrentPage((p) => Math.min(totalPages, p + 1))
                }
                disabled={currentPage === totalPages}
                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9 18l6-6-6-6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="text-center py-12 text-red-600 dark:text-red-400">
            <XCircle className="w-10 h-10 mx-auto mb-3" />
            <div className="text-sm font-medium">Error loading applicants</div>
            <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">
              {error}
            </div>
          </div>
        )}
      </div>

      {showTimeline && selectedApplicant && (
        <ScheduleTimeline
          applicantId={selectedApplicant.id}
          applicantName={selectedApplicant.name}
          applicantEmail={selectedApplicant.email}
          jobId={selectedApplicant.jobId}
          currentStage={selectedApplicant.currentStage}
          open={showTimeline}
          onClose={() => {
            setShowTimeline(false);
            setSelectedApplicant(null);
          }}
          refreshCallback={refreshApplicants}
        />
      )}
    </div>
  );
}
