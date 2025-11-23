// // src/pages/HRDashboard.tsx
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import ReactDOM from "react-dom";
// import {
//   Users, Filter, Calendar, CheckCircle, Clock, Target, AlertCircle,
//   Briefcase, Building, MapPin, Search, X, ChevronDown, ArrowLeft,
//   CalendarClock, XCircle, CheckCircle2, Eye, Plus
// } from "lucide-react";
// import ScheduleTimeline from "../pages/ScheduleTimeline";

// /* ------------------------------- Types ---------------------------------- */
// type Job = Record<string, any>;
// type Applicant = {
//   id: string;
//   name: string;
//   jobRole: string;
//   department: string;
//   appliedDate: string;
//   stage: "L1" | "L2" | "L3" | "completed";
//   status: "rejected" | "selected" | "in-progress";
//   email: string;
//   phone: string;
//   completedDate?: string;
// };
// type DepartmentStats = {
//   department: string;
//   count: number;
//   percentage: number;
// };
// type StageStats = {
//   stage: string;
//   count: number;
//   percentage: number;
//   color: string;
// };

// /* ------------------------------- Constants ------------------------------- */
// const BACKEND_URL = "http://98.70.241.194:8000/api/v1/hr/jobs/";
// const APPLICANTS_URL = "http://98.70.241.194:8000/api/v1/applicants/applicants/job/";
// const SCHEDULE_URL = "http://98.70.241.194:8000/api/v1/interviews/schedule";

// // Sample data for KPIs (replace with actual API calls)
// const sampleApplicants: Applicant[] = [
//   {
//     id: "1",
//     name: "Aarav Sharma",
//     jobRole: "Frontend Developer",
//     department: "Engineering",
//     appliedDate: "2024-01-15",
//     completedDate: "2024-01-18",
//     stage: "completed",
//     status: "selected",
//     email: "aarav.sharma@email.com",
//     phone: "+91 9876543210"
//   },
//   {
//     id: "2",
//     name: "Priya Patel",
//     jobRole: "Data Scientist",
//     department: "Data Science",
//     appliedDate: "2024-01-14",
//     stage: "L1",
//     status: "in-progress",
//     email: "priya.patel@email.com",
//     phone: "+91 9876543211"
//   },
//   {
//     id: "3",
//     name: "Rohan Kumar",
//     jobRole: "Product Manager",
//     department: "Product",
//     appliedDate: "2024-01-10",
//     completedDate: "2024-01-16",
//     stage: "completed",
//     status: "rejected",
//     email: "rohan.kumar@email.com",
//     phone: "+91 9876543212"
//   },
//   {
//     id: "4",
//     name: "Neha Gupta",
//     jobRole: "UX Designer",
//     department: "Design",
//     appliedDate: "2024-01-08",
//     completedDate: "2024-01-10",
//     stage: "completed",
//     status: "selected",
//     email: "neha.gupta@email.com",
//     phone: "+91 9876543213"
//   }
// ];

// /* ------------------------------- Helpers -------------------------------- */
// const formatDate = (d?: string) => {
//   if (!d) return "-";
//   try {
//     return new Date(d).toLocaleDateString('en-US', {
//       month: 'short',
//       day: 'numeric',
//       year: 'numeric'
//     });
//   } catch {
//     return d;
//   }
// };

// const getDaysSinceApplied = (appliedDate: string): number => {
//   const applied = new Date(appliedDate);
//   const today = new Date();
//   const diffTime = Math.abs(today.getTime() - applied.getTime());
//   return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
// };

// const getProcessingTime = (applicant: Applicant): number => {
//   if (applicant.stage !== "completed" || !applicant.completedDate) {
//     return getDaysSinceApplied(applicant.appliedDate);
//   }
//   const applied = new Date(applicant.appliedDate);
//   const completed = new Date(applicant.completedDate);
//   const diffTime = Math.abs(completed.getTime() - applied.getTime());
//   return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
// };

// const getStageColor = (stage: string): string => {
//   switch (stage) {
//     case "L1": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
//     case "L2": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
//     case "L3": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200";
//     case "completed": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
//     default: return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
//   }
// };

// const getStatusColor = (status: string): string => {
//   switch (status) {
//     case "selected": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
//     case "rejected": return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
//     case "in-progress": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
//     default: return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
//   }
// };

// const getTimelineStatus = (applicant: Applicant): { status: string; color: string; days: number } => {
//   const processingTime = getProcessingTime(applicant);
 
//   if (applicant.stage !== "completed") {
//     return {
//       status: processingTime <= 5 ? "On Track" : "Delayed",
//       color: processingTime <= 5 ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800",
//       days: processingTime
//     };
//   }
 
//   if (processingTime <= 5) {
//     return {
//       status: "Completed in Time",
//       color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
//       days: processingTime
//     };
//   } else {
//     return {
//       status: "Completed Late",
//       color: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
//       days: processingTime
//     };
//   }
// };

// const statusClass = (s?: string) => {
//   switch (String(s || "").toLowerCase()) {
//     case "open":
//       return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
//     case "closed":
//       return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
//     case "on-hold":
//       return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
//     default:
//       return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
//   }
// };

// // Helper function to determine current stage from applicant data
// const determineCurrentStage = (applicant: any): "Screening" | "L1" | "L2" | "L3" => {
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
// };

// // Helper function to get stage status display
// const getStageStatusDisplay = (applicant: any): { text: string; color: string } => {
//   const currentStage = determineCurrentStage(applicant);
//   const status = applicant.application_status?.toLowerCase();
//   const interviewStatus = applicant.interview_status?.toLowerCase();
  
//   if (interviewStatus === "completed" && currentStage === "L3") {
//     return { text: "L3 Completed", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" };
//   }
//   if (interviewStatus === "completed" && currentStage === "L2") {
//     return { text: "L2 Completed", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" };
//   }
//   if (interviewStatus === "completed" && currentStage === "L1") {
//     return { text: "L1 Completed", color: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" };
//   }
//   if (interviewStatus === "scheduled") {
//     return { text: `${currentStage} Scheduled`, color: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" };
//   }
//   if (status === "screening" || currentStage === "Screening") {
//     return { text: "Screening", color: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200" };
//   }
  
//   return { text: currentStage, color: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200" };
// };

// /* ----------------------------- Portal Component --------------------------- */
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

// /* ----------------------------- FilterDropdown --------------------------- */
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
//         <ChevronDown className={`w-3 h-3 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
//       </button>
//       {open && (
//         <Portal>
//           <div
//             style={{
//               position: "fixed",
//               top: buttonRef.current ? buttonRef.current.getBoundingClientRect().bottom + 4 : 100,
//               left: buttonRef.current ? Math.max(8, buttonRef.current.getBoundingClientRect().left) : 40,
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

// /* ----------------------------- KPI Card Component --------------------------- */
// interface KPICardProps {
//   title: string;
//   value: number;
//   icon: React.ReactNode;
//   color: "blue" | "green" | "yellow" | "purple" | "red" | "gray";
//   subtitle?: string;
// }
// function KPICard({ title, value, icon, color, subtitle }: KPICardProps) {
//   const colorClasses = {
//     blue: "bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400",
//     green: "bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400",
//     yellow: "bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400",
//     purple: "bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400",
//     red: "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400",
//     gray: "bg-gray-50 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400"
//   };
//   return (
//     <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-6">
//       <div className="flex items-center justify-between">
//         <div>
//           <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">
//             {title}
//           </p>
//           <p className="text-2xl font-bold text-gray-900 dark:text-white">
//             {value}
//           </p>
//           {subtitle && (
//             <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
//               {subtitle}
//             </p>
//           )}
//         </div>
//         <div className={`p-3 rounded-lg ${colorClasses[color]}`}>
//           {icon}
//         </div>
//       </div>
//     </div>
//   );
// }

// /* ----------------------------- Main HR Dashboard --------------------------- */
// export default function HRDashboard() {
//   const [activeView, setActiveView] = useState<"kpi" | "jobs" | "applicants">("kpi");
//   const [applicants] = useState<Applicant[]>(sampleApplicants);
//   const [selectedDepartment, setSelectedDepartment] = useState<string>("all");

//   // Jobs state for Active Job Openings view
//   const [jobs, setJobs] = useState<Job[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [filters, setFilters] = useState({
//     department: "",
//     location: "",
//     employment_type: "",
//     status: "",
//   });
//   const [page, setPage] = useState(1);
//   const perPage = 5;

//   // Applicants page state
//   const [applicantsJobId, setApplicantsJobId] = useState<number | null>(null);
//   const [backendApplicants, setBackendApplicants] = useState<any[]>([]);
//   const [appLoading, setAppLoading] = useState(false);
//   const [appError, setAppError] = useState<string | null>(null);
//   const [selected, setSelected] = useState<Record<number, boolean>>({});
//   const [selectAll, setSelectAll] = useState(false);
//   const [showSchedule, setShowSchedule] = useState(false);
//   const [rawPayload, setRawPayload] = useState<any>(null);

//   // Timeline scheduling state
//   const [showTimeline, setShowTimeline] = useState(false);
//   const [selectedApplicant, setSelectedApplicant] = useState<{
//     id: number;
//     name: string;
//     jobId: number;
//     currentStage: "Screening" | "L1" | "L2" | "L3";
//   } | null>(null);

//   // Calculate KPIs
//   const kpis = useMemo(() => {
//     const totalApplicants = applicants.length;
//     const l1Count = applicants.filter(a => a.stage === "L1").length;
//     const l2Count = applicants.filter(a => a.stage === "L2").length;
//     const l3Count = applicants.filter(a => a.stage === "L3").length;
//     const completedCount = applicants.filter(a => a.stage === "completed").length;
   
//     const thirtyDaysAgo = new Date();
//     thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
//     const newApplicants = applicants.filter(a => new Date(a.appliedDate) >= thirtyDaysAgo).length;
//     const existingApplicants = totalApplicants - newApplicants;

//     const completedApplicants = applicants.filter(a => a.stage === "completed");
//     const completedInTime = completedApplicants.filter(a => getProcessingTime(a) <= 5).length;
//     const completedLate = completedApplicants.filter(a => getProcessingTime(a) > 5).length;
//     const inProgressOnTrack = applicants.filter(a => a.stage !== "completed" && getProcessingTime(a) <= 5).length;
//     const inProgressDelayed = applicants.filter(a => a.stage !== "completed" && getProcessingTime(a) > 5).length;

//     return {
//       totalApplicants,
//       l1Count,
//       l2Count,
//       l3Count,
//       completedCount,
//       newApplicants,
//       existingApplicants,
//       completedInTime,
//       completedLate,
//       inProgressOnTrack,
//       inProgressDelayed
//     };
//   }, [applicants]);

//   // Department-wise distribution
//   const departmentStats = useMemo((): DepartmentStats[] => {
//     const deptMap = new Map<string, number>();
//     applicants.forEach(applicant => {
//       deptMap.set(applicant.department, (deptMap.get(applicant.department) || 0) + 1);
//     });
//     const total = applicants.length;
//     return Array.from(deptMap.entries()).map(([department, count]) => ({
//       department,
//       count,
//       percentage: Math.round((count / total) * 100)
//     })).sort((a, b) => b.count - a.count);
//   }, [applicants]);

//   // Stage-wise distribution
//   const stageStats = useMemo((): StageStats[] => {
//     const stageMap = new Map<string, number>();
//     applicants.forEach(applicant => {
//       stageMap.set(applicant.stage, (stageMap.get(applicant.stage) || 0) + 1);
//     });
//     const total = applicants.length;
//     const stageColors = {
//       "L1": "bg-blue-500",
//       "L2": "bg-yellow-500",
//       "L3": "bg-purple-500",
//       "completed": "bg-green-500"
//     };
//     return Array.from(stageMap.entries()).map(([stage, count]) => ({
//       stage: stage.toUpperCase(),
//       count,
//       percentage: Math.round((count / total) * 100),
//       color: stageColors[stage as keyof typeof stageColors] || "bg-gray-500"
//     }));
//   }, [applicants]);

//   // Filtered applicants for table
//   const filteredApplicants = useMemo(() => {
//     let filtered = applicants;
//     if (selectedDepartment !== "all") {
//       filtered = filtered.filter(applicant => applicant.department === selectedDepartment);
//     }
//     return filtered.sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime());
//   }, [applicants, selectedDepartment]);

//   // Get unique departments for filter
//   const departments = useMemo(() => {
//     const depts = Array.from(new Set(applicants.map(app => app.department)));
//     return ["all", ...depts];
//   }, [applicants]);

//   // Fetch jobs for Active Job Openings view
//   useEffect(() => {
//     if (activeView !== "jobs") return;
   
//     let cancelled = false;
//     (async () => {
//       setLoading(true);
//       setError(null);
//       try {
//         const res = await fetch(BACKEND_URL, { headers: { "Content-Type": "application/json" } });
//         if (!res.ok) {
//           const txt = await res.text();
//           throw new Error(txt || `HTTP ${res.status}`);
//         }
//         const data = await res.json();
//         console.log("[hr/jobs] =>", data);
//         setRawPayload(data);
//         const arr = Array.isArray(data.active_jobs) ? data.active_jobs : Array.isArray(data.jobs) ? data.jobs : [];
//         if (!cancelled) setJobs(arr);
//       } catch (err) {
//         if (!cancelled) setError(err instanceof Error ? err.message : String(err));
//       } finally {
//         if (!cancelled) setLoading(false);
//       }
//     })();
//     return () => {
//       cancelled = true;
//     };
//   }, [activeView]);

//   // Derived unique filters for jobs
//   const unique = useMemo(() => {
//     const dept = Array.from(new Set(jobs.map((j) => j.department || "").filter(Boolean))).sort();
//     const loc = Array.from(new Set(jobs.map((j) => j.location || "").filter(Boolean))).sort();
//     const type = Array.from(new Set(jobs.map((j) => j.employment_type || "").filter(Boolean))).sort();
//     const status = Array.from(new Set(jobs.map((j) => j.status || "").filter(Boolean))).sort();
//     return { dept, loc, type, status };
//   }, [jobs]);

//   // Filtered jobs
//   const filteredJobs = useMemo(() => {
//     const q = searchQuery.trim().toLowerCase();
//     return jobs.filter((job) => {
//       const matchesSearch =
//         !q ||
//         (job.title && String(job.title).toLowerCase().includes(q)) ||
//         (job.job_code && String(job.job_code).toLowerCase().includes(q)) ||
//         (job.department && String(job.department).toLowerCase().includes(q));
//       const matchesFilters =
//         (!filters.department || job.department === filters.department) &&
//         (!filters.location || job.location === filters.location) &&
//         (!filters.employment_type || job.employment_type === filters.employment_type) &&
//         (!filters.status || job.status === filters.status);
//       return matchesSearch && matchesFilters;
//     });
//   }, [jobs, searchQuery, filters]);

//   const totalPages = Math.max(1, Math.ceil(filteredJobs.length / perPage));
//   const pageItems = useMemo(() => {
//     const start = (page - 1) * perPage;
//     return filteredJobs.slice(start, start + perPage);
//   }, [filteredJobs, page]);

//   function clearAll() {
//     setSearchQuery("");
//     setFilters({ department: "", location: "", employment_type: "", status: "" });
//     setPage(1);
//   }

//   /* --------------------- Applicants loading & helper functions --------------------- */
//   async function loadApplicantsForJob(jobId: number) {
//     setAppLoading(true);
//     setAppError(null);
//     setSelected({});
//     setSelectAll(false);
//     try {
//       const res = await fetch(`${APPLICANTS_URL}${jobId}`);
//       if (!res.ok) {
//         const txt = await res.text();
//         throw new Error(txt || `HTTP ${res.status}`);
//       }
//       const data = await res.json();
//       const arr = Array.isArray(data) ? data : data.applicants ?? [];
//       setBackendApplicants(arr);
//     } catch (err) {
//       setAppError(err instanceof Error ? err.message : String(err));
//     } finally {
//       setAppLoading(false);
//     }
//   }

//   async function openApplicants(jobId: number) {
//     setApplicantsJobId(jobId);
//     setActiveView("applicants");
//     await loadApplicantsForJob(jobId);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   }

//   useEffect(() => {
//     setSelected({});
//     setSelectAll(false);
//   }, [backendApplicants]);

//   function toggleSelectAll(v?: boolean) {
//     const next = v !== undefined ? v : !selectAll;
//     setSelectAll(next);
//     if (next) {
//       const map: Record<number, boolean> = {};
//       backendApplicants.forEach((a: any) => (map[a.application_id] = true));
//       setSelected(map);
//     } else {
//       setSelected({});
//     }
//   }

//   function toggleOne(id: number) {
//     setSelected((prev) => {
//       const next = { ...prev };
//       if (next[id]) delete next[id];
//       else next[id] = true;
//       const allSelected = backendApplicants.length > 0 && backendApplicants.every((a: any) => next[a.application_id]);
//       setSelectAll(allSelected);
//       return next;
//     });
//   }

//   const selectedIds = useMemo(() => Object.keys(selected).map((s) => Number(s)), [selected]);

//   async function refreshApplicants() {
//     if (applicantsJobId) await loadApplicantsForJob(applicantsJobId);
//   }

//   const columns = useMemo(() => {
//     const preferred = [
//       "application_id", "job_id", "applicant_id", "applied_date", "source",
//       "skills_matching_score", "jd_matching_score", "resume_overall_score",
//       "application_status", "assigned_hr", "assigned_manager", "comments",
//       "updated_at", "first_name", "last_name", "email", "phone", "linkedin_url",
//       "resume_url", "experience_years", "education", "current_company",
//       "current_role", "expected_ctc", "notice_period_days", "skills", "location",
//       "created_at", "applicant_updated_at",
//     ];
//     if (!backendApplicants || backendApplicants.length === 0) return preferred;
//     const row = backendApplicants[0];
//     const extra = Object.keys(row).filter((k) => !preferred.includes(k));
//     return [...preferred.filter((k) => k in row), ...extra];
//   }, [backendApplicants]);

//   const getJobTitle = (jobId: number | null): string => {
//   if (!jobId) return "Unknown Job";
  
//   // Try to find the job in the jobs list
//   const job = jobs.find(j => j.job_id === jobId);
//   return job?.title || `Job #${jobId}`;
// };

// const getApplicantsCountText = (count: number): string => {
//   if (count === 0) return "No applicants";
//   if (count === 1) return "1 applicant";
//   return `${count} applicants`;
// };

//   /* ----------------------------- Render: KPI Dashboard View ---------------------------- */
//   if (activeView === "kpi") {
//     return (
//       <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
//         <div className="max-w-7xl mx-auto space-y-6">
//           {/* Header */}
//           <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
//             <div>
//               <h1 className="text-2xl font-semibold">HR Dashboard</h1>
//               <p className="text-sm text-gray-600 dark:text-gray-400">
//                 Track recruitment metrics and applicant's status
//               </p>
//             </div>
//             <button
//               onClick={() => setActiveView("jobs")}
//               className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm shadow-sm transition-colors"
//             >
//               <Briefcase className="w-4 h-4" />
//               View Active Job Openings
//             </button>
//           </div>

//           {/* First Row - Main KPIs */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//             <KPICard title="Total Applicants" value={kpis.totalApplicants} icon={<Users className="w-6 h-6" />} color="blue" />
//             <KPICard title="L1 (Screening)" value={kpis.l1Count} icon={<Filter className="w-6 h-6" />} color="yellow" />
//             <KPICard title="L2 (Technical)" value={kpis.l2Count} icon={<Target className="w-6 h-6" />} color="purple" />
//             <KPICard title="L3 (HR Round)" value={kpis.l3Count} icon={<Users className="w-6 h-6" />} color="green" />
//           </div>

//           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//             <KPICard title="Completed" value={kpis.completedCount} icon={<CheckCircle className="w-6 h-6" />} color="green" />
//             <KPICard title="New Applicants (30 days)" value={kpis.newApplicants} icon={<Calendar className="w-6 h-6" />} color="blue" />
//             <KPICard title="Existing Applicants" value={kpis.existingApplicants} icon={<Clock className="w-6 h-6" />} color="gray" />
//           </div>

//           {/* Timeline KPIs Row */}
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//             <KPICard title="Completed in Time (≤5 days)" value={kpis.completedInTime} icon={<CheckCircle className="w-6 h-6" />} color="green" subtitle="Met timeline" />
//             <KPICard title="Completed Late (>5 days)" value={kpis.completedLate} icon={<AlertCircle className="w-6 h-6" />} color="red" subtitle="Missed timeline" />
//             <KPICard title="In Progress - On Track" value={kpis.inProgressOnTrack} icon={<Clock className="w-6 h-6" />} color="blue" subtitle="Within 5 days" />
//             <KPICard title="In Progress - Delayed" value={kpis.inProgressDelayed} icon={<AlertCircle className="w-6 h-6" />} color="yellow" subtitle="Over 5 days" />
//           </div>

//           {/* Distribution Table */}
//           <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm">
//             <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
//               <h2 className="text-lg font-semibold">Applicant Distribution</h2>
//               <div className="flex items-center gap-2">
//                 <Filter className="w-4 h-4 text-gray-500" />
//                 <select
//                   value={selectedDepartment}
//                   onChange={(e) => setSelectedDepartment(e.target.value)}
//                   className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 dark:bg-gray-700 dark:text-white"
//                 >
//                   {departments.map(dept => (
//                     <option key={dept} value={dept}>
//                       {dept === "all" ? "All Departments" : dept}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//             <div className="overflow-x-auto">
//               <table className="w-full">
//                 <thead className="bg-gray-50 dark:bg-gray-900">
//                   <tr>
//                     <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Applicant Name</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Job Role</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Applied Date</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Processing Time</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Stage</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Status</th>
//                     <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-300">Timeline Status</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
//                   {filteredApplicants.map((applicant) => {
//                     const timelineStatus = getTimelineStatus(applicant);
//                     return (
//                       <tr key={applicant.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <div>
//                             <div className="text-sm font-medium text-gray-900 dark:text-white">{applicant.name}</div>
//                             <div className="text-sm text-gray-500 dark:text-gray-400">{applicant.department}</div>
//                           </div>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{applicant.jobRole}</td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{formatDate(applicant.appliedDate)}</td>
//                         <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">{timelineStatus.days} days</td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStageColor(applicant.stage)}`}>
//                             {applicant.stage.toUpperCase()}
//                           </span>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(applicant.status)}`}>
//                             {applicant.status.charAt(0).toUpperCase() + applicant.status.slice(1)}
//                           </span>
//                         </td>
//                         <td className="px-6 py-4 whitespace-nowrap">
//                           <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${timelineStatus.color}`}>
//                             {timelineStatus.status}
//                           </span>
//                         </td>
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>
//           </div>

//           {/* Additional KPIs */}
//           <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
//             <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-6">
//               <h3 className="text-lg font-semibold mb-4">Department-wise Applications</h3>
//               <div className="space-y-3">
//                 {departmentStats.map((dept, index) => (
//                   <div key={dept.department} className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-blue-500' : index === 1 ? 'bg-green-500' : index === 2 ? 'bg-yellow-500' : 'bg-purple-500'}`} />
//                       <span className="text-sm font-medium">{dept.department}</span>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <span className="text-sm font-semibold">{dept.count}</span>
//                       <span className="text-xs text-gray-500 dark:text-gray-400">({dept.percentage}%)</span>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-6">
//               <h3 className="text-lg font-semibold mb-4">Candidates by Stages</h3>
//               <div className="space-y-4">
//                 {stageStats.map((stage) => (
//                   <div key={stage.stage}>
//                     <div className="flex justify-between text-sm mb-1">
//                       <span className="font-medium">{stage.stage}</span>
//                       <span>{stage.count} ({stage.percentage}%)</span>
//                     </div>
//                     <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
//                       <div className={`${stage.color} h-2 rounded-full transition-all duration-300`} style={{ width: `${stage.percentage}%` }} />
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             </div>

//             <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-6">
//               <h3 className="text-lg font-semibold mb-4">5-Day Timeline Compliance</h3>
//               <div className="space-y-4">
//                 <div className="flex justify-between items-center">
//                   <span className="text-sm font-medium">Total Completed</span>
//                   <span className="text-lg font-semibold">{kpis.completedCount}</span>
//                 </div>
//                 <div className="flex justify-between items-center">
//                   <span className="text-sm font-medium text-green-600 dark:text-green-400">Completed in Time</span>
//                   <span className="text-lg font-semibold text-green-600 dark:text-green-400">{kpis.completedInTime}</span>
//                 </div>
//                 <div className="flex justify-between items-center">
//                   <span className="text-sm font-medium text-red-600 dark:text-red-400">Completed Late</span>
//                   <span className="text-lg font-semibold text-red-600 dark:text-red-400">{kpis.completedLate}</span>
//                 </div>
//                 <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 mt-2">
//                   <div
//                     className="bg-green-500 h-3 rounded-full transition-all duration-300"
//                     style={{ width: `${kpis.completedCount > 0 ? (kpis.completedInTime / kpis.completedCount) * 100 : 0}%` }}
//                   />
//                 </div>
//                 <div className="text-center text-sm text-gray-500 dark:text-gray-400">
//                   {kpis.completedCount > 0 ? Math.round((kpis.completedInTime / kpis.completedCount) * 100) : 0}% compliance rate
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   /* ----------------------------- Render: Active Job Openings View ---------------------------- */
//   if (activeView === "jobs") {
//     return (
//       <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
//         <div className="max-w-7xl mx-auto">
//           {/* Header */}
//           <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
//             <div>
//               <h1 className="text-2xl font-semibold">Active Job Openings</h1>
//               <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Manage and track all job positions</p>
//             </div>
//             <button
//               onClick={() => setActiveView("kpi")}
//               className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 text-sm transition-colors"
//             >
//               ← Back to HR Dashboard
//             </button>
//           </div>

//           {/* Search and Filters */}
//           <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
//             <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-4">
//               <div className="relative w-full sm:flex-1 max-w-md">
//                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
//                 <input
//                   value={searchQuery}
//                   onChange={(e) => {
//                     setSearchQuery(e.target.value);
//                     setPage(1);
//                   }}
//                   placeholder="Search jobs..."
//                   className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
//                 />
//                 {searchQuery && (
//                   <button
//                     className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
//                     onClick={() => setSearchQuery("")}
//                   >
//                     <X className="w-3 h-3 text-gray-500" />
//                   </button>
//                 )}
//               </div>
//               <button
//                 onClick={clearAll}
//                 className="w-full sm:w-auto px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium"
//               >
//                 Clear All Filters
//               </button>
//             </div>

//             <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3">
//               <div className="space-y-1">
//                 <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                   <Building className="w-3 h-3" /> Department
//                 </label>
//                 <FilterDropdown label="department" options={unique.dept} value={filters.department} onChange={(v) => { setFilters(p => ({ ...p, department: v })); setPage(1); }} />
//               </div>
//               <div className="space-y-1">
//                 <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                   <MapPin className="w-3 h-3" /> Location
//                 </label>
//                 <FilterDropdown label="location" options={unique.loc} value={filters.location} onChange={(v) => { setFilters(p => ({ ...p, location: v })); setPage(1); }} />
//               </div>
//               <div className="space-y-1">
//                 <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                   <Briefcase className="w-3 h-3" /> Employment Type
//                 </label>
//                 <FilterDropdown label="employment type" options={unique.type} value={filters.employment_type} onChange={(v) => { setFilters(p => ({ ...p, employment_type: v })); setPage(1); }} />
//               </div>
//               <div className="space-y-1">
//                 <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                   <Clock className="w-3 h-3" /> Status
//                 </label>
//                 <FilterDropdown label="status" options={unique.status} value={filters.status} onChange={(v) => { setFilters(p => ({ ...p, status: v })); setPage(1); }} />
//               </div>
//             </div>
//           </div>

//           {/* Loading / Error */}
//           {loading && (
//             <div className="flex justify-center items-center py-16">
//               <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
//             </div>
//           )}
//           {error && (
//             <div className="text-center py-12 text-red-600 dark:text-red-400">
//               <XCircle className="w-10 h-10 mx-auto mb-3" />
//               <div className="text-sm font-medium">Error loading jobs</div>
//               <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">{error}</div>
//             </div>
//           )}

//           {/* Jobs Table */}
//           {!loading && !error && (
//             <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
//               <div className="overflow-x-auto">
//                 <table className="w-full min-w-[800px]">
//                   <thead className="bg-gray-50 dark:bg-gray-900">
//                     <tr>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Job Title</th>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Department</th>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Location</th>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Type</th>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Openings</th>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Posted</th>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Status</th>
//                       <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
//                     {pageItems.length === 0 ? (
//                       <tr>
//                         <td colSpan={8} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
//                           <div className="flex flex-col items-center gap-2">
//                             <Search className="w-8 h-8 text-gray-300" />
//                             <div className="text-sm font-medium">No jobs found</div>
//                             <div className="text-xs">Try adjusting your search or filters</div>
//                           </div>
//                         </td>
//                       </tr>
//                     ) : (
//                       pageItems.map((job) => (
//                         <tr key={job.job_id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
//                           <td className="px-4 py-3 text-center">
//                             <div className="text-sm font-semibold text-gray-900 dark:text-white">{job.title}</div>
//                             <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Code: {job.job_code || "-"}</div>
//                           </td>
//                           <td className="px-4 py-3 text-sm text-center text-gray-900 dark:text-white">{job.department || "-"}</td>
//                           <td className="px-4 py-3 text-sm text-center text-gray-900 dark:text-white">{job.location || "-"}</td>
//                           <td className="px-4 py-3 text-center">
//                             <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
//                               {job.employment_type || "-"}
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 text-sm font-medium text-center text-gray-900 dark:text-white">{job.openings ?? "-"}</td>
//                           <td className="px-4 py-3 text-xs text-center text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatDate(job.posted_date)}</td>
//                           <td className="px-4 py-3 text-center">
//                             <span className={`inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-medium ${statusClass(job.status)}`}>
//                               {job.status || "-"}
//                             </span>
//                           </td>
//                           <td className="px-4 py-3 text-center">
//                             <div className="flex items-center justify-center gap-3">
//                               {/* View Applicants - Eye Icon */}
//                               <button
//                                 onClick={() => openApplicants(job.job_id)}
//                                 className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
//                                 title="View Applicants"
//                               >
//                                 <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                               </button>

//                               {/* Add Applicants - Plus Icon */}
//                               <button
//                                 onClick={() => {
//                                   window.location.href = `/cv-upload/${job.job_id}`;
//                                 }}
//                                 className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
//                                 title="Add Applicants"
//                               >
//                                 <Plus className="w-4 h-4 text-green-600 dark:text-green-400" />
//                               </button>
//                             </div>
//                           </td>
//                         </tr>
//                       ))
//                     )}
//                   </tbody>
//                 </table>
//               </div>

//               {/* Pagination */}
//               <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
//                 <div className="text-center sm:text-left">
//                   Showing <span className="font-medium">{pageItems.length}</span> of <span className="font-medium">{filteredJobs.length}</span> jobs
//                 </div>
//                 <div className="flex items-center gap-3">
//                   <div className="text-xs">Page {page} of {totalPages}</div>
//                   <div className="flex items-center gap-1">
//                     <button
//                       onClick={() => setPage(p => Math.max(1, p - 1))}
//                       disabled={page === 1}
//                       className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                     >
//                       Prev
//                     </button>
//                     <button
//                       onClick={() => setPage(p => Math.min(totalPages, p + 1))}
//                       disabled={page === totalPages}
//                       className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                     >
//                       Next
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Debug */}
//           {!loading && !error && jobs.length === 0 && rawPayload && (
//             <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900 rounded-lg text-xs">
//               <div className="font-medium mb-1">Debug: Backend returned no jobs</div>
//               <pre className="max-h-32 overflow-auto whitespace-pre-wrap">{JSON.stringify(rawPayload, null, 2)}</pre>
//             </div>
//           )}
//         </div>
//       </div>
//     );
//   }

//   /* ---------------------------- Render: Applicants Page ---------------------------- */
//   return (
//     <div className="min-h-[calc(100vh-64px)] pb-12 bg-gray-50 dark:bg-gray-900">
//       <div className="p-8 max-w-7xl mx-auto">
//         <div className="flex items-center justify-between mb-6">
//           <div className="flex items-center gap-3">
//             <button onClick={() => setActiveView("jobs")} className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
//               <ArrowLeft className="w-5 h-5" />
//             </button>
//             <div>
//               <h2 className="text-3xl font-semibold dark:text-white">Applicants - {getJobTitle(applicantsJobId)}</h2>
//               <p className="text-sm text-gray-500 dark:text-gray-400">Job #{applicantsJobId} • {getApplicantsCountText(backendApplicants.length)}</p>
//             </div>
//           </div>
//           <div className="flex items-center gap-3">
//             <button onClick={() => setActiveView("jobs")} className="px-4 py-2 rounded-xl border text-sm">Back to Jobs</button>
//           </div>
//         </div>

//         {appLoading ? (
//           <div className="py-12 flex justify-center">
//             <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent" />
//           </div>
//         ) : appError ? (
//           <div className="py-8 text-center text-red-600">{appError}</div>
//         ) : backendApplicants.length === 0 ? (
//           <div className="py-16 text-center text-gray-600">No applicants found for this job.</div>
//         ) : (
//           <>
//             <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border overflow-hidden">
//               <div className="px-4 py-3 border-b dark:border-gray-700">
//                 <div className="flex items-center justify-between">
//                   <div className="text-sm text-gray-600 dark:text-gray-300">
//                     Showing <span className="font-medium">{backendApplicants.length}</span> applicants
//                   </div>
//                 </div>
//               </div>
//               <div className="overflow-x-auto">
//                 <table className="w-full min-w-[1400px]">
//                   <thead className="bg-gray-50 dark:bg-gray-900 sticky top-0 z-10">
//                     <tr>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Application ID</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Applicant & Status</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Contact</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Applied Date</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Status</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Scores</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Experience</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Current Position</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Details</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Source & Links</th>
//                       <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-300 whitespace-nowrap">Actions</th>
//                     </tr>
//                   </thead>
//                   <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
//                     {backendApplicants.map((a: any) => {
//                       const stageStatus = getStageStatusDisplay(a);
//                       return (
//                       <tr key={a.application_id} className="hover:bg-gray-50 dark:hover:bg-gray-900 align-top">
//                         <td className="px-4 py-3"><div className="text-sm font-mono text-gray-900 dark:text-white">#{a.application_id}</div></td>
//                         <td className="px-4 py-3">
//                           <div className="text-sm font-medium text-gray-900 dark:text-white">{a.first_name} {a.last_name}</div>
//                           <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">Applicant ID: {a.applicant_id}</div>
//                           <div className="mt-2">
//                             <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stageStatus.color}`}>
//                               {stageStatus.text}
//                             </span>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3">
//                           <div className="text-sm text-gray-900 dark:text-white">{a.email || "-"}</div>
//                           <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{a.phone || "-"}</div>
//                         </td>
//                         <td className="px-4 py-3 text-sm text-gray-900 dark:text-white whitespace-nowrap">{formatDate(a.applied_date)}</td>
//                         <td className="px-4 py-3">
//                           <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
//                             a.application_status === "applied" ? "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200" :
//                             a.application_status === "shortlisted" ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200" :
//                             a.application_status === "rejected" ? "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200" :
//                             "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
//                           }`}>
//                             {a.application_status || "-"}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3">
//                           <div className="space-y-1 text-xs">
//                             <div className="flex justify-between gap-2"><span className="text-gray-500">JD Match:</span> <span className="font-medium">{a.jd_matching_score || "0.00"}</span></div>
//                             <div className="flex justify-between gap-2"><span className="text-gray-500">Skills:</span> <span className="font-medium">{a.skills_matching_score || "0.00"}</span></div>
//                             <div className="flex justify-between gap-2"><span className="text-gray-500">Resume:</span> <span className="font-medium">{a.resume_overall_score || "0.00"}</span></div>
//                           </div>
//                         </td>
//                         <td className="px-4 py-3"><div className="text-sm text-gray-900 dark:text-white">{a.experience_years ? `${a.experience_years} years` : "-"}</div></td>
//                         <td className="px-4 py-3">
//                           <div className="text-sm text-gray-900 dark:text-white">{a.current_role || "-"}</div>
//                           <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">{a.current_company || "-"}</div>
//                         </td>
//                         <td className="px-4 py-3">
//                           <div className="space-y-1 text-xs">
//                             <div><span className="text-gray-500">Location:</span> {a.location || "-"}</div>
//                             <div><span className="text-gray-500">Expected CTC:</span> {a.expected_ctc || "-"}</div>
//                             <div><span className="text-gray-500">Notice Period:</span> {a.notice_period_days ? `${a.notice_period_days} days` : "-"}</div>
//                             {a.skills && (
//                               <div className="mt-1"><span className="text-gray-500">Skills:</span>
//                                 <div className="text-gray-900 dark:text-white truncate max-w-[150px]" title={a.skills}>{a.skills}</div>
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3">
//                           <div className="space-y-2 text-xs">
//                             <div><span className="text-gray-500">Source:</span> <span className="ml-1 font-medium capitalize">{a.source || "-"}</span></div>
//                             <div className="flex flex-col gap-1">
//                               {a.resume_url && (
//                                 <a href={a.resume_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
//                                   <Briefcase className="w-3 h-3" /> Resume
//                                 </a>
//                               )}
//                               {a.linkedin_url && (
//                                 <a href={a.linkedin_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 dark:text-blue-400 hover:underline inline-flex items-center gap-1">
//                                   <Users className="w-3 h-3" /> LinkedIn
//                                 </a>
//                               )}
//                             </div>
//                             {a.comments && a.comments !== "Na" && (
//                               <div className="mt-1 p-1 bg-gray-50 dark:bg-gray-700 rounded text-xs">
//                                 <span className="text-gray-500">Comments:</span> {a.comments}
//                               </div>
//                             )}
//                           </div>
//                         </td>
//                         <td className="px-4 py-3">
//                           <button
//                             onClick={() => {
//                               const currentStage = determineCurrentStage(a);
//                               setSelectedApplicant({
//                                 id: a.application_id,
//                                 name: `${a.first_name} ${a.last_name}`,
//                                 jobId: applicantsJobId as number,
//                                 currentStage: currentStage,
//                               });
//                               setShowTimeline(true);
//                             }}
//                             className="inline-flex items-center gap-2 px-3 py-2 rounded bg-blue-600 hover:bg-blue-700 text-white text-xs transition-colors"
//                           >
//                             <Calendar className="w-3 h-3" />
//                             Schedule
//                           </button>
//                         </td>
//                       </tr>
//                     )})}
//                   </tbody>
//                 </table>
//               </div>
//               <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-t flex items-center justify-between text-sm text-gray-600 dark:text-gray-300">
//                 <div>Total <span className="font-medium">{backendApplicants.length}</span> applicants</div>
//                 <div className="text-xs">Click schedule timeline to manage interview stages</div>
//               </div>
//             </div>

//             {/* Timeline Scheduling Modal */}
//             {showTimeline && selectedApplicant && (
//               <ScheduleTimeline
//                 applicantId={selectedApplicant.id}
//                 applicantName={selectedApplicant.name}
//                 jobId={selectedApplicant.jobId}
//                 currentStage={selectedApplicant.currentStage}
//                 open={showTimeline}
//                 onClose={() => {
//                   setShowTimeline(false);
//                   setSelectedApplicant(null);
//                 }}
//                 refreshCallback={refreshApplicants}
//               />
//             )}
//           </>
//         )}
//       </div>
//     </div>
//   );
// }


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

