// // // src/pages/JDApprovalList.tsx
// // import React, { useEffect, useMemo, useState } from "react";
// // import {
// //   Eye,
// //   Trash2,
// //   ToggleLeft,
// //   ToggleRight,
// //   RefreshCw,
// //   X,
// //   ChevronLeft,
// //   ChevronRight,
// //   Search,
// // } from "lucide-react";
// // import Swal from "sweetalert2";

// // type JobRequestDto = {
// //   JD_ID: number;
// //   manager_id: number;
// //   JobTitle: string;
// //   JobDescription: string;
// //   MinExperienceYears: number;
// //   MaxExperienceYears?: number | null;
// //   KeySkills?: string | null;
// //   AdditionalSkills?: string | null;
// //   TotalVacancy: number;
// //   management_approval: boolean;
// //   department?: string | null;
// //   status?: string | null;
// //   created_at?: string | null;
// //   created_by?: string | null;
// //   modified_at?: string | null;
// //   modified_by?: string | null;
// // };

// // type Row = {
// //   id: string;
// //   jd_id: number;
// //   title: string;
// //   description: string;
// //   minExp: number;
// //   maxExp?: number | null;
// //   keySkills?: string | null;
// //   totalVacancy: number;
// //   approved: boolean;
// //   department?: string;
// //   status?: string;
// //   createdAt?: string;
// //   createdBy?: string;
// //   modifiedAt?: string;
// //   modifiedBy?: string;
// // };

// // const BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
// // const PAGE_SIZE = 7;

// // function getStatusBadgeStyle(status: string | undefined) {
// //   switch ((status || "").toLowerCase()) {
// //     case "approved":
// //       return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
// //     case "unapproved":
// //       return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
// //     default:
// //       return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
// //   }
// // }

// // async function isJobPosted(jd_id: number): Promise<boolean> {
// //   try {
// //     const res = await fetch(`${BASE}/status/${jd_id}`);
// //     if (!res.ok) return false;
// //     const data = await res.json();
// //     return data.status === "open" || data.status === "closed";
// //   } catch {
// //     return false;
// //   }
// // }

// // export default function JDApprovalList() {
// //   const [rows, setRows] = useState<Row[]>([]);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState<string | null>(null);

// //   // filters + search
// //   const [searchQuery, setSearchQuery] = useState("");
// //   const [departmentFilter, setDepartmentFilter] = useState("all");
// //   const [statusFilter, setStatusFilter] = useState("all");

// //   const [currentPage, setCurrentPage] = useState(1);
// //   const [togglingIds, setTogglingIds] = useState<Set<number>>(new Set());

// //   // view modal (uses same style as JDCreation view modal)
// //   const [isViewOpen, setIsViewOpen] = useState(false);
// //   const [viewRow, setViewRow] = useState<Row | null>(null);

// //   useEffect(() => {
// //     loadData();
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, []);

// //   const loadData = async () => {
// //     setLoading(true);
// //     setError(null);
// //     try {
// //       const res = await fetch(`${BASE}/request`, {
// //         method: "GET",
// //         headers: {
// //           Accept: "application/json",
// //         },
// //       });

// //       if (!res.ok) {
// //         const text = await res.text();
// //         throw new Error(`Failed to load JDs: ${res.status} ${text || res.statusText}`);
// //       }

// //       const data: JobRequestDto[] = await res.json();

// //       setRows(
// //         data.map((d) => ({
// //           id: `jd_${d.JD_ID}`,
// //           jd_id: d.JD_ID,
// //           title: d.JobTitle,
// //           description: d.JobDescription,
// //           minExp: d.MinExperienceYears,
// //           maxExp: d.MaxExperienceYears ?? undefined,
// //           keySkills: d.KeySkills ?? undefined,
// //           totalVacancy: d.TotalVacancy,
// //           approved: !!d.management_approval,
// //           department: d.department ?? "Unknown",
// //           status: (d as any).status ?? undefined,
// //           createdAt: d.created_at ?? undefined,
// //           createdBy: d.created_by ?? undefined,
// //           modifiedAt: d.modified_at ?? undefined,
// //           modifiedBy: d.modified_by ?? undefined,
// //         }))
// //       );
// //       setCurrentPage(1);
// //     } catch (err: any) {
// //       console.error("Load JDs error:", err);
// //       setError(err.message || "Failed to load job requests");
// //     } finally {
// //       setLoading(false);
// //     }
// //   };

// //   const toggleApproval = async (row: Row) => {
// //     const willUnapprove = row.approved;
// //     if (willUnapprove && (await isJobPosted(row.jd_id))) {
// //       Swal.fire({ icon: "warning", title: "Blocked", text: "Job already posted. Contact HR." });
// //       return;
// //     }

// //     setTogglingIds((prev) => new Set(prev).add(row.jd_id));
// //     // optimistic update
// //     setRows((prev) => prev.map((r) => (r.jd_id === row.jd_id ? { ...r, approved: !r.approved } : r)));

// //     try {
// //       const res = await fetch(`${BASE}/request/${row.jd_id}/approve`, {
// //         method: "PATCH",
// //         headers: { "Content-Type": "application/json" },
// //         body: JSON.stringify({ approve: !row.approved }),
// //       });
// //       if (!res.ok) throw new Error();
// //     } catch {
// //       // revert
// //       setRows((prev) => prev.map((r) => (r.jd_id === row.jd_id ? { ...r, approved: row.approved } : r)));
// //       Swal.fire({ icon: "error", title: "Failed to update status" });
// //     } finally {
// //       setTogglingIds((prev) => {
// //         const next = new Set(prev);
// //         next.delete(row.jd_id);
// //         return next;
// //       });
// //     }
// //   };

// //   const blockIfPosted = async (row: Row, action: string) => {
// //     if (await isJobPosted(row.jd_id)) {
// //       Swal.fire({ icon: "warning", title: "Action Blocked", text: `JD "${row.title}" is already posted. Contact HR to ${action}.` });
// //       return true;
// //     }
// //     return false;
// //   };

// //   const openViewModal = (row: Row) => {
// //     setViewRow(row);
// //     setIsViewOpen(true);
// //   };

// //   const closeViewModal = () => {
// //     setIsViewOpen(false);
// //     setViewRow(null);
// //   };

// //   const deleteJD = async (row: Row) => {
// //     if (await blockIfPosted(row, "delete")) return;

// //     const confirm = await Swal.fire({
// //       title: "Delete JD?",
// //       text: `"${row.title}" will be deleted permanently`,
// //       icon: "warning",
// //       showCancelButton: true,
// //       confirmButtonColor: "#ef4444",
// //       confirmButtonText: "Yes, delete",
// //     });
// //     if (!confirm.isConfirmed) return;

// //     try {
// //       await fetch(`${BASE}/request/${row.jd_id}`, { method: "DELETE" });
// //       setRows((prev) => prev.filter((r) => r.jd_id !== row.jd_id));
// //       Swal.fire({ icon: "success", title: "Deleted!", timer: 1500, showConfirmButton: false });
// //     } catch {
// //       Swal.fire({ icon: "error", title: "Delete Failed" });
// //     }
// //   };

// //   const departments = useMemo(() => ["all", ...Array.from(new Set(rows.map((r) => r.department).filter(Boolean)))], [rows]);
// //   const statuses = useMemo(
// //     () => ["all", ...Array.from(new Set(rows.map((r) => (r.status ?? (r.approved ? "approved" : "unapproved")).toString()).filter(Boolean)))],
// //     [rows]
// //   );

// //   const filtered = useMemo(() => {
// //     let list = rows;
// //     const q = searchQuery.trim().toLowerCase();
// //     if (q) {
// //       list = list.filter((r) => {
// //         return (
// //           String(r.title || "").toLowerCase().includes(q) ||
// //           String(r.description || "").toLowerCase().includes(q) ||
// //           String(r.jd_id || "").toLowerCase().includes(q) ||
// //           String(r.department || "").toLowerCase().includes(q)
// //         );
// //       });
// //     }
// //     if (departmentFilter !== "all") {
// //       list = list.filter((r) => r.department === departmentFilter);
// //     }
// //     if (statusFilter !== "all") {
// //       list = list.filter((r) => {
// //         const s = (r.status || (r.approved ? "approved" : "unapproved") || "").toString().toLowerCase();
// //         return s === statusFilter.toLowerCase();
// //       });
// //     }
// //     return list.sort((a, b) => (b.modifiedAt || b.createdAt || "").localeCompare(a.modifiedAt || a.createdAt || ""));
// //   }, [rows, searchQuery, departmentFilter, statusFilter]);

// //   const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
// //   const pageData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

// //   useEffect(() => {
// //     if (currentPage > totalPages) setCurrentPage(totalPages);
// //   }, [currentPage, totalPages]);

// //   function clearAllFilters() {
// //     setSearchQuery("");
// //     setDepartmentFilter("all");
// //     setStatusFilter("all");
// //     setCurrentPage(1);
// //   }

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
// //           {/* Filter card matching applicants style: white background, big search, filters row */}
// //           <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
// //             {/* Row 1: big search */}
// //             <div className="mb-4">
// //               <div className="relative max-w-4xl">
// //                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
// //                 <input
// //                   value={searchQuery}
// //                   onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
// //                   placeholder="Search job title, description or id..."
// //                   className="w-full pl-9 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
// //                 />
// //                 {searchQuery && (
// //                   <button onClick={() => { setSearchQuery(""); setCurrentPage(1); }} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600">
// //                     <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
// //                   </button>
// //                 )}
// //               </div>
// //             </div>

// //             {/* Row 2: filters with Clear on right */}
// //             <div className="flex flex-col sm:flex-row sm:items-center gap-3">
// //               <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 flex-1">
// //                 <div>
// //                   <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
// //                     Department
// //                   </label>
// //                   <select
// //                     value={departmentFilter}
// //                     onChange={(e) => { setDepartmentFilter(e.target.value); setCurrentPage(1); }}
// //                     className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
// //                   >
// //                     {departments.map((d) => (
// //                       <option key={d} value={d}>
// //                         {d === "all" ? "All departments" : d}
// //                       </option>
// //                     ))}
// //                   </select>
// //                 </div>

// //                 <div>
// //                   <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
// //                     Status
// //                   </label>
// //                   <select
// //                     value={statusFilter}
// //                     onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
// //                     className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
// //                   >
// //                     {statuses.map((s) => (
// //                       <option key={s} value={s}>
// //                         {s === "all" ? "All statuses" : s}
// //                       </option>
// //                     ))}
// //                   </select>
// //                 </div>

// //                 {/* placeholders keep grid alignment like screenshot */}
// //                 <div />
// //                 <div />
// //               </div>

// //               <div className="ml-auto flex items-center gap-3">
// //                 <button onClick={clearAllFilters} className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600">
// //                   Clear All Filters
// //                 </button>

// //                 <button onClick={loadData} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-70">
// //                   <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
// //                   Refresh
// //                 </button>
// //               </div>
// //             </div>
// //           </div>

// //           {error && (
// //             <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
// //               {error}
// //             </div>
// //           )}

// //           {/* Table card */}
// //           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
// //             <div className="overflow-x-auto">
// //               <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
// //                 <thead className="bg-gray-50 dark:bg-gray-900">
// //                   <tr>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Job Title</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Department</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Vacancies</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Min Exp</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Status</th>
// //                     <th className="px-6 py-4 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Actions</th>
// //                   </tr>
// //                 </thead>

// //                 <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
// //                   {!loading && pageData.length === 0 && (
// //                     <tr>
// //                       <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">No job requests found</td>
// //                     </tr>
// //                   )}

// //                   {loading && (
// //                     <tr>
// //                       <td colSpan={6} className="px-6 py-10 text-center">
// //                         <div className="flex flex-col items-center gap-2">
// //                           <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
// //                           <div className="text-sm text-gray-600 dark:text-gray-300">Loading JDs...</div>
// //                         </div>
// //                       </td>
// //                     </tr>
// //                   )}

// //                   {pageData.map((row) => {
// //                     const isToggling = togglingIds.has(row.jd_id);
// //                     return (
// //                       <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
// //                         <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white text-center">{row.title}</td>
// //                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">{row.department}</td>
// //                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">{row.totalVacancy ?? "-"}</td>
// //                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">{row.minExp} yrs</td>
// //                         <td className="px-6 py-4 text-center">
// //                           <div className="flex justify-center items-center gap-3">
// //                             <button
// //                               onClick={() => toggleApproval(row)}
// //                               disabled={isToggling}
// //                               className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
// //                                 isToggling
// //                                   ? !row.approved
// //                                     ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
// //                                     : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
// //                                   : row.approved
// //                                     ? "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
// //                                     : "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400"
// //                               } ${isToggling ? "opacity-70 cursor-not-allowed" : ""}`}
// //                             >
// //                               {isToggling ? (
// //                                 <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
// //                               ) : row.approved ? (
// //                                 <ToggleRight className="w-5 h-5" />
// //                               ) : (
// //                                 <ToggleLeft className="w-5 h-5" />
// //                               )}
// //                               {isToggling ? "Updating..." : row.approved ? "Approved" : "Unapproved"}
// //                             </button>
// //                           </div>
// //                         </td>

// //                         <td className="px-6 py-4">
// //                           <div className="flex justify-center items-center gap-3">
// //                             <button onClick={() => openViewModal(row)} className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95" title="View">
// //                               <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
// //                             </button>

// //                             <button onClick={() => deleteJD(row)} className="p-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition hover:scale-110 active:scale-95" title="Delete">
// //                               <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
// //                             </button>
// //                           </div>
// //                         </td>
// //                       </tr>
// //                     );
// //                   })}
// //                 </tbody>
// //               </table>
// //             </div>

// //             {/* Pagination */}
// //             {totalPages > 1 && (
// //               <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
// //                 <div className="text-sm text-gray-700 dark:text-gray-300">
// //                   Showing {(currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} entries
// //                 </div>

// //                 <div className="mt-3 sm:mt-0 flex items-center gap-1">
// //                   <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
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
// //                       <button key={page} onClick={() => setCurrentPage(page)} className={`px-3 py-1.5 rounded text-sm font-medium transition ${currentPage === page ? "bg-blue-600 text-white" : "hover:bg-gray-200 dark:hover:bg-gray-700"}`}>
// //                         {page}
// //                       </button>
// //                     ) : null;
// //                   }).filter(Boolean)}

// //                   <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
// //                     <ChevronRight className="w-5 h-5" />
// //                   </button>
// //                 </div>
// //               </div>
// //             )}
// //           </div>
// //         </div>
// //       </div>

// //       {/* View Modal: same eye modal style as JDCreation (read-only form) */}
// //       {isViewOpen && viewRow && (
// //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
// //           <div className="absolute inset-0 bg-black/40" onClick={closeViewModal} />
// //           <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">
// //             {/* HEADER */}
// //             <div className="flex items-center justify-between px-6 py-5 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
// //               <h3 className="text-xl font-semibold text-gray-900 dark:text-white">View Job Request — {viewRow.title}</h3>
// //               <button onClick={closeViewModal} className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition">
// //                 <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //               </button>
// //             </div>

// //             {/* BODY */}
// //             <div className="p-6 overflow-y-auto max-h-[70vh]">
// //               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Job Title</label>
// //                   <input value={viewRow.title} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Vacancies</label>
// //                   <input value={viewRow.totalVacancy ?? 1} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Min Experience (years)</label>
// //                   <input value={viewRow.minExp ?? 0} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Max Experience (years)</label>
// //                   <input value={viewRow.maxExp ?? ""} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
// //                 </div>

// //                 <div className="sm:col-span-2">
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Key Skills (comma separated)</label>
// //                   <input value={viewRow.keySkills ?? ""} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
// //                 </div>

// //                 <div className="sm:col-span-2">
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Job Description</label>
// //                   <textarea value={viewRow.description ?? ""} readOnly disabled rows={6} className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
// //                 </div>
// //               </div>

// //               <div className="mt-6 flex items-center justify-end">
// //                 <button onClick={closeViewModal} className="px-4 py-2 rounded-md border bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Close</button>
// //               </div>
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </>
// //   );
// // }
// // src/pages/JDApprovalList.tsx
// import React, { useEffect, useMemo, useState } from "react";
// import {
//   Eye,
//   Trash2,
//   ToggleLeft,
//   ToggleRight,
//   RefreshCw,
//   X,
//   ChevronLeft,
//   ChevronRight,
//   Search,
// } from "lucide-react";
// import Swal from "sweetalert2";

// type JobRequestDto = {
//   JD_ID: number;
//   manager_id: number;
//   JobTitle: string;
//   JobDescription: string;
//   MinExperienceYears: number;
//   MaxExperienceYears?: number | null;
//   KeySkills?: string | null;
//   AdditionalSkills?: string | null;
//   TotalVacancy: number;
//   management_approval: boolean;
//   department?: string | null;
//   status?: string | null;
//   created_at?: string | null;
//   created_by?: string | null;
//   modified_at?: string | null;
//   modified_by?: string | null;
// };

// type Row = {
//   id: string;
//   jd_id: number;
//   title: string;
//   description: string;
//   minExp: number;
//   maxExp?: number | null;
//   keySkills?: string | null;
//   totalVacancy: number;
//   approved: boolean;
//   department?: string;
//   status?: string;
//   createdAt?: string;
//   createdBy?: string;
//   modifiedAt?: string;
//   modifiedBy?: string;
// };

// const BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
// const PAGE_SIZE = 7;

// function getStatusBadgeStyle(status: string | undefined) {
//   switch ((status || "").toLowerCase()) {
//     case "approved":
//       return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
//     case "unapproved":
//       return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
//     default:
//       return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
//   }
// }

// async function isJobPosted(jd_id: number): Promise<boolean> {
//   try {
//     const res = await fetch(`${BASE}/status/${jd_id}`);
//     if (!res.ok) return false;
//     const data = await res.json();
//     return data.status === "open" || data.status === "closed";
//   } catch {
//     return false;
//   }
// }

// export default function JDApprovalList() {
//   const [rows, setRows] = useState<Row[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // filters + search
//   const [searchQuery, setSearchQuery] = useState("");
//   const [departmentFilter, setDepartmentFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("all");

//   const [currentPage, setCurrentPage] = useState(1);
//   const [togglingIds, setTogglingIds] = useState<Set<number>>(new Set());

//   // view modal (uses same style as JDCreation view modal)
//   const [isViewOpen, setIsViewOpen] = useState(false);
//   const [viewRow, setViewRow] = useState<Row | null>(null);

//   useEffect(() => {
//     loadData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const loadData = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await fetch(`${BASE}/request`, {
//         method: "GET",
//         headers: {
//           Accept: "application/json",
//         },
//       });

//       if (!res.ok) {
//         const text = await res.text();
//         throw new Error(`Failed to load JDs: ${res.status} ${text || res.statusText}`);
//       }

//       const data: JobRequestDto[] = await res.json();

//       setRows(
//         data.map((d) => ({
//           id: `jd_${d.JD_ID}`,
//           jd_id: d.JD_ID,
//           title: d.JobTitle,
//           description: d.JobDescription,
//           minExp: d.MinExperienceYears,
//           maxExp: d.MaxExperienceYears ?? undefined,
//           keySkills: d.KeySkills ?? undefined,
//           totalVacancy: d.TotalVacancy,
//           approved: !!d.management_approval,
//           department: d.department ?? "Unknown",
//           status: (d as any).status ?? undefined,
//           createdAt: d.created_at ?? undefined,
//           createdBy: d.created_by ?? undefined,
//           modifiedAt: d.modified_at ?? undefined,
//           modifiedBy: d.modified_by ?? undefined,
//         }))
//       );
//       setCurrentPage(1);
//     } catch (err: any) {
//       console.error("Load JDs error:", err);
//       setError(err.message || "Failed to load job requests");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleApproval = async (row: Row) => {
//     const willUnapprove = row.approved;
//     if (willUnapprove && (await isJobPosted(row.jd_id))) {
//       Swal.fire({ icon: "warning", title: "Blocked", text: "Job already posted. Contact HR." });
//       return;
//     }

//     setTogglingIds((prev) => new Set(prev).add(row.jd_id));
//     // optimistic update
//     setRows((prev) => prev.map((r) => (r.jd_id === row.jd_id ? { ...r, approved: !r.approved } : r)));

//     try {
//       const res = await fetch(`${BASE}/request/${row.jd_id}/approve`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ approve: !row.approved }),
//       });
//       if (!res.ok) throw new Error();
//     } catch {
//       // revert
//       setRows((prev) => prev.map((r) => (r.jd_id === row.jd_id ? { ...r, approved: row.approved } : r)));
//       Swal.fire({ icon: "error", title: "Failed to update status" });
//     } finally {
//       setTogglingIds((prev) => {
//         const next = new Set(prev);
//         next.delete(row.jd_id);
//         return next;
//       });
//     }
//   };

//   const blockIfPosted = async (row: Row, action: string) => {
//     if (await isJobPosted(row.jd_id)) {
//       Swal.fire({ icon: "warning", title: "Action Blocked", text: `JD "${row.title}" is already posted. Contact HR to ${action}.` });
//       return true;
//     }
//     return false;
//   };

//   const openViewModal = (row: Row) => {
//     setViewRow(row);
//     setIsViewOpen(true);
//   };

//   const closeViewModal = () => {
//     setIsViewOpen(false);
//     setViewRow(null);
//   };

//   const deleteJD = async (row: Row) => {
//     if (await blockIfPosted(row, "delete")) return;

//     const confirm = await Swal.fire({
//       title: "Delete JD?",
//       text: `"${row.title}" will be deleted permanently`,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#ef4444",
//       confirmButtonText: "Yes, delete",
//     });
//     if (!confirm.isConfirmed) return;

//     try {
//       await fetch(`${BASE}/request/${row.jd_id}`, { method: "DELETE" });
//       setRows((prev) => prev.filter((r) => r.jd_id !== row.jd_id));
//       Swal.fire({ icon: "success", title: "Deleted!", timer: 1500, showConfirmButton: false });
//     } catch {
//       Swal.fire({ icon: "error", title: "Delete Failed" });
//     }
//   };

//   const departments = useMemo(() => ["all", ...Array.from(new Set(rows.map((r) => r.department).filter(Boolean)))], [rows]);
//   const statuses = useMemo(
//     () => ["all", ...Array.from(new Set(rows.map((r) => (r.status ?? (r.approved ? "approved" : "unapproved")).toString()).filter(Boolean)))],
//     [rows]
//   );

//   const filtered = useMemo(() => {
//     let list = rows;
//     const q = searchQuery.trim().toLowerCase();
//     if (q) {
//       list = list.filter((r) => {
//         return (
//           String(r.title || "").toLowerCase().includes(q) ||
//           String(r.description || "").toLowerCase().includes(q) ||
//           String(r.jd_id || "").toLowerCase().includes(q) ||
//           String(r.department || "").toLowerCase().includes(q)
//         );
//       });
//     }
//     if (departmentFilter !== "all") {
//       list = list.filter((r) => r.department === departmentFilter);
//     }
//     if (statusFilter !== "all") {
//       list = list.filter((r) => {
//         const s = (r.status || (r.approved ? "approved" : "unapproved") || "").toString().toLowerCase();
//         return s === statusFilter.toLowerCase();
//       });
//     }
//     return list.sort((a, b) => (b.modifiedAt || b.createdAt || "").localeCompare(a.modifiedAt || a.createdAt || ""));
//   }, [rows, searchQuery, departmentFilter, statusFilter]);

//   const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
//   const pageData = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

//   useEffect(() => {
//     if (currentPage > totalPages) setCurrentPage(totalPages);
//   }, [currentPage, totalPages]);

//   function clearAllFilters() {
//     setSearchQuery("");
//     setDepartmentFilter("all");
//     setStatusFilter("all");
//     setCurrentPage(1);
//   }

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
//           {/* Filter card matching applicants style: white background, big search, filters row */}
//           <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
//             {/* Row 1: big search */}
//             <div className="mb-4">
//               <div className="relative max-w-4xl">
//                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
//                 <input
//                   value={searchQuery}
//                   onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
//                   placeholder="Search job title, description or id..."
//                   className="w-full pl-9 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
//                 />
//                 {searchQuery && (
//                   <button onClick={() => { setSearchQuery(""); setCurrentPage(1); }} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600">
//                     <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
//                   </button>
//                 )}
//               </div>
//             </div>

//             {/* Row 2: filters with Clear on right */}
//             <div className="flex flex-col sm:flex-row sm:items-center gap-3">
//               <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 flex-1">
//                 <div>
//                   <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
//                     Department
//                   </label>
//                   <select
//                     value={departmentFilter}
//                     onChange={(e) => { setDepartmentFilter(e.target.value); setCurrentPage(1); }}
//                     className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
//                   >
//                     {departments.map((d) => (
//                       <option key={d} value={d}>
//                         {d === "all" ? "All departments" : d}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 <div>
//                   <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
//                     Status
//                   </label>
//                   <select
//                     value={statusFilter}
//                     onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
//                     className="mt-1 w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
//                   >
//                     {statuses.map((s) => (
//                       <option key={s} value={s}>
//                         {s === "all" ? "All statuses" : s}
//                       </option>
//                     ))}
//                   </select>
//                 </div>

//                 {/* placeholders keep grid alignment like screenshot */}
//                 <div />
//                 <div />
//               </div>

//               <div className="ml-auto flex items-center gap-3">
//                 <button onClick={clearAllFilters} className="px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600">
//                   Clear All Filters
//                 </button>

//                 <button onClick={loadData} disabled={loading} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-70">
//                   <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
//                   Refresh
//                 </button>
//               </div>
//             </div>
//           </div>

//           {error && (
//             <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
//               {error}
//             </div>
//           )}

//           {/* Table card */}
//           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
//                 <thead className="bg-gray-50 dark:bg-gray-900">
//                   <tr>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Job Title</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Department</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Vacancies</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Min Exp</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Status</th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">Actions</th>
//                   </tr>
//                 </thead>

//                 <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
//                   {!loading && pageData.length === 0 && (
//                     <tr>
//                       <td colSpan={6} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">No job requests found</td>
//                     </tr>
//                   )}

//                   {loading && (
//                     <tr>
//                       <td colSpan={6} className="px-6 py-10 text-center">
//                         <div className="flex flex-col items-center gap-2">
//                           <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
//                           <div className="text-sm text-gray-600 dark:text-gray-300">Loading JDs...</div>
//                         </div>
//                       </td>
//                     </tr>
//                   )}

//                   {pageData.map((row) => {
//                     const isToggling = togglingIds.has(row.jd_id);
//                     return (
//                       <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
//                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">{row.title}</td>
//                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">{row.department}</td>
//                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">{row.totalVacancy ?? "-"}</td>
//                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">{row.minExp} yrs</td>
//                         <td className="px-6 py-4 text-left">
//                           <div className="flex justify-left items-left gap-3">
//                             <button
//                               onClick={() => toggleApproval(row)}
//                               disabled={isToggling}
//                               className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
//                                 isToggling
//                                   ? !row.approved
//                                     ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
//                                     : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
//                                   : row.approved
//                                     ? "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
//                                     : "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400"
//                               } ${isToggling ? "opacity-70 cursor-not-allowed" : ""}`}
//                             >
//                               {isToggling ? (
//                                 <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
//                               ) : row.approved ? (
//                                 <ToggleRight className="w-5 h-5" />
//                               ) : (
//                                 <ToggleLeft className="w-5 h-5" />
//                               )}
//                               {isToggling ? "Updating..." : row.approved ? "Approved" : "Unapproved"}
//                             </button>
//                           </div>
//                         </td>

//                         <td className="px-6 py-4">
//                           <div className="flex justify-left items-center gap-3">
//                             <button onClick={() => openViewModal(row)} className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95" title="View">
//                               <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
//                             </button>

//                             <button onClick={() => deleteJD(row)} className="p-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition hover:scale-110 active:scale-95" title="Delete">
//                               <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
//                 <div className="text-sm text-gray-700 dark:text-gray-300">
//                   Showing {(currentPage - 1) * PAGE_SIZE + 1} to {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} entries
//                 </div>

//                 <div className="mt-3 sm:mt-0 flex items-center gap-1">
//                   <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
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
//                       <button key={page} onClick={() => setCurrentPage(page)} className={`px-3 py-1.5 rounded text-sm font-medium transition ${currentPage === page ? "bg-blue-600 text-white" : "hover:bg-gray-200 dark:hover:bg-gray-700"}`}>
//                         {page}
//                       </button>
//                     ) : null;
//                   }).filter(Boolean)}

//                   <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed">
//                     <ChevronRight className="w-5 h-5" />
//                   </button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* View Modal: same eye modal style as JDCreation (read-only form) */}
//       {isViewOpen && viewRow && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/40" onClick={closeViewModal} />
//           <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">
//             {/* HEADER */}
//             <div className="flex items-center justify-between px-6 py-5 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
//               <h3 className="text-xl font-semibold text-gray-900 dark:text-white">View Job Request — {viewRow.title}</h3>
//               <button onClick={closeViewModal} className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition">
//                 <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//               </button>
//             </div>

//             {/* BODY */}
//             <div className="p-6 overflow-y-auto max-h-[70vh]">
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Job Title</label>
//                   <input value={viewRow.title} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Vacancies</label>
//                   <input value={viewRow.totalVacancy ?? 1} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Min Experience (years)</label>
//                   <input value={viewRow.minExp ?? 0} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Max Experience (years)</label>
//                   <input value={viewRow.maxExp ?? ""} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Key Skills (comma separated)</label>
//                   <input value={viewRow.keySkills ?? ""} readOnly disabled className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">Job Description</label>
//                   <textarea value={viewRow.description ?? ""} readOnly disabled rows={6} className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed" />
//                 </div>
//               </div>

//               <div className="mt-6 flex items-center justify-end">
//                 <button onClick={closeViewModal} className="px-4 py-2 rounded-md border bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700">Close</button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }

// import React, { useEffect, useMemo, useState } from "react";
// import {
//   Eye,
//   Trash2,
//   ToggleLeft,
//   ToggleRight,
//   RefreshCw,
//   X,
//   ChevronLeft,
//   ChevronRight,
//   Search,
// } from "lucide-react";
// import Swal from "sweetalert2";

// type JobRequestDto = {
//   JD_ID: number;
//   manager_id: number;
//   JobTitle: string;
//   JobDescription: string;
//   MinExperienceYears: number;
//   MaxExperienceYears?: number | null;
//   KeySkills?: string | null;
//   AdditionalSkills?: string | null;
//   TotalVacancy: number;
//   management_approval: boolean;
//   department?: string | null;
//   status?: string | null;
//   created_at?: string | null;
//   created_by?: string | null;
//   modified_at?: string | null;
//   modified_by?: string | null;
// };

// type Row = {
//   id: string;
//   jd_id: number;
//   title: string;
//   description: string;
//   minExp: number;
//   maxExp?: number | null;
//   keySkills?: string | null;
//   totalVacancy: number;
//   approved: boolean;
//   department?: string;
//   status?: string;
//   createdAt?: string;
//   createdBy?: string;
//   modifiedAt?: string;
//   modifiedBy?: string;
// };

// const BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
// const PAGE_SIZE = 7;

// function getStatusBadgeStyle(status: string | undefined) {
//   switch ((status || "").toLowerCase()) {
//     case "approved":
//       return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
//     case "unapproved":
//       return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
//     default:
//       return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
//   }
// }

// async function isJobPosted(jd_id: number): Promise<boolean> {
//   try {
//     const res = await fetch(`${BASE}/status/${jd_id}`);
//     if (!res.ok) return false;
//     const data = await res.json();
//     return data.status === "open" || data.status === "closed";
//   } catch {
//     return false;
//   }
// }

// export default function JDApprovalList() {
//   const [rows, setRows] = useState<Row[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // filters + search
//   const [searchQuery, setSearchQuery] = useState("");
//   const [departmentFilter, setDepartmentFilter] = useState("all");
//   const [statusFilter, setStatusFilter] = useState("all");

//   const [currentPage, setCurrentPage] = useState(1);
//   const [togglingIds, setTogglingIds] = useState<Set<number>>(new Set());

//   // view modal
//   const [isViewOpen, setIsViewOpen] = useState(false);
//   const [viewRow, setViewRow] = useState<Row | null>(null);

//   useEffect(() => {
//     loadData();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   const loadData = async () => {
//     setLoading(true);
//     setError(null);
//     try {
//       const res = await fetch(`${BASE}/request`, {
//         method: "GET",
//         headers: {
//           Accept: "application/json",
//         },
//       });

//       if (!res.ok) {
//         const text = await res.text();
//         throw new Error(
//           `Failed to load JDs: ${res.status} ${text || res.statusText}`
//         );
//       }

//       const data: JobRequestDto[] = await res.json();

//       setRows(
//         data.map((d) => ({
//           id: `jd_${d.JD_ID}`,
//           jd_id: d.JD_ID,
//           title: d.JobTitle,
//           description: d.JobDescription,
//           minExp: d.MinExperienceYears,
//           maxExp: d.MaxExperienceYears ?? undefined,
//           keySkills: d.KeySkills ?? undefined,
//           totalVacancy: d.TotalVacancy,
//           approved: !!d.management_approval,
//           department: d.department ?? "Unknown",
//           status: (d as any).status ?? undefined,
//           createdAt: d.created_at ?? undefined,
//           createdBy: d.created_by ?? undefined,
//           modifiedAt: d.modified_at ?? undefined,
//           modifiedBy: d.modified_by ?? undefined,
//         }))
//       );
//       setCurrentPage(1);
//     } catch (err: any) {
//       console.error("Load JDs error:", err);
//       setError(err.message || "Failed to load job requests");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const toggleApproval = async (row: Row) => {
//     const willUnapprove = row.approved;
//     if (willUnapprove && (await isJobPosted(row.jd_id))) {
//       Swal.fire({
//         icon: "warning",
//         title: "Blocked",
//         text: "Job already posted. Contact HR.",
//       });
//       return;
//     }

//     setTogglingIds((prev) => new Set(prev).add(row.jd_id));
//     // optimistic update
//     setRows((prev) =>
//       prev.map((r) =>
//         r.jd_id === row.jd_id ? { ...r, approved: !r.approved } : r
//       )
//     );

//     try {
//       const res = await fetch(`${BASE}/request/${row.jd_id}/approve`, {
//         method: "PATCH",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ approve: !row.approved }),
//       });
//       if (!res.ok) throw new Error();
//     } catch {
//       // revert
//       setRows((prev) =>
//         prev.map((r) =>
//           r.jd_id === row.jd_id ? { ...r, approved: row.approved } : r
//         )
//       );
//       Swal.fire({ icon: "error", title: "Failed to update status" });
//     } finally {
//       setTogglingIds((prev) => {
//         const next = new Set(prev);
//         next.delete(row.jd_id);
//         return next;
//       });
//     }
//   };

//   const blockIfPosted = async (row: Row, action: string) => {
//     if (await isJobPosted(row.jd_id)) {
//       Swal.fire({
//         icon: "warning",
//         title: "Action Blocked",
//         text: `JD "${row.title}" is already posted. Contact HR to ${action}.`,
//       });
//       return true;
//     }
//     return false;
//   };

//   const openViewModal = (row: Row) => {
//     setViewRow(row);
//     setIsViewOpen(true);
//   };

//   const closeViewModal = () => {
//     setIsViewOpen(false);
//     setViewRow(null);
//   };

//   const deleteJD = async (row: Row) => {
//     if (await blockIfPosted(row, "delete")) return;

//     const confirm = await Swal.fire({
//       title: "Delete JD?",
//       text: `"${row.title}" will be deleted permanently`,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#ef4444",
//       confirmButtonText: "Yes, delete",
//     });
//     if (!confirm.isConfirmed) return;

//     try {
//       await fetch(`${BASE}/request/${row.jd_id}`, { method: "DELETE" });
//       setRows((prev) => prev.filter((r) => r.jd_id !== row.jd_id));
//       Swal.fire({
//         icon: "success",
//         title: "Deleted!",
//         timer: 1500,
//         showConfirmButton: false,
//       });
//     } catch {
//       Swal.fire({ icon: "error", title: "Delete Failed" });
//     }
//   };

//   const departments = useMemo(
//     () => [
//       "all",
//       ...Array.from(
//         new Set(rows.map((r) => r.department).filter(Boolean))
//       ),
//     ],
//     [rows]
//   );
//   const statuses = useMemo(
//     () => [
//       "all",
//       ...Array.from(
//         new Set(
//           rows
//             .map((r) =>
//               (r.status ?? (r.approved ? "approved" : "unapproved"))
//                 .toString()
//                 .trim()
//             )
//             .filter(Boolean)
//         )
//       ),
//     ],
//     [rows]
//   );

//   const filtered = useMemo(() => {
//     let list = rows;
//     const q = searchQuery.trim().toLowerCase();
//     if (q) {
//       list = list.filter((r) => {
//         return (
//           String(r.title || "").toLowerCase().includes(q) ||
//           String(r.description || "").toLowerCase().includes(q) ||
//           String(r.jd_id || "").toLowerCase().includes(q) ||
//           String(r.department || "").toLowerCase().includes(q)
//         );
//       });
//     }
//     if (departmentFilter !== "all") {
//       list = list.filter((r) => r.department === departmentFilter);
//     }
//     if (statusFilter !== "all") {
//       list = list.filter((r) => {
//         const s = (
//           r.status || (r.approved ? "approved" : "unapproved") || ""
//         )
//           .toString()
//           .toLowerCase();
//         return s === statusFilter.toLowerCase();
//       });
//     }
//     return list.sort((a, b) =>
//       (b.modifiedAt || b.createdAt || "").localeCompare(
//         a.modifiedAt || a.createdAt || ""
//       )
//     );
//   }, [rows, searchQuery, departmentFilter, statusFilter]);

//   const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
//   const pageData = filtered.slice(
//     (currentPage - 1) * PAGE_SIZE,
//     currentPage * PAGE_SIZE
//   );

//   useEffect(() => {
//     if (currentPage > totalPages) setCurrentPage(totalPages);
//   }, [currentPage, totalPages]);

//   function clearAllFilters() {
//     setSearchQuery("");
//     setDepartmentFilter("all");
//     setStatusFilter("all");
//     setCurrentPage(1);
//   }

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
//         {/* FILTER BAR: one straight row, aligned + smaller buttons */}
// <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4 mb-6">
//   <div className="flex flex-wrap items-end gap-4">
//     {/* Search */}
//     <div className="relative flex-1 min-w-[260px]">
//       <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
//       <input
//         value={searchQuery}
//         onChange={(e) => {
//           setSearchQuery(e.target.value);
//           setCurrentPage(1);
//         }}
//         placeholder="Search job title, description or id..."
//         className="w-full pl-9 pr-8 py-2.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
//       />
//       {searchQuery && (
//         <button
//           onClick={() => {
//             setSearchQuery("");
//             setCurrentPage(1);
//           }}
//           className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
//         >
//           <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
//         </button>
//       )}
//     </div>

//     {/* Department */}
//     <div className="w-56">
//       <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
//         Department
//       </label>
//       <select
//         value={departmentFilter}
//         onChange={(e) => {
//           setDepartmentFilter(e.target.value);
//           setCurrentPage(1);
//         }}
//         className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
//       >
//         {departments.map((d) => (
//           <option key={d} value={d}>
//             {d === "all" ? "All departments" : d}
//           </option>
//         ))}
//       </select>
//     </div>

//     {/* Status */}
//     <div className="w-56">
//       <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
//         Status
//       </label>
//       <select
//         value={statusFilter}
//         onChange={(e) => {
//           setStatusFilter(e.target.value);
//           setCurrentPage(1);
//         }}
//         className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
//       >
//         {statuses.map((s) => (
//           <option key={s} value={s}>
//             {s === "all" ? "All statuses" : s}
//           </option>
//         ))}
//       </select>
//     </div>

//     {/* Buttons */}
//     <div className="flex items-end gap-2 ml-auto">
//       <button
//         onClick={clearAllFilters}
//         className="px-5 py-2.5 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-xs font-medium text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600 whitespace-nowrap"
//       >
//         Clear All Filters
//       </button>

//       <button
//         onClick={loadData}
//         disabled={loading}
//         className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-semibold disabled:opacity-70 whitespace-nowrap"
//       >
//         <RefreshCw className={`w-3.5 h-6 ${loading ? "animate-spin" : ""}`} />
//         Refresh
//       </button>
//     </div>
//   </div>
// </div>

//           {error && (
//             <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
//               {error}
//             </div>
//           )}

//           {/* Table card */}
//           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
//             <div className="overflow-x-auto">
//               <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
//                 <thead className="bg-gray-50 dark:bg-gray-900">
//                   <tr>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Job Title
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Department
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Vacancies
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Min Exp
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Status
//                     </th>
//                     <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
//                       Actions
//                     </th>
//                   </tr>
//                 </thead>

//                 <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
//                   {!loading && pageData.length === 0 && (
//                     <tr>
//                       <td
//                         colSpan={6}
//                         className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
//                       >
//                         No job requests found
//                       </td>
//                     </tr>
//                   )}

//                   {loading && (
//                     <tr>
//                       <td colSpan={6} className="px-6 py-10 text-center">
//                         <div className="flex flex-col items-center gap-2">
//                           <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
//                           <div className="text-sm text-gray-600 dark:text-gray-300">
//                             Loading JDs...
//                           </div>
//                         </div>
//                       </td>
//                     </tr>
//                   )}

//                   {pageData.map((row) => {
//                     const isToggling = togglingIds.has(row.jd_id);
//                     return (
//                       <tr
//                         key={row.id}
//                         className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
//                       >
//                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
//                           {row.title}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
//                           {row.department}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
//                           {row.totalVacancy ?? "-"}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
//                           {row.minExp} yrs
//                         </td>
//                         <td className="px-6 py-4 text-left">
//                           <div className="flex justify-left items-left gap-3">
//                             <button
//                               onClick={() => toggleApproval(row)}
//                               disabled={isToggling}
//                               className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
//                                 isToggling
//                                   ? !row.approved
//                                     ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
//                                     : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
//                                   : row.approved
//                                   ? "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
//                                   : "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400"
//                               } ${
//                                 isToggling
//                                   ? "opacity-70 cursor-not-allowed"
//                                   : ""
//                               }`}
//                             >
//                               {isToggling ? (
//                                 <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
//                               ) : row.approved ? (
//                                 <ToggleRight className="w-5 h-5" />
//                               ) : (
//                                 <ToggleLeft className="w-5 h-5" />
//                               )}
//                               {isToggling
//                                 ? "Updating..."
//                                 : row.approved
//                                 ? "Approved"
//                                 : "Unapproved"}
//                             </button>
//                           </div>
//                         </td>

//                         <td className="px-6 py-4">
//                           <div className="flex justify-left items-center gap-3">
//                             <button
//                               onClick={() => openViewModal(row)}
//                               className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
//                               title="View"
//                             >
//                               <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
//                             </button>

//                             <button
//                               onClick={() => deleteJD(row)}
//                               className="p-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition hover:scale-110 active:scale-95"
//                               title="Delete"
//                             >
//                               <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             </div>

//             {/* Pagination */}
//             {totalPages > 1 && (
//               <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
//                 <div className="text-sm text-gray-700 dark:text-gray-300">
//                   Showing {(currentPage - 1) * PAGE_SIZE + 1} to{" "}
//                   {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
//                   {filtered.length} entries
//                 </div>

//                 <div className="mt-3 sm:mt-0 flex items-center gap-1">
//                   <button
//                     onClick={() =>
//                       setCurrentPage((p) => Math.max(1, p - 1))
//                     }
//                     disabled={currentPage === 1}
//                     className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//                   >
//                     <ChevronLeft className="w-5 h-5" />
//                   </button>

//                   {Array.from(
//                     { length: Math.min(5, totalPages) },
//                     (_, i) => {
//                       let page = i + 1;
//                       if (totalPages > 5 && currentPage > 3) {
//                         page = currentPage - 3 + i;
//                         if (page > totalPages) page = totalPages;
//                       }
//                       if (page < 1) page = 1;
//                       return page <= totalPages ? (
//                         <button
//                           key={page}
//                           onClick={() => setCurrentPage(page)}
//                           className={`px-3 py-1.5 rounded text-sm font-medium transition ${
//                             currentPage === page
//                               ? "bg-blue-600 text-white"
//                               : "hover:bg-gray-200 dark:hover:bg-gray-700"
//                           }`}
//                         >
//                           {page}
//                         </button>
//                       ) : null;
//                     }
//                   ).filter(Boolean)}

//                   <button
//                     onClick={() =>
//                       setCurrentPage((p) => Math.min(totalPages, p + 1))
//                     }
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
//       </div>

//       {/* View Modal */}
//       {isViewOpen && viewRow && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/40"
//             onClick={closeViewModal}
//           />
//           <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">
//             {/* HEADER */}
//             <div className="flex items-center justify-between px-6 py-5 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
//               <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
//                 View Job Request — {viewRow.title}
//               </h3>
//               <button
//                 onClick={closeViewModal}
//                 className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
//               >
//                 <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//               </button>
//             </div>

//             {/* BODY */}
//             <div className="p-6 overflow-y-auto max-h-[70vh]">
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                     Job Title
//                   </label>
//                   <input
//                     value={viewRow.title}
//                     readOnly
//                     disabled
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                     Vacancies
//                   </label>
//                   <input
//                     value={viewRow.totalVacancy ?? 1}
//                     readOnly
//                     disabled
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                     Min Experience (years)
//                   </label>
//                   <input
//                     value={viewRow.minExp ?? 0}
//                     readOnly
//                     disabled
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                     Max Experience (years)
//                   </label>
//                   <input
//                     value={viewRow.maxExp ?? ""}
//                     readOnly
//                     disabled
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                   />
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                     Key Skills (comma separated)
//                   </label>
//                   <input
//                     value={viewRow.keySkills ?? ""}
//                     readOnly
//                     disabled
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                   />
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                     Job Description
//                   </label>
//                   <textarea
//                     value={viewRow.description ?? ""}
//                     readOnly
//                     disabled
//                     rows={6}
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                   />
//                 </div>
//               </div>

//               <div className="mt-6 flex items-center justify-end">
//                 <button
//                   onClick={closeViewModal}
//                   className="px-4 py-2 rounded-md border bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// }
import React, { useEffect, useMemo, useState } from "react";
import {
  Eye,
  Trash2,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
} from "lucide-react";
import Swal from "sweetalert2";

type JobRequestDto = {
  JD_ID: number;
  manager_id: number;
  JobTitle: string;
  JobDescription: string;
  MinExperienceYears: number;
  MaxExperienceYears?: number | null;
  KeySkills?: string | null;
  AdditionalSkills?: string | null;
  TotalVacancy: number;
  management_approval: boolean;
  department?: string | null;
  status?: string | null;
  created_at?: string | null;
  created_by?: string | null;
  modified_at?: string | null;
  modified_by?: string | null;
};

type Row = {
  id: string;
  jd_id: number;
  title: string;
  description: string;
  minExp: number;
  maxExp?: number | null;
  keySkills?: string | null;
  totalVacancy: number;
  approved: boolean;
  department?: string;
  status?: string;
  createdAt?: string;
  createdBy?: string;
  modifiedAt?: string;
  modifiedBy?: string;
};

const BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
const PAGE_SIZE = 7;

function getStatusBadgeStyle(status: string | undefined) {
  switch ((status || "").toLowerCase()) {
    case "approved":
      return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
    case "unapproved":
      return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
  }
}

async function isJobPosted(jd_id: number): Promise<boolean> {
  try {
    const res = await fetch(`${BASE}/status/${jd_id}`);
    if (!res.ok) return false;
    const data = await res.json();
    return data.status === "open" || data.status === "closed";
  } catch {
    return false;
  }
}

export default function JDApprovalList() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // filters + search
  const [searchQuery, setSearchQuery] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const [currentPage, setCurrentPage] = useState(1);
  const [togglingIds, setTogglingIds] = useState<Set<number>>(new Set());

  // view modal
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewRow, setViewRow] = useState<Row | null>(null);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${BASE}/request`, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(
          `Failed to load JDs: ${res.status} ${text || res.statusText}`
        );
      }

      const data: JobRequestDto[] = await res.json();

      // 🔹 NEW: map manager_id -> department name (same as HRJobCreation)
      const departmentMap: Record<number, string> = {
        11: "HR",
        12: "TCW",
        13: "Power BI",
        14: "Fabric",
      };

      setRows(
        data.map((d) => ({
          id: `jd_${d.JD_ID}`,
          jd_id: d.JD_ID,
          title: d.JobTitle,
          description: d.JobDescription,
          minExp: d.MinExperienceYears,
          maxExp: d.MaxExperienceYears ?? undefined,
          keySkills: d.KeySkills ?? undefined,
          totalVacancy: d.TotalVacancy,
          approved: !!d.management_approval,
          // 🔹 Use manager_id mapping first, then fallback to department field, then Unknown
          department: d.manager_id
            ? departmentMap[d.manager_id] || "Unknown"
            : d.department || "Unknown",
          status: (d as any).status ?? undefined,
          createdAt: d.created_at ?? undefined,
          createdBy: d.created_by ?? undefined,
          modifiedAt: d.modified_at ?? undefined,
          modifiedBy: d.modified_by ?? undefined,
        }))
      );
      setCurrentPage(1);
    } catch (err: any) {
      console.error("Load JDs error:", err);
      setError(err.message || "Failed to load job requests");
    } finally {
      setLoading(false);
    }
  };

  const toggleApproval = async (row: Row) => {
    const willUnapprove = row.approved;
    if (willUnapprove && (await isJobPosted(row.jd_id))) {
      Swal.fire({
        icon: "warning",
        title: "Blocked",
        text: "Job already posted. Contact HR.",
      });
      return;
    }

    setTogglingIds((prev) => new Set(prev).add(row.jd_id));
    // optimistic update
    setRows((prev) =>
      prev.map((r) =>
        r.jd_id === row.jd_id ? { ...r, approved: !r.approved } : r
      )
    );

    try {
      const res = await fetch(`${BASE}/request/${row.jd_id}/approve`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ approve: !row.approved }),
      });
      if (!res.ok) throw new Error();
    } catch {
      // revert
      setRows((prev) =>
        prev.map((r) =>
          r.jd_id === row.jd_id ? { ...r, approved: row.approved } : r
        )
      );
      Swal.fire({ icon: "error", title: "Failed to update status" });
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(row.jd_id);
        return next;
      });
    }
  };

  const blockIfPosted = async (row: Row, action: string) => {
    if (await isJobPosted(row.jd_id)) {
      Swal.fire({
        icon: "warning",
        title: "Action Blocked",
        text: `JD "${row.title}" is already posted. Contact HR to ${action}.`,
      });
      return true;
    }
    return false;
  };

  const openViewModal = (row: Row) => {
    setViewRow(row);
    setIsViewOpen(true);
  };

  const closeViewModal = () => {
    setIsViewOpen(false);
    setViewRow(null);
  };

  const deleteJD = async (row: Row) => {
    if (await blockIfPosted(row, "delete")) return;

    const confirm = await Swal.fire({
      title: "Delete JD?",
      text: `"${row.title}" will be deleted permanently`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, delete",
    });
    if (!confirm.isConfirmed) return;

    try {
      await fetch(`${BASE}/request/${row.jd_id}`, { method: "DELETE" });
      setRows((prev) => prev.filter((r) => r.jd_id !== row.jd_id));
      Swal.fire({
        icon: "success",
        title: "Deleted!",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch {
      Swal.fire({ icon: "error", title: "Delete Failed" });
    }
  };

  const departments = useMemo(
    () => [
      "all",
      ...Array.from(
        new Set(rows.map((r) => r.department).filter(Boolean))
      ),
    ],
    [rows]
  );
  const statuses = useMemo(
    () => [
      "all",
      ...Array.from(
        new Set(
          rows
            .map((r) =>
              (r.status ?? (r.approved ? "approved" : "unapproved"))
                .toString()
                .trim()
            )
            .filter(Boolean)
        )
      ),
    ],
    [rows]
  );

  const filtered = useMemo(() => {
    let list = rows;
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((r) => {
        return (
          String(r.title || "").toLowerCase().includes(q) ||
          String(r.description || "").toLowerCase().includes(q) ||
          String(r.jd_id || "").toLowerCase().includes(q) ||
          String(r.department || "").toLowerCase().includes(q)
        );
      });
    }
    if (departmentFilter !== "all") {
      list = list.filter((r) => r.department === departmentFilter);
    }
    if (statusFilter !== "all") {
      list = list.filter((r) => {
        const s = (
          r.status || (r.approved ? "approved" : "unapproved") || ""
        )
          .toString()
          .toLowerCase();
        return s === statusFilter.toLowerCase();
      });
    }
    return list.sort((a, b) =>
      (b.modifiedAt || b.createdAt || "").localeCompare(
        a.modifiedAt || a.createdAt || ""
      )
    );
  }, [rows, searchQuery, departmentFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const pageData = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  function clearAllFilters() {
    setSearchQuery("");
    setDepartmentFilter("all");
    setStatusFilter("all");
    setCurrentPage(1);
  }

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
          {/* FILTER BAR: one straight row, aligned + smaller buttons */}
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
                  placeholder="Search job title, description or id..."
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

              {/* Department */}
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

              {/* Status */}
              <div className="w-56">
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Status
                </label>
                <select
                  value={statusFilter}
                  onChange={(e) => {
                    setStatusFilter(e.target.value);
                    setCurrentPage(1);
                  }}
                  className="w-full px-3 py-2 rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100"
                >
                  {statuses.map((s) => (
                    <option key={s} value={s}>
                      {s === "all" ? "All statuses" : s}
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
                  onClick={loadData}
                  disabled={loading}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md text-xs font-semibold disabled:opacity-70 whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-3.5 h-4.5 ${
                      loading ? "animate-spin" : ""
                    }`}
                  />
                  Refresh
                </button>
              </div>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 rounded-lg">
              {error}
            </div>
          )}

          {/* Table card */}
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
                      Vacancies
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                      Min Exp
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
                  {!loading && pageData.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                      >
                        No job requests found
                      </td>
                    </tr>
                  )}

                  {loading && (
                    <tr>
                      <td colSpan={6} className="px-6 py-10 text-center">
                        <div className="flex flex-col items-center gap-2">
                          <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
                          <div className="text-sm text-gray-600 dark:text-gray-300">
                            Loading JDs...
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}

                  {pageData.map((row) => {
                    const isToggling = togglingIds.has(row.jd_id);
                    return (
                      <tr
                        key={row.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                      >
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                          {row.title}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
                          {row.department}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
                          {row.totalVacancy ?? "-"}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
                          {row.minExp} yrs
                        </td>
                        <td className="px-6 py-4 text-left">
                          <div className="flex justify-left items-left gap-3">
                            <button
                              onClick={() => toggleApproval(row)}
                              disabled={isToggling}
                              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                                isToggling
                                  ? !row.approved
                                    ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                                    : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400"
                                  : row.approved
                                  ? "bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400"
                                  : "bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400"
                              } ${
                                isToggling
                                  ? "opacity-70 cursor-not-allowed"
                                  : ""
                              }`}
                            >
                              {isToggling ? (
                                <div className="w-5 h-5 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" />
                              ) : row.approved ? (
                                <ToggleRight className="w-5 h-5" />
                              ) : (
                                <ToggleLeft className="w-5 h-5" />
                              )}
                              {isToggling
                                ? "Updating..."
                                : row.approved
                                ? "Approved"
                                : "Unapproved"}
                            </button>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <div className="flex justify-left items-center gap-3">
                            <button
                              onClick={() => openViewModal(row)}
                              className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
                              title="View"
                            >
                              <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                            </button>

                            <button
                              onClick={() => deleteJD(row)}
                              className="p-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition hover:scale-110 active:scale-95"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
                <div className="text-sm text-gray-700 dark:text-gray-300">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1} to{" "}
                  {Math.min(currentPage * PAGE_SIZE, filtered.length)} of{" "}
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

                  {Array.from(
                    { length: Math.min(5, totalPages) },
                    (_, i) => {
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
                    }
                  ).filter(Boolean)}

                  <button
                    onClick={() =>
                      setCurrentPage((p) =>
                        Math.min(totalPages, p + 1)
                      )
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
      </div>

      {/* View Modal */}
      {isViewOpen && viewRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeViewModal}
          />
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">
            {/* HEADER */}
            <div className="flex items-center justify-between px-6 py-5 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                View Job Request — {viewRow.title}
              </h3>
              <button
                onClick={closeViewModal}
                className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
              </button>
            </div>

            {/* BODY */}
            <div className="p-6 overflow-y-auto max-h-[70vh]">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Job Title
                  </label>
                  <input
                    value={viewRow.title}
                    readOnly
                    disabled
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Vacancies
                  </label>
                  <input
                    value={viewRow.totalVacancy ?? 1}
                    readOnly
                    disabled
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Min Experience (years)
                  </label>
                  <input
                    value={viewRow.minExp ?? 0}
                    readOnly
                    disabled
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Max Experience (years)
                  </label>
                  <input
                    value={viewRow.maxExp ?? ""}
                    readOnly
                    disabled
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Key Skills (comma separated)
                  </label>
                  <input
                    value={viewRow.keySkills ?? ""}
                    readOnly
                    disabled
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                    Job Description
                  </label>
                  <textarea
                    value={viewRow.description ?? ""}
                    readOnly
                    disabled
                    rows={6}
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end">
                <button
                  onClick={closeViewModal}
                  className="px-4 py-2 rounded-md border bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
