// // // src/pages/JDCreation.tsx
// // import React, { useEffect, useState } from "react";
// // import {
// //   Pen,
// //   Eye,
// //   Trash2,
// //   RefreshCw,
// //   X,
// //   Loader2,
// // } from "lucide-react";
// // import Swal from "sweetalert2";

// // /* Types */
// // type JD = {
// //   id: string;
// //   jd_id?: number;
// //   title: string;
// //   description?: string;
// //   minExp?: number;
// //   maxExp?: number;
// //   keySkills?: string | null;
// //   additionalSkills?: string | null;
// //   totalVacancy?: number;
// //   approved?: boolean;
// //   manager_id?: number;
// //   createdAt?: string;
// //   createdBy?: string;
// //   status?: string;
// //   [k: string]: any;
// // };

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
// // };

// // const BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";

// // /* Helper */
// // function formatDateShort(iso?: string) {
// //   if (!iso) return "-";
// //   const d = new Date(iso);
// //   return d.toLocaleString(undefined, {
// //     year: "numeric",
// //     month: "short",
// //     day: "numeric",
// //     hour: "2-digit",
// //     minute: "2-digit",
// //   });
// // }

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

// // /* shared input styles */
// // const inputClasses =
// //   "w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500";

// // /* Shared modal header component (JSX fragment) */
// // function ModalHeader({
// //   title,
// //   onClose,
// // }: {
// //   title: string;
// //   onClose: () => void;
// // }) {
// //   return (
// //     <div className="flex items-center justify-between px-6 py-5 bg-white rounded-t-lg border-b dark:bg-[#111827] dark:border-gray-700">
// //       <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
// //       <button
// //         onClick={onClose}
// //         aria-label="Close"
// //         className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
// //       >
// //         <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //       </button>
// //     </div>
// //   );
// // }

// // /* CreateJDModal - posts to backend /request */
// // function CreateJDModal({
// //   open,
// //   onClose,
// //   onCreated,
// // }: {
// //   open: boolean;
// //   onClose: () => void;
// //   onCreated: (created: JD | null) => void;
// // }) {
// //   const [jobTitle, setJobTitle] = useState("");
// //   const [jobDescription, setJobDescription] = useState("");
// //   const [minExp, setMinExp] = useState<number | "">("");
// //   const [maxExp, setMaxExp] = useState<number | "">("");
// //   const [keySkills, setKeySkills] = useState("");
// //   const [additionalSkills, setAdditionalSkills] = useState("");
// //   const [totalVacancy, setTotalVacancy] = useState<number | "">(1);
// //   const [managementApproval, setManagementApproval] = useState(false);

// //   const [submitting, setSubmitting] = useState(false);
// //   const [error, setError] = useState<string | null>(null);
// //   const [successMsg, setSuccessMsg] = useState<string | null>(null);

// //   if (!open) return null;

// //   const stored = (() => {
// //     try {
// //       const raw = localStorage.getItem("userData");
// //       if (!raw) return null;
// //       return JSON.parse(raw);
// //     } catch {
// //       return null;
// //     }
// //   })();
// //   const managerName =
// //     stored?.UserName ?? stored?.username ?? stored?.name ?? "Unknown Manager";
// //   const token = stored?.Token ?? stored?.token ?? null;

// //   async function handleSubmit(e?: React.FormEvent) {
// //     if (e) e.preventDefault();
// //     setError(null);
// //     setSuccessMsg(null);

// //     if (!jobTitle.trim()) {
// //       setError("Job title required");
// //       return;
// //     }
// //     if (!jobDescription.trim()) {
// //       setError("Job description required");
// //       return;
// //     }
// //     if (minExp !== "" && maxExp !== "" && Number(minExp) > Number(maxExp)) {
// //       setError("MinExperience should be <= MaxExperience");
// //       return;
// //     }

// //     setSubmitting(true);
// //     try {
// //       const payload: any = {
// //         manager_name: String(managerName),
// //         JobTitle: jobTitle,
// //         JobDescription: jobDescription,
// //         MinExperienceYears: minExp === "" ? 0 : Number(minExp),
// //         MaxExperienceYears: maxExp === "" ? null : Number(maxExp),
// //         KeySkills: keySkills,
// //         AdditionalSkills: additionalSkills,
// //         TotalVacancy: totalVacancy === "" ? 1 : Number(totalVacancy),
// //         management_approval: managementApproval,
// //       };

// //       const headers: Record<string, string> = {
// //         "Content-Type": "application/json",
// //       };
// //       if (token) headers["Authorization"] = `Bearer ${token}`;

// //       const res = await fetch(`${BASE}/request`, {
// //         method: "POST",
// //         headers,
// //         body: JSON.stringify(payload),
// //       });
// //       if (!res.ok) {
// //         const txt = await res.text();
// //         throw new Error(txt || `HTTP ${res.status}`);
// //       }
// //       let returned: JobRequestDto | null = null;
// //       try {
// //         returned = (await res.json()) as JobRequestDto;
// //       } catch {
// //         returned = null;
// //       }
// //       if (returned) {
// //         const created: JD = {
// //           id: `jd_${returned.JD_ID}`,
// //           jd_id: returned.JD_ID,
// //           title: returned.JobTitle,
// //           description: returned.JobDescription,
// //           minExp: returned.MinExperienceYears,
// //           maxExp: returned.MaxExperienceYears ?? undefined,
// //           keySkills: returned.KeySkills ?? undefined,
// //           additionalSkills: returned.AdditionalSkills ?? undefined,
// //           totalVacancy: returned.TotalVacancy,
// //           approved: !!returned.management_approval,
// //           manager_id: returned.manager_id,
// //           createdAt: new Date().toISOString(),
// //           createdBy: managerName,
// //         };
// //         setSuccessMsg("JD request submitted");
// //         onCreated(created);
// //       } else {
// //         onCreated({
// //           id: `jd_${Date.now()}`,
// //           title: jobTitle,
// //           description: jobDescription,
// //           createdAt: new Date().toISOString(),
// //           createdBy: managerName,
// //           status: "pending",
// //         });
// //       }

// //       setTimeout(() => {
// //         setJobTitle("");
// //         setJobDescription("");
// //         setMinExp("");
// //         setMaxExp("");
// //         setKeySkills("");
// //         setAdditionalSkills("");
// //         setTotalVacancy(1);
// //         setManagementApproval(false);
// //         setSuccessMsg(null);
// //         onClose();
// //       }, 500);
// //     } catch (err) {
// //       setError(err instanceof Error ? err.message : String(err));
// //     } finally {
// //       setSubmitting(false);
// //     }
// //   }

// //   return (
// //     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
// //       <div className="absolute inset-0 bg-black/40" onClick={onClose} />
// //       <div className="relative w-full max-w-3xl bg-gray-50 dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 overflow-hidden">
// //         {/* header */}
// //         <ModalHeader title="Create Job Description" onClose={onClose} />

// //         {/* body */}
// //         <form onSubmit={handleSubmit} className="p-6">
// //           {error && (
// //             <div className="text-sm text-red-700 bg-red-50 p-2 rounded mb-3">
// //               {error}
// //             </div>
// //           )}
// //           {successMsg && (
// //             <div className="text-sm text-green-800 bg-green-50 p-2 rounded mb-3">
// //               {successMsg}
// //             </div>
// //           )}

// //           <div className="grid grid-cols-1 gap-4">
// //             <div>
// //               <label className="block text-xs font-semibold mb-1">
// //                 Job Title *
// //               </label>
// //               <input
// //                 value={jobTitle}
// //                 onChange={(e) => setJobTitle(e.target.value)}
// //                 className={inputClasses}
// //               />
// //             </div>

// //             <div>
// //               <label className="block text-xs font-semibold mb-1">
// //                 Job Description *
// //               </label>
// //               <textarea
// //                 value={jobDescription}
// //                 onChange={(e) => setJobDescription(e.target.value)}
// //                 rows={5}
// //                 className={inputClasses}
// //               />
// //             </div>

// //             <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
// //               <div>
// //                 <label className="block text-xs font-semibold mb-1">
// //                   Min Experience
// //                 </label>
// //                 <input
// //                   type="number"
// //                   min={0}
// //                   value={minExp}
// //                   onChange={(e) =>
// //                     setMinExp(
// //                       e.target.value === "" ? "" : Number(e.target.value)
// //                     )
// //                   }
// //                   className={inputClasses}
// //                 />
// //               </div>
// //               <div>
// //                 <label className="block text-xs font-semibold mb-1">
// //                   Max Experience
// //                 </label>
// //                 <input
// //                   type="number"
// //                   min={0}
// //                   value={maxExp}
// //                   onChange={(e) =>
// //                     setMaxExp(
// //                       e.target.value === "" ? "" : Number(e.target.value)
// //                     )
// //                   }
// //                   className={inputClasses}
// //                 />
// //               </div>
// //               <div>
// //                 <label className="block text-xs font-semibold mb-1">
// //                   Total Vacancy
// //                 </label>
// //                 <input
// //                   type="number"
// //                   min={1}
// //                   value={totalVacancy}
// //                   onChange={(e) =>
// //                     setTotalVacancy(
// //                       e.target.value === "" ? "" : Number(e.target.value)
// //                     )
// //                   }
// //                   className={inputClasses}
// //                 />
// //               </div>
// //             </div>

// //             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
// //               <div>
// //                 <label className="block text-xs font-semibold mb-1">
// //                   Key Skills
// //                 </label>
// //                 <input
// //                   value={keySkills}
// //                   onChange={(e) => setKeySkills(e.target.value)}
// //                   className={inputClasses}
// //                   placeholder="Comma separated"
// //                 />
// //               </div>
// //               <div>
// //                 <label className="block text-xs font-semibold mb-1">
// //                   Additional Skills
// //                 </label>
// //                 <input
// //                   value={additionalSkills}
// //                   onChange={(e) => setAdditionalSkills(e.target.value)}
// //                   className={inputClasses}
// //                   placeholder="Optional"
// //                 />
// //               </div>
// //             </div>
// //           </div>

// //           <div className="flex justify-end gap-3 mt-6">
// //             <button
// //               type="button"
// //               onClick={onClose}
// //               className="px-4 py-2 rounded border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
// //             >
// //               Cancel
// //             </button>
// //             <button
// //               type="submit"
// //               disabled={submitting}
// //               className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-700 text-white text-sm inline-flex items-center gap-2 disabled:opacity-70"
// //             >
// //               {submitting && (
// //                 <Loader2 className="w-4 h-4 animate-spin text-white" />
// //               )}
// //               {submitting ? "Submitting..." : "Submit Request"}
// //             </button>
// //           </div>
// //         </form>
// //       </div>
// //     </div>
// //   );
// // }

// // /* Main Dashboard component */
// // /* NOTE: accepts prop hideHeader to remove the page title/username area from DOM */
// // export default function JDCreation({ hideHeader = false }: { hideHeader?: boolean }) {
// //   const [rows, setRows] = useState<JD[]>([]);
// //   const [loading, setLoading] = useState(false);
// //   const [error, setError] = useState<string | null>(null);
// //   const [isCreateOpen, setCreateOpen] = useState(false);
// //   const [toast, setToast] = useState<{
// //     type: "success" | "error";
// //     text: string;
// //   } | null>(null);

// //   // --- NEW: edit modal state
// //   const [isEditOpen, setIsEditOpen] = useState(false);
// //   const [editing, setEditing] = useState<JD | null>(null);
// //   const [editPayload, setEditPayload] = useState<Partial<JobRequestDto>>({});
// //   const [editSubmitting, setEditSubmitting] = useState(false);

// //   // --- NEW: view modal state (read-only form identical to edit)
// //   const [isViewOpen, setIsViewOpen] = useState(false);
// //   const [viewRow, setViewRow] = useState<JD | null>(null);

// //   // pagination
// //   const [currentPage, setCurrentPage] = useState(1);
// //   const pageSize = 10;

// //   const stored = (() => {
// //     try {
// //       const raw = localStorage.getItem("userData");
// //       if (!raw) return null;
// //       return JSON.parse(raw);
// //     } catch {
// //       return null;
// //     }
// //   })();

// //   const username =
// //     stored?.username ?? stored?.UserName ?? stored?.name ?? null;
// //   const emp_id = stored?.emp_id ?? stored?.UserID ?? stored?.id ?? null;
// //   const token = stored?.Token ?? stored?.token ?? null;

// //   useEffect(() => {
// //     if (!username && !emp_id) {
// //       setToast({
// //         type: "error",
// //         text: "No user info in localStorage.userData — set username or emp_id",
// //       });
// //       setTimeout(() => setToast(null), 4000);
// //     }
// //   }, []); // eslint-disable-line react-hooks/exhaustive-deps

// //   async function loadByUsername() {
// //     setLoading(true);
// //     setError(null);
// //     try {
// //       if (!username && !emp_id) {
// //         setRows([]);
// //         setLoading(false);
// //         return;
// //       }
// //       const nameParam = username ?? String(emp_id);
// //       const url = `${BASE}/request/by-username?username=${encodeURIComponent(
// //         nameParam
// //       )}`;
// //       const res = await fetch(url, { headers: { Accept: "application/json" } });
// //       if (!res.ok) {
// //         const txt = await res.text();
// //         throw new Error(txt || `HTTP ${res.status}`);
// //       }
// //       const data = (await res.json()) as JobRequestDto[];
// //       const mapped = data.map((d) => ({
// //         id: `jd_${d.JD_ID}`,
// //         jd_id: d.JD_ID,
// //         title: d.JobTitle,
// //         description: d.JobDescription,
// //         minExp: d.MinExperienceYears,
// //         maxExp: d.MaxExperienceYears ?? undefined,
// //         keySkills: d.KeySkills ?? undefined,
// //         additionalSkills: d.AdditionalSkills ?? undefined,
// //         totalVacancy: d.TotalVacancy,
// //         approved: !!d.management_approval,
// //         manager_id: d.manager_id,
// //         createdAt: undefined,
// //         createdBy: undefined,
// //       }));
// //       setRows(mapped);
// //       setCurrentPage(1); // reset to first page on reload
// //     } catch (err) {
// //       setError(err instanceof Error ? err.message : String(err));
// //       setRows([]);
// //     } finally {
// //       setLoading(false);
// //     }
// //   }

// //   useEffect(() => {
// //     loadByUsername();
// //     // eslint-disable-next-line react-hooks/exhaustive-deps
// //   }, []);

// //   function onCreated(newJd: JD | null) {
// //     // refresh authoritative list from backend
// //     loadByUsername();
// //     setToast({ type: "success", text: "JD request submitted" });
// //     setTimeout(() => setToast(null), 2500);
// //   }

// //   // open read-only view modal (form-like, identical structure to edit but disabled)
// //   function openViewModal(row: JD) {
// //     setViewRow(row);
// //     setIsViewOpen(true);
// //   }

// //   function closeViewModal() {
// //     setIsViewOpen(false);
// //     setViewRow(null);
// //   }

// //   // --- NEW: open edit modal (populate payload)
// //   function openEditModal(row: JD) {
// //     setEditing(row);
// //     setEditPayload({
// //       JobTitle: row.title,
// //       JobDescription: row.description ?? "",
// //       MinExperienceYears: row.minExp ?? 0,
// //       MaxExperienceYears: row.maxExp ?? null,
// //       KeySkills: row.keySkills ?? null,
// //       AdditionalSkills: row.additionalSkills ?? null,
// //       TotalVacancy: row.totalVacancy ?? 1,
// //       management_approval: !!row.approved,
// //     });
// //     setIsEditOpen(true);
// //   }

// //   function closeEditModal() {
// //     setIsEditOpen(false);
// //     setEditing(null);
// //     setEditPayload({});
// //     setEditSubmitting(false);
// //   }

// //   // --- DELETE JD with SweetAlert confirmation and API call
// //   async function deleteJD(row: JD) {
// //     if (!row.jd_id) {
// //       Swal.fire({ icon: "error", title: "Cannot delete", text: "Invalid JD id" });
// //       return;
// //     }

// //     const result = await Swal.fire({
// //       title: "Delete JD?",
// //       text: `"${row.title}" will be deleted permanently. Are you sure?`,
// //       icon: "warning",
// //       showCancelButton: true,
// //       confirmButtonColor: "#ef4444",
// //       confirmButtonText: "Yes, delete",
// //     });

// //     if (!result.isConfirmed) return;

// //     try {
// //       const headers: Record<string, string> = {};
// //       if (token) headers["Authorization"] = `Bearer ${token}`;

// //       const res = await fetch(`${BASE}/request/${row.jd_id}`, {
// //         method: "DELETE",
// //         headers,
// //       });

// //       if (!res.ok) {
// //         const t = await res.text();
// //         throw new Error(t || `HTTP ${res.status}`);
// //       }

// //       // reload authoritative list
// //       await loadByUsername();

// //       Swal.fire({
// //         icon: "success",
// //         title: "Deleted!",
// //         text: `"${row.title}" has been deleted.`,
// //         timer: 1500,
// //         showConfirmButton: false,
// //       });
// //     } catch (err: any) {
// //       console.error("Delete failed", err);
// //       Swal.fire({ icon: "error", title: "Delete Failed", text: err?.message ?? String(err) });
// //     }
// //   }

// //   // --- NEW: submit edit (PUT) with SweetAlert confirmation and update UI
// //   async function submitEdit(e?: React.FormEvent) {
// //     if (e) e.preventDefault();
// //     if (!editing) return;

// //     // validation
// //     if (editPayload.JobTitle && (editPayload.JobTitle as string).trim().length === 0) {
// //       window.alert("JobTitle cannot be empty");
// //       return;
// //     }

// //     // confirm with SweetAlert before actually saving
// //     const confirm = await Swal.fire({
// //       title: "Save changes?",
// //       text: "Are you sure you want to save changes?",
// //       icon: "question",
// //       showCancelButton: true,
// //       confirmButtonText: "Yes, save",
// //     });

// //     if (!confirm.isConfirmed) {
// //       return;
// //     }

// //     setEditSubmitting(true);
// //     try {
// //       const headers: Record<string, string> = { "Content-Type": "application/json" };
// //       if (token) headers["Authorization"] = `Bearer ${token}`;

// //       const res = await fetch(`${BASE}/request/${editing.jd_id}`, {
// //         method: "PUT",
// //         headers,
// //         body: JSON.stringify(editPayload),
// //       });
// //       if (!res.ok) {
// //         const t = await res.text();
// //         throw new Error(`Update failed: ${res.status} ${t}`);
// //       }
// //       const updated: JobRequestDto = await res.json();
// //       // map DTO -> JD shape
// //       const updatedRow: JD = {
// //         id: `jd_${updated.JD_ID}`,
// //         jd_id: updated.JD_ID,
// //         title: updated.JobTitle,
// //         description: updated.JobDescription,
// //         minExp: updated.MinExperienceYears,
// //         maxExp: updated.MaxExperienceYears ?? undefined,
// //         keySkills: updated.KeySkills ?? undefined,
// //         additionalSkills: updated.AdditionalSkills ?? undefined,
// //         totalVacancy: updated.TotalVacancy,
// //         approved: !!updated.management_approval,
// //         manager_id: updated.manager_id,
// //       };
// //       setRows((prev) => prev.map((r) => (r.jd_id === updatedRow.jd_id ? updatedRow : r)));
// //       closeEditModal();

// //       Swal.fire({
// //         icon: "success",
// //         title: "Saved",
// //         text: "Changes have been saved.",
// //         timer: 1400,
// //         showConfirmButton: false,
// //       });
// //     } catch (err: any) {
// //       console.error(err);
// //       Swal.fire({ icon: "error", title: "Update failed", text: err?.message ?? String(err) });
// //       setEditSubmitting(false);
// //     }
// //   }

// //   function handleEdit(row: JD) {
// //     openEditModal(row);
// //   }

// //   // pagination calculations
// //   const totalItems = rows.length;
// //   const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1);

// //   useEffect(() => {
// //     // make sure current page is valid when rows length changes
// //     if (currentPage > totalPages) {
// //       setCurrentPage(totalPages);
// //     }
// //   }, [currentPage, totalPages]);

// //   const startIndex = (currentPage - 1) * pageSize;
// //   const endIndex = startIndex + pageSize;
// //   const pageRows = rows.slice(startIndex, endIndex);

// //   return (
// //     <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
// //       <div className="max-w-7xl mx-auto">
// //         {/* header: hidden when hideHeader === true */}
// //         {!hideHeader && (
// //           <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
// //             {/* <div>
// //               <h1 className="text-2xl font-semibold">Job Descriptions</h1>
// //               <p className="text-sm text-gray-600 dark:text-gray-400">
// //                 Showing JDs you submitted.
// //               </p>
// //             </div> */}

// //             <div className="flex gap-3 items-center">
// //               <button
// //                 onClick={() => loadByUsername()}
// //                 className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm shadow-sm disabled:opacity-70"
// //                 disabled={loading}
// //               >
// //                 {loading ? (
// //                   <Loader2 className="w-4 h-4 animate-spin" />
// //                 ) : (
// //                   <RefreshCw className="w-4 h-4" />
// //                 )}
// //                 {loading ? "Refreshing..." : "Refresh"}
// //               </button>
// //               <button
// //                 onClick={() => setCreateOpen(true)}
// //                 className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm shadow-sm hover:bg-gray-50 dark:hover:bg-gray-700"
// //               >
// //                 Create new JD
// //               </button>
// //             </div>
// //           </div>
// //         )}

// //         {error && <div className="mb-4 text-red-600">Error: {error}</div>}

// //         {/* Card (matches JDApprovalList styling) */}
// //         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
// //           <div className="overflow-x-auto">
// //             <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
// //               <thead className="bg-gray-50 dark:bg-gray-900">
// //                 <tr>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
// //                     Job Title
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
// //                     Vacancies
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
// //                     Min Exp
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
// //                     Status
// //                   </th>
// //                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
// //                     Actions
// //                   </th>
// //                 </tr>
// //               </thead>
// //               <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
// //                 {loading && (
// //                   <tr>
// //                     <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-600 dark:text-gray-300">
// //                       <div className="flex flex-col items-center justify-center gap-2">
// //                         <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
// //                         <span>Loading JDs...</span>
// //                       </div>
// //                     </td>
// //                   </tr>
// //                 )}

// //                 {!loading && pageRows.length > 0 &&
// //                   pageRows.map((row) => (
// //                     <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
// //                       <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white text-center">
// //                         {row.title}
// //                       </td>
// //                       <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">
// //                         {row.totalVacancy ?? "-"}
// //                       </td>
// //                       <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">
// //                         {row.minExp ?? "-"} {row.minExp !== undefined ? "yrs" : ""}
// //                       </td>
// //                       <td className="px-6 py-4 text-center">
// //                         <span
// //                           className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeStyle(
// //                             row.approved ? "approved" : "unapproved"
// //                           )}`}
// //                         >
// //                           {row.approved ? "Approved" : "Unapproved"}
// //                         </span>
// //                       </td>
// //                       <td className="px-6 py-4">
// //                         <div className="flex justify-center items-center gap-3">
// //                           <button
// //                             className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
// //                             title="View"
// //                             onClick={() => openViewModal(row)}
// //                           >
// //                             <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
// //                           </button>
// //                           <button
// //                             className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
// //                             title="Edit"
// //                             onClick={() => handleEdit(row)}
// //                           >
// //                             <Pen className="w-4 h-4 text-gray-700 dark:text-gray-300" />
// //                           </button>
// //                           <button
// //                             className="p-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition hover:scale-110 active:scale-95 text-red-600"
// //                             title="Delete"
// //                             onClick={() => deleteJD(row)}
// //                           >
// //                             <Trash2 className="w-4 h-4" />
// //                           </button>
// //                         </div>
// //                       </td>
// //                     </tr>
// //                   ))}

// //                 {!loading && pageRows.length === 0 && (
// //                   <tr>
// //                     <td
// //                       colSpan={5}
// //                       className="px-6 py-6 text-center text-sm text-gray-500"
// //                     >
// //                       No job requests found for this user.
// //                     </td>
// //                   </tr>
// //                 )}
// //               </tbody>
// //             </table>
// //           </div>

// //           {/* footer with pagination (matches JDApprovalList style) */}
// //           <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
// //             <div className="text-sm text-gray-700 dark:text-gray-300">
// //               Showing {totalItems === 0 ? "0" : `${startIndex + 1} to ${Math.min(endIndex, totalItems)}`} of {totalItems} entries
// //             </div>

// //             <div className="mt-3 sm:mt-0 flex items-center gap-1">
// //               <button
// //                 onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
// //                 disabled={currentPage === 1}
// //                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// //               >
// //                 {/* left */}
// //                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
// //                   <path d="M15 18l-6-6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
// //                 </svg>
// //               </button>

// //               {/* pages preview (min 1, max 5 window) */}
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
// //                       currentPage === page ? "bg-blue-600 text-white" : "hover:bg-gray-200 dark:hover:bg-gray-700"
// //                     }`}
// //                   >
// //                     {page}
// //                   </button>
// //                 ) : null;
// //               }).filter(Boolean)}

// //               <button
// //                 onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
// //                 disabled={currentPage === totalPages}
// //                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
// //               >
// //                 {/* right */}
// //                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
// //                   <path d="M9 18l6-6-6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
// //                 </svg>
// //               </button>
// //             </div>
// //           </div>
// //         </div>
// //       </div>

// //       {/* Edit Modal */}
// //       {isEditOpen && editing && (
// //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
// //           <div className="absolute inset-0 bg-black/40" onClick={closeEditModal} />
// //           <form
// //             onSubmit={submitEdit}
// //             className="relative w-full max-w-2xl bg-gray-50 dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden max-h-[90vh] p-0 z-10"
// //           >
// //             {/* header */}
// //             <ModalHeader title={`Edit Job Request — ${editing.title}`} onClose={closeEditModal} />

// //             {/* body */}
// //             <div className="p-6">
// //               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
// //                 <div>
// //                   <label className="block text-sm font-medium mb-1">Job Title</label>
// //                   <input
// //                     value={editPayload.JobTitle ?? ""}
// //                     onChange={(e) => setEditPayload((p) => ({ ...p, JobTitle: e.target.value }))}
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
// //                     required
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1">Vacancies</label>
// //                   <input
// //                     type="number"
// //                     min={1}
// //                     value={editPayload.TotalVacancy ?? 1}
// //                     onChange={(e) => setEditPayload((p) => ({ ...p, TotalVacancy: Number(e.target.value) }))}
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1">Min Experience (years)</label>
// //                   <input
// //                     type="number"
// //                     min={0}
// //                     value={editPayload.MinExperienceYears ?? 0}
// //                     onChange={(e) => setEditPayload((p) => ({ ...p, MinExperienceYears: Number(e.target.value) }))}
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1">Max Experience (years)</label>
// //                   <input
// //                     type="number"
// //                     min={0}
// //                     value={editPayload.MaxExperienceYears ?? ""}
// //                     onChange={(e) =>
// //                       setEditPayload((p) => ({ ...p, MaxExperienceYears: e.target.value === "" ? null : Number(e.target.value) }))
// //                     }
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
// //                   />
// //                 </div>

// //                 <div className="sm:col-span-2">
// //                   <label className="block text-sm font-medium mb-1">Key Skills (comma separated)</label>
// //                   <input
// //                     value={editPayload.KeySkills ?? ""}
// //                     onChange={(e) => setEditPayload((p) => ({ ...p, KeySkills: e.target.value }))}
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
// //                   />
// //                 </div>

// //                 <div className="sm:col-span-2">
// //                   <label className="block text-sm font-medium mb-1">Job Description</label>
// //                   <textarea
// //                     value={editPayload.JobDescription ?? ""}
// //                     onChange={(e) => setEditPayload((p) => ({ ...p, JobDescription: e.target.value }))}
// //                     rows={5}
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
// //                   />
// //                 </div>
// //               </div>

// //               <div className="mt-6 flex items-center justify-end gap-3">
// //                 <button type="button" onClick={closeEditModal} className="px-4 py-2 rounded-md border bg-white dark:bg-gray-700">
// //                   Cancel
// //                 </button>
// //                 <button type="submit" disabled={editSubmitting} className="px-4 py-2 rounded-md bg-blue-600 text-white">
// //                   {editSubmitting ? "Saving..." : "Save changes"}
// //                 </button>
// //               </div>
// //             </div>
// //           </form>
// //         </div>
// //       )}

// //       {/* View Modal (read-only) */}
// //       {isViewOpen && viewRow && (
// //         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
// //           <div className="absolute inset-0 bg-black/40" onClick={closeViewModal} />

// //           <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] 
// //               rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">

// //             {/* HEADER */}
// //             <div className="flex items-center justify-between px-6 py-5 
// //                 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
// //               <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
// //                 View Job Request — {viewRow.title}
// //               </h3>

// //               <button
// //                 onClick={closeViewModal}
// //                 className="w-10 h-10 rounded-full inline-flex items-center justify-center
// //                    hover:bg-gray-100 dark:hover:bg-gray-800 transition"
// //               >
// //                 <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
// //               </button>
// //             </div>

// //             {/* BODY */}
// //             <div className="p-6 overflow-y-auto max-h-[70vh]">

// //               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
// //                     Job Title
// //                   </label>
// //                   <input
// //                     value={viewRow.title}
// //                     readOnly
// //                     disabled
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
// //                         text-gray-900 dark:text-gray-200 cursor-not-allowed"
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
// //                     Vacancies
// //                   </label>
// //                   <input
// //                     value={viewRow.totalVacancy ?? 1}
// //                     readOnly
// //                     disabled
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
// //                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
// //                     Min Experience (years)
// //                   </label>
// //                   <input
// //                     value={viewRow.minExp ?? 0}
// //                     readOnly
// //                     disabled
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
// //                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
// //                   />
// //                 </div>

// //                 <div>
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
// //                     Max Experience (years)
// //                   </label>
// //                   <input
// //                     value={viewRow.maxExp ?? ""}
// //                     readOnly
// //                     disabled
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
// //                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
// //                   />
// //                 </div>

// //                 <div className="sm:col-span-2">
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
// //                     Key Skills (comma separated)
// //                   </label>
// //                   <input
// //                     value={viewRow.keySkills ?? ""}
// //                     readOnly
// //                     disabled
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
// //                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
// //                   />
// //                 </div>

// //                 <div className="sm:col-span-2">
// //                   <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
// //                     Job Description
// //                   </label>
// //                   <textarea
// //                     value={viewRow.description ?? ""}
// //                     readOnly
// //                     disabled
// //                     rows={6}
// //                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700
// //                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
// //                   />
// //                 </div>
// //               </div>

// //               <div className="mt-6 flex items-center justify-end">
// //                 <button
// //                   onClick={closeViewModal}
// //                   className="px-4 py-2 rounded-md border bg-white dark:bg-gray-800
// //                        text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
// //                 >
// //                   Close
// //                 </button>
// //               </div>
// //             </div>
// //           </div>
// //         </div>
// //       )}

// //       {isCreateOpen && (
// //         <CreateJDModal open={isCreateOpen} onClose={() => setCreateOpen(false)} onCreated={onCreated} />
// //       )}

// //       {toast && (
// //         <div
// //           className={`fixed right-6 bottom-6 rounded px-4 py-3 ${
// //             toast.type === "success"
// //               ? "bg-green-600 text-white"
// //               : "bg-red-600 text-white"
// //           }`}
// //         >
// //           {toast.text}
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // src/pages/JDCreation.tsx
// import React, { useEffect, useState } from "react";
// import {
//   Pen,
//   Eye,
//   Trash2,
//   RefreshCw,
//   X,
//   Loader2,
//   Search,
// } from "lucide-react";
// import Swal from "sweetalert2";

// /* Types */
// type JD = {
//   id: string;
//   jd_id?: number;
//   title: string;
//   description?: string;
//   minExp?: number;
//   maxExp?: number;
//   keySkills?: string | null;
//   additionalSkills?: string | null;
//   totalVacancy?: number;
//   approved?: boolean;
//   manager_id?: number;
//   createdAt?: string;
//   createdBy?: string;
//   status?: string;
//   [k: string]: any;
// };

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
// };

// const BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";

// /* Helper */
// function formatDateShort(iso?: string) {
//   if (!iso) return "-";
//   const d = new Date(iso);
//   return d.toLocaleString(undefined, {
//     year: "numeric",
//     month: "short",
//     day: "numeric",
//     hour: "2-digit",
//     minute: "2-digit",
//   });
// }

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

// /* shared input styles */
// const inputClasses =
//   "w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500";

// /* Shared modal header component (JSX fragment) */
// function ModalHeader({
//   title,
//   onClose,
// }: {
//   title: string;
//   onClose: () => void;
// }) {
//   return (
//     <div className="flex items-center justify-between px-6 py-5 bg-white rounded-t-lg border-b dark:bg-[#111827] dark:border-gray-700">
//       <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
//       <button
//         onClick={onClose}
//         aria-label="Close"
//         className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
//       >
//         <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//       </button>
//     </div>
//   );
// }

// /* CreateJDModal - posts to backend /request */
// function CreateJDModal({
//   open,
//   onClose,
//   onCreated,
// }: {
//   open: boolean;
//   onClose: () => void;
//   onCreated: (created: JD | null) => void;
// }) {
//   const [jobTitle, setJobTitle] = useState("");
//   const [jobDescription, setJobDescription] = useState("");
//   const [minExp, setMinExp] = useState<number | "">("");
//   const [maxExp, setMaxExp] = useState<number | "">("");
//   const [keySkills, setKeySkills] = useState("");
//   const [additionalSkills, setAdditionalSkills] = useState("");
//   const [totalVacancy, setTotalVacancy] = useState<number | "">(1);
//   const [managementApproval, setManagementApproval] = useState(false);

//   const [submitting, setSubmitting] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [successMsg, setSuccessMsg] = useState<string | null>(null);

//   if (!open) return null;

//   const stored = (() => {
//     try {
//       const raw = localStorage.getItem("userData");
//       if (!raw) return null;
//       return JSON.parse(raw);
//     } catch {
//       return null;
//     }
//   })();
//   const managerName =
//     stored?.UserName ?? stored?.username ?? stored?.name ?? "Unknown Manager";
//   const token = stored?.Token ?? stored?.token ?? null;

//   async function handleSubmit(e?: React.FormEvent) {
//     if (e) e.preventDefault();
//     setError(null);
//     setSuccessMsg(null);

//     if (!jobTitle.trim()) {
//       setError("Job title required");
//       return;
//     }
//     if (!jobDescription.trim()) {
//       setError("Job description required");
//       return;
//     }
//     if (minExp !== "" && maxExp !== "" && Number(minExp) > Number(maxExp)) {
//       setError("MinExperience should be <= MaxExperience");
//       return;
//     }

//     setSubmitting(true);
//     try {
//       const payload: any = {
//         manager_name: String(managerName),
//         JobTitle: jobTitle,
//         JobDescription: jobDescription,
//         MinExperienceYears: minExp === "" ? 0 : Number(minExp),
//         MaxExperienceYears: maxExp === "" ? null : Number(maxExp),
//         KeySkills: keySkills,
//         AdditionalSkills: additionalSkills,
//         TotalVacancy: totalVacancy === "" ? 1 : Number(totalVacancy),
//         management_approval: managementApproval,
//       };

//       const headers: Record<string, string> = {
//         "Content-Type": "application/json",
//       };
//       if (token) headers["Authorization"] = `Bearer ${token}`;

//       const res = await fetch(`${BASE}/request`, {
//         method: "POST",
//         headers,
//         body: JSON.stringify(payload),
//       });
//       if (!res.ok) {
//         const txt = await res.text();
//         throw new Error(txt || `HTTP ${res.status}`);
//       }
//       let returned: JobRequestDto | null = null;
//       try {
//         returned = (await res.json()) as JobRequestDto;
//       } catch {
//         returned = null;
//       }
//       if (returned) {
//         const created: JD = {
//           id: `jd_${returned.JD_ID}`,
//           jd_id: returned.JD_ID,
//           title: returned.JobTitle,
//           description: returned.JobDescription,
//           minExp: returned.MinExperienceYears,
//           maxExp: returned.MaxExperienceYears ?? undefined,
//           keySkills: returned.KeySkills ?? undefined,
//           additionalSkills: returned.AdditionalSkills ?? undefined,
//           totalVacancy: returned.TotalVacancy,
//           approved: !!returned.management_approval,
//           manager_id: returned.manager_id,
//           createdAt: new Date().toISOString(),
//           createdBy: managerName,
//         };
//         setSuccessMsg("JD request submitted");
//         onCreated(created);
//       } else {
//         onCreated({
//           id: `jd_${Date.now()}`,
//           title: jobTitle,
//           description: jobDescription,
//           createdAt: new Date().toISOString(),
//           createdBy: managerName,
//           status: "pending",
//         });
//       }

//       setTimeout(() => {
//         setJobTitle("");
//         setJobDescription("");
//         setMinExp("");
//         setMaxExp("");
//         setKeySkills("");
//         setAdditionalSkills("");
//         setTotalVacancy(1);
//         setManagementApproval(false);
//         setSuccessMsg(null);
//         onClose();
//       }, 500);
//     } catch (err) {
//       setError(err instanceof Error ? err.message : String(err));
//     } finally {
//       setSubmitting(false);
//     }
//   }

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//       <div className="absolute inset-0 bg-black/40" onClick={onClose} />
//       <div className="relative w-full max-w-3xl bg-gray-50 dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 overflow-hidden">
//         {/* header */}
//         <ModalHeader title="Create Job Description" onClose={onClose} />

//         {/* body */}
//         <form onSubmit={handleSubmit} className="p-6">
//           {error && (
//             <div className="text-sm text-red-700 bg-red-50 p-2 rounded mb-3">
//               {error}
//             </div>
//           )}
//           {successMsg && (
//             <div className="text-sm text-green-800 bg-green-50 p-2 rounded mb-3">
//               {successMsg}
//             </div>
//           )}

//           <div className="grid grid-cols-1 gap-4">
//             <div>
//               <label className="block text-xs font-semibold mb-1">
//                 Job Title *
//               </label>
//               <input
//                 value={jobTitle}
//                 onChange={(e) => setJobTitle(e.target.value)}
//                 className={inputClasses}
//               />
//             </div>

//             <div>
//               <label className="block text-xs font-semibold mb-1">
//                 Job Description *
//               </label>
//               <textarea
//                 value={jobDescription}
//                 onChange={(e) => setJobDescription(e.target.value)}
//                 rows={5}
//                 className={inputClasses}
//               />
//             </div>

//             <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
//               <div>
//                 <label className="block text-xs font-semibold mb-1">
//                   Min Experience
//                 </label>
//                 <input
//                   type="number"
//                   min={0}
//                   value={minExp}
//                   onChange={(e) =>
//                     setMinExp(
//                       e.target.value === "" ? "" : Number(e.target.value)
//                     )
//                   }
//                   className={inputClasses}
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs font-semibold mb-1">
//                   Max Experience
//                 </label>
//                 <input
//                   type="number"
//                   min={0}
//                   value={maxExp}
//                   onChange={(e) =>
//                     setMaxExp(
//                       e.target.value === "" ? "" : Number(e.target.value)
//                     )
//                   }
//                   className={inputClasses}
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs font-semibold mb-1">
//                   Total Vacancy
//                 </label>
//                 <input
//                   type="number"
//                   min={1}
//                   value={totalVacancy}
//                   onChange={(e) =>
//                     setTotalVacancy(
//                       e.target.value === "" ? "" : Number(e.target.value)
//                     )
//                   }
//                   className={inputClasses}
//                 />
//               </div>
//             </div>

//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <label className="block text-xs font-semibold mb-1">
//                   Key Skills
//                 </label>
//                 <input
//                   value={keySkills}
//                   onChange={(e) => setKeySkills(e.target.value)}
//                   className={inputClasses}
//                   placeholder="Comma separated"
//                 />
//               </div>
//               <div>
//                 <label className="block text-xs font-semibold mb-1">
//                   Additional Skills
//                 </label>
//                 <input
//                   value={additionalSkills}
//                   onChange={(e) => setAdditionalSkills(e.target.value)}
//                   className={inputClasses}
//                   placeholder="Optional"
//                 />
//               </div>
//             </div>
//           </div>

//           <div className="flex justify-end gap-3 mt-6">
//             <button
//               type="button"
//               onClick={onClose}
//               className="px-4 py-2 rounded border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
//             >
//               Cancel
//             </button>
//             <button
//               type="submit"
//               disabled={submitting}
//               className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-700 text-white text-sm inline-flex items-center gap-2 disabled:opacity-70"
//             >
//               {submitting && (
//                 <Loader2 className="w-4 h-4 animate-spin text-white" />
//               )}
//               {submitting ? "Submitting..." : "Submit Request"}
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }

// /* Main Dashboard component */
// /* NOTE: accepts prop hideHeader to remove the page title/username area from DOM */
// export default function JDCreation({ hideHeader = false }: { hideHeader?: boolean }) {
//   const [rows, setRows] = useState<JD[]>([]);
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);
//   const [isCreateOpen, setCreateOpen] = useState(false);
//   const [toast, setToast] = useState<{
//     type: "success" | "error";
//     text: string;
//   } | null>(null);

//   // --- NEW: edit modal state
//   const [isEditOpen, setIsEditOpen] = useState(false);
//   const [editing, setEditing] = useState<JD | null>(null);
//   const [editPayload, setEditPayload] = useState<Partial<JobRequestDto>>({});
//   const [editSubmitting, setEditSubmitting] = useState(false);

//   // --- NEW: view modal state (read-only form identical to edit)
//   const [isViewOpen, setIsViewOpen] = useState(false);
//   const [viewRow, setViewRow] = useState<JD | null>(null);

//   // pagination
//   const [currentPage, setCurrentPage] = useState(1);
//   const pageSize = 10;

//   // --- NEW: search state for title (left in header)
//   const [searchTitle, setSearchTitle] = useState("");

//   const stored = (() => {
//     try {
//       const raw = localStorage.getItem("userData");
//       if (!raw) return null;
//       return JSON.parse(raw);
//     } catch {
//       return null;
//     }
//   })();

//   const username =
//     stored?.username ?? stored?.UserName ?? stored?.name ?? null;
//   const emp_id = stored?.emp_id ?? stored?.UserID ?? stored?.id ?? null;
//   const token = stored?.Token ?? stored?.token ?? null;

//   useEffect(() => {
//     if (!username && !emp_id) {
//       setToast({
//         type: "error",
//         text: "No user info in localStorage.userData — set username or emp_id",
//       });
//       setTimeout(() => setToast(null), 4000);
//     }
//   }, []); // eslint-disable-line react-hooks/exhaustive-deps

//   async function loadByUsername() {
//     setLoading(true);
//     setError(null);
//     try {
//       if (!username && !emp_id) {
//         setRows([]);
//         setLoading(false);
//         return;
//       }
//       const nameParam = username ?? String(emp_id);
//       const url = `${BASE}/request/by-username?username=${encodeURIComponent(
//         nameParam
//       )}`;
//       const res = await fetch(url, { headers: { Accept: "application/json" } });
//       if (!res.ok) {
//         const txt = await res.text();
//         throw new Error(txt || `HTTP ${res.status}`);
//       }
//       const data = (await res.json()) as JobRequestDto[];
//       const mapped = data.map((d) => ({
//         id: `jd_${d.JD_ID}`,
//         jd_id: d.JD_ID,
//         title: d.JobTitle,
//         description: d.JobDescription,
//         minExp: d.MinExperienceYears,
//         maxExp: d.MaxExperienceYears ?? undefined,
//         keySkills: d.KeySkills ?? undefined,
//         additionalSkills: d.AdditionalSkills ?? undefined,
//         totalVacancy: d.TotalVacancy,
//         approved: !!d.management_approval,
//         manager_id: d.manager_id,
//         createdAt: undefined,
//         createdBy: undefined,
//       }));
//       setRows(mapped);
//       setCurrentPage(1); // reset to first page on reload
//     } catch (err) {
//       setError(err instanceof Error ? err.message : String(err));
//       setRows([]);
//     } finally {
//       setLoading(false);
//     }
//   }

//   useEffect(() => {
//     loadByUsername();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, []);

//   function onCreated(newJd: JD | null) {
//     // refresh authoritative list from backend
//     loadByUsername();
//     setToast({ type: "success", text: "JD request submitted" });
//     setTimeout(() => setToast(null), 2500);
//   }

//   // open read-only view modal (form-like, identical structure to edit but disabled)
//   function openViewModal(row: JD) {
//     setViewRow(row);
//     setIsViewOpen(true);
//   }

//   function closeViewModal() {
//     setIsViewOpen(false);
//     setViewRow(null);
//   }

//   // --- NEW: open edit modal (populate payload)
//   function openEditModal(row: JD) {
//     setEditing(row);
//     setEditPayload({
//       JobTitle: row.title,
//       JobDescription: row.description ?? "",
//       MinExperienceYears: row.minExp ?? 0,
//       MaxExperienceYears: row.maxExp ?? null,
//       KeySkills: row.keySkills ?? null,
//       AdditionalSkills: row.additionalSkills ?? null,
//       TotalVacancy: row.totalVacancy ?? 1,
//       management_approval: !!row.approved,
//     });
//     setIsEditOpen(true);
//   }

//   function closeEditModal() {
//     setIsEditOpen(false);
//     setEditing(null);
//     setEditPayload({});
//     setEditSubmitting(false);
//   }

//   // --- DELETE JD with SweetAlert confirmation and API call
//   async function deleteJD(row: JD) {
//     if (!row.jd_id) {
//       Swal.fire({ icon: "error", title: "Cannot delete", text: "Invalid JD id" });
//       return;
//     }

//     const result = await Swal.fire({
//       title: "Delete JD?",
//       text: `"${row.title}" will be deleted permanently. Are you sure?`,
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#ef4444",
//       confirmButtonText: "Yes, delete",
//     });

//     if (!result.isConfirmed) return;

//     try {
//       const headers: Record<string, string> = {};
//       if (token) headers["Authorization"] = `Bearer ${token}`;

//       const res = await fetch(`${BASE}/request/${row.jd_id}`, {
//         method: "DELETE",
//         headers,
//       });

//       if (!res.ok) {
//         const t = await res.text();
//         throw new Error(t || `HTTP ${res.status}`);
//       }

//       // reload authoritative list
//       await loadByUsername();

//       Swal.fire({
//         icon: "success",
//         title: "Deleted!",
//         text: `"${row.title}" has been deleted.`,
//         timer: 1500,
//         showConfirmButton: false,
//       });
//     } catch (err: any) {
//       console.error("Delete failed", err);
//       Swal.fire({ icon: "error", title: "Delete Failed", text: err?.message ?? String(err) });
//     }
//   }

//   // --- NEW: submit edit (PUT) with SweetAlert confirmation and update UI
//   async function submitEdit(e?: React.FormEvent) {
//     if (e) e.preventDefault();
//     if (!editing) return;

//     // validation
//     if (editPayload.JobTitle && (editPayload.JobTitle as string).trim().length === 0) {
//       window.alert("JobTitle cannot be empty");
//       return;
//     }

//     // confirm with SweetAlert before actually saving
//     const confirm = await Swal.fire({
//       title: "Save changes?",
//       text: "Are you sure you want to save changes?",
//       icon: "question",
//       showCancelButton: true,
//       confirmButtonText: "Yes, save",
//     });

//     if (!confirm.isConfirmed) {
//       return;
//     }

//     setEditSubmitting(true);
//     try {
//       const headers: Record<string, string> = { "Content-Type": "application/json" };
//       if (token) headers["Authorization"] = `Bearer ${token}`;

//       const res = await fetch(`${BASE}/request/${editing.jd_id}`, {
//         method: "PUT",
//         headers,
//         body: JSON.stringify(editPayload),
//       });
//       if (!res.ok) {
//         const t = await res.text();
//         throw new Error(`Update failed: ${res.status} ${t}`);
//       }
//       const updated: JobRequestDto = await res.json();
//       // map DTO -> JD shape
//       const updatedRow: JD = {
//         id: `jd_${updated.JD_ID}`,
//         jd_id: updated.JD_ID,
//         title: updated.JobTitle,
//         description: updated.JobDescription,
//         minExp: updated.MinExperienceYears,
//         maxExp: updated.MaxExperienceYears ?? undefined,
//         keySkills: updated.KeySkills ?? undefined,
//         additionalSkills: updated.AdditionalSkills ?? undefined,
//         totalVacancy: updated.TotalVacancy,
//         approved: !!updated.management_approval,
//         manager_id: updated.manager_id,
//       };
//       setRows((prev) => prev.map((r) => (r.jd_id === updatedRow.jd_id ? updatedRow : r)));
//       closeEditModal();

//       Swal.fire({
//         icon: "success",
//         title: "Saved",
//         text: "Changes have been saved.",
//         timer: 1400,
//         showConfirmButton: false,
//       });
//     } catch (err: any) {
//       console.error(err);
//       Swal.fire({ icon: "error", title: "Update failed", text: err?.message ?? String(err) });
//       setEditSubmitting(false);
//     }
//   }

//   function handleEdit(row: JD) {
//     openEditModal(row);
//   }

//   // --- Filtering by searchTitle
//   const filteredRows = rows.filter((r) =>
//     (r.title || "").toLowerCase().includes(searchTitle.trim().toLowerCase())
//   );

//   // pagination calculations (based on filteredRows)
//   const totalItems = filteredRows.length;
//   const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1);

//   useEffect(() => {
//     // make sure current page is valid when rows length or filters change
//     if (currentPage > totalPages) {
//       setCurrentPage(totalPages);
//     }
//   }, [currentPage, totalPages]);

//   // reset to first page when searchTitle or rows change
//   useEffect(() => {
//     setCurrentPage(1);
//   }, [searchTitle, rows]);

//   const startIndex = (currentPage - 1) * pageSize;
//   const endIndex = startIndex + pageSize;
//   const pageRows = filteredRows.slice(startIndex, endIndex);

//   return (
//     <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
//       <div className="max-w-7xl mx-auto">
//         {/* header: hidden when hideHeader === true */}
//         {!hideHeader && (
//           /* Header container with white background */
//           <div className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-6 shadow-sm">
//             <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">

//               {/* LEFT: Search Bar */}
//               <div className="w-full md:w-1/2">
//                 <div className="relative">
//                   <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
//                   <input
//                     value={searchTitle}
//                     onChange={(e) => setSearchTitle(e.target.value)}
//                     placeholder="Search job titles..."
//                     className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 
//                     bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100 
//                     focus:outline-none focus:ring-2 focus:ring-purple-500"
//                   />

//                   {searchTitle && (
//                     <button
//                       onClick={() => setSearchTitle("")}
//                       className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded 
//                         hover:bg-gray-100 dark:hover:bg-gray-600"
//                     >
//                       <X className="w-3 h-3 text-gray-600" />
//                     </button>
//                   )}
//                 </div>
//               </div>

//               {/* RIGHT BUTTONS */}
//               <div className="flex gap-3 items-center whitespace-nowrap">
//                 <button
//                   onClick={() => loadByUsername()}
//                   className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 
//                   text-white text-sm shadow-md"
//                   disabled={loading}
//                 >
//                   {loading ? (
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                   ) : (
//                     <RefreshCw className="w-4 h-4" />
//                   )}
//                   {loading ? "Refreshing..." : "Refresh"}
//                 </button>

//                 <button
//                   onClick={() => setCreateOpen(true)}
//                   className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border 
//                   border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm 
//                   shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
//                 >
//                   Create new JD
//                 </button>
//               </div>

//             </div>
//           </div>
//         )}

//         {error && <div className="mb-4 text-red-600">Error: {error}</div>}

//         {/* Card (matches JDApprovalList styling) */}
//         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
//               <thead className="bg-gray-50 dark:bg-gray-900">
//                 <tr>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
//                     Job Title
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
//                     Vacancies
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
//                     Min Exp
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
//                     Status
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider text-center">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
//                 {loading && (
//                   <tr>
//                     <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-600 dark:text-gray-300">
//                       <div className="flex flex-col items-center justify-center gap-2">
//                         <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
//                         <span>Loading JDs...</span>
//                       </div>
//                     </td>
//                   </tr>
//                 )}

//                 {!loading && pageRows.length > 0 &&
//                   pageRows.map((row) => (
//                     <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
//                       <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white text-center">
//                         {row.title}
//                       </td>
//                       <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">
//                         {row.totalVacancy ?? "-"}
//                       </td>
//                       <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-center">
//                         {row.minExp ?? "-"} {row.minExp !== undefined ? "yrs" : ""}
//                       </td>
//                       <td className="px-6 py-4 text-center">
//                         <span
//                           className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeStyle(
//                             row.approved ? "approved" : "unapproved"
//                           )}`}
//                         >
//                           {row.approved ? "Approved" : "Unapproved"}
//                         </span>
//                       </td>
//                       <td className="px-6 py-4">
//                         <div className="flex justify-center items-center gap-3">
//                           <button
//                             className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
//                             title="View"
//                             onClick={() => openViewModal(row)}
//                           >
//                             <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
//                           </button>
//                           <button
//                             className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
//                             title="Edit"
//                             onClick={() => handleEdit(row)}
//                           >
//                             <Pen className="w-4 h-4 text-gray-700 dark:text-gray-300" />
//                           </button>
//                           <button
//                             className="p-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition hover:scale-110 active:scale-95 text-red-600"
//                             title="Delete"
//                             onClick={() => deleteJD(row)}
//                           >
//                             <Trash2 className="w-4 h-4" />
//                           </button>
//                         </div>
//                       </td>
//                     </tr>
//                   ))}

//                 {!loading && pageRows.length === 0 && (
//                   <tr>
//                     <td
//                       colSpan={5}
//                       className="px-6 py-6 text-center text-sm text-gray-500"
//                     >
//                       No job requests found for this user.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* footer with pagination (matches JDApprovalList style) */}
//           <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
//             <div className="text-sm text-gray-700 dark:text-gray-300">
//               Showing {totalItems === 0 ? "0" : `${startIndex + 1} to ${Math.min(endIndex, totalItems)}`} of {totalItems} entries
//             </div>

//             <div className="mt-3 sm:mt-0 flex items-center gap-1">
//               <button
//                 onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
//                 disabled={currentPage === 1}
//                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {/* left */}
//                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
//                   <path d="M15 18l-6-6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//               </button>

//               {/* pages preview (min 1, max 5 window) */}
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
//                       currentPage === page ? "bg-blue-600 text-white" : "hover:bg-gray-200 dark:hover:bg-gray-700"
//                     }`}
//                   >
//                     {page}
//                   </button>
//                 ) : null;
//               }).filter(Boolean)}

//               <button
//                 onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
//                 disabled={currentPage === totalPages}
//                 className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//               >
//                 {/* right */}
//                 <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
//                   <path d="M9 18l6-6-6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//               </button>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* Edit Modal */}
//       {isEditOpen && editing && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/40" onClick={closeEditModal} />
//           <form
//             onSubmit={submitEdit}
//             className="relative w-full max-w-2xl bg-gray-50 dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden max-h-[90vh] p-0 z-10"
//           >
//             {/* header */}
//             <ModalHeader title={`Edit Job Request — ${editing.title}`} onClose={closeEditModal} />

//             {/* body */}
//             <div className="p-6">
//               <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-1">Job Title</label>
//                   <input
//                     value={editPayload.JobTitle ?? ""}
//                     onChange={(e) => setEditPayload((p) => ({ ...p, JobTitle: e.target.value }))}
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
//                     required
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1">Vacancies</label>
//                   <input
//                     type="number"
//                     min={1}
//                     value={editPayload.TotalVacancy ?? 1}
//                     onChange={(e) => setEditPayload((p) => ({ ...p, TotalVacancy: Number(e.target.value) }))}
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1">Min Experience (years)</label>
//                   <input
//                     type="number"
//                     min={0}
//                     value={editPayload.MinExperienceYears ?? 0}
//                     onChange={(e) => setEditPayload((p) => ({ ...p, MinExperienceYears: Number(e.target.value) }))}
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
//                   />
//                 </div>

//                 <div>
//                   <label className="block text-sm font-medium mb-1">Max Experience (years)</label>
//                   <input
//                     type="number"
//                     min={0}
//                     value={editPayload.MaxExperienceYears ?? ""}
//                     onChange={(e) =>
//                       setEditPayload((p) => ({ ...p, MaxExperienceYears: e.target.value === "" ? null : Number(e.target.value) }))
//                     }
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
//                   />
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className="block text-sm font-medium mb-1">Key Skills (comma separated)</label>
//                   <input
//                     value={editPayload.KeySkills ?? ""}
//                     onChange={(e) => setEditPayload((p) => ({ ...p, KeySkills: e.target.value }))}
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
//                   />
//                 </div>

//                 <div className="sm:col-span-2">
//                   <label className="block text-sm font-medium mb-1">Job Description</label>
//                   <textarea
//                     value={editPayload.JobDescription ?? ""}
//                     onChange={(e) => setEditPayload((p) => ({ ...p, JobDescription: e.target.value }))}
//                     rows={5}
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
//                   />
//                 </div>
//               </div>

//               <div className="mt-6 flex items-center justify-end gap-3">
//                 <button type="button" onClick={closeEditModal} className="px-4 py-2 rounded-md border bg-white dark:bg-gray-700">
//                   Cancel
//                 </button>
//                 <button type="submit" disabled={editSubmitting} className="px-4 py-2 rounded-md bg-blue-600 text-white">
//                   {editSubmitting ? "Saving..." : "Save changes"}
//                 </button>
//               </div>
//             </div>
//           </form>
//         </div>
//       )}

//       {/* View Modal (read-only) */}
//       {isViewOpen && viewRow && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/40" onClick={closeViewModal} />

//           <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] 
//               rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">

//             {/* HEADER */}
//             <div className="flex items-center justify-between px-6 py-5 
//                 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
//               <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
//                 View Job Request — {viewRow.title}
//               </h3>

//               <button
//                 onClick={closeViewModal}
//                 className="w-10 h-10 rounded-full inline-flex items-center justify-center
//                    hover:bg-gray-100 dark:hover:bg-gray-800 transition"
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
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
//                         text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
//                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
//                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
//                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
//                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
//                     className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700
//                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                   />
//                 </div>
//               </div>

//               <div className="mt-6 flex items-center justify-end">
//                 <button
//                   onClick={closeViewModal}
//                   className="px-4 py-2 rounded-md border bg-white dark:bg-gray-800
//                        text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {isCreateOpen && (
//         <CreateJDModal open={isCreateOpen} onClose={() => setCreateOpen(false)} onCreated={onCreated} />
//       )}

//       {toast && (
//         <div
//           className={`fixed right-6 bottom-6 rounded px-4 py-3 ${
//             toast.type === "success"
//               ? "bg-green-600 text-white"
//               : "bg-red-600 text-white"
//           }`}
//         >
//           {toast.text}
//         </div>
//       )}
//     </div>
//   );
// }
import React, { useEffect, useState } from "react";
import {
  Pen,
  Eye,
  Trash2,
  RefreshCw,
  X,
  Loader2,
  Search,
} from "lucide-react";
import Swal from "sweetalert2";

/* Types */
type JD = {
  id: string;
  jd_id?: number;
  title: string;
  description?: string;
  minExp?: number;
  maxExp?: number;
  keySkills?: string | null;
  additionalSkills?: string | null;
  totalVacancy?: number;
  approved?: boolean;
  manager_id?: number;
  createdAt?: string;
  createdBy?: string;
  status?: string;
  [k: string]: any;
};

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
};

const BASE = "https://smarthire-api.azurewebsites.net/api/v1/hr/jobs";
//const BASE = "https://98.70.241.194/api/v1/hr/jobs"
/* Helper */
function formatDateShort(iso?: string) {
  if (!iso) return "-";
  const d = new Date(iso);
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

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

/* shared input styles */
const inputClasses =
  "w-full rounded-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-purple-500";

/* Shared modal header component (JSX fragment) */
function ModalHeader({
  title,
  onClose,
}: {
  title: string;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-6 py-5 bg-white rounded-t-lg border-b dark:bg-[#111827] dark:border-gray-700">
      <h3 className="text-xl font-semibold text-gray-900 dark:text-white">{title}</h3>
      <button
        onClick={onClose}
        aria-label="Close"
        className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
      >
        <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
      </button>
    </div>
  );
}

/* CreateJDModal - posts to backend /request */
function CreateJDModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (created: JD | null) => void;
}) {
  const [jobTitle, setJobTitle] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [minExp, setMinExp] = useState<number | "">("");
  const [maxExp, setMaxExp] = useState<number | "">("");
  const [keySkills, setKeySkills] = useState("");
  const [additionalSkills, setAdditionalSkills] = useState("");
  const [totalVacancy, setTotalVacancy] = useState<number | "">(1);
  const [managementApproval, setManagementApproval] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!open) return null;

  const stored = (() => {
    try {
      const raw = localStorage.getItem("userData");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  })();
  const managerName =
    stored?.UserName ?? stored?.username ?? stored?.name ?? "Unknown Manager";
  const token = stored?.Token ?? stored?.token ?? null;

  async function handleSubmit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!jobTitle.trim()) {
      setError("Job title required");
      return;
    }
    if (!jobDescription.trim()) {
      setError("Job description required");
      return;
    }
    if (minExp !== "" && maxExp !== "" && Number(minExp) > Number(maxExp)) {
      setError("MinExperience should be <= MaxExperience");
      return;
    }

    setSubmitting(true);
    try {
      const payload: any = {
        manager_name: String(managerName),
        JobTitle: jobTitle,
        JobDescription: jobDescription,
        MinExperienceYears: minExp === "" ? 0 : Number(minExp),
        MaxExperienceYears: maxExp === "" ? null : Number(maxExp),
        KeySkills: keySkills,
        AdditionalSkills: additionalSkills,
        TotalVacancy: totalVacancy === "" ? 1 : Number(totalVacancy),
        management_approval: managementApproval,
      };

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE}/request`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }
      let returned: JobRequestDto | null = null;
      try {
        returned = (await res.json()) as JobRequestDto;
      } catch {
        returned = null;
      }
      if (returned) {
        const created: JD = {
          id: `jd_${returned.JD_ID}`,
          jd_id: returned.JD_ID,
          title: returned.JobTitle,
          description: returned.JobDescription,
          minExp: returned.MinExperienceYears,
          maxExp: returned.MaxExperienceYears ?? undefined,
          keySkills: returned.KeySkills ?? undefined,
          additionalSkills: returned.AdditionalSkills ?? undefined,
          totalVacancy: returned.TotalVacancy,
          approved: !!returned.management_approval,
          manager_id: returned.manager_id,
          createdAt: new Date().toISOString(),
          createdBy: managerName,
        };
        setSuccessMsg("JD request submitted");
        onCreated(created);
      } else {
        onCreated({
          id: `jd_${Date.now()}`,
          title: jobTitle,
          description: jobDescription,
          createdAt: new Date().toISOString(),
          createdBy: managerName,
          status: "pending",
        });
      }

      setTimeout(() => {
        setJobTitle("");
        setJobDescription("");
        setMinExp("");
        setMaxExp("");
        setKeySkills("");
        setAdditionalSkills("");
        setTotalVacancy(1);
        setManagementApproval(false);
        setSuccessMsg(null);
        onClose();
      }, 500);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-3xl bg-gray-50 dark:bg-gray-800 rounded-lg shadow-xl border dark:border-gray-700 overflow-hidden">
        {/* header */}
        <ModalHeader title="Create Job Description" onClose={onClose} />

        {/* body */}
        <form onSubmit={handleSubmit} className="p-6">
          {error && (
            <div className="text-sm text-red-700 bg-red-50 p-2 rounded mb-3">
              {error}
            </div>
          )}
          {successMsg && (
            <div className="text-sm text-green-800 bg-green-50 p-2 rounded mb-3">
              {successMsg}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                Job Title *
              </label>
              <input
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className={inputClasses}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Job Description *
              </label>
              <textarea
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                rows={5}
                className={inputClasses}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Min Experience
                </label>
                <input
                  type="number"
                  min={0}
                  value={minExp}
                  onChange={(e) =>
                    setMinExp(
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  className={inputClasses}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Max Experience
                </label>
                <input
                  type="number"
                  min={0}
                  value={maxExp}
                  onChange={(e) =>
                    setMaxExp(
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  className={inputClasses}
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Total Vacancy
                </label>
                <input
                  type="number"
                  min={1}
                  value={totalVacancy}
                  onChange={(e) =>
                    setTotalVacancy(
                      e.target.value === "" ? "" : Number(e.target.value)
                    )
                  }
                  className={inputClasses}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Key Skills
                </label>
                <input
                  value={keySkills}
                  onChange={(e) => setKeySkills(e.target.value)}
                  className={inputClasses}
                  placeholder="Comma separated"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Additional Skills
                </label>
                <input
                  value={additionalSkills}
                  onChange={(e) => setAdditionalSkills(e.target.value)}
                  className={inputClasses}
                  placeholder="Optional"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-gray-300 dark:border-gray-600 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded bg-purple-600 hover:bg-purple-700 text-white text-sm inline-flex items-center gap-2 disabled:opacity-70"
            >
              {submitting && (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              )}
              {submitting ? "Submitting..." : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* Main Dashboard component */
/* NOTE: accepts prop hideHeader to remove the page title/username area from DOM */
export default function JDCreation({ hideHeader = false }: { hideHeader?: boolean }) {
  const [rows, setRows] = useState<JD[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [toast, setToast] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // --- NEW: edit modal state
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editing, setEditing] = useState<JD | null>(null);
  const [editPayload, setEditPayload] = useState<Partial<JobRequestDto>>({});
  const [editSubmitting, setEditSubmitting] = useState(false);

  // --- NEW: view modal state (read-only form identical to edit)
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [viewRow, setViewRow] = useState<JD | null>(null);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // --- NEW: search state for title (left in header)
  const [searchTitle, setSearchTitle] = useState("");

  const stored = (() => {
    try {
      const raw = localStorage.getItem("userData");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  })();

  const username =
    stored?.username ?? stored?.UserName ?? stored?.name ?? null;
  const emp_id = stored?.emp_id ?? stored?.UserID ?? stored?.id ?? null;
  const token = stored?.Token ?? stored?.token ?? null;

  useEffect(() => {
    if (!username && !emp_id) {
      setToast({
        type: "error",
        text: "No user info in localStorage.userData — set username or emp_id",
      });
      setTimeout(() => setToast(null), 4000);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  async function loadByUsername() {
    setLoading(true);
    setError(null);
    try {
      if (!username && !emp_id) {
        setRows([]);
        setLoading(false);
        return;
      }
      const nameParam = username ?? String(emp_id);
      const url = `${BASE}/request/by-username?username=${encodeURIComponent(
        nameParam
      )}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }
      const data = (await res.json()) as JobRequestDto[];
      const mapped = data.map((d) => ({
        id: `jd_${d.JD_ID}`,
        jd_id: d.JD_ID,
        title: d.JobTitle,
        description: d.JobDescription,
        minExp: d.MinExperienceYears,
        maxExp: d.MaxExperienceYears ?? undefined,
        keySkills: d.KeySkills ?? undefined,
        additionalSkills: d.AdditionalSkills ?? undefined,
        totalVacancy: d.TotalVacancy,
        approved: !!d.management_approval,
        manager_id: d.manager_id,
        createdAt: undefined,
        createdBy: undefined,
      }));
      setRows(mapped);
      setCurrentPage(1); // reset to first page on reload
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadByUsername();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function onCreated(newJd: JD | null) {
    // refresh authoritative list from backend
    loadByUsername();
    setToast({ type: "success", text: "JD request submitted" });
    setTimeout(() => setToast(null), 2500);
  }

  // open read-only view modal (form-like, identical structure to edit but disabled)
  function openViewModal(row: JD) {
    setViewRow(row);
    setIsViewOpen(true);
  }

  function closeViewModal() {
    setIsViewOpen(false);
    setViewRow(null);
  }

  // --- NEW: open edit modal (populate payload)
  function openEditModal(row: JD) {
    setEditing(row);
    setEditPayload({
      JobTitle: row.title,
      JobDescription: row.description ?? "",
      MinExperienceYears: row.minExp ?? 0,
      MaxExperienceYears: row.maxExp ?? null,
      KeySkills: row.keySkills ?? null,
      AdditionalSkills: row.additionalSkills ?? null,
      TotalVacancy: row.totalVacancy ?? 1,
      management_approval: !!row.approved,
    });
    setIsEditOpen(true);
  }

  function closeEditModal() {
    setIsEditOpen(false);
    setEditing(null);
    setEditPayload({});
    setEditSubmitting(false);
  }

  // --- DELETE JD with SweetAlert confirmation and API call
  async function deleteJD(row: JD) {
    if (!row.jd_id) {
      Swal.fire({ icon: "error", title: "Cannot delete", text: "Invalid JD id" });
      return;
    }

    const result = await Swal.fire({
      title: "Delete JD?",
      text: `"${row.title}" will be deleted permanently. Are you sure?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      confirmButtonText: "Yes, delete",
    });

    if (!result.isConfirmed) return;

    try {
      const headers: Record<string, string> = {};
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE}/request/${row.jd_id}`, {
        method: "DELETE",
        headers,
      });

      if (!res.ok) {
        const t = await res.text();
        throw new Error(t || `HTTP ${res.status}`);
      }

      // reload authoritative list
      await loadByUsername();

      Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: `"${row.title}" has been deleted.`,
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err: any) {
      console.error("Delete failed", err);
      Swal.fire({ icon: "error", title: "Delete Failed", text: err?.message ?? String(err) });
    }
  }

  // --- NEW: submit edit (PUT) with SweetAlert confirmation and update UI
  async function submitEdit(e?: React.FormEvent) {
    if (e) e.preventDefault();
    if (!editing) return;

    // validation
    if (editPayload.JobTitle && (editPayload.JobTitle as string).trim().length === 0) {
      window.alert("JobTitle cannot be empty");
      return;
    }

    // confirm with SweetAlert before actually saving
    const confirm = await Swal.fire({
      title: "Save changes?",
      text: "Are you sure you want to save changes?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, save",
    });

    if (!confirm.isConfirmed) {
      return;
    }

    setEditSubmitting(true);
    try {
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`${BASE}/request/${editing.jd_id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify(editPayload),
      });
      if (!res.ok) {
        const t = await res.text();
        throw new Error(`Update failed: ${res.status} ${t}`);
      }
      const updated: JobRequestDto = await res.json();
      // map DTO -> JD shape
      const updatedRow: JD = {
        id: `jd_${updated.JD_ID}`,
        jd_id: updated.JD_ID,
        title: updated.JobTitle,
        description: updated.JobDescription,
        minExp: updated.MinExperienceYears,
        maxExp: updated.MaxExperienceYears ?? undefined,
        keySkills: updated.KeySkills ?? undefined,
        additionalSkills: updated.AdditionalSkills ?? undefined,
        totalVacancy: updated.TotalVacancy,
        approved: !!updated.management_approval,
        manager_id: updated.manager_id,
      };
      setRows((prev) => prev.map((r) => (r.jd_id === updatedRow.jd_id ? updatedRow : r)));
      closeEditModal();

      Swal.fire({
        icon: "success",
        title: "Saved",
        text: "Changes have been saved.",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (err: any) {
      console.error(err);
      Swal.fire({ icon: "error", title: "Update failed", text: err?.message ?? String(err) });
      setEditSubmitting(false);
    }
  }

  function handleEdit(row: JD) {
    openEditModal(row);
  }

  // --- Filtering by searchTitle
  const filteredRows = rows.filter((r) =>
    (r.title || "").toLowerCase().includes(searchTitle.trim().toLowerCase())
  );

  // pagination calculations (based on filteredRows)
  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize) || 1);

  useEffect(() => {
    // make sure current page is valid when rows length or filters change
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  // reset to first page when searchTitle or rows change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTitle, rows]);

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;
  const pageRows = filteredRows.slice(startIndex, endIndex);

  return (
    <div className="p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto">
        {/* header: hidden when hideHeader === true */}
        {!hideHeader && (
          /* Header container with white background */
          <div className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 mb-6 shadow-sm">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">

              {/* LEFT: Search Bar */}
              <div className="w-full md:w-1/2">
                <div className="relative">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    value={searchTitle}
                    onChange={(e) => setSearchTitle(e.target.value)}
                    placeholder="Search job titles..."
                    className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 
                    bg-white dark:bg-gray-700 text-sm text-gray-900 dark:text-gray-100 
                    focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />

                  {searchTitle && (
                    <button
                      onClick={() => setSearchTitle("")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded 
                        hover:bg-gray-100 dark:hover:bg-gray-600"
                    >
                      <X className="w-3 h-3 text-gray-600" />
                    </button>
                  )}
                </div>
              </div>

              {/* RIGHT BUTTONS */}
              <div className="flex gap-3 items-center whitespace-nowrap">
                <button
                  onClick={() => loadByUsername()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-purple-600 hover:bg-purple-700 
                  text-white text-sm shadow-md"
                  disabled={loading}
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  {loading ? "Refreshing..." : "Refresh"}
                </button>

                <button
                  onClick={() => setCreateOpen(true)}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border 
                  border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm 
                  shadow-md hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Create new JD
                </button>
              </div>

            </div>
          </div>
        )}

        {error && <div className="mb-4 text-red-600">Error: {error}</div>}

        {/* Card (matches JDApprovalList styling) */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Job Title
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
                {loading && (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-600 dark:text-gray-300">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                        <span>Loading JDs...</span>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading && pageRows.length > 0 &&
                  pageRows.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50 dark:hover:bg-gray-900 transition">
                      <td className="px-6 py-4 text-sm text-gray-900 dark:text-white">
                        {row.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
                        {row.totalVacancy ?? "-"}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-400 text-left">
                        {row.minExp ?? "-"} {row.minExp !== undefined ? "yrs" : ""}
                      </td>
                      <td className="px-6 py-4 text-left">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeStyle(
                            row.approved ? "approved" : "unapproved"
                          )}`}
                        >
                          {row.approved ? "Approved" : "Unapproved"}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex justify-left items-left gap-3">
                          <button
                            className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
                            title="View"
                            onClick={() => openViewModal(row)}
                          >
                            <Eye className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                          </button>
                          <button
                            className="p-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition hover:scale-110 active:scale-95"
                            title="Edit"
                            onClick={() => handleEdit(row)}
                          >
                            <Pen className="w-4 h-4 text-gray-700 dark:text-gray-300" />
                          </button>
                          <button
                            className="p-2.5 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-900/50 rounded-lg transition hover:scale-110 active:scale-95 text-red-600"
                            title="Delete"
                            onClick={() => deleteJD(row)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}

                {!loading && pageRows.length === 0 && (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-6 py-6 text-center text-sm text-gray-500"
                    >
                      No job requests found for this user.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* footer with pagination (matches JDApprovalList style) */}
          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing {totalItems === 0 ? "0" : `${startIndex + 1} to ${Math.min(endIndex, totalItems)}`} of {totalItems} entries
            </div>

            <div className="mt-3 sm:mt-0 flex items-center gap-1">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {/* left */}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M15 18l-6-6 6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {/* pages preview (min 1, max 5 window) */}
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
                      currentPage === page ? "bg-blue-600 text-white" : "hover:bg-gray-200 dark:hover:bg-gray-700"
                    }`}
                  >
                    {page}
                  </button>
                ) : null;
              }).filter(Boolean)}

              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {/* right */}
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M9 18l6-6-6-6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {isEditOpen && editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={closeEditModal} />
          <form
            onSubmit={submitEdit}
            className="relative w-full max-w-2xl bg-gray-50 dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden max-h-[90vh] p-0 z-10"
          >
            {/* header */}
            <ModalHeader title={`Edit Job Request — ${editing.title}`} onClose={closeEditModal} />

            {/* body */}
            <div className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">Job Title</label>
                  <input
                    value={editPayload.JobTitle ?? ""}
                    onChange={(e) => setEditPayload((p) => ({ ...p, JobTitle: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Vacancies</label>
                  <input
                    type="number"
                    min={1}
                    value={editPayload.TotalVacancy ?? 1}
                    onChange={(e) => setEditPayload((p) => ({ ...p, TotalVacancy: Number(e.target.value) }))}
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Min Experience (years)</label>
                  <input
                    type="number"
                    min={0}
                    value={editPayload.MinExperienceYears ?? 0}
                    onChange={(e) => setEditPayload((p) => ({ ...p, MinExperienceYears: Number(e.target.value) }))}
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Max Experience (years)</label>
                  <input
                    type="number"
                    min={0}
                    value={editPayload.MaxExperienceYears ?? ""}
                    onChange={(e) =>
                      setEditPayload((p) => ({ ...p, MaxExperienceYears: e.target.value === "" ? null : Number(e.target.value) }))
                    }
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Key Skills (comma separated)</label>
                  <input
                    value={editPayload.KeySkills ?? ""}
                    onChange={(e) => setEditPayload((p) => ({ ...p, KeySkills: e.target.value }))}
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Job Description</label>
                  <textarea
                    value={editPayload.JobDescription ?? ""}
                    onChange={(e) => setEditPayload((p) => ({ ...p, JobDescription: e.target.value }))}
                    rows={5}
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-3">
                <button type="button" onClick={closeEditModal} className="px-4 py-2 rounded-md border bg-white dark:bg-gray-700">
                  Cancel
                </button>
                <button type="submit" disabled={editSubmitting} className="px-4 py-2 rounded-md bg-blue-600 text-white">
                  {editSubmitting ? "Saving..." : "Save changes"}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* View Modal (read-only) */}
      {isViewOpen && viewRow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={closeViewModal} />

          <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] 
              rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">

            {/* HEADER */}
            <div className="flex items-center justify-between px-6 py-5 
                bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                View Job Request — {viewRow.title}
              </h3>

              <button
                onClick={closeViewModal}
                className="w-10 h-10 rounded-full inline-flex items-center justify-center
                   hover:bg-gray-100 dark:hover:bg-gray-800 transition"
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
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
                        text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
                       text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
                       text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
                       text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 
                       text-gray-900 dark:text-gray-200 cursor-not-allowed"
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
                    className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700
                       text-gray-900 dark:text-gray-200 cursor-not-allowed"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end">
                <button
                  onClick={closeViewModal}
                  className="px-4 py-2 rounded-md border bg-white dark:bg-gray-800
                       text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isCreateOpen && (
        <CreateJDModal open={isCreateOpen} onClose={() => setCreateOpen(false)} onCreated={onCreated} />
      )}

      {toast && (
        <div
          className={`fixed right-6 bottom-6 rounded px-4 py-3 ${
            toast.type === "success"
              ? "bg-green-600 text-white"
              : "bg-red-600 text-white"
          }`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
