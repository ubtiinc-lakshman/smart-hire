// // src/pages/JobList.tsx
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import ReactDOM from "react-dom";
// import {
//   Users,
//   Building,
//   MapPin,
//   Search,
//   X,
//   Clock,
//   Briefcase,
//   XCircle,
//   Eye,
//   Plus,
//   ArrowLeft,
//   Sun,
//   Moon,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";

// /* ------------------------------- Types / URLs ------------------------------- */

// type Job = Record<string, any>;

// const BACKEND_URL = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs/";
// const APPLICANTS_URL =
//   "https://smarthire-api.azurewebsites.net/api/v1/applicants/applicants/job/";

// /* ------------------------------- Helpers ----------------------------------- */

// const formatDate = (d?: string) => {
//   if (!d) return "-";
//   try {
//     return new Date(d).toLocaleDateString("en-US", {
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     });
//   } catch {
//     return d;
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
//       className={`w-3 h-3 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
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
//       {/* MAIN BUTTON: explicit text color for both modes */}
//       <button
//         ref={buttonRef}
//         onClick={() => setOpen((s) => !s)}
//         className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-xs font-medium text-gray-900 dark:text-gray-100"
//       >
//         <span className="truncate">{value || getDefaultText()}</span>
//         <ChevronDownIcon open={open} />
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
//                 className="w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-200"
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
//                       : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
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

// /* ----------------------------- Main JobList Page --------------------------- */

// export default function JobList() {
//   const navigate = useNavigate();

//   // Jobs state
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
//   // <-- changed to show 10 records per page
//   const perPage = 10;
//   const [rawPayload, setRawPayload] = useState<any>(null);

//   // theme state: "dark" | "light"
//   const [theme, setTheme] = useState<"dark" | "light">(() => {
//     try {
//       const saved = localStorage.getItem("theme");
//       if (saved === "dark" || saved === "light") return saved;
//       if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
//         return "dark";
//       }
//     } catch {}
//     return "light";
//   });

//   useEffect(() => {
//     const root = document.documentElement;
//     if (theme === "dark") root.classList.add("dark");
//     else root.classList.remove("dark");
//     try {
//       localStorage.setItem("theme", theme);
//     } catch {}
//   }, [theme]);

//   function toggleTheme() {
//     setTheme((t) => (t === "dark" ? "light" : "dark"));
//   }

//   /* ---------------- Fetch jobs ---------------- */
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       setLoading(true);
//       setError(null);
//       try {
//         const res = await fetch(BACKEND_URL, {
//           headers: { "Content-Type": "application/json" },
//         });
//         if (!res.ok) {
//           const txt = await res.text();
//           throw new Error(txt || `HTTP ${res.status}`);
//         }
//         const data = await res.json();
//         setRawPayload(data);
//         const arr = Array.isArray(data.active_jobs)
//           ? data.active_jobs
//           : Array.isArray(data.jobs)
//           ? data.jobs
//           : [];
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
//   }, []);

//   /* ---------------- Derived jobs + filters ---------------- */

//   const unique = useMemo(() => {
//     const dept = Array.from(new Set(jobs.map((j) => j.department || "").filter(Boolean))).sort();
//     const loc = Array.from(new Set(jobs.map((j) => j.location || "").filter(Boolean))).sort();
//     const type = Array.from(new Set(jobs.map((j) => j.employment_type || "").filter(Boolean))).sort();
//     const status = Array.from(new Set(jobs.map((j) => j.status || "").filter(Boolean))).sort();
//     return { dept, loc, type, status };
//   }, [jobs]);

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
//     setFilters({
//       department: "",
//       location: "",
//       employment_type: "",
//       status: "",
//     });
//     setPage(1);
//   }

//   /* ---------------- Applicants navigation ---------------- */

//   function openApplicants(jobId: number, jobTitle?: string) {
//     navigate(`/applicants/${jobId}`, { state: { jobTitle } });
//   }

//   /* ---------------------------- JOBS VIEW ---------------------------- */

//   return (
//     <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
//       <div className="max-w-7xl mx-auto">
//         {/* Header intentionally removed per request - small spacer */}
//         <div className="mb-2"></div>

//         {/* Search + Filters */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
//           <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-4">
//             <div className="relative w-full sm:flex-1 max-w-md">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
//               <input
//                 value={searchQuery}
//                 onChange={(e) => {
//                   setSearchQuery(e.target.value);
//                   setPage(1);
//                 }}
//                 placeholder="Search jobs..."
//                 className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
//               />
//               {searchQuery && (
//                 <button
//                   className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
//                   onClick={() => setSearchQuery("")}
//                 >
//                   <X className="w-3 h-3 text-gray-500 dark:text-gray-300" />
//                 </button>
//               )}
//             </div>

//             <div className="flex items-center gap-2">
//               <button
//                 onClick={clearAll}
//                 className="px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium"
//                 title="Clear all filters"
//               >
//                 Clear All Filters
//               </button>
//             </div>
//           </div>

//           <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3">
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <Building className="w-3 h-3" /> Department
//               </label>
//               <FilterDropdown
//                 label="department"
//                 options={unique.dept}
//                 value={filters.department}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, department: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <MapPin className="w-3 h-3" /> Location
//               </label>
//               <FilterDropdown
//                 label="location"
//                 options={unique.loc}
//                 value={filters.location}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, location: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <Briefcase className="w-3 h-3" /> Employment Type
//               </label>
//               <FilterDropdown
//                 label="employment type"
//                 options={unique.type}
//                 value={filters.employment_type}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, employment_type: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <Clock className="w-3 h-3" /> Status
//               </label>
//               <FilterDropdown
//                 label="status"
//                 options={unique.status}
//                 value={filters.status}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, status: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//           </div>
//         </div>

//         {/* Loading / Error */}
//         {loading && (
//           <div className="flex justify-center items-center py-16">
//             <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
//           </div>
//         )}
//         {error && (
//           <div className="text-center py-12 text-red-600 dark:text-red-400">
//             <XCircle className="w-10 h-10 mx-auto mb-3" />
//             <div className="text-sm font-medium">Error loading jobs</div>
//             <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">{error}</div>
//           </div>
//         )}

//         {/* Jobs Table */}
//         {!loading && !error && (
//           <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full min-w-[800px]">
//                 {/* TABLE HEAD: make headers bold + black on light mode */}
//                 <thead className="bg-gray-50 dark:bg-gray-900">
//                   <tr>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Job Title</th>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Department</th>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Location</th>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Type</th>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Openings</th>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Posted</th>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Status</th>
//                     <th className="px-4 py-3 text-center text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
//                   {pageItems.length === 0 ? (
//                     <tr>
//                       <td colSpan={8} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
//                         <div className="flex flex-col items-center gap-2">
//                           <Search className="w-8 h-8 text-gray-300" />
//                           <div className="text-sm font-medium">No jobs found</div>
//                           <div className="text-xs">Try adjusting your search or filters</div>
//                         </div>
//                       </td>
//                     </tr>
//                   ) : (
//                     pageItems.map((job) => (
//                       <tr key={job.job_id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
//                         <td className="px-4 py-3 text-center">
//                           <div className="text-sm font-semibold text-gray-900 dark:text-white">{job.title}</div>
//                           {/* Code line removed as requested */}
//                         </td>
//                         <td className="px-4 py-3 text-sm text-center text-gray-900 dark:text-white">{job.department || "-"}</td>
//                         <td className="px-4 py-3 text-sm text-center text-gray-900 dark:text-white">{job.location || "-"}</td>
//                         <td className="px-4 py-3 text-center">
//                           <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
//                             {job.employment_type || "-"}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-sm font-medium text-center text-gray-900 dark:text-white">{job.openings ?? "-"}</td>
//                         <td className="px-4 py-3 text-xs text-center text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatDate(job.posted_date)}</td>
//                         <td className="px-4 py-3 text-center">
//                           <span className={`inline-flex items-center justify-center px-2 py-1 rounded-full text-xs font-medium ${statusClass(job.status)}`}>
//                             {job.status || "-"}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-center">
//                           <div className="flex items-center justify-center gap-3">
//                             <button
//                               onClick={() => openApplicants(job.job_id, job.title)}
//                               className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
//                               title="View Applicants"
//                             >
//                               <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                             </button>
//                             <button
//                               onClick={() => navigate(`/cv-upload/${job.job_id}`)}
//                               className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
//                               title="Add Applicants"
//                             >
//                               <Plus className="w-4 h-4 text-green-600 dark:text-green-400" />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
//               <div className="text-center sm:text-left">
//                 Showing <span className="font-medium">{pageItems.length}</span> of <span className="font-medium">{filteredJobs.length}</span> jobs
//               </div>
//               <div className="flex items-center gap-3">
//                 <div className="text-xs">Page {page} of {totalPages}</div>
//                 <div className="flex items-center gap-1">
//                   <button
//                     onClick={() => setPage((p) => Math.max(1, p - 1))}
//                     disabled={page === 1}
//                     className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                   >
//                     Prev
//                   </button>
//                   <button
//                     onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
//                     disabled={page === totalPages}
//                     className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                   >
//                     Next
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}

//         {/* Debug payload if no jobs */}
//         {!loading && !error && jobs.length === 0 && rawPayload && (
//           <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900 rounded-lg text-xs">
//             <div className="font-medium mb-1">Debug: Backend returned no jobs</div>
//             <pre className="max-h-32 overflow-auto whitespace-pre-wrap">{JSON.stringify(rawPayload, null, 2)}</pre>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
 
// // src/pages/JobList.tsx
// import React, { useEffect, useMemo, useRef, useState } from "react";
// import ReactDOM from "react-dom";
// import {
//   Users,
//   Building,
//   MapPin,
//   Search,
//   X,
//   Clock,
//   Briefcase,
//   XCircle,
//   Eye,
//   Plus,
//   ArrowLeft,
//   Sun,
//   Moon,
// } from "lucide-react";
// import { useNavigate } from "react-router-dom";
 
// /* ------------------------------- Types / URLs ------------------------------- */
 
// type Job = Record<string, any>;
 
// const BACKEND_URL = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs/";
// const APPLICANTS_URL =
//   "https://smarthire-api.azurewebsites.net/api/v1/applicants/applicants/job/";
 
// /* ------------------------------- Helpers ----------------------------------- */
 
// const formatDate = (d?: string) => {
//   if (!d) return "-";
//   try {
//     return new Date(d).toLocaleDateString("en-US", {
//       month: "short",
//       day: "numeric",
//       year: "numeric",
//     });
//   } catch {
//     return d;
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
//       className={`w-3 h-3 flex-shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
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
//       {/* MAIN BUTTON: explicit text color for both modes */}
//       <button
//         ref={buttonRef}
//         onClick={() => setOpen((s) => !s)}
//         className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-xs font-medium text-gray-900 dark:text-gray-100"
//       >
//         <span className="truncate">{value || getDefaultText()}</span>
//         <ChevronDownIcon open={open} />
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
//                 className="w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-200"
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
//                       : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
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
 
// /* ----------------------------- Main JobList Page --------------------------- */
 
// export default function JobList() {
//   const navigate = useNavigate();
 
//   // Jobs state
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
//   // <-- changed to show 10 records per page
//   const perPage = 10;
//   const [rawPayload, setRawPayload] = useState<any>(null);
 
//   // theme state: "dark" | "light"
//   const [theme, setTheme] = useState<"dark" | "light">(() => {
//     try {
//       const saved = localStorage.getItem("theme");
//       if (saved === "dark" || saved === "light") return saved;
//       if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
//         return "dark";
//       }
//     } catch {}
//     return "light";
//   });
 
//   useEffect(() => {
//     const root = document.documentElement;
//     if (theme === "dark") root.classList.add("dark");
//     else root.classList.remove("dark");
//     try {
//       localStorage.setItem("theme", theme);
//     } catch {}
//   }, [theme]);
 
//   function toggleTheme() {
//     setTheme((t) => (t === "dark" ? "light" : "dark"));
//   }
 
//   /* ---------------- Fetch jobs ---------------- */
//   useEffect(() => {
//     let cancelled = false;
//     (async () => {
//       setLoading(true);
//       setError(null);
//       try {
//         const res = await fetch(BACKEND_URL, {
//           headers: { "Content-Type": "application/json" },
//         });
//         if (!res.ok) {
//           const txt = await res.text();
//           throw new Error(txt || `HTTP ${res.status}`);
//         }
//         const data = await res.json();
//         setRawPayload(data);
//         const arr = Array.isArray(data.active_jobs)
//           ? data.active_jobs
//           : Array.isArray(data.jobs)
//           ? data.jobs
//           : [];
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
//   }, []);
 
//   /* ---------------- Derived jobs + filters ---------------- */
 
//   const unique = useMemo(() => {
//     const dept = Array.from(new Set(jobs.map((j) => j.department || "").filter(Boolean))).sort();
//     const loc = Array.from(new Set(jobs.map((j) => j.location || "").filter(Boolean))).sort();
//     const type = Array.from(new Set(jobs.map((j) => j.employment_type || "").filter(Boolean))).sort();
//     const status = Array.from(new Set(jobs.map((j) => j.status || "").filter(Boolean))).sort();
//     return { dept, loc, type, status };
//   }, [jobs]);
 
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
//     setFilters({
//       department: "",
//       location: "",
//       employment_type: "",
//       status: "",
//     });
//     setPage(1);
//   }
 
//   /* ---------------- Applicants navigation ---------------- */
 
//   function openApplicants(jobId: number, jobTitle?: string) {
//     navigate(`/applicants/${jobId}`, { state: { jobTitle } });
//   }
 
//   /* ---------------------------- JOBS VIEW ---------------------------- */
 
//   return (
//     <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
//       <div className="max-w-7xl mx-auto">
//         {/* Header intentionally removed per request - small spacer */}
//         <div className="mb-2"></div>
 
//         {/* Search + Filters */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
//           <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-4">
//             <div className="relative w-full sm:flex-1 max-w-md">
//               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
//               <input
//                 value={searchQuery}
//                 onChange={(e) => {
//                   setSearchQuery(e.target.value);
//                   setPage(1);
//                 }}
//                 placeholder="Search jobs..."
//                 className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
//               />
//               {searchQuery && (
//                 <button
//                   className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
//                   onClick={() => setSearchQuery("")}
//                 >
//                   <X className="w-3 h-3 text-gray-500 dark:text-gray-300" />
//                 </button>
//               )}
//             </div>
 
//             <div className="flex items-center gap-2">
//               <button
//                 onClick={clearAll}
//                 className="px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium"
//                 title="Clear all filters"
//               >
//                 Clear All Filters
//               </button>
//             </div>
//           </div>
 
//           <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3">
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <Building className="w-3 h-3" /> Department
//               </label>
//               <FilterDropdown
//                 label="department"
//                 options={unique.dept}
//                 value={filters.department}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, department: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <MapPin className="w-3 h-3" /> Location
//               </label>
//               <FilterDropdown
//                 label="location"
//                 options={unique.loc}
//                 value={filters.location}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, location: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <Briefcase className="w-3 h-3" /> Employment Type
//               </label>
//               <FilterDropdown
//                 label="employment type"
//                 options={unique.type}
//                 value={filters.employment_type}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, employment_type: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//             <div className="space-y-1">
//               <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
//                 <Clock className="w-3 h-3" /> Status
//               </label>
//               <FilterDropdown
//                 label="status"
//                 options={unique.status}
//                 value={filters.status}
//                 onChange={(v) => {
//                   setFilters((p) => ({ ...p, status: v }));
//                   setPage(1);
//                 }}
//               />
//             </div>
//           </div>
//         </div>
 
//         {/* Loading / Error */}
//         {loading && (
//           <div className="flex justify-center items-center py-16">
//             <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
//           </div>
//         )}
//         {error && (
//           <div className="text-center py-12 text-red-600 dark:text-red-400">
//             <XCircle className="w-10 h-10 mx-auto mb-3" />
//             <div className="text-sm font-medium">Error loading jobs</div>
//             <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">{error}</div>
//           </div>
//         )}
 
//         {/* Jobs Table */}
//         {!loading && !error && (
//           <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
//             <div className="overflow-x-auto">
//               <table className="w-full min-w-[800px]">
//                 {/* TABLE HEAD: make headers bold + black on light mode */}
//                 <thead className="bg-gray-50 dark:bg-gray-900">
//                   <tr>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Job Title</th>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Department</th>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Location</th>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Type</th>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Openings</th>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Posted</th>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Status</th>
//                     <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
//                   {pageItems.length === 0 ? (
//                     <tr>
//                       <td colSpan={8} className="px-6 py-12 text-left text-gray-500 dark:text-gray-400">
//                         <div className="flex flex-col items-start gap-2">
//                           <Search className="w-8 h-8 text-gray-300" />
//                           <div className="text-sm font-medium">No jobs found</div>
//                           <div className="text-xs">Try adjusting your search or filters</div>
//                         </div>
//                       </td>
//                     </tr>
//                   ) : (
//                     pageItems.map((job) => (
//                       <tr key={job.job_id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors">
//                         <td className="px-4 py-3 text-left">
//                           <div className="text-sm font-semibold text-gray-900 dark:text-white">{job.title}</div>
//                         </td>
//                         <td className="px-4 py-3 text-sm text-left text-gray-900 dark:text-white">{job.department || "-"}</td>
//                         <td className="px-4 py-3 text-sm text-left text-gray-900 dark:text-white">{job.location || "-"}</td>
//                         <td className="px-4 py-3 text-left">
//                           <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
//                             {job.employment_type || "-"}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white text-left">{job.openings ?? "-"}</td>
//                         <td className="px-4 py-3 text-xs text-left text-gray-600 dark:text-gray-400 whitespace-nowrap">{formatDate(job.posted_date)}</td>
//                         <td className="px-4 py-3 text-left">
//                           <span className={`inline-flex items-center justify-start px-2 py-1 rounded-full text-xs font-medium ${statusClass(job.status)}`}>
//                             {job.status || "-"}
//                           </span>
//                         </td>
//                         <td className="px-4 py-3 text-left">
//                           <div className="flex items-start gap-3">
//                             <button
//                               onClick={() => openApplicants(job.job_id, job.title)}
//                               className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
//                               title="View Applicants"
//                             >
//                               <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
//                             </button>
//                             <button
//                               onClick={() => navigate(`/cv-upload/${job.job_id}`)}
//                               className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
//                               title="Add Applicants"
//                             >
//                               <Plus className="w-4 h-4 text-green-600 dark:text-green-400" />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>
 
//             {/* Pagination */}
//             <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
//               <div className="text-center sm:text-left">
//                 Showing <span className="font-medium">{pageItems.length}</span> of <span className="font-medium">{filteredJobs.length}</span> jobs
//               </div>
//               <div className="flex items-center gap-3">
//                 <div className="text-xs">Page {page} of {totalPages}</div>
//                 <div className="flex items-center gap-1">
//                   <button
//                     onClick={() => setPage((p) => Math.max(1, p - 1))}
//                     disabled={page === 1}
//                     className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                   >
//                     Prev
//                   </button>
//                   <button
//                     onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
//                     disabled={page === totalPages}
//                     className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
//                   >
//                     Next
//                   </button>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
 
//         {/* Debug payload if no jobs */}
//         {!loading && !error && jobs.length === 0 && rawPayload && (
//           <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900 rounded-lg text-xs">
//             <div className="font-medium mb-1">Debug: Backend returned no jobs</div>
//             <pre className="max-h-32 overflow-auto whitespace-pre-wrap">{JSON.stringify(rawPayload, null, 2)}</pre>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }
 
 // src/pages/JobList.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import {
  Users,
  Building,
  MapPin,
  Search,
  X,
  Clock,
  Briefcase,
  XCircle,
  Eye,
  Plus,
  ArrowLeft,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

/* ------------------------------- Types / URLs ------------------------------- */

type Job = Record<string, any>;

const BACKEND_URL = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs/";
const APPLICANTS_URL =
  "https://smarthire-api.azurewebsites.net/api/v1/applicants/applicants/job/";

/* ------------------------------- Helpers ----------------------------------- */

const formatDate = (d?: string) => {
  if (!d) return "-";
  try {
    return new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return d;
  }
};

const statusClass = (s?: string) => {
  switch (String(s || "").toLowerCase()) {
    case "open":
      return "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300";
    case "closed":
      return "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300";
    case "on-hold":
      return "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300";
    default:
      return "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300";
  }
};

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
      {/* MAIN BUTTON: explicit text color for both modes */}
      <button
        ref={buttonRef}
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors text-xs font-medium text-gray-900 dark:text-gray-100"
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
                className="w-full text-left px-2 py-1.5 text-xs rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-700 dark:text-gray-200"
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
                      : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200"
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

/* ----------------------------- Main JobList Page --------------------------- */

export default function JobList() {
  const navigate = useNavigate();

  // Jobs state
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({
    department: "",
    location: "",
    employment_type: "",
    status: "",
  });
  const [page, setPage] = useState(1);
  // <-- show 10 records per page
  const perPage = 10;
  const [rawPayload, setRawPayload] = useState<any>(null);

  /* ---------------- Fetch jobs ---------------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(BACKEND_URL, {
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) {
          const txt = await res.text();
          throw new Error(txt || `HTTP ${res.status}`);
        }
        const data = await res.json();
        setRawPayload(data);
        const arr = Array.isArray(data.active_jobs)
          ? data.active_jobs
          : Array.isArray(data.jobs)
          ? data.jobs
          : [];
        if (!cancelled) setJobs(arr);
      } catch (err) {
        if (!cancelled)
          setError(err instanceof Error ? err.message : String(err));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* ---------------- Derived jobs + filters ---------------- */

  const unique = useMemo(() => {
    const dept = Array.from(
      new Set(jobs.map((j) => j.department || "").filter(Boolean))
    ).sort();
    const loc = Array.from(
      new Set(jobs.map((j) => j.location || "").filter(Boolean))
    ).sort();
    const type = Array.from(
      new Set(jobs.map((j) => j.employment_type || "").filter(Boolean))
    ).sort();
    const status = Array.from(
      new Set(jobs.map((j) => j.status || "").filter(Boolean))
    ).sort();
    return { dept, loc, type, status };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch =
        !q ||
        (job.title && String(job.title).toLowerCase().includes(q)) ||
        (job.job_code && String(job.job_code).toLowerCase().includes(q)) ||
        (job.department && String(job.department).toLowerCase().includes(q));
      const matchesFilters =
        (!filters.department || job.department === filters.department) &&
        (!filters.location || job.location === filters.location) &&
        (!filters.employment_type ||
          job.employment_type === filters.employment_type) &&
        (!filters.status || job.status === filters.status);
      return matchesSearch && matchesFilters;
    });
  }, [jobs, searchQuery, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / perPage));
  const pageItems = useMemo(() => {
    const start = (page - 1) * perPage;
    return filteredJobs.slice(start, start + perPage);
  }, [filteredJobs, page]);

  function clearAll() {
    setSearchQuery("");
    setFilters({
      department: "",
      location: "",
      employment_type: "",
      status: "",
    });
    setPage(1);
  }

  /* ---------------- Applicants navigation ---------------- */

  function openApplicants(jobId: number, jobTitle?: string) {
    navigate(`/applicants/${jobId}`, { state: { jobTitle } });
  }

  /* ---------------------------- JOBS VIEW ---------------------------- */

  return (
    <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto">
        {/* Header intentionally removed per request - small spacer */}
        <div className="mb-2"></div>

        {/* Search + Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between mb-4">
            <div className="relative w-full sm:flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
              <input
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search jobs..."
                className="w-full pl-9 pr-8 py-2 text-sm rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
              />
              {searchQuery && (
                <button
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-600 rounded"
                  onClick={() => setSearchQuery("")}
                >
                  <X className="w-3 h-3 text-gray-500 dark:text-gray-300" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={clearAll}
                className="px-3 py-2 text-xs rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors font-medium"
                title="Clear all filters"
              >
                Clear All Filters
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Building className="w-3 h-3" /> Department
              </label>
              <FilterDropdown
                label="department"
                options={unique.dept}
                value={filters.department}
                onChange={(v) => {
                  setFilters((p) => ({ ...p, department: v }));
                  setPage(1);
                }}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <MapPin className="w-3 h-3" /> Location
              </label>
              <FilterDropdown
                label="location"
                options={unique.loc}
                value={filters.location}
                onChange={(v) => {
                  setFilters((p) => ({ ...p, location: v }));
                  setPage(1);
                }}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Briefcase className="w-3 h-3" /> Employment Type
              </label>
              <FilterDropdown
                label="employment type"
                options={unique.type}
                value={filters.employment_type}
                onChange={(v) => {
                  setFilters((p) => ({ ...p, employment_type: v }));
                  setPage(1);
                }}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-1.5">
                <Clock className="w-3 h-3" /> Status
              </label>
              <FilterDropdown
                label="status"
                options={unique.status}
                value={filters.status}
                onChange={(v) => {
                  setFilters((p) => ({ ...p, status: v }));
                  setPage(1);
                }}
              />
            </div>
          </div>
        </div>

        {/* Loading / Error */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
          </div>
        )}
        {error && (
          <div className="text-center py-12 text-red-600 dark:text-red-400">
            <XCircle className="w-10 h-10 mx-auto mb-3" />
            <div className="text-sm font-medium">Error loading jobs</div>
            <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">
              {error}
            </div>
          </div>
        )}

        {/* Jobs Table */}
        {!loading && !error && (
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[800px]">
                {/* TABLE HEAD */}
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Job Title
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Department
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Location
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Openings
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Posted
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Status
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-black dark:text-gray-300">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {pageItems.length === 0 ? (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-6 py-12 text-left text-gray-500 dark:text-gray-400"
                      >
                        <div className="flex flex-col items-start gap-2">
                          <Search className="w-8 h-8 text-gray-300" />
                          <div className="text-sm font-medium">
                            No jobs found
                          </div>
                          <div className="text-xs">
                            Try adjusting your search or filters
                          </div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    pageItems.map((job) => (
                      <tr
                        key={job.job_id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-900 transition-colors"
                      >
                        <td className="px-4 py-3 text-left">
                          <div className="text-sm font-semibold text-gray-900 dark:text-white">
                            {job.title}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-sm text-left text-gray-900 dark:text-white">
                          {job.department || "-"}
                        </td>
                        <td className="px-4 py-3 text-sm text-left text-gray-900 dark:text-white">
                          {job.location || "-"}
                        </td>
                        <td className="px-4 py-3 text-left">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                            {job.employment_type || "-"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-white text-left">
                          {job.openings ?? "-"}
                        </td>
                        <td className="px-4 py-3 text-xs text-left text-gray-600 dark:text-gray-400 whitespace-nowrap">
                          {formatDate(job.posted_date)}
                        </td>
                        <td className="px-4 py-3 text-left">
                          <span
                            className={`inline-flex items-center justify-start px-2 py-1 rounded-full text-xs font-medium ${statusClass(
                              job.status
                            )}`}
                          >
                            {job.status || "-"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-left">
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() =>
                                openApplicants(job.job_id, job.title)
                              }
                              className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                              title="View Applicants"
                            >
                              <Eye className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </button>
                            <button
                              onClick={() =>
                                navigate(`/cv-upload/${job.job_id}`)
                              }
                              className="p-1.5 rounded hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                              title="Add Applicants"
                            >
                              <Plus className="w-4 h-4 text-green-600 dark:text-green-400" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
              <div className="text-center sm:text-left">
                Showing{" "}
                <span className="font-medium">{pageItems.length}</span> of{" "}
                <span className="font-medium">{filteredJobs.length}</span> jobs
              </div>
              <div className="flex items-center gap-3">
                <div className="text-xs">
                  Page {page} of {totalPages}
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Prev
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Debug payload if no jobs */}
        {!loading && !error && jobs.length === 0 && rawPayload && (
          <div className="mt-4 p-3 bg-yellow-50 dark:bg-yellow-900 rounded-lg text-xs">
            <div className="font-medium mb-1">
              Debug: Backend returned no jobs
            </div>
            <pre className="max-h-32 overflow-auto whitespace-pre-wrap">
              {JSON.stringify(rawPayload, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
