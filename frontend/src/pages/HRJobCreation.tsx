// // // // src/pages/HRJobCreation.tsx
// // // import React, { useEffect, useMemo, useState } from "react";
// // // import {
// // //   Eye,
// // //   Plus,
// // //   RefreshCw,
// // //   ChevronLeft,
// // //   ChevronRight,
// // //   XCircle,
// // //   CheckCircle2,
// // //   AlertCircle,
// // //   X,
// // // } from "lucide-react";
// // // import Swal from "sweetalert2";
 
// // // type JobTemplate = {
// // //   id: number;
// // //   title: string;
// // //   jd: string;
// // //   key_skills: string;
// // //   additional_skills: string;
// // //   openings: number;
// // //   minExp?: number;
// // //   maxExp?: number | null;
// // //   department?: string; // Added
// // // };
 
// // // type JobStatus = {
// // //   status: "not_posted" | "open" | "closed";
// // //   closing_date: string | null;
// // // };
 
// // // type NewJobPayload = {
// // //   created_by: number;
// // //   title: string;
// // //   job_code: string;
// // //   department: string;
// // //   location: string;
// // //   employment_type: string;
// // //   experience_required: string;
// // //   salary_range: string;
// // //   jd: string;
// // //   key_skills: string;
// // //   additional_skills: string;
// // //   openings: number;
// // //   posted_date?: string | null;
// // //   closing_date?: string | null;
// // //   status: string;
// // //   approved_by: number;
// // //   approved_date: string;
// // // };
 
// // // const API_BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
// // // const ITEMS_PER_PAGE = 7;
// // // const VALID_HR_USER_ID = 10;
 
// // // export default function HRJobCreation() {
// // //   const [templates, setTemplates] = useState<JobTemplate[]>([]);
// // //   const [loading, setLoading] = useState(true);
// // //   const [createModalOpen, setCreateModalOpen] = useState(false);
// // //   const [viewModalOpen, setViewModalOpen] = useState(false);
// // //   const [closeJobModalOpen, setCloseJobModalOpen] = useState(false);
// // //   const [selectedTemplate, setSelectedTemplate] = useState<JobTemplate | null>(null);
// // //   const [currentPage, setCurrentPage] = useState(1);
// // //   const [refreshTrigger, setRefreshTrigger] = useState(0);
// // //   const [departmentFilter, setDepartmentFilter] = useState("all"); // New filter
 
// // //   const [jobStatuses, setJobStatuses] = useState<Record<number, JobStatus>>({});
 
// // //   const loadTemplates = async () => {
// // //     setLoading(true);
// // //     try {
// // //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// // //       const token = userData?.token || userData?.Token;
 
// // //       const res = await fetch(`${API_BASE}/request?approved=true`, {
// // //         headers: { Authorization: `Bearer ${token}` },
// // //       });
 
// // //       if (!res.ok) throw new Error("Failed to load templates");
 
// // //       const templatesData = await res.json();
// // //       const rawTemplates = Array.isArray(templatesData) ? templatesData : templatesData?.data || [];
 
// // //       const mapped: JobTemplate[] = rawTemplates.map((item: any) => ({
// // //         id: item.JD_ID || item.id,
// // //         title: item.JobTitle || item.title,
// // //         jd: item.JobDescription || "",
// // //         key_skills: item.KeySkills || "",
// // //         additional_skills: item.AdditionalSkills || "",
// // //         openings: item.TotalVacancy || 1,
// // //         minExp: item.MinExperienceYears,
// // //         maxExp: item.MaxExperienceYears,
// // //         department: item.department || "Unknown", // Extract department
// // //       }));
 
// // //       setTemplates(mapped);
// // //       setCurrentPage(1);
// // //       mapped.forEach(template => fetchJobStatus(template.id));
// // //     } catch (err: any) {
// // //       Swal.fire({ icon: "error", title: "Load Failed", text: err.message });
// // //     } finally {
// // //       setLoading(false);
// // //     }
// // //   };
 
// // //   const fetchJobStatus = async (jdId: number) => {
// // //     try {
// // //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// // //       const token = userData?.token || userData?.Token;
 
// // //       const res = await fetch(`${API_BASE}/status/${jdId}`, {
// // //         headers: { Authorization: `Bearer ${token}` },
// // //       });
 
// // //       if (res.ok) {
// // //         const data = await res.json();
// // //         setJobStatuses(prev => ({
// // //           ...prev,
// // //           [jdId]: {
// // //             status: data.status === "open" ? "open" : data.status === "closed" ? "closed" : "not_posted",
// // //             closing_date: data.closing_date,
// // //           },
// // //         }));
// // //       }
// // //     } catch (err) {
// // //       console.error("Status fetch failed for jd_id:", jdId);
// // //     }
// // //   };
 
// // //   const refreshAllStatuses = () => {
// // //     templates.forEach(t => fetchJobStatus(t.id));
// // //     setRefreshTrigger(prev => prev + 1);
// // //   };
 
// // //   useEffect(() => {
// // //     loadTemplates();
// // //   }, []);
 
// // //   const getStatus = (jdId: number): { text: string; color: string; icon: React.ReactNode } => {
// // //     const status = jobStatuses[jdId]?.status;
 
// // //     if (!status || status === "not_posted") {
// // //       return { text: "Not Posted", color: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300", icon: <AlertCircle className="w-4 h-4" /> };
// // //     }
// // //     if (status === "closed") {
// // //       return { text: "Closed", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: <XCircle className="w-4 h-4" /> };
// // //     }
// // //     return { text: "Posted", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: <CheckCircle2 className="w-4 h-4" /> };
// // //   };
 
// // //   // Filter logic
// // //   const departments = useMemo(
// // //     () => ["all", ...Array.from(new Set(templates.map(t => t.department).filter(Boolean)))],
// // //     [templates]
// // //   );
 
// // //   const filtered = useMemo(() => {
// // //     let list = templates;
// // //     if (departmentFilter !== "all") {
// // //       list = list.filter(t => t.department === departmentFilter);
// // //     }
// // //     return list;
// // //   }, [templates, departmentFilter]);
 
// // //   const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
// // //   const paginatedTemplates = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
 
// // //   return (
// // //     <>
// // //       <style>{`
// // //         * { scrollbar-width: thin; scrollbar-color: #9ca3af transparent; }
// // //         *::-webkit-scrollbar { width: 8px; height: 8px; }
// // //         *::-webkit-scrollbar-track { background: transparent; }
// // //         *::-webkit-scrollbar-thumb { background-color: #9ca3af; border-radius: 4px; }
// // //         .dark *::-webkit-scrollbar-thumb { background-color: #4b5563; }
// // //       `}</style>
 
// // //       <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
// // //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// // //           {/* Header */}
// // //           <div className="sm:flex sm:items-center sm:justify-between mb-8">
// // //             <div>
// // //               <h1 className="text-2xl font-bold text-gray-900 dark:text-white">HR Job Creation Portal</h1>
// // //               <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
// // //                 Create & manage job postings
// // //               </p>
// // //             </div>
// // //             <div className="mt-4 sm:mt-0 flex gap-3">
// // //               <select
// // //                 value={departmentFilter}
// // //                 onChange={(e) => {
// // //                   setDepartmentFilter(e.target.value);
// // //                   setCurrentPage(1);
// // //                 }}
// // //                 className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
// // //               >
// // //                 {departments.map((d) => (
// // //                   <option key={d} value={d}>
// // //                     {d === "all" ? "All Departments" : d}
// // //                   </option>
// // //                 ))}
// // //               </select>
// // //               <button
// // //                 onClick={loadTemplates}
// // //                 disabled={loading}
// // //                 className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-70"
// // //               >
// // //                 <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
// // //                 Refresh
// // //               </button>
// // //             </div>
// // //           </div>
 
// // //           {/* Table */}
// // //           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
// // //             <div className="overflow-x-auto">
// // //               <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
// // //                 <thead className="bg-gray-50 dark:bg-gray-900">
// // //                   <tr>
// // //                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">JD ID</th>
// // //                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Job Title</th>
// // //                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Department</th>
// // //                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Vacancy</th>
// // //                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Status</th>
// // //                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">Actions</th>
// // //                   </tr>
// // //                 </thead>
// // //                 <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
// // //                   {loading ? (
// // //                     <tr><td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400">Loading...</td></tr>
// // //                   ) : filtered.length === 0 ? (
// // //                     <tr><td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400">No approved JDs found.</td></tr>
// // //                   ) : (
// // //                     paginatedTemplates.map((job) => {
// // //                       const statusInfo = getStatus(job.id);
// // //                       const isPosted = jobStatuses[job.id]?.status === "open";
// // //                       const isClosed = jobStatuses[job.id]?.status === "closed";
 
// // //                       return (
// // //                         <tr key={`${job.id}-${statusInfo.text}-${refreshTrigger}`} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
// // //                           <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white text-center">{job.id}</td>
// // //                           <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200 max-w-md truncate text-center">{job.title}</td>
// // //                           <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">{job.department}</td>
// // //                           <td className="px-6 py-4 text-center text-sm font-bold text-gray-700 dark:text-gray-300">{job.openings}</td>
// // //                           <td className="px-6 py-4 text-center">
// // //                             <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.color}`}>
// // //                               {statusInfo.icon} {statusInfo.text}
// // //                             </span>
// // //                           </td>
// // //                           <td className="px-6 py-4 text-center">
// // //                             <div className="flex justify-center gap-3">
// // //                               <div className="relative group">
// // //                                 <button
// // //                                   onClick={() => { setSelectedTemplate(job); setViewModalOpen(true); }}
// // //                                   className="p-3 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
// // //                                 >
// // //                                   <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
// // //                                 </button>
// // //                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
// // //                                   View JD
// // //                                 </span>
// // //                               </div>
 
// // //                               <div className="relative group">
// // //                                 <button
// // //                                   onClick={() => { setSelectedTemplate(job); setCreateModalOpen(true); }}
// // //                                   disabled={isPosted || isClosed}
// // //                                   className={`p-3 rounded-lg border ${isPosted || isClosed ? "border-gray-400 bg-gray-100 dark:bg-gray-700" : "border-green-500 bg-green-50 dark:bg-green-900/30"} hover:bg-green-100 dark:hover:bg-green-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
// // //                                 >
// // //                                   <Plus className={`w-4 h-4 ${isPosted || isClosed ? "text-gray-500" : "text-green-600 dark:text-green-400"}`} />
// // //                                 </button>
// // //                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
// // //                                   Create Job
// // //                                 </span>
// // //                               </div>
 
// // //                               <div className="relative group">
// // //                                 <button
// // //                                   onClick={() => { setSelectedTemplate(job); setCloseJobModalOpen(true); }}
// // //                                   disabled={!isPosted}
// // //                                   className={`p-3 rounded-lg border ${isPosted ? "border-red-500 bg-red-50 dark:bg-red-900/30" : "border-gray-400 bg-gray-100 dark:bg-gray-700"} hover:bg-red-100 dark:hover:bg-red-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
// // //                                 >
// // //                                   <XCircle className={`w-4 h-4 ${isPosted ? "text-red-600 dark:text-red-400" : "text-gray-500"}`} />
// // //                                 </button>
// // //                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
// // //                                   Close Job
// // //                                 </span>
// // //                               </div>
// // //                             </div>
// // //                           </td>
// // //                         </tr>
// // //                       );
// // //                     })
// // //                   )}
// // //                 </tbody>
// // //               </table>
// // //             </div>
 
// // //             {/* Modern Pagination */}
// // //             {totalPages > 1 && (
// // //               <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
// // //                 <div className="text-sm text-gray-700 dark:text-gray-300">
// // //                   Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
// // //                   {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} entries
// // //                 </div>
// // //                 <div className="mt-3 sm:mt-0 flex items-center gap-1">
// // //                   <button
// // //                     onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
// // //                     disabled={currentPage === 1}
// // //                     className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// // //                   >
// // //                     <ChevronLeft className="w-5 h-5" />
// // //                   </button>
 
// // //                   {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
// // //                     let page = i + 1;
// // //                     if (totalPages > 5 && currentPage > 3) {
// // //                       page = currentPage - 3 + i;
// // //                       if (page > totalPages) page = totalPages;
// // //                     }
// // //                     if (page < 1) page = 1;
// // //                     return page <= totalPages ? (
// // //                       <button
// // //                         key={page}
// // //                         onClick={() => setCurrentPage(page)}
// // //                         className={`px-3 py-1.5 rounded text-sm font-medium transition ${
// // //                           currentPage === page
// // //                             ? "bg-blue-600 text-white"
// // //                             : "hover:bg-gray-200 dark:hover:bg-gray-700"
// // //                         }`}
// // //                       >
// // //                         {page}
// // //                       </button>
// // //                     ) : null;
// // //                   }).filter(Boolean)}
 
// // //                   <button
// // //                     onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
// // //                     disabled={currentPage === totalPages}
// // //                     className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// // //                   >
// // //                     <ChevronRight className="w-5 h-5" />
// // //                   </button>
// // //                 </div>
// // //               </div>
// // //             )}
// // //           </div>
// // //         </div>
 
// // //         {/* Modals */}
// // //         {viewModalOpen && selectedTemplate && <ViewModal job={selectedTemplate} onClose={() => setViewModalOpen(false)} />}
// // //         {createModalOpen && selectedTemplate && (
// // //           <CreateJobModal
// // //             template={selectedTemplate}
// // //             onClose={() => setCreateModalOpen(false)}
// // //             onSuccess={() => {
// // //               setCreateModalOpen(false);
// // //               refreshAllStatuses();
// // //             }}
// // //           />
// // //         )}
// // //         {closeJobModalOpen && selectedTemplate && (
// // //           <CloseJobModal
// // //             job={selectedTemplate}
// // //             onClose={() => setCloseJobModalOpen(false)}
// // //             onSuccess={() => {
// // //               setCloseJobModalOpen(false);
// // //               refreshAllStatuses();
// // //             }}
// // //           />
// // //         )}
// // //       </div>
// // //     </>
// // //   );
// // // }
 
// // // // View Modal
// // // function ViewModal({ job, onClose }: { job: JobTemplate; onClose: () => void }) {
// // //   return (
// // //     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
// // //       <div className="relative w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
// // //         <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 text-white px-8 py-6 flex justify-between items-center rounded-t-2xl">
// // //           <h2 className="text-2xl font-bold">{job.title}</h2>
// // //           <button onClick={onClose} className="text-white hover:bg-white/20 p-2 rounded-full text-3xl">×</button>
// // //         </div>
// // //         <div className="p-8 space-y-8 text-gray-700 dark:text-gray-300">
// // //           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
// // //             <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
// // //               <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Openings</p>
// // //               <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-2">{job.openings}</p>
// // //             </div>
// // //             {(job.minExp || job.maxExp) && (
// // //               <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-xl p-6">
// // //                 <p className="text-sm font-medium text-green-600 dark:text-green-400">Experience</p>
// // //                 <p className="text-xl font-bold text-green-700 dark:text-green-300 mt-2">
// // //                   {job.minExp ?? 0} – {job.maxExp ?? "Any"} years
// // //                 </p>
// // //               </div>
// // //             )}
// // //             <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
// // //               <p className="text-sm font-medium text-purple-600 dark:text-purple-400">JD ID</p>
// // //               <p className="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-2">{job.id}</p>
// // //             </div>
// // //           </div>
// // //           <div>
// // //             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Key Skills</h3>
// // //             <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
// // //               <p className="whitespace-pre-wrap">{job.key_skills || "—"}</p>
// // //             </div>
// // //           </div>
// // //           {job.additional_skills && (
// // //             <div>
// // //               <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Good to Have</h3>
// // //               <div className="p-6 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl">
// // //                 <p className="whitespace-pre-wrap">{job.additional_skills}</p>
// // //               </div>
// // //             </div>
// // //           )}
// // //           <div>
// // //             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Job Description</h3>
// // //             <div className="p-6 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl">
// // //               <pre className="whitespace-pre-wrap font-sans text-base text-gray-800 dark:text-gray-200">
// // //                 {job.jd || "Not available"}
// // //               </pre>
// // //             </div>
// // //           </div>
// // //         </div>
// // //         <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end">
// // //           <button onClick={onClose} className="px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium">
// // //             Close
// // //           </button>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }
 
// // // // Close Job Modal
// // // function CloseJobModal({ job, onClose, onSuccess }: { job: JobTemplate; onClose: () => void; onSuccess: () => void }) {
// // //   const [closingDate, setClosingDate] = useState("");
// // //   const [submitting, setSubmitting] = useState(false);
 
// // //   const handleClose = async () => {
// // //     if (!closingDate) {
// // //       Swal.fire({ icon: "warning", title: "Required", text: "Please select closing date and time" });
// // //       return;
// // //     }
 
// // //     setSubmitting(true);
// // //     try {
// // //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// // //       const token = userData?.token || userData?.Token;
 
// // //       const res = await fetch(`${API_BASE}/${job.id}/close`, {
// // //         method: "PATCH",
// // //         headers: {
// // //           "Content-Type": "application/json",
// // //           Authorization: `Bearer ${token}`,
// // //         },
// // //         body: JSON.stringify({ closing_date: closingDate }),
// // //       });
 
// // //       if (!res.ok) throw new Error(await res.text());
 
// // //       onSuccess();
// // //       Swal.fire({
// // //         icon: "success",
// // //         title: "Job Closed!",
// // //         text: "The job posting has been closed successfully.",
// // //         confirmButtonColor: "#10b981",
// // //       });
// // //     } catch (err: any) {
// // //       Swal.fire({ icon: "error", title: "Error", text: err.message || "Failed to close job" });
// // //     } finally {
// // //       setSubmitting(false);
// // //     }
// // //   };
 
// // //   return (
// // //     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
// // //       <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
// // //         <div className="px-8 py-6 border-b dark:border-gray-700 flex justify-between items-center">
// // //           <h3 className="text-xl font-bold text-gray-900 dark:text-white">Close Job Posting</h3>
// // //           <button onClick={onClose} className="text-3xl text-gray-500 hover:text-red-600">×</button>
// // //         </div>
// // //         <div className="p-8">
// // //           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Closing Date & Time</label>
// // //           <input
// // //             type="datetime-local"
// // //             value={closingDate}
// // //             onChange={(e) => setClosingDate(e.target.value)}
// // //             className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
// // //             min={new Date().toISOString().slice(0, 16)}
// // //           />
// // //         </div>
// // //         <div className="px-8 py-5 border-t dark:border-gray-700 flex justify-end gap-3">
// // //           <button onClick={onClose} className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">Cancel</button>
// // //           <button onClick={handleClose} disabled={submitting} className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-70">
// // //             {submitting ? "Closing..." : "Close Job"}
// // //           </button>
// // //         </div>
// // //       </div>
// // //     </div>
// // //   );
// // // }
 
// // // // Create Job Modal
// // // function CreateJobModal({ template, onClose, onSuccess }: { template: JobTemplate; onClose: () => void; onSuccess: () => void }) {
// // //   const now = new Date();
// // //   const [form, setForm] = useState<NewJobPayload>({
// // //     created_by: VALID_HR_USER_ID,
// // //     approved_by: VALID_HR_USER_ID,
// // //     approved_date: now.toISOString(),
// // //     title: template.title,
// // //     job_code: "",
// // //     department: "",
// // //     location: "",
// // //     employment_type: "Full-time",
// // //     experience_required: template.minExp ? `${template.minExp}-${template.maxExp || ""}`.replace(/-$/, "") : "",
// // //     salary_range: "",
// // //     jd: template.jd,
// // //     key_skills: template.key_skills,
// // //     additional_skills: template.additional_skills || "",
// // //     openings: template.openings,
// // //     posted_date: now.toISOString().slice(0, 16),
// // //     closing_date: "",
// // //     status: "open",
// // //   });
 
// // //   const [saving, setSaving] = useState(false);
 
// // //   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
// // //     const { name, value } = e.target;
// // //     if ((name === "posted_date" || name === "closing_date") && value === "") {
// // //       setForm(prev => ({ ...prev, [name]: null }));
// // //     } else {
// // //       setForm(prev => ({ ...prev, [name]: value }));
// // //     }
// // //   };
 
// // //   const handleSubmit = async (e: React.FormEvent) => {
// // //     e.preventDefault();
// // //     if (!form.job_code.trim() || !form.department.trim() || !form.location.trim()) {
// // //       Swal.fire({ icon: "warning", title: "Required", text: "Job Code, Department and Location are mandatory!" });
// // //       return;
// // //     }
 
// // //     setSaving(true);
// // //     try {
// // //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// // //       const token = userData?.token || userData?.Token;
 
// // //       const payload = {
// // //         ...form,
// // //         openings: Number(form.openings),
// // //         posted_date: form.posted_date || null,
// // //         closing_date: form.closing_date || null,
// // //       };
 
// // //       // CRITICAL FIX: Wrap everything in "job" and send jd_id separately
// // //       const requestBody = {
// // //         job: payload,
// // //         jd_id: template.id
// // //       };
 
// // //       const res = await fetch(API_BASE, {
// // //         method: "POST",
// // //         headers: {
// // //           "Content-Type": "application/json",
// // //           Authorization: `Bearer ${token}`,
// // //         },
// // //         body: JSON.stringify(requestBody),
// // //       });
 
// // //       if (!res.ok) {
// // //         const errorText = await res.text();
// // //         throw new Error(errorText || "Failed to create job");
// // //       }
 
// // //       onSuccess();
// // //       Swal.fire({
// // //         icon: "success",
// // //         title: "Job Posted Successfully!",
// // //         text: `${form.title} is now live!`,
// // //         confirmButtonColor: "#10b981",
// // //       });
// // //     } catch (err: any) {
// // //       console.error("Create job error:", err);
// // //       Swal.fire({
// // //         icon: "error",
// // //         title: "Failed to Post Job",
// // //         text: err.message.includes("already posted")
// // //           ? "This job description is already posted!"
// // //           : err.message || "Something went wrong",
// // //       });
// // //     } finally {
// // //       setSaving(false);
// // //     }
// // //   };
 
// // //   return (
// // //     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
// // //       <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
// // //         <form onSubmit={handleSubmit}>
// // //           <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-8 py-5 flex justify-between items-center z-10">
// // //             <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Job Posting</h3>
// // //             <button type="button" onClick={onClose} className="text-3xl hover:text-red-600">×</button>
// // //           </div>
// // //           <div className="p-8 space-y-6">
// // //             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
// // //               <div><label className="block text-sm font-medium mb-2">Job Title</label><input name="title" value={form.title} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //               <div><label className="block text-sm font-medium mb-2 text-red-600">Job Code *</label><input name="job_code" value={form.job_code} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //               <div><label className="block text-sm font-medium mb-2 text-red-600">Department *</label><input name="department" value={form.department} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //               <div><label className="block text-sm font-medium mb-2 text-red-600">Location *</label><input name="location" value={form.location} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //               <div><label className="block text-sm font-medium mb-2">Employment Type</label><select name="employment_type" value={form.employment_type} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
// // //                 <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option>
// // //               </select></div>
// // //               <div><label className="block text-sm font-medium mb-2">Experience</label><input name="experience_required" value={form.experience_required} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //               <div><label className="block text-sm font-medium mb-2">Salary Range</label><input name="salary_range" value={form.salary_range} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //               <div><label className="block text-sm font-medium mb-2">Openings</label><input name="openings" type="number" value={form.openings} onChange={handleChange} min="1" className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //               <div>
// // //                 <label className="block text-sm font-medium mb-2">Posted Date</label>
// // //                 <input name="posted_date" type="datetime-local" value={form.posted_date || ""} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
// // //               </div>
// // //               <div>
// // //                 <label className="block text-sm font-medium mb-2">Closing Date (Optional)</label>
// // //                 <input name="closing_date" type="datetime-local" value={form.closing_date || ""} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
// // //               </div>
// // //             </div>
// // //             <div><label className="block text-sm font-medium mb-2">Key Skills</label><textarea name="key_skills" value={form.key_skills} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //             <div><label className="block text-sm font-medium mb-2">Additional Skills</label><textarea name="additional_skills" value={form.additional_skills} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// // //             <div><label className="block text-sm font-medium mb-2">Job Description</label><textarea name="jd" value={form.jd} onChange={handleChange} rows={10} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm" /></div>
// // //           </div>
// // //           <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end gap-4 z-10">
// // //             <button type="button" onClick={onClose} className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">Cancel</button>
// // //             <button type="submit" disabled={saving} className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-70">
// // //               {saving ? "Creating..." : "Create Job Posting"}
// // //             </button>
// // //           </div>
// // //         </form>
// // //       </div>
// // //     </div>
// // //   );
// // // }
// // // src/pages/HRJobCreation.tsx
// // import React, { useEffect, useMemo, useState } from "react";
// // import {
// //   Eye,
// //   Plus,
// //   RefreshCw,
// //   ChevronLeft,
// //   ChevronRight,
// //   XCircle,
// //   CheckCircle2,
// //   AlertCircle,
// //   X,
// // } from "lucide-react";
// // import Swal from "sweetalert2";
 
// // type JobTemplate = {
// //   id: number;
// //   title: string;
// //   jd: string;
// //   key_skills: string;
// //   additional_skills: string;
// //   openings: number;
// //   minExp?: number;
// //   maxExp?: number | null;
// //   department?: string; // Added
// // };
 
// // type JobStatus = {
// //   status: "not_posted" | "open" | "closed";
// //   closing_date: string | null;
// // };
 
// // type NewJobPayload = {
// //   created_by: number;
// //   title: string;
// //   job_code: string;
// //   department: string;
// //   location: string;
// //   employment_type: string;
// //   experience_required: string;
// //   salary_range: string;
// //   jd: string;
// //   key_skills: string;
// //   additional_skills: string;
// //   openings: number;
// //   posted_date?: string | null;
// //   closing_date?: string | null;
// //   status: string;
// //   approved_by: number;
// //   approved_date: string;
// // };
 
// // const API_BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
// // const ITEMS_PER_PAGE = 7;
// // const VALID_HR_USER_ID = 10;
 
// // export default function HRJobCreation() {
// //   const [templates, setTemplates] = useState<JobTemplate[]>([]);
// //   const [loading, setLoading] = useState(true);
// //   const [createModalOpen, setCreateModalOpen] = useState(false);
// //   const [viewModalOpen, setViewModalOpen] = useState(false);
// //   const [closeJobModalOpen, setCloseJobModalOpen] = useState(false);
// //   const [selectedTemplate, setSelectedTemplate] = useState<JobTemplate | null>(null);
// //   const [currentPage, setCurrentPage] = useState(1);
// //   const [refreshTrigger, setRefreshTrigger] = useState(0);
// //   const [departmentFilter, setDepartmentFilter] = useState("all"); // New filter
 
// //   const [jobStatuses, setJobStatuses] = useState<Record<number, JobStatus>>({});
 
// //   const loadTemplates = async () => {
// //     setLoading(true);
// //     try {
// //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// //       const token = userData?.token || userData?.Token;
 
// //       const res = await fetch(`${API_BASE}/request?approved=true`, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
 
// //       if (!res.ok) throw new Error("Failed to load templates");
 
// //       const templatesData = await res.json();
// //       const rawTemplates = Array.isArray(templatesData) ? templatesData : templatesData?.data || [];
// //       /////need to fix after user table updated
// //       const departmentMap: Record<number, string> = {
// //         11: "HR",
// //         12: "TCW",
// //         14: "Fabric",
// //       };
// //       const mapped: JobTemplate[] = rawTemplates.map((item: any) => ({
// //         id: item.JD_ID || item.id,
// //         title: item.JobTitle || item.title,
// //         jd: item.JobDescription || "",
// //         key_skills: item.KeySkills || "",
// //         additional_skills: item.AdditionalSkills || "",
// //         openings: item.TotalVacancy || 1,
// //         minExp: item.MinExperienceYears,
// //         maxExp: item.MaxExperienceYears,        
// //         department: item.manager_id
// //           ? departmentMap[item.manager_id] || "Unknown"
// //           : item.department || "Unknown",        
// //         //department: item.department || "Unknown", // Extract department
// //       }));
 
// //       setTemplates(mapped);
// //       setCurrentPage(1);
// //       mapped.forEach(template => fetchJobStatus(template.id));
// //     } catch (err: any) {
// //       Swal.fire({ icon: "error", title: "Load Failed", text: err.message });
// //     } finally {
// //       setLoading(false);
// //     }
// //   };
 
// //   const fetchJobStatus = async (jdId: number) => {
// //     try {
// //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// //       const token = userData?.token || userData?.Token;
 
// //       const res = await fetch(`${API_BASE}/status/${jdId}`, {
// //         headers: { Authorization: `Bearer ${token}` },
// //       });
 
// //       if (res.ok) {
// //         const data = await res.json();
// //         setJobStatuses(prev => ({
// //           ...prev,
// //           [jdId]: {
// //             status: data.status === "open" ? "open" : data.status === "closed" ? "closed" : "not_posted",
// //             closing_date: data.closing_date,
// //           },
// //         }));
// //       }
// //     } catch (err) {
// //       console.error("Status fetch failed for jd_id:", jdId);
// //     }
// //   };
 
// //   const refreshAllStatuses = () => {
// //     templates.forEach(t => fetchJobStatus(t.id));
// //     setRefreshTrigger(prev => prev + 1);
// //   };
 
// //   useEffect(() => {
// //     loadTemplates();
// //   }, []);
 
// //   const getStatus = (jdId: number): { text: string; color: string; icon: React.ReactNode } => {
// //     const status = jobStatuses[jdId]?.status;
 
// //     if (!status || status === "not_posted") {
// //       return { text: "Not Posted", color: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300", icon: <AlertCircle className="w-4 h-4" /> };
// //     }
// //     if (status === "closed") {
// //       return { text: "Closed", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: <XCircle className="w-4 h-4" /> };
// //     }
// //     return { text: "Posted", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: <CheckCircle2 className="w-4 h-4" /> };
// //   };
 
// //   // Filter logic
// //   const departments = useMemo(
// //     () => ["all", ...Array.from(new Set(templates.map(t => t.department).filter(Boolean)))],
// //     [templates]
// //   );
 
// //   const filtered = useMemo(() => {
// //     let list = templates;
// //     if (departmentFilter !== "all") {
// //       list = list.filter(t => t.department === departmentFilter);
// //     }
// //     return list;
// //   }, [templates, departmentFilter]);
 
// //   const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
// //   const paginatedTemplates = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
 
// //   return (
// //     <>
// //       <style>{`
// //         * { scrollbar-width: thin; scrollbar-color: #9ca3af transparent; }
// //         *::-webkit-scrollbar { width: 8px; height: 8px; }
// //         *::-webkit-scrollbar-track { background: transparent; }
// //         *::-webkit-scrollbar-thumb { background-color: #9ca3af; border-radius: 4px; }
// //         .dark *::-webkit-scrollbar-thumb { background-color: #4b5563; }
// //       `}</style>
 
// //       <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
// //         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
// //           {/* Header */}
// //           <div className="sm:flex sm:items-center sm:justify-between mb-8">
// //             <div>
// //               <h1 className="text-2xl font-bold text-gray-900 dark:text-white">HR Job Creation Portal</h1>
// //               <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
// //                 Create & manage job postings
// //               </p>
// //             </div>
// //             <div className="mt-4 sm:mt-0 flex gap-3">
// //               <select
// //                 value={departmentFilter}
// //                 onChange={(e) => {
// //                   setDepartmentFilter(e.target.value);
// //                   setCurrentPage(1);
// //                 }}
// //                 className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
// //               >
// //                 {departments.map((d) => (
// //                   <option key={d} value={d}>
// //                     {d === "all" ? "All Departments" : d}
// //                   </option>
// //                 ))}
// //               </select>
// //               <button
// //                 onClick={loadTemplates}
// //                 disabled={loading}
// //                 className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-70"
// //               >
// //                 <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
// //                 Refresh
// //               </button>
// //             </div>
// //           </div>
 
// //           {/* Table */}
// //           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
// //             <div className="overflow-x-auto">
// //               <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
// //                 <thead className="bg-gray-50 dark:bg-gray-900">
// //                   <tr>
// //                     {/* <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">JD ID</th> */}
// //                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Job Title</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Department</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Vacancies</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                       Min Exp
// //                     </th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
// //                       Max Exp
// //                     </th>                    
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Status</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Actions</th>
// //                   </tr>
// //                 </thead>
// //                 <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
// //                   {loading ? (
// //                     <tr><td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400">Loading...</td></tr>
// //                   ) : filtered.length === 0 ? (
// //                     <tr><td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400">No approved JDs found.</td></tr>
// //                   ) : (
// //                     paginatedTemplates.map((job) => {
// //                       const statusInfo = getStatus(job.id);
// //                       const isPosted = jobStatuses[job.id]?.status === "open";
// //                       const isClosed = jobStatuses[job.id]?.status === "closed";
 
// //                       return (
// //                         <tr key={`${job.id}-${statusInfo.text}-${refreshTrigger}`} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
// //                           {/* <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white text-center">{job.id}</td> */}
// //                           <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200 max-w-md truncate text-left">{job.title}</td>
// //                           <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">{job.department}</td>
// //                           <td className="px-6 py-4 text-center text-sm text-gray-700 dark:text-gray-300">{job.openings}</td>
// //                           <td className="px-6 py-4 text-center text-sm text-gray-700 dark:text-gray-200">
// //                             {job.minExp ?? "—"}
// //                           </td>
// //                           <td className="px-6 py-4 text-center text-sm text-gray-700 dark:text-gray-200">
// //                             {job.maxExp ?? "—"}
// //                           </td>                        
// //                           <td className="px-6 py-4 text-center">
// //                             <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.color}`}>
// //                               {statusInfo.icon} {statusInfo.text}
// //                             </span>
// //                           </td>
// //                           <td className="px-6 py-4 text-center">
// //                             <div className="flex justify-center gap-3">
// //                               <div className="relative group">
// //                                 <button
// //                                   onClick={() => { setSelectedTemplate(job); setViewModalOpen(true); }}
// //                                   className="p-3 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
// //                                 >
// //                                   <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
// //                                 </button>
// //                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
// //                                   View JD
// //                                 </span>
// //                               </div>
 
// //                               <div className="relative group">
// //                                 <button
// //                                   onClick={() => { setSelectedTemplate(job); setCreateModalOpen(true); }}
// //                                   disabled={isPosted || isClosed}
// //                                   className={`p-3 rounded-lg border ${isPosted || isClosed ? "border-gray-400 bg-gray-100 dark:bg-gray-700" : "border-green-500 bg-green-50 dark:bg-green-900/30"} hover:bg-green-100 dark:hover:bg-green-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
// //                                 >
// //                                   <Plus className={`w-4 h-4 ${isPosted || isClosed ? "text-gray-500" : "text-green-600 dark:text-green-400"}`} />
// //                                 </button>
// //                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
// //                                   Create Job
// //                                 </span>
// //                               </div>
 
// //                               <div className="relative group">
// //                                 <button
// //                                   onClick={() => { setSelectedTemplate(job); setCloseJobModalOpen(true); }}
// //                                   disabled={!isPosted}
// //                                   className={`p-3 rounded-lg border ${isPosted ? "border-red-500 bg-red-50 dark:bg-red-900/30" : "border-gray-400 bg-gray-100 dark:bg-gray-700"} hover:bg-red-100 dark:hover:bg-red-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
// //                                 >
// //                                   <XCircle className={`w-4 h-4 ${isPosted ? "text-red-600 dark:text-red-400" : "text-gray-500"}`} />
// //                                 </button>
// //                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
// //                                   Close Job
// //                                 </span>
// //                               </div>
// //                             </div>
// //                           </td>
// //                         </tr>
// //                       );
// //                     })
// //                   )}
// //                 </tbody>
// //               </table>
// //             </div>
 
// //             {/* Modern Pagination */}
// //             {totalPages > 1 && (
// //               <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
// //                 <div className="text-sm text-gray-700 dark:text-gray-300">
// //                   Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
// //                   {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} entries
// //                 </div>
// //                 <div className="mt-3 sm:mt-0 flex items-center gap-1">
// //                   <button
// //                     onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
// //                     disabled={currentPage === 1}
// //                     className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// //                   >
// //                     <ChevronLeft className="w-5 h-5" />
// //                   </button>
 
// //                   {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
// //                     let page = i + 1;
// //                     if (totalPages > 5 && currentPage > 3) {
// //                       page = currentPage - 3 + i;
// //                       if (page > totalPages) page = totalPages;
// //                     }
// //                     if (page < 1) page = 1;
// //                     return page <= totalPages ? (
// //                       <button
// //                         key={page}
// //                         onClick={() => setCurrentPage(page)}
// //                         className={`px-3 py-1.5 rounded text-sm font-medium transition ${
// //                           currentPage === page
// //                             ? "bg-blue-600 text-white"
// //                             : "hover:bg-gray-200 dark:hover:bg-gray-700"
// //                         }`}
// //                       >
// //                         {page}
// //                       </button>
// //                     ) : null;
// //                   }).filter(Boolean)}
 
// //                   <button
// //                     onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
// //                     disabled={currentPage === totalPages}
// //                     className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// //                   >
// //                     <ChevronRight className="w-5 h-5" />
// //                   </button>
// //                 </div>
// //               </div>
// //             )}
// //           </div>
// //         </div>
 
// //         {/* Modals */}
// //         {viewModalOpen && selectedTemplate && <ViewModal job={selectedTemplate} onClose={() => setViewModalOpen(false)} />}
// //         {createModalOpen && selectedTemplate && (
// //           <CreateJobModal
// //             template={selectedTemplate}
// //             onClose={() => setCreateModalOpen(false)}
// //             onSuccess={() => {
// //               setCreateModalOpen(false);
// //               refreshAllStatuses();
// //             }}
// //           />
// //         )}
// //         {closeJobModalOpen && selectedTemplate && (
// //           <CloseJobModal
// //             job={selectedTemplate}
// //             onClose={() => setCloseJobModalOpen(false)}
// //             onSuccess={() => {
// //               setCloseJobModalOpen(false);
// //               refreshAllStatuses();
// //             }}
// //           />
// //         )}
// //       </div>
// //     </>
// //   );
// // }
 
// // // View Modal
// // function ViewModal({ job, onClose }: { job: JobTemplate; onClose: () => void }) {
// //   return (
// //     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
// //       <div className="relative w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
// //         <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 text-white px-8 py-6 flex justify-between items-center rounded-t-2xl">
// //           <h2 className="text-2xl font-bold">{job.title}</h2>
// //           <button onClick={onClose} className="text-white hover:bg-white/20 p-2 rounded-full text-3xl">×</button>
// //         </div>
// //         <div className="p-8 space-y-8 text-gray-700 dark:text-gray-300">
// //           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
// //             <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
// //               <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Openings</p>
// //               <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-2">{job.openings}</p>
// //             </div>
// //             {(job.minExp || job.maxExp) && (
// //               <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-xl p-6">
// //                 <p className="text-sm font-medium text-green-600 dark:text-green-400">Experience</p>
// //                 <p className="text-xl font-bold text-green-700 dark:text-green-300 mt-2">
// //                   {job.minExp ?? 0} – {job.maxExp ?? "Any"} years
// //                 </p>
// //               </div>
// //             )}
// //             <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
// //               <p className="text-sm font-medium text-purple-600 dark:text-purple-400">JD ID</p>
// //               <p className="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-2">{job.id}</p>
// //             </div>
// //           </div>
// //           <div>
// //             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Key Skills</h3>
// //             <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
// //               <p className="whitespace-pre-wrap">{job.key_skills || "—"}</p>
// //             </div>
// //           </div>
// //           {job.additional_skills && (
// //             <div>
// //               <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Good to Have</h3>
// //               <div className="p-6 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl">
// //                 <p className="whitespace-pre-wrap">{job.additional_skills}</p>
// //               </div>
// //             </div>
// //           )}
// //           <div>
// //             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Job Description</h3>
// //             <div className="p-6 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl">
// //               <pre className="whitespace-pre-wrap font-sans text-base text-gray-800 dark:text-gray-200">
// //                 {job.jd || "Not available"}
// //               </pre>
// //             </div>
// //           </div>
// //         </div>
// //         <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end">
// //           <button onClick={onClose} className="px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium">
// //             Close
// //           </button>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }
 
// // // Close Job Modal
// // function CloseJobModal({ job, onClose, onSuccess }: { job: JobTemplate; onClose: () => void; onSuccess: () => void }) {
// //   const [closingDate, setClosingDate] = useState("");
// //   const [submitting, setSubmitting] = useState(false);
 
// //   const handleClose = async () => {
// //     if (!closingDate) {
// //       Swal.fire({ icon: "warning", title: "Required", text: "Please select closing date and time" });
// //       return;
// //     }
 
// //     setSubmitting(true);
// //     try {
// //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// //       const token = userData?.token || userData?.Token;
 
// //       const res = await fetch(`${API_BASE}/${job.id}/close`, {
// //         method: "PATCH",
// //         headers: {
// //           "Content-Type": "application/json",
// //           Authorization: `Bearer ${token}`,
// //         },
// //         body: JSON.stringify({ closing_date: closingDate }),
// //       });
 
// //       if (!res.ok) throw new Error(await res.text());
 
// //       onSuccess();
// //       Swal.fire({
// //         icon: "success",
// //         title: "Job Closed!",
// //         text: "The job posting has been closed successfully.",
// //         confirmButtonColor: "#10b981",
// //       });
// //     } catch (err: any) {
// //       Swal.fire({ icon: "error", title: "Error", text: err.message || "Failed to close job" });
// //     } finally {
// //       setSubmitting(false);
// //     }
// //   };
 
// //   return (
// //     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
// //       <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
// //         <div className="px-8 py-6 border-b dark:border-gray-700 flex justify-between items-center">
// //           <h3 className="text-xl font-bold text-gray-900 dark:text-white">Close Job Posting</h3>
// //           <button onClick={onClose} className="text-3xl text-gray-500 hover:text-red-600">×</button>
// //         </div>
// //         <div className="p-8">
// //           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Closing Date & Time</label>
// //           <input
// //             type="datetime-local"
// //             value={closingDate}
// //             onChange={(e) => setClosingDate(e.target.value)}
// //             className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
// //             min={new Date().toISOString().slice(0, 16)}
// //           />
// //         </div>
// //         <div className="px-8 py-5 border-t dark:border-gray-700 flex justify-end gap-3">
// //           <button onClick={onClose} className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">Cancel</button>
// //           <button onClick={handleClose} disabled={submitting} className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-70">
// //             {submitting ? "Closing..." : "Close Job"}
// //           </button>
// //         </div>
// //       </div>
// //     </div>
// //   );
// // }
 
// // // Create Job Modal
// // function CreateJobModal({ template, onClose, onSuccess }: { template: JobTemplate; onClose: () => void; onSuccess: () => void }) {
// //   const now = new Date();
// //   const [form, setForm] = useState<NewJobPayload>({
// //     created_by: VALID_HR_USER_ID,
// //     approved_by: VALID_HR_USER_ID,
// //     approved_date: now.toISOString(),
// //     title: template.title,
// //     job_code: "",
// //     department: "",
// //     location: "",
// //     employment_type: "Full-time",
// //     experience_required: template.minExp ? `${template.minExp}-${template.maxExp || ""}`.replace(/-$/, "") : "",
// //     salary_range: "",
// //     jd: template.jd,
// //     key_skills: template.key_skills,
// //     additional_skills: template.additional_skills || "",
// //     openings: template.openings,
// //     posted_date: now.toISOString().slice(0, 16),
// //     closing_date: "",
// //     status: "open",
// //   });
 
// //   const [saving, setSaving] = useState(false);
 
// //   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
// //     const { name, value } = e.target;
// //     if ((name === "posted_date" || name === "closing_date") && value === "") {
// //       setForm(prev => ({ ...prev, [name]: null }));
// //     } else {
// //       setForm(prev => ({ ...prev, [name]: value }));
// //     }
// //   };
 
// //   const handleSubmit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     if (!form.job_code.trim() || !form.department.trim() || !form.location.trim()) {
// //       Swal.fire({ icon: "warning", title: "Required", text: "Job Code, Department and Location are mandatory!" });
// //       return;
// //     }
 
// //     setSaving(true);
// //     try {
// //       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
// //       const token = userData?.token || userData?.Token;
 
// //       const payload = {
// //         ...form,
// //         openings: Number(form.openings),
// //         posted_date: form.posted_date || null,
// //         closing_date: form.closing_date || null,
// //       };
 
// //       // CRITICAL FIX: Wrap everything in "job" and send jd_id separately
// //       const requestBody = {
// //         job: payload,
// //         jd_id: template.id
// //       };
 
// //       const res = await fetch(API_BASE, {
// //         method: "POST",
// //         headers: {
// //           "Content-Type": "application/json",
// //           Authorization: `Bearer ${token}`,
// //         },
// //         body: JSON.stringify(requestBody),
// //       });
 
// //       if (!res.ok) {
// //         const errorText = await res.text();
// //         throw new Error(errorText || "Failed to create job");
// //       }
 
// //       onSuccess();
// //       Swal.fire({
// //         icon: "success",
// //         title: "Job Posted Successfully!",
// //         text: `${form.title} is now live!`,
// //         confirmButtonColor: "#10b981",
// //       });
// //     } catch (err: any) {
// //       console.error("Create job error:", err);
// //       Swal.fire({
// //         icon: "error",
// //         title: "Failed to Post Job",
// //         text: err.message.includes("already posted")
// //           ? "This job description is already posted!"
// //           : err.message || "Something went wrong",
// //       });
// //     } finally {
// //       setSaving(false);
// //     }
// //   };
 
// //   return (
// //     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
// //       <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
// //         <form onSubmit={handleSubmit}>
// //           <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-8 py-5 flex justify-between items-center z-10">
// //             <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Job Posting</h3>
// //             <button type="button" onClick={onClose} className="text-3xl hover:text-red-600">×</button>
// //           </div>
// //           <div className="p-8 space-y-6">
// //             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
// //               <div><label className="block text-sm font-medium mb-2">Job Title</label><input name="title" value={form.title} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //               <div><label className="block text-sm font-medium mb-2 text-red-600">Job Code *</label><input name="job_code" value={form.job_code} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //               <div><label className="block text-sm font-medium mb-2 text-red-600">Department *</label><input name="department" value={form.department} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //               <div><label className="block text-sm font-medium mb-2 text-red-600">Location *</label><input name="location" value={form.location} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //               <div><label className="block text-sm font-medium mb-2">Employment Type</label><select name="employment_type" value={form.employment_type} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
// //                 <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option>
// //               </select></div>
// //               <div><label className="block text-sm font-medium mb-2">Experience</label><input name="experience_required" value={form.experience_required} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //               <div><label className="block text-sm font-medium mb-2">Salary Range</label><input name="salary_range" value={form.salary_range} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //               <div><label className="block text-sm font-medium mb-2">Openings</label><input name="openings" type="number" value={form.openings} onChange={handleChange} min="1" className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //               <div>
// //                 <label className="block text-sm font-medium mb-2">Posted Date</label>
// //                 <input name="posted_date" type="datetime-local" value={form.posted_date || ""} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
// //               </div>
// //               <div>
// //                 <label className="block text-sm font-medium mb-2">Closing Date (Optional)</label>
// //                 <input name="closing_date" type="datetime-local" value={form.closing_date || ""} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
// //               </div>
// //             </div>
// //             <div><label className="block text-sm font-medium mb-2">Key Skills</label><textarea name="key_skills" value={form.key_skills} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //             <div><label className="block text-sm font-medium mb-2">Additional Skills</label><textarea name="additional_skills" value={form.additional_skills} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
// //             <div><label className="block text-sm font-medium mb-2">Job Description</label><textarea name="jd" value={form.jd} onChange={handleChange} rows={10} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm" /></div>
// //           </div>
// //           <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end gap-4 z-10">
// //             <button type="button" onClick={onClose} className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">Cancel</button>
// //             <button type="submit" disabled={saving} className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-70">
// //               {saving ? "Creating..." : "Create Job Posting"}
// //             </button>
// //           </div>
// //         </form>
// //       </div>
// //     </div>
// //   );
// // }
// // src/pages/HRJobCreation.tsx
// import React, { useEffect, useMemo, useState } from "react";
// import {
//   Eye,
//   Plus,
//   RefreshCw,
//   ChevronLeft,
//   ChevronRight,
//   XCircle,
//   CheckCircle2,
//   AlertCircle,
//   X,
// } from "lucide-react";
// import Swal from "sweetalert2";
 
// type JobTemplate = {
//   id: number;
//   title: string;
//   jd: string;
//   key_skills: string;
//   additional_skills: string;
//   openings: number;
//   minExp?: number;
//   maxExp?: number | null;
//   department?: string; // Added
// };
 
// type JobStatus = {
//   status: "not_posted" | "open" | "closed";
//   closing_date: string | null;
// };
 
// type NewJobPayload = {
//   created_by: number;
//   title: string;
//   job_code: string;
//   department: string;
//   location: string;
//   employment_type: string;
//   experience_required: string;
//   salary_range: string;
//   jd: string;
//   key_skills: string;
//   additional_skills: string;
//   openings: number;
//   posted_date?: string | null;
//   closing_date?: string | null;
//   status: string;
//   approved_by: number;
//   approved_date: string;
// };
 
// const API_BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
// const ITEMS_PER_PAGE = 7;
// const VALID_HR_USER_ID = 10;
 
// export default function HRJobCreation() {
//   const [templates, setTemplates] = useState<JobTemplate[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [createModalOpen, setCreateModalOpen] = useState(false);
//   const [viewModalOpen, setViewModalOpen] = useState(false);
//   const [closeJobModalOpen, setCloseJobModalOpen] = useState(false);
//   const [selectedTemplate, setSelectedTemplate] = useState<JobTemplate | null>(null);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [refreshTrigger, setRefreshTrigger] = useState(0);
//   const [departmentFilter, setDepartmentFilter] = useState("all"); // New filter
 
//   const [jobStatuses, setJobStatuses] = useState<Record<number, JobStatus>>({});
 
//   const loadTemplates = async () => {
//     setLoading(true);
//     try {
//       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//       const token = userData?.token || userData?.Token;
 
//       const res = await fetch(`${API_BASE}/request?approved=true`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
 
//       if (!res.ok) throw new Error("Failed to load templates");
 
//       const templatesData = await res.json();
//       const rawTemplates = Array.isArray(templatesData) ? templatesData : templatesData?.data || [];
//       /////need to fix after user table updated
//       const departmentMap: Record<number, string> = {
//         11: "HR",
//         12: "TCW",
//         13: "Power BI",
//         14: "Fabric",
//       };
//       const mapped: JobTemplate[] = rawTemplates.map((item: any) => ({
//         id: item.JD_ID || item.id,
//         title: item.JobTitle || item.title,
//         jd: item.JobDescription || "",
//         key_skills: item.KeySkills || "",
//         additional_skills: item.AdditionalSkills || "",
//         openings: item.TotalVacancy || 1,
//         minExp: item.MinExperienceYears,
//         maxExp: item.MaxExperienceYears,        
//         department: item.manager_id
//           ? departmentMap[item.manager_id] || "Unknown"
//           : item.department || "Unknown",        
//         //department: item.department || "Unknown", // Extract department
//       }));
 
//       setTemplates(mapped);
//       setCurrentPage(1);
//       mapped.forEach(template => fetchJobStatus(template.id));
//     } catch (err: any) {
//       Swal.fire({ icon: "error", title: "Load Failed", text: err.message });
//     } finally {
//       setLoading(false);
//     }
//   };
 
//   const fetchJobStatus = async (jdId: number) => {
//     try {
//       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//       const token = userData?.token || userData?.Token;
 
//       const res = await fetch(`${API_BASE}/status/${jdId}`, {
//         headers: { Authorization: `Bearer ${token}` },
//       });
 
//       if (res.ok) {
//         const data = await res.json();
//         setJobStatuses(prev => ({
//           ...prev,
//           [jdId]: {
//             status: data.status === "open" ? "open" : data.status === "closed" ? "closed" : "not_posted",
//             closing_date: data.closing_date,
//           },
//         }));
//       }
//     } catch (err) {
//       console.error("Status fetch failed for jd_id:", jdId);
//     }
//   };
 
//   const refreshAllStatuses = () => {
//     templates.forEach(t => fetchJobStatus(t.id));
//     setRefreshTrigger(prev => prev + 1);
//   };
 
//   useEffect(() => {
//     loadTemplates();
//   }, []);
 
//   const getStatus = (jdId: number): { text: string; color: string; icon: React.ReactNode } => {
//     const status = jobStatuses[jdId]?.status;
 
//     if (!status || status === "not_posted") {
//       return { text: "Not Posted", color: "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300", icon: <AlertCircle className="w-4 h-4" /> };
//     }
//     if (status === "closed") {
//       return { text: "Closed", color: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400", icon: <XCircle className="w-4 h-4" /> };
//     }
//     return { text: "Posted", color: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400", icon: <CheckCircle2 className="w-4 h-4" /> };
//   };
 
//   // Filter logic
//   const departments = useMemo(
//     () => ["all", ...Array.from(new Set(templates.map(t => t.department).filter(Boolean)))],
//     [templates]
//   );
 
//   const filtered = useMemo(() => {
//     let list = templates;
//     if (departmentFilter !== "all") {
//       list = list.filter(t => t.department === departmentFilter);
//     }
//     return list;
//   }, [templates, departmentFilter]);
 
//   const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
//   const paginatedTemplates = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
 
//   return (
//     <>
//       <style>{`
//         * { scrollbar-width: thin; scrollbar-color: #9ca3af transparent; }
//         *::-webkit-scrollbar { width: 8px; height: 8px; }
//         *::-webkit-scrollbar-track { background: transparent; }
//         *::-webkit-scrollbar-thumb { background-color: #9ca3af; border-radius: 4px; }
//         .dark *::-webkit-scrollbar-thumb { background-color: #4b5563; }
//       `}</style>
 
//       <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
//         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
//           {/* Header */}
//           <div className="sm:flex sm:items-center sm:justify-between mb-8">
//             <div>
//               <h1 className="text-2xl font-bold text-gray-900 dark:text-white">HR Job Creation Portal</h1>
//               <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
//                 Create & manage job postings
//               </p>
//             </div>
//             <div className="mt-4 sm:mt-0 flex gap-3">
//               <select
//                 value={departmentFilter}
//                 onChange={(e) => {
//                   setDepartmentFilter(e.target.value);
//                   setCurrentPage(1);
//                 }}
//                 className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-sm"
//               >
//                 {departments.map((d) => (
//                   <option key={d} value={d}>
//                     {d === "all" ? "All Departments" : d}
//                   </option>
//                 ))}
//               </select>
//               <button
//                 onClick={loadTemplates}
//                 disabled={loading}
//                 className="flex items-center gap-2 px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-70"
//               >
//                 <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
//                 Refresh
//               </button>
//             </div>
//           </div>
 
//           {/* Table */}
//           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
//                 <thead className="bg-gray-50 dark:bg-gray-900">
//                   <tr>
//                     {/* <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">JD ID</th> */}
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Job Title</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Department</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Openings</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Min Exp
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Max Exp
//                     </th>                    
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Status</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Actions</th>
//                   </tr>
//                 </thead>
//                 <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
//                   {loading ? (
//                     <tr><td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400">Loading...</td></tr>
//                   ) : filtered.length === 0 ? (
//                     <tr><td colSpan={6} className="text-center py-16 text-gray-500 dark:text-gray-400">No approved JDs found.</td></tr>
//                   ) : (
//                     paginatedTemplates.map((job) => {
//                       const statusInfo = getStatus(job.id);
//                       const isPosted = jobStatuses[job.id]?.status === "open";
//                       const isClosed = jobStatuses[job.id]?.status === "closed";
 
//                       return (
//                         <tr key={`${job.id}-${statusInfo.text}-${refreshTrigger}`} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
//                           {/* <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white text-center">{job.id}</td> */}
//                           <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200 max-w-md truncate text-left">{job.title}</td>
//                           <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">{job.department}</td>
//                           <td className="px-6 py-4 text-left text-sm text-gray-700 dark:text-gray-300">{job.openings}</td>
//                           <td className="px-6 py-4 text-left text-sm text-gray-700 dark:text-gray-200">
//                             {job.minExp ?? "—"}
//                           </td>
//                           <td className="px-6 py-4 text-left text-sm text-gray-700 dark:text-gray-200">
//                             {job.maxExp ?? "—"}
//                           </td>                        
//                           <td className="px-6 py-4 text-left">
//                             <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.color}`}>
//                               {statusInfo.icon} {statusInfo.text}
//                             </span>
//                           </td>
//                           <td className="px-6 py-4 text-left">
//                             <div className="flex justify-left gap-3">
//                               <div className="relative group">
//                                 <button
//                                   onClick={() => { setSelectedTemplate(job); setViewModalOpen(true); }}
//                                   className="p-3 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
//                                 >
//                                   <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
//                                 </button>
//                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
//                                   View JD
//                                 </span>
//                               </div>
 
//                               <div className="relative group">
//                                 <button
//                                   onClick={() => { setSelectedTemplate(job); setCreateModalOpen(true); }}
//                                   disabled={isPosted || isClosed}
//                                   className={`p-3 rounded-lg border ${isPosted || isClosed ? "border-gray-400 bg-gray-100 dark:bg-gray-700" : "border-green-500 bg-green-50 dark:bg-green-900/30"} hover:bg-green-100 dark:hover:bg-green-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
//                                 >
//                                   <Plus className={`w-4 h-4 ${isPosted || isClosed ? "text-gray-500" : "text-green-600 dark:text-green-400"}`} />
//                                 </button>
//                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
//                                   Create Job
//                                 </span>
//                               </div>
 
//                               <div className="relative group">
//                                 <button
//                                   onClick={() => { setSelectedTemplate(job); setCloseJobModalOpen(true); }}
//                                   disabled={!isPosted}
//                                   className={`p-3 rounded-lg border ${isPosted ? "border-red-500 bg-red-50 dark:bg-red-900/30" : "border-gray-400 bg-gray-100 dark:bg-gray-700"} hover:bg-red-100 dark:hover:bg-red-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
//                                 >
//                                   <XCircle className={`w-4 h-4 ${isPosted ? "text-red-600 dark:text-red-400" : "text-gray-500"}`} />
//                                 </button>
//                                 <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
//                                   Close Job
//                                 </span>
//                               </div>
//                             </div>
//                           </td>
//                         </tr>
//                       );
//                     })
//                   )}
//                 </tbody>
//               </table>
//             </div>
 
//             {/* Modern Pagination */}
//             {totalPages > 1 && (
//               <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
//                 <div className="text-sm text-gray-700 dark:text-gray-300">
//                   Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
//                   {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} entries
//                 </div>
//                 <div className="mt-3 sm:mt-0 flex items-center gap-1">
//                   <button
//                     onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
//                     disabled={currentPage === 1}
//                     className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     <ChevronLeft className="w-5 h-5" />
//                   </button>
 
//                   {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                     let page = i + 1;
//                     if (totalPages > 5 && currentPage > 3) {
//                       page = currentPage - 3 + i;
//                       if (page > totalPages) page = totalPages;
//                     }
//                     if (page < 1) page = 1;
//                     return page <= totalPages ? (
//                       <button
//                         key={page}
//                         onClick={() => setCurrentPage(page)}
//                         className={`px-3 py-1.5 rounded text-sm font-medium transition ${
//                           currentPage === page
//                             ? "bg-blue-600 text-white"
//                             : "hover:bg-gray-200 dark:hover:bg-gray-700"
//                         }`}
//                       >
//                         {page}
//                       </button>
//                     ) : null;
//                   }).filter(Boolean)}
 
//                   <button
//                     onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
//                     disabled={currentPage === totalPages}
//                     className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     <ChevronRight className="w-5 h-5" />
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
 
//         {/* Modals */}
//         {viewModalOpen && selectedTemplate && <ViewModal job={selectedTemplate} onClose={() => setViewModalOpen(false)} />}
//         {createModalOpen && selectedTemplate && (
//           <CreateJobModal
//             template={selectedTemplate}
//             onClose={() => setCreateModalOpen(false)}
//             onSuccess={() => {
//               setCreateModalOpen(false);
//               refreshAllStatuses();
//             }}
//           />
//         )}
//         {closeJobModalOpen && selectedTemplate && (
//           <CloseJobModal
//             job={selectedTemplate}
//             onClose={() => setCloseJobModalOpen(false)}
//             onSuccess={() => {
//               setCloseJobModalOpen(false);
//               refreshAllStatuses();
//             }}
//           />
//         )}
//       </div>
//     </>
//   );
// }
 
// // View Modal
// function ViewModal({ job, onClose }: { job: JobTemplate; onClose: () => void }) {
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
//       <div className="relative w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
//         <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 text-white px-8 py-6 flex justify-between items-center rounded-t-2xl">
//           <h2 className="text-2xl font-bold">{job.title}</h2>
//           <button onClick={onClose} className="text-white hover:bg-white/20 p-2 rounded-full text-3xl">×</button>
//         </div>
//         <div className="p-8 space-y-8 text-gray-700 dark:text-gray-300">
//           <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//             <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
//               <p className="text-sm font-medium text-blue-600 dark:text-blue-400">Openings</p>
//               <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-2">{job.openings}</p>
//             </div>
//             {(job.minExp || job.maxExp) && (
//               <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-xl p-6">
//                 <p className="text-sm font-medium text-green-600 dark:text-green-400">Experience</p>
//                 <p className="text-xl font-bold text-green-700 dark:text-green-300 mt-2">
//                   {job.minExp ?? 0} – {job.maxExp ?? "Any"} years
//                 </p>
//               </div>
//             )}
//             <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
//               <p className="text-sm font-medium text-purple-600 dark:text-purple-400">JD ID</p>
//               <p className="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-2">{job.id}</p>
//             </div>
//           </div>
//           <div>
//             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Key Skills</h3>
//             <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
//               <p className="whitespace-pre-wrap">{job.key_skills || "—"}</p>
//             </div>
//           </div>
//           {job.additional_skills && (
//             <div>
//               <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Good to Have</h3>
//               <div className="p-6 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl">
//                 <p className="whitespace-pre-wrap">{job.additional_skills}</p>
//               </div>
//             </div>
//           )}
//           <div>
//             <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Job Description</h3>
//             <div className="p-6 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl">
//               <pre className="whitespace-pre-wrap font-sans text-base text-gray-800 dark:text-gray-200">
//                 {job.jd || "Not available"}
//               </pre>
//             </div>
//           </div>
//         </div>
//         <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end">
//           <button onClick={onClose} className="px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium">
//             Close
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
 
// // Close Job Modal
// function CloseJobModal({ job, onClose, onSuccess }: { job: JobTemplate; onClose: () => void; onSuccess: () => void }) {
//   const [closingDate, setClosingDate] = useState("");
//   const [submitting, setSubmitting] = useState(false);
 
//   const handleClose = async () => {
//     if (!closingDate) {
//       Swal.fire({ icon: "warning", title: "Required", text: "Please select closing date and time" });
//       return;
//     }
 
//     setSubmitting(true);
//     try {
//       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//       const token = userData?.token || userData?.Token;
 
//       const res = await fetch(`${API_BASE}/${job.id}/close`, {
//         method: "PATCH",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify({ closing_date: closingDate }),
//       });
 
//       if (!res.ok) throw new Error(await res.text());
 
//       onSuccess();
//       Swal.fire({
//         icon: "success",
//         title: "Job Closed!",
//         text: "The job posting has been closed successfully.",
//         confirmButtonColor: "#10b981",
//       });
//     } catch (err: any) {
//       Swal.fire({ icon: "error", title: "Error", text: err.message || "Failed to close job" });
//     } finally {
//       setSubmitting(false);
//     }
//   };
 
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
//       <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
//         <div className="px-8 py-6 border-b dark:border-gray-700 flex justify-between items-center">
//           <h3 className="text-xl font-bold text-gray-900 dark:text-white">Close Job Posting</h3>
//           <button onClick={onClose} className="text-3xl text-gray-500 hover:text-red-600">×</button>
//         </div>
//         <div className="p-8">
//           <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Closing Date & Time</label>
//           <input
//             type="datetime-local"
//             value={closingDate}
//             onChange={(e) => setClosingDate(e.target.value)}
//             className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
//             min={new Date().toISOString().slice(0, 16)}
//           />
//         </div>
//         <div className="px-8 py-5 border-t dark:border-gray-700 flex justify-end gap-3">
//           <button onClick={onClose} className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">Cancel</button>
//           <button onClick={handleClose} disabled={submitting} className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-70">
//             {submitting ? "Closing..." : "Close Job"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }
 
// // Create Job Modal
// function CreateJobModal({ template, onClose, onSuccess }: { template: JobTemplate; onClose: () => void; onSuccess: () => void }) {
//   const now = new Date();
//   const [form, setForm] = useState<NewJobPayload>({
//     created_by: VALID_HR_USER_ID,
//     approved_by: VALID_HR_USER_ID,
//     approved_date: now.toISOString(),
//     title: template.title,
//     job_code: "",
//     department: "",
//     location: "",
//     employment_type: "Full-time",
//     experience_required: template.minExp ? `${template.minExp}-${template.maxExp || ""}`.replace(/-$/, "") : "",
//     salary_range: "",
//     jd: template.jd,
//     key_skills: template.key_skills,
//     additional_skills: template.additional_skills || "",
//     openings: template.openings,
//     posted_date: now.toISOString().slice(0, 16),
//     closing_date: "",
//     status: "open",
//   });
 
//   const [saving, setSaving] = useState(false);
 
//   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
//     const { name, value } = e.target;
//     if ((name === "posted_date" || name === "closing_date") && value === "") {
//       setForm(prev => ({ ...prev, [name]: null }));
//     } else {
//       setForm(prev => ({ ...prev, [name]: value }));
//     }
//   };
 
//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     if (!form.job_code.trim() || !form.department.trim() || !form.location.trim()) {
//       Swal.fire({ icon: "warning", title: "Required", text: "Job Code, Department and Location are mandatory!" });
//       return;
//     }
 
//     setSaving(true);
//     try {
//       const userData = JSON.parse(localStorage.getItem("userData") || "{}");
//       const token = userData?.token || userData?.Token;
 
//       const payload = {
//         ...form,
//         openings: Number(form.openings),
//         posted_date: form.posted_date || null,
//         closing_date: form.closing_date || null,
//       };
 
//       // CRITICAL FIX: Wrap everything in "job" and send jd_id separately
//       const requestBody = {
//         job: payload,
//         jd_id: template.id
//       };
 
//       const res = await fetch(API_BASE, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           Authorization: `Bearer ${token}`,
//         },
//         body: JSON.stringify(requestBody),
//       });
 
//       if (!res.ok) {
//         const errorText = await res.text();
//         throw new Error(errorText || "Failed to create job");
//       }
 
//       onSuccess();
//       Swal.fire({
//         icon: "success",
//         title: "Job Posted Successfully!",
//         text: `${form.title} is now live!`,
//         confirmButtonColor: "#10b981",
//       });
//     } catch (err: any) {
//       console.error("Create job error:", err);
//       Swal.fire({
//         icon: "error",
//         title: "Failed to Post Job",
//         text: err.message.includes("already posted")
//           ? "This job description is already posted!"
//           : err.message || "Something went wrong",
//       });
//     } finally {
//       setSaving(false);
//     }
//   };
 
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
//       <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
//         <form onSubmit={handleSubmit}>
//           <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-8 py-5 flex justify-between items-center z-10">
//             <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Job Posting</h3>
//             <button type="button" onClick={onClose} className="text-3xl hover:text-red-600">×</button>
//           </div>
//           <div className="p-8 space-y-6">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//               <div><label className="block text-sm font-medium mb-2">Job Title</label><input name="title" value={form.title} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//               <div><label className="block text-sm font-medium mb-2 text-red-600">Job Code *</label><input name="job_code" value={form.job_code} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//               <div><label className="block text-sm font-medium mb-2 text-red-600">Department *</label><input name="department" value={form.department} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//               <div><label className="block text-sm font-medium mb-2 text-red-600">Location *</label><input name="location" value={form.location} onChange={handleChange} required className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//               <div><label className="block text-sm font-medium mb-2">Employment Type</label><select name="employment_type" value={form.employment_type} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
//                 <option>Full-time</option><option>Part-time</option><option>Contract</option><option>Internship</option>
//               </select></div>
//               <div><label className="block text-sm font-medium mb-2">Experience</label><input name="experience_required" value={form.experience_required} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//               <div><label className="block text-sm font-medium mb-2">Salary Range</label><input name="salary_range" value={form.salary_range} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//               <div><label className="block text-sm font-medium mb-2">Openings</label><input name="openings" type="number" value={form.openings} onChange={handleChange} min="1" className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//               <div>
//                 <label className="block text-sm font-medium mb-2">Posted Date</label>
//                 <input name="posted_date" type="datetime-local" value={form.posted_date || ""} onChange={handleChange} required className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//               </div>
//               <div>
//                 <label className="block text-sm font-medium mb-2">Closing Date (Optional)</label>
//                 <input name="closing_date" type="datetime-local" value={form.closing_date || ""} onChange={handleChange} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" />
//               </div>
//             </div>
//             <div><label className="block text-sm font-medium mb-2">Key Skills</label><textarea name="key_skills" value={form.key_skills} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//             <div><label className="block text-sm font-medium mb-2">Additional Skills</label><textarea name="additional_skills" value={form.additional_skills} onChange={handleChange} rows={3} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white" /></div>
//             <div><label className="block text-sm font-medium mb-2">Job Description</label><textarea name="jd" value={form.jd} onChange={handleChange} rows={10} className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm" /></div>
//           </div>
//           <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end gap-4 z-10">
//             <button type="button" onClick={onClose} className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition">Cancel</button>
//             <button type="submit" disabled={saving} className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-70">
//               {saving ? "Creating..." : "Create Job Posting"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }
// src/pages/HRJobCreation.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Plus,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  XCircle,
  CheckCircle2,
  AlertCircle,
  X,
  Search, // ⬅️ for search bar
} from "lucide-react";
import Swal from "sweetalert2";

type JobTemplate = {
  id: number;
  title: string;
  jd: string;
  key_skills: string;
  additional_skills: string;
  openings: number;
  minExp?: number;
  maxExp?: number | null;
  department?: string;
};

type JobStatus = {
  status: "not_posted" | "open" | "closed";
  closing_date: string | null;
};

type NewJobPayload = {
  created_by: number;
  title: string;
  job_code: string;
  department: string;
  location: string;
  employment_type: string;
  experience_required: string;
  salary_range: string;
  jd: string;
  key_skills: string;
  additional_skills: string;
  openings: number;
  posted_date?: string | null;
  closing_date?: string | null;
  status: string;
  approved_by: number;
  approved_date: string;
};

const API_BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
const ITEMS_PER_PAGE = 7;
const VALID_HR_USER_ID = 10;

// ---------- MAIN COMPONENT ----------
export default function HRJobCreation() {
  const [templates, setTemplates] = useState<JobTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [viewModalOpen, setViewModalOpen] = useState(false);
  const [closeJobModalOpen, setCloseJobModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<JobTemplate | null>(
    null
  );
  const [currentPage, setCurrentPage] = useState(1);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // filters
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | "not_posted" | "open" | "closed">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const [jobStatuses, setJobStatuses] = useState<Record<number, JobStatus>>({});

  const loadTemplates = async () => {
    setLoading(true);
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const token = userData?.token || userData?.Token;

      const res = await fetch(`${API_BASE}/request?approved=true`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error("Failed to load templates");

      const templatesData = await res.json();
      const rawTemplates = Array.isArray(templatesData)
        ? templatesData
        : templatesData?.data || [];

      // Map manager_id -> department name
      const departmentMap: Record<number, string> = {
        11: "HR",
        12: "TCW",
        13: "Power BI",
        14: "Fabric",
      };

      const mapped: JobTemplate[] = rawTemplates.map((item: any) => ({
        id: item.JD_ID || item.id,
        title: item.JobTitle || item.title,
        jd: item.JobDescription || "",
        key_skills: item.KeySkills || "",
        additional_skills: item.AdditionalSkills || "",
        openings: item.TotalVacancy || 1,
        minExp: item.MinExperienceYears,
        maxExp: item.MaxExperienceYears,
        department: item.manager_id
          ? departmentMap[item.manager_id] || "Unknown"
          : item.department || "Unknown",
      }));

      setTemplates(mapped);
      setCurrentPage(1);
      mapped.forEach((template) => fetchJobStatus(template.id));
    } catch (err: any) {
      Swal.fire({ icon: "error", title: "Load Failed", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const fetchJobStatus = async (jdId: number) => {
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const token = userData?.token || userData?.Token;

      const res = await fetch(`${API_BASE}/status/${jdId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setJobStatuses((prev) => ({
          ...prev,
          [jdId]: {
            status:
              data.status === "open"
                ? "open"
                : data.status === "closed"
                ? "closed"
                : "not_posted",
            closing_date: data.closing_date,
          },
        }));
      }
    } catch (err) {
      console.error("Status fetch failed for jd_id:", jdId);
    }
  };

  const refreshAllStatuses = () => {
    templates.forEach((t) => fetchJobStatus(t.id));
    setRefreshTrigger((prev) => prev + 1);
  };

  useEffect(() => {
    loadTemplates();
  }, []);

  const getStatus = (
    jdId: number
  ): { text: string; color: string; icon: React.ReactNode } => {
    const status = jobStatuses[jdId]?.status;

    if (!status || status === "not_posted") {
      return {
        text: "Not Posted",
        color:
          "bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300",
        icon: <AlertCircle className="w-4 h-4" />,
      };
    }
    if (status === "closed") {
      return {
        text: "Closed",
        color:
          "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
        icon: <XCircle className="w-4 h-4" />,
      };
    }
    return {
      text: "Posted",
      color:
        "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
      icon: <CheckCircle2 className="w-4 h-4" />,
    };
  };

  // Filter options
  const departments = useMemo(
    () => [
      "all",
      ...Array.from(new Set(templates.map((t) => t.department).filter(Boolean))),
    ],
    [templates]
  );

  const statusOptions = [
    { value: "all" as const, label: "All statuses" },
    { value: "not_posted" as const, label: "Not posted" },
    { value: "open" as const, label: "Open" },
    { value: "closed" as const, label: "Closed" },
  ];

  // List filtering (search + department + status)
  const filtered = useMemo(() => {
    let list = templates;

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((t) => {
        return (
          (t.title || "").toLowerCase().includes(q) ||
          (t.department || "").toLowerCase().includes(q) ||
          (t.jd || "").toLowerCase().includes(q) ||
          String(t.id || "").toLowerCase().includes(q)
        );
      });
    }

    if (departmentFilter !== "all") {
      list = list.filter((t) => t.department === departmentFilter);
    }

    if (statusFilter !== "all") {
      list = list.filter((t) => {
        const st = jobStatuses[t.id]?.status ?? "not_posted";
        return st === statusFilter;
      });
    }

    return list;
  }, [templates, departmentFilter, statusFilter, searchQuery, jobStatuses]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE) || 1;
  const paginatedTemplates = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const clearAllFilters = () => {
    setSearchQuery("");
    setDepartmentFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  };

  return (
    <>
      <style>{`
        * { scrollbar-width: thin; scrollbar-color: #9ca3af transparent; }
        *::-webkit-scrollbar { width: 8px; height: 8px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background-color: #9ca3af; border-radius: 4px; }
        .dark *::-webkit-scrollbar-thumb { background-color: #4b5563; }
      `}</style>

      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header text */}
          {/* <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              HR Job Creation Portal
            </h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
              Create &amp; manage job postings
            </p>
          </div> */}

          {/* FILTER BAR: search + department + status + clear + refresh */}
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
            <div className="flex flex-wrap items-end gap-4">
              {/* Search */}
              <div className="relative flex-1 min-w-[260px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search job title, department or JD..."
                  className="w-full pl-9 pr-8 py-2.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
                />
                {searchQuery && (
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
                  >
                    <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
                  </button>
                )}
              </div>

              {/* Department filter */}
              <div className="w-56">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Department
                </label>
                <select
                  value={departmentFilter}
                  onChange={(e) => {
                    setDepartmentFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
                >
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d === "all" ? "All departments" : d}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status filter */}
              <div className="w-56">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value as typeof statusFilter)
                  }
                  className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
                >
                  {statusOptions.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Buttons */}
              <div className="flex items-end gap-2 ml-auto">
                <button
                  onClick={clearAllFilters}
                  className="px-5 py-2.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-xs font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600 whitespace-nowrap"
                >
                  Clear All Filters
                </button>

                <button
                  onClick={loadTemplates}
                  disabled={loading}
                  className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-semibold disabled:opacity-70 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-4 h-5 ${loading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Job Title
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Department
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Openings
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Min Exp
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Max Exp
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="text-center py-16 text-gray-500 dark:text-gray-400"
                      >
                        Loading...
                      </td>
                    </tr>
                  ) : filtered.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="text-center py-16 text-gray-500 dark:text-gray-400"
                      >
                        No approved JDs found.
                      </td>
                    </tr>
                  ) : (
                    paginatedTemplates.map((job) => {
                      const statusInfo = getStatus(job.id);
                      const isPosted = jobStatuses[job.id]?.status === "open";
                      const isClosed = jobStatuses[job.id]?.status === "closed";

                      return (
                        <tr
                          key={`${job.id}-${statusInfo.text}-${refreshTrigger}`}
                          className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                        >
                          <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200 max-w-md truncate text-left">
                            {job.title}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
                            {job.department}
                          </td>
                          <td className="px-6 py-4 text-left text-sm text-gray-700 dark:text-gray-300">
                            {job.openings}
                          </td>
                          <td className="px-6 py-4 text-left text-sm text-gray-700 dark:text-gray-200">
                            {job.minExp ?? "—"}
                          </td>
                          <td className="px-6 py-4 text-left text-sm text-gray-700 dark:text-gray-200">
                            {job.maxExp ?? "—"}
                          </td>
                          <td className="px-6 py-4 text-left">
                            <span
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${statusInfo.color}`}
                            >
                              {statusInfo.icon} {statusInfo.text}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-left">
                            <div className="flex justify-left gap-3">
                              {/* View JD */}
                              <div className="relative group">
                                <button
                                  onClick={() => {
                                    setSelectedTemplate(job);
                                    setViewModalOpen(true);
                                  }}
                                  className="p-3 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
                                >
                                  <Eye className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                                </button>
                                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                  View JD
                                </span>
                              </div>

                              {/* Create Job */}
                              <div className="relative group">
                                <button
                                  onClick={() => {
                                    setSelectedTemplate(job);
                                    setCreateModalOpen(true);
                                  }}
                                  disabled={isPosted || isClosed}
                                  className={`p-3 rounded-lg border ${
                                    isPosted || isClosed
                                      ? "border-gray-400 bg-gray-100 dark:bg-gray-700"
                                      : "border-green-500 bg-green-50 dark:bg-green-900/30"
                                  } hover:bg-green-100 dark:hover:bg-green-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                  <Plus
                                    className={`w-4 h-4 ${
                                      isPosted || isClosed
                                        ? "text-gray-500"
                                        : "text-green-600 dark:text-green-400"
                                    }`}
                                  />
                                </button>
                                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                  Create Job
                                </span>
                              </div>

                              {/* Close Job */}
                              <div className="relative group">
                                <button
                                  onClick={() => {
                                    setSelectedTemplate(job);
                                    setCloseJobModalOpen(true);
                                  }}
                                  disabled={!isPosted}
                                  className={`p-3 rounded-lg border ${
                                    isPosted
                                      ? "border-red-500 bg-red-50 dark:bg-red-900/30"
                                      : "border-gray-400 bg-gray-100 dark:bg-gray-700"
                                  } hover:bg-red-100 dark:hover:bg-red-900/50 transition disabled:opacity-50 disabled:cursor-not-allowed`}
                                >
                                  <XCircle
                                    className={`w-4 h-4 ${
                                      isPosted
                                        ? "text-red-600 dark:text-red-400"
                                        : "text-gray-500"
                                    }`}
                                  />
                                </button>
                                <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 bg-gray-800 dark:bg-gray-200 text-white dark:text-gray-900 text-xs font-medium rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                                  Close Job
                                </span>
                              </div>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Showing {(currentPage - 1) * ITEMS_PER_PAGE + 1} to{" "}
                  {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of{" "}
                  {filtered.length} entries
                </div>
                <div className="mt-3 sm:mt-0 flex items-center gap-1">
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.max(1, p - 1))
                    }
                    disabled={currentPage === 1}
                    className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-5 h-5" />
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
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Modals */}
        {viewModalOpen && selectedTemplate && (
          <ViewModal
            job={selectedTemplate}
            onClose={() => setViewModalOpen(false)}
          />
        )}
        {createModalOpen && selectedTemplate && (
          <CreateJobModal
            template={selectedTemplate}
            onClose={() => setCreateModalOpen(false)}
            onSuccess={() => {
              setCreateModalOpen(false);
              refreshAllStatuses();
            }}
          />
        )}
        {closeJobModalOpen && selectedTemplate && (
          <CloseJobModal
            job={selectedTemplate}
            onClose={() => setCloseJobModalOpen(false)}
            onSuccess={() => {
              setCloseJobModalOpen(false);
              refreshAllStatuses();
            }}
          />
        )}
      </div>
    </>
  );
}

// ---------- View Modal ----------
function ViewModal({
  job,
  onClose,
}: {
  job: JobTemplate;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="relative w-full max-w-4xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[90vh] overflow-y-auto border border-gray-200 dark:border-gray-700">
        <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-700 dark:to-blue-800 text-white px-8 py-6 flex justify-between items-center rounded-t-2xl">
          <h2 className="text-2xl font-bold">{job.title}</h2>
          <button
            onClick={onClose}
            className="text-white hover:bg-white/20 p-2 rounded-full text-3xl"
          >
            ×
          </button>
        </div>
        <div className="p-8 space-y-8 text-gray-700 dark:text-gray-300">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl p-6">
              <p className="text-sm font-medium text-blue-600 dark:text-blue-400">
                Openings
              </p>
              <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-2">
                {job.openings}
              </p>
            </div>
            {(job.minExp || job.maxExp) && (
              <div className="bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 rounded-xl p-6">
                <p className="text-sm font-medium text-green-600 dark:text-green-400">
                  Experience
                </p>
                <p className="text-xl font-bold text-green-700 dark:text-green-300 mt-2">
                  {job.minExp ?? 0} – {job.maxExp ?? "Any"} years
                </p>
              </div>
            )}
            <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-800 rounded-xl p-6">
              <p className="text-sm font-medium text-purple-600 dark:text-purple-400">
                JD ID
              </p>
              <p className="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-2">
                {job.id}
              </p>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Key Skills
            </h3>
            <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-200 dark:border-gray-600">
              <p className="whitespace-pre-wrap">{job.key_skills || "—"}</p>
            </div>
          </div>
          {job.additional_skills && (
            <div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                Good to Have
              </h3>
              <div className="p-6 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 rounded-xl">
                <p className="whitespace-pre-wrap">{job.additional_skills}</p>
              </div>
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
              Job Description
            </h3>
            <div className="p-6 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl">
              <pre className="whitespace-pre-wrap font-sans text-base text-gray-800 dark:text-gray-200">
                {job.jd || "Not available"}
              </pre>
            </div>
          </div>
        </div>
        <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end">
          <button
            onClick={onClose}
            className="px-8 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Close Job Modal ----------
function CloseJobModal({
  job,
  onClose,
  onSuccess,
}: {
  job: JobTemplate;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [closingDate, setClosingDate] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleClose = async () => {
    if (!closingDate) {
      Swal.fire({
        icon: "warning",
        title: "Required",
        text: "Please select closing date and time",
      });
      return;
    }

    setSubmitting(true);
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const token = userData?.token || userData?.Token;

      const res = await fetch(`${API_BASE}/${job.id}/close`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ closing_date: closingDate }),
      });

      if (!res.ok) throw new Error(await res.text());

      onSuccess();
      Swal.fire({
        icon: "success",
        title: "Job Closed!",
        text: "The job posting has been closed successfully.",
        confirmButtonColor: "#10b981",
      });
    } catch (err: any) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: err.message || "Failed to close job",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
        <div className="px-8 py-6 border-b dark:border-gray-700 flex justify-between items-center">
          <h3 className="text-xl font-bold text-gray-900 dark:text:white">
            Close Job Posting
          </h3>
          <button
            onClick={onClose}
            className="text-3xl text-gray-500 hover:text-red-600"
          >
            ×
          </button>
        </div>
        <div className="p-8">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
            Closing Date &amp; Time
          </label>
          <input
            type="datetime-local"
            value={closingDate}
            onChange={(e) => setClosingDate(e.target.value)}
            className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            min={new Date().toISOString().slice(0, 16)}
          />
        </div>
        <div className="px-8 py-5 border-t dark:border-gray-700 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            Cancel
          </button>
          <button
            onClick={handleClose}
            disabled={submitting}
            className="px-8 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg disabled:opacity-70"
          >
            {submitting ? "Closing..." : "Close Job"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- Create Job Modal ----------
function CreateJobModal({
  template,
  onClose,
  onSuccess,
}: {
  template: JobTemplate;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const now = new Date();
  const [form, setForm] = useState<NewJobPayload>({
    created_by: VALID_HR_USER_ID,
    approved_by: VALID_HR_USER_ID,
    approved_date: now.toISOString(),
    title: template.title,
    job_code: "",
    department: "",
    location: "",
    employment_type: "Full-time",
    experience_required: template.minExp
      ? `${template.minExp}-${template.maxExp || ""}`.replace(/-$/, "")
      : "",
    salary_range: "",
    jd: template.jd,
    key_skills: template.key_skills,
    additional_skills: template.additional_skills || "",
    openings: template.openings,
    posted_date: now.toISOString().slice(0, 16),
    closing_date: "",
    status: "open",
  });

  const [saving, setSaving] = useState(false);

  const handleChange = (
    e:
      | React.ChangeEvent<HTMLInputElement>
      | React.ChangeEvent<HTMLTextAreaElement>
      | React.ChangeEvent<HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if ((name === "posted_date" || name === "closing_date") && value === "") {
      setForm((prev) => ({ ...prev, [name]: null as any }));
    } else {
      setForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.job_code.trim() ||
      !form.department.trim() ||
      !form.location.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required",
        text: "Job Code, Department and Location are mandatory!",
      });
      return;
    }

    setSaving(true);
    try {
      const userData = JSON.parse(localStorage.getItem("userData") || "{}");
      const token = userData?.token || userData?.Token;

      const payload = {
        ...form,
        openings: Number(form.openings),
        posted_date: form.posted_date || null,
        closing_date: form.closing_date || null,
      };

      const requestBody = {
        job: payload,
        jd_id: template.id,
      };

      const res = await fetch(API_BASE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(errorText || "Failed to create job");
      }

      onSuccess();
      Swal.fire({
        icon: "success",
        title: "Job Posted Successfully!",
        text: `${form.title} is now live!`,
        confirmButtonColor: "#10b981",
      });
    } catch (err: any) {
      console.error("Create job error:", err);
      Swal.fire({
        icon: "error",
        title: "Failed to Post Job",
        text: err.message.includes("already posted")
          ? "This job description is already posted!"
          : err.message || "Something went wrong",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
      <div className="w-full max-w-5xl max-h-[90vh] overflow-y-auto bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700">
        <form onSubmit={handleSubmit}>
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b dark:border-gray-700 px-8 py-5 flex justify-between items-center z-10">
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              Create New Job Posting
            </h3>
            <button
              type="button"
              onClick={onClose}
              className="text-3xl hover:text-red-600"
            >
              ×
            </button>
          </div>
          <div className="p-8 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Job Title
                </label>
                <input
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-red-600">
                  Job Code *
                </label>
                <input
                  name="job_code"
                  value={form.job_code}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-red-600">
                  Department *
                </label>
                <input
                  name="department"
                  value={form.department}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2 text-red-600">
                  Location *
                </label>
                <input
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-red-500 dark:border-red-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Employment Type
                </label>
                <select
                  name="employment_type"
                  value={form.employment_type}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option>Full-time</option>
                  <option>Part-time</option>
                  <option>Contract</option>
                  <option>Internship</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Experience
                </label>
                <input
                  name="experience_required"
                  value={form.experience_required}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Salary Range
                </label>
                <input
                  name="salary_range"
                  value={form.salary_range}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Openings
                </label>
                <input
                  name="openings"
                  type="number"
                  value={form.openings}
                  onChange={handleChange}
                  min="1"
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Posted Date
                </label>
                <input
                  name="posted_date"
                  type="datetime-local"
                  value={form.posted_date || ""}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Closing Date (Optional)
                </label>
                <input
                  name="closing_date"
                  type="datetime-local"
                  value={form.closing_date || ""}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Key Skills
              </label>
              <textarea
                name="key_skills"
                value={form.key_skills}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Additional Skills
              </label>
              <textarea
                name="additional_skills"
                value={form.additional_skills}
                onChange={handleChange}
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Job Description
              </label>
              <textarea
                name="jd"
                value={form.jd}
                onChange={handleChange}
                rows={10}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
              />
            </div>
          </div>
          <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t dark:border-gray-700 px-8 py-5 flex justify-end gap-4 z-10">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg disabled:opacity-70"
            >
              {saving ? "Creating..." : "Create Job Posting"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
