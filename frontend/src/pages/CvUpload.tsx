// // CvUpload.tsx
// 'use client';

// import React, { useCallback, useState, useRef } from "react";
// import { useDropzone } from "react-dropzone";
// import { useParams } from "react-router-dom";
// import {
//   Dialog,
//   DialogPortal,
//   DialogOverlay,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "../components/ui/dialog";
// import { Button } from "../components/ui/button";
// import { Input } from "../components/ui/input";
// import { Label } from "../components/ui/label";
// import {
//   Upload,
//   FileText,
//   User,
//   Mail,
//   Briefcase,
//   Trash2,
//   AlertCircle,
//   Pencil,
//   CheckCircle,
//   XCircle,
//   Globe,
//   ChevronDown,
// } from "lucide-react";

// import Swal from "sweetalert2";
// import "sweetalert2/dist/sweetalert2.min.css";

// const linkedinBlue = "#0A5AB0";
// const linkedinRed = "#E34C43";

// type UploadFile = {
//   file: File;
//   id: string;
//   status: "ready" | "uploading" | "success" | "error";
//   progress: number;
//   message?: string;
// };

// type ApplicantDetails = {
//   firstName: string;
//   lastName: string;
//   email: string;
//   experienceYears: number;
//   skills?: string; // per-file optional skills (comma-separated)
// };

// const CvUpload: React.FC = () => {
//   const { job_id } = useParams<{ job_id?: string }>();
//   const jobId = job_id ? parseInt(job_id, 10) : null;

//   if (!jobId || isNaN(jobId)) {
//     return (
//       <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
//         <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
//           <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
//             Invalid Job ID
//           </h2>
//           <p className="text-gray-600 dark:text-gray-300">
//             Please access this page from a valid job listing.
//           </p>
//           <Button
//             className="mt-4"
//             onClick={() => window.history.back()}
//             style={{ backgroundColor: linkedinBlue, color: "white" }}
//           >
//             Go Back
//           </Button>
//         </div>
//       </div>
//     );
//   }

//   const [openUpload, setOpenUpload] = useState(false);
//   const [mode, setMode] = useState<"single" | "bulk">("single");
//   const [selectedFiles, setSelectedFiles] = useState<UploadFile[]>([]);
//   const [applicantData, setApplicantData] = useState<Record<string, ApplicantDetails>>({});
//   // Global / request-level fields
//   const [source, setSource] = useState("");
//   const [applicationStatus, setApplicationStatus] = useState("applied");
//   const [expectedCtc, setExpectedCtc] = useState<string>(""); // optional
//   const [noticePeriodDays, setNoticePeriodDays] = useState<string>(""); // optional
//   const [assignedHr, setAssignedHr] = useState<string>(""); // optional (emp id)
//   const [assignedManager, setAssignedManager] = useState<string>(""); // optional (emp id)
//   const [comments, setComments] = useState<string>("");
//   const [globalSkills, setGlobalSkills] = useState<string>(""); // comma-separated skills for entire request

//   const [showRenameDialog, setShowRenameDialog] = useState(false);
//   const [currentRenameId, setCurrentRenameId] = useState("");
//   const [renameInput, setRenameInput] = useState("");
//   const [renameError, setRenameError] = useState("");
//   const [isUploading, setIsUploading] = useState(false);
//   const [showDeleteDialog, setShowDeleteDialog] = useState(false);
//   const [deleteFilename, setDeleteFilename] = useState("");
//   const [deleteError, setDeleteError] = useState("");

//   const dialogContentRef = useRef<HTMLDivElement>(null);

//   const uid = (f: File) => `${Date.now()}_${f.name.replace(/\s+/g, "_")}`;

//   const handleModeChange = (newMode: "single" | "bulk") => {
//     setMode(newMode);
//     setSelectedFiles([]);
//     setApplicantData({});
//     // reset the form fields to sensible defaults for clarity
//     setSource("");
//     setApplicationStatus("applied");
//     setExpectedCtc("");
//     setNoticePeriodDays("");
//     setAssignedHr("");
//     setAssignedManager("");
//     setComments("");
//     setGlobalSkills("");
//   };

//   const onDrop = useCallback(
//     (acceptedFiles: File[]) => {
//       const allowedExt = /\.(pdf|doc|docx)$/i;
//       const validFiles = acceptedFiles.filter((f) => allowedExt.test(f.name));
//       if (validFiles.length === 0) return;

//       const newData: Record<string, ApplicantDetails> = {};
//       const newFiles: UploadFile[] = [];
//       const filesToAdd = mode === "single" ? validFiles.slice(0, 1) : validFiles;

//       filesToAdd.forEach((f) => {
//         const id = uid(f);
//         newData[id] = { firstName: "", lastName: "", email: "", experienceYears: 0, skills: "" };
//         newFiles.push({ file: f, id, status: "ready", progress: 0 });
//       });

//       if (mode === "single") {
//         setSelectedFiles(newFiles);
//         setApplicantData(newData);
//       } else {
//         setSelectedFiles((prev) => [...prev, ...newFiles]);
//         setApplicantData((prev) => ({ ...prev, ...newData }));
//       }
//     },
//     [mode]
//   );

//   const { getRootProps, getInputProps, isDragActive } = useDropzone({
//     onDrop,
//     multiple: mode === "bulk",
//     accept: {
//       "application/pdf": [".pdf"],
//       "application/msword": [".doc"],
//       "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
//     },
//   });

//   const removeFile = (id: string) => {
//     setSelectedFiles((files) => files.filter((f) => f.id !== id));
//     setApplicantData((prev) => {
//       const { [id]: _, ...rest } = prev;
//       return rest;
//     });
//   };

//   const renameFile = (id: string) => {
//     const file = selectedFiles.find((f) => f.id === id);
//     if (!file) return;
//     setCurrentRenameId(id);
//     setRenameInput(file.file.name.split(".").slice(0, -1).join("."));
//     setRenameError("");
//     setShowRenameDialog(true);
//   };

//   const handleRenameOk = () => {
//     if (!renameInput.trim()) {
//       setRenameError("File name cannot be empty.");
//       return;
//     }
//     const file = selectedFiles.find((f) => f.id === currentRenameId);
//     if (!file) return;
//     const ext = file.file.name.split(".").pop();
//     const renamedFile = new File([file.file], `${renameInput.trim()}.${ext}`, {
//       type: file.file.type,
//     });
//     setSelectedFiles((prev) =>
//       prev.map((f) => (f.id === currentRenameId ? { ...f, file: renamedFile } : f))
//     );
//     setShowRenameDialog(false);
//     setRenameInput("");
//     setRenameError("");
//     setCurrentRenameId("");
//   };

//   const handleRenameCancel = () => {
//     setShowRenameDialog(false);
//     setRenameInput("");
//     setRenameError("");
//     setCurrentRenameId("");
//   };

//   /* ----------------------
//      Backend URL — your existing backend composed route
//      Note: this component sends per-file POSTs. If you want batch single request
//      for all files, change the loop and sending logic.
//   */
//   const API_BASE = import.meta.env.VITE_API_BASE || "https://smarthire-api.azurewebsites.net";
//   const API_URL = `${API_BASE}/api/v1/applicants/applicants/bulk-applicants`;

//   const handleUpload = async () => {
//     if (isUploading || selectedFiles.length === 0) return;

//     // global validations
//     if (!source || !applicationStatus) {
//       setOpenUpload(false);
//       await Swal.fire({
//         icon: "warning",
//         title: "Missing Fields",
//         html: `
//           <p class="text-sm text-white-700 dark:text-white-200">
//             Both <strong>Source</strong> and <strong>Application Status</strong> are required.
//           </p>
//         `,
//         confirmButtonText: "OK",
//         customClass: {
//           popup: "swal-popup border border-yellow-300 dark:border-yellow-600",
//           title: "swal-title text-yellow-700 dark:text-yellow-400",
//           htmlContainer: "swal-html",
//           confirmButton: "swal-btn bg-blue-600 hover:bg-blue-700 text-white",
//         },
//         buttonsStyling: false,
//       });
//       setOpenUpload(true);
//       return;
//     }

//     setIsUploading(true);
//     const updatedFiles = selectedFiles.map((f) => ({ ...f }));

//     // mark all as uploading first
//     setSelectedFiles((prev) => prev.map((f) => ({ ...f, status: "uploading", progress: 0 })));

//     for (let i = 0; i < selectedFiles.length; i++) {
//       const uf = selectedFiles[i];
//       updatedFiles[i].progress = 20;
//       setSelectedFiles([...updatedFiles]);
//       await new Promise((r) => setTimeout(r, 120));

//       try {
//         // Build FormData with required form fields (not query params)
//         const formData = new FormData();
//         const details = applicantData[uf.id] ?? {
//           firstName: "",
//           lastName: "",
//           email: "",
//           experienceYears: 0,
//           skills: ""
//         };

//         // Append the file (backend expects field name "resumes")
//         formData.append("resumes", uf.file);

//         // REQUIRED form fields expected by backend (declared in BulkApplicantCreate)
//         formData.append("job_id", jobId!.toString());
//         formData.append("source", mode === "single" ? source : source || "Bulk Upload"); // always include source
//         formData.append("application_status", mode === "single" ? applicationStatus : applicationStatus || "applied");

//         // Optional server-level fields: append if provided (not the literal string "null")
//         if (expectedCtc && expectedCtc.trim() !== "") {
//           formData.append("expected_ctc", expectedCtc.trim());
//         }
//         if (noticePeriodDays && noticePeriodDays.trim() !== "") {
//           formData.append("notice_period_days", noticePeriodDays.trim());
//         }
//         if (assignedHr && assignedHr.trim() !== "") {
//           formData.append("assigned_hr", assignedHr.trim());
//         }
//         if (assignedManager && assignedManager.trim() !== "") {
//           formData.append("assigned_manager", assignedManager.trim());
//         }
//         if (comments && comments.trim() !== "") {
//           formData.append("comments", comments.trim());
//         }

//         // IMPORTANT: only append a single 'skills' field per-form:
//         // prefer per-file skills if provided, otherwise fall back to the globalSkills (if any).
//         const fileSkills = details.skills ? details.skills.trim() : "";
//         const globalSkillsTrim = globalSkills ? globalSkills.trim() : "";
//         const skillsToAppend = fileSkills.length > 0 ? fileSkills : (globalSkillsTrim.length > 0 ? globalSkillsTrim : "");

//         if (skillsToAppend) {
//           formData.append("skills", skillsToAppend);
//         }

//         // Per-file optional metadata
//         if (details.firstName && details.firstName.trim() !== "") {
//           formData.append("first_name", details.firstName.trim());
//         }
//         if (details.lastName && details.lastName.trim() !== "") {
//           formData.append("last_name", details.lastName.trim());
//         }
//         if (details.email && details.email.trim() !== "") {
//           formData.append("email", details.email.trim());
//         }
//         if (details.experienceYears && details.experienceYears > 0) {
//           formData.append("experience_years", String(details.experienceYears));
//         }

//         updatedFiles[i].progress = 60;
//         setSelectedFiles([...updatedFiles]);
//         await new Promise((r) => setTimeout(r, 240));

//         const response = await fetch(API_URL, {
//           method: "POST",
//           body: formData,
//         });

//         if (response.ok || response.status === 202) {
//           updatedFiles[i].status = "success";
//           updatedFiles[i].progress = 100;
//         } else {
//           const txt = await response.text();
//           throw new Error(txt || `HTTP ${response.status}`);
//         }
//       } catch (error: any) {
//         updatedFiles[i].status = "error";
//         updatedFiles[i].message = error?.message || "Upload failed";
//         updatedFiles[i].progress = 0;
//       }
//       setSelectedFiles([...updatedFiles]);
//     }

//     setIsUploading(false);

//     const successCount = updatedFiles.filter((f) => f.status === "success").length;
//     const failCount = updatedFiles.length - successCount;

//     setOpenUpload(false);

//     if (failCount === 0) {
//       await Swal.fire({
//         icon: "success",
//         title: "File(s) Uploaded",
//         html: `<p class="text-sm"> ${successCount} file(s) uploaded successfully.</p>`,
//         confirmButtonText: "OK",
//         customClass: {
//           popup: "swal-popup border border-green-300 dark:border-green-600",
//           title: "swal-title text-green-700 dark:text-green-400",
//         },
//         buttonsStyling: false,
//       });
//       // reset UI
//       setSelectedFiles([]);
//       setApplicantData({});
//       setSource("");
//       setApplicationStatus("applied");
//       setExpectedCtc("");
//       setNoticePeriodDays("");
//       setAssignedHr("");
//       setAssignedManager("");
//       setComments("");
//       setGlobalSkills("");
//       setMode("single");
//     } else {
//       await Swal.fire({
//         icon: "error",
//         title: "Upload Results",
//         html: `
//           <p class="text-sm"> <strong>${successCount}</strong> succeeded, <strong>${failCount}</strong> failed.</p>
//           <p class="text-xs mt-2">Check failures in the list (hover or open dialog to see the error message).</p>
//         `,
//         confirmButtonText: "OK",
//         customClass: {
//           popup: "swal-popup border border-red-300 dark:border-red-600",
//           title: "swal-title text-red-700 dark:text-red-400",
//         },
//         buttonsStyling: false,
//       });
//       setOpenUpload(true);
//     }
//   };

//   const handleCancel = () => {
//     setSelectedFiles([]);
//     setApplicantData({});
//     setSource("");
//     setApplicationStatus("applied");
//     setExpectedCtc("");
//     setNoticePeriodDays("");
//     setAssignedHr("");
//     setAssignedManager("");
//     setComments("");
//     setGlobalSkills("");
//     setOpenUpload(false);
//     setMode("single");
//     setIsUploading(false);
//   };

//   const FileMetaEditor: React.FC<{ fileId: string }> = ({ fileId }) => {
//     const data = applicantData[fileId] ?? { firstName: "", lastName: "", email: "", experienceYears: 0, skills: "" };

//     return (
//       <div className="space-y-2">
        
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
//           <div>
//             <Label className="text-xs">First name</Label>
//             <Input
//               value={data.firstName ?? ""}
//               onChange={(e) =>
//                 setApplicantData((prev) => ({ ...prev, [fileId]: { ...data, firstName: e.target.value } }))
//               }
//               className="h-8 text-sm"
//             />
//           </div>
//           <div>
//             <Label className="text-xs">Last name</Label>
//             <Input
//               value={data.lastName ?? ""}
//               onChange={(e) =>
//                 setApplicantData((prev) => ({ ...prev, [fileId]: { ...data, lastName: e.target.value } }))
//               }
//               className="h-8 text-sm"
//             />
//           </div>
//         </div>

//         <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
//           <div>
//             <Label className="text-xs">Email</Label>
//             <Input
//               value={data.email ?? ""}
//               onChange={(e) =>
//                 setApplicantData((prev) => ({ ...prev, [fileId]: { ...data, email: e.target.value } }))
//               }
//               className="h-8 text-sm"
//             />
//           </div>
//           <div>
//             <Label className="text-xs">Experience (yrs)</Label>
//             <Input
//               type="number"
//               value={data.experienceYears === 0 ? "" : String(data.experienceYears)}
//               onChange={(e) =>
//                 setApplicantData((prev) => ({
//                   ...prev,
//                   [fileId]: { ...data, experienceYears: e.target.value === "" ? 0 : parseFloat(e.target.value) || 0 },
//                 }))
//               }
//               className="h-8 text-sm"
//             />
//           </div>
//           <div>
//             <Label className="text-xs">Skills (per-file)</Label>
//             <Input
//               value={data.skills ?? ""}
//               onChange={(e) =>
//                 setApplicantData((prev) => ({ ...prev, [fileId]: { ...data, skills: e.target.value } }))
//               }
//               placeholder="comma-separated"
//               className="h-8 text-sm"
//             />
//           </div>
//         </div>
//       </div>
//     );
//   };

//   const FileItem: React.FC<{ uf: UploadFile }> = ({ uf }) => (
//     <div className="py-2 px-1 border-b border-gray-200 dark:border-gray-700 last:border-0">
//       <div className="flex items-center justify-between gap-3">
//         <div className="flex items-center gap-3 min-w-0 flex-1">
//           <div className="w-10 h-10 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
//             <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
//           </div>
//           <div className="min-w-0 flex-1">
//             <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{uf.file.name}</p>
//             <p className="text-xs text-gray-500 dark:text-gray-400">{(uf.file.size / 1024).toFixed(0)} KB</p>
//             {uf.status === "uploading" && (
//               <div className="mt-1 w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
//                 <div className="bg-blue-600 h-1.5 rounded-full transition-all duration-300" style={{ width: `${uf.progress}%` }} />
//               </div>
//             )}
//             {uf.status === "error" && (
//               <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 mt-1">
//                 <XCircle className="w-3 h-3" />
//                 {uf.message}
//               </p>
//             )}
//             {uf.status === "success" && (
//               <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1 mt-1">
//                 <CheckCircle className="w-3 h-3" />
//                 Uploaded
//               </p>
//             )}
//           </div>
//         </div>

//         <div className="flex gap-1">
//           {uf.status === "ready" && (
//             <>
//               <button onClick={() => renameFile(uf.id)} className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400">
//                 <Pencil className="w-4 h-4" />
//               </button>
//               <button onClick={() => removeFile(uf.id)} className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400">
//                 <Trash2 className="w-4 h-4" />
//               </button>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Per-file metadata editor */}
//       {/* IMPORTANT: only show per-file editor for bulk mode to avoid duplicate fields in single mode */}
//       {mode === "bulk" && (
//         <div className="mt-2">
//           <FileMetaEditor fileId={uf.id} />
//         </div>
//       )}
//     </div>
//   );

//   const SelectField = ({
//     label,
//     value,
//     onChange,
//     options,
//     icon: Icon,
//     required = false,
//   }: {
//     label: string;
//     value: string;
//     onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
//     options: string[];
//     icon?: React.FC<any>;
//     required?: boolean;
//   }) => (
//     <div className="flex flex-col">
//       <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
//         {Icon && <Icon className="w-3.5 h-3.5" />}
//         {label} {required && <span className="text-red-500">*</span>}
//       </Label>
//       <div className="relative">
//         <select
//           value={value}
//           onChange={onChange}
//           className={`
//             w-full h-9 px-3 pr-8 text-sm rounded-md border border-gray-300 dark:border-gray-600
//             bg-white dark:bg-gray-100 text-gray-900 dark:text-gray-800
//             focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none
//             appearance-none cursor-pointer
//           `}
//         >
//           <option value="">Select {label.toLowerCase()}</option>
//           {options.map((opt) => (
//             <option key={opt} value={opt}>
//               {opt}
//             </option>
//           ))}
//         </select>
//         <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
//       </div>
//     </div>
//   );

//   return (
//     <>
//       <style dangerouslySetInnerHTML={{
//         __html: `
//       .uploaded-files-list { overflow-y: auto; max-height: 272px; padding-right: 8px; scrollbar-width: thin; scrollbar-color: #6b7280 transparent; }
//       .uploaded-files-list::-webkit-scrollbar { width: 6px; }
//       .uploaded-files-list::-webkit-scrollbar-track { background: transparent !important; border-radius: 3px; }
//       .uploaded-files-list::-webkit-scrollbar-thumb { background-color: #6b7280; border-radius: 3px; border: 2px solid transparent; background-clip: content-box; }
//       .uploaded-files-list::-webkit-scrollbar-thumb:hover { background-color: #9ca3af; }
//       .dark .uploaded-files-list { scrollbar-color: #6b7280 transparent; }
//       .dark .uploaded-files-list::-webkit-scrollbar-track { background: transparent !important; }
//       .dark .uploaded-files-list::-webkit-scrollbar-thumb { background-color: #6b7280 !important; }
//       .dark .uploaded-files-list::-webkit-scrollbar-thumb:hover { background-color: #9ca3af !important; }
//       .swal2-backdrop-show { background: rgba(0, 0, 0, 0.7) !important; backdrop-filter: blur(8px) !important; }
//       .swal2-popup { background: rgba(31, 41, 55, 0.98) !important; backdrop-filter: blur(16px) !important; border: 1px solid rgba(75, 85, 99, 0.6) !important; border-radius: 16px !important; box-shadow: 0 20px 40px rgba(0, 0, 0, 0.6) !important; }
//       .swal2-title { color: #f9fafb !important; font-weight: 700 !important; }
//       .swal2-html-container { color: #d1d5db !important; }
//       .swal2-confirm { background-color: #0A5AB0 !important; border-radius: 10px !important; padding: 12px 28px !important; font-weight: 600 !important; }
//     `
//       }} />

//       <div className="min-h-screen flex flex-col items-center justify-center bg-cover bg-center bg-fixed overflow-hidden font-sans relative" style={{ backgroundImage: "url('/cv-background.jpg')" }}>
//         <div className="max-w-3xl w-full text-center -mt-16 mb-6 bg-white/90 dark:bg-gray-900/90 p-8 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 backdrop-blur-md mx-4">
//           <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200 flex items-center justify-center gap-3">
//             <Upload className="w-10 h-10 text-blue-600" />
//             SmartHire CV Management
//           </h1>
//           <p className="text-lg text-gray-700 dark:text-gray-300 mt-3">Manage candidate resume effectively with single and bulk upload.</p>
//         </div>

//         <div className="flex gap-6 mb-12 flex-wrap justify-center px-4">
//           <Button size="lg" onClick={() => setOpenUpload(true)} className="px-8 py-6 text-lg font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700" style={{ backgroundColor: linkedinBlue }}>
//             <Upload className="w-5 h-5" /> Upload CV
//           </Button>
//           <Button size="lg" onClick={() => setShowDeleteDialog(true)} className="px-8 py-6 text-lg font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 text-white transition-all hover:scale-105" style={{ backgroundColor: linkedinRed }}>
//             <Trash2 className="w-5 h-5" /> Delete CV
//           </Button>
//         </div>

//         <Dialog open={openUpload} onOpenChange={() => { }}>
//           <DialogPortal>
//             <DialogOverlay className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm" />
//             <DialogContent ref={dialogContentRef} className="fixed left-1/2 top-1/2 z-50 w-full max-w-6xl -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white dark:bg-gray-800 p-6 shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col" style={{ maxHeight: "90vh" }} onInteractOutside={(e) => e.preventDefault()}>
//               <DialogHeader>
//                 <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-gray-100"><FileText className="w-6 h-6" /> Upload CV</DialogTitle>
//               </DialogHeader>

//               <div className="mt-4 flex gap-3 justify-center">
//                 {(["single", "bulk"] as const).map((m) => (
//                   <div key={m} className={`px-6 py-2.5 rounded-lg cursor-pointer transition-all font-medium capitalize ${mode === m ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500" : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"}`} onClick={() => handleModeChange(m)}>
//                     {m === "single" ? "Single Upload" : "Bulk Upload"}
//                   </div>
//                 ))}
//               </div>

//               <div className="flex gap-6 mt-6 flex-1 overflow-hidden">
//                 <div className="flex-1 space-y-5 overflow-y-auto pr-2">
//                   {/* Single mode UI */}
//                   {mode === "single" && (
//                     <div className="space-y-5 max-w-xl mx-auto">
//                       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                         {[
//                           { label: "First Name", icon: User, key: "firstName", placeholder: "John" },
//                           { label: "Last Name", icon: null, key: "lastName", placeholder: "Doe" },
//                           { label: "Email", icon: Mail, key: "email", placeholder: "john@example.com", type: "email" },
//                         ].map(({ label, icon: Icon, key, placeholder, type }) => {
//                           const fileId = selectedFiles[0]?.id;
//                           const rawValue = fileId ? (applicantData[fileId] as any)?.[key as keyof ApplicantDetails] ?? "" : "";
//                           const displayValue = type === "number" ? (rawValue === 0 ? "" : String(rawValue)) : rawValue ?? "";

//                           return (
//                             <div key={key} className="flex flex-col">
//                               <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
//                                 {Icon && <Icon className="w-3.5 h-3.5" />}
//                                 {label} <span className="text-gray-400 text-xs">(optional)</span>
//                               </Label>
//                               <Input
//                                 type={type ?? "text"}
//                                 value={displayValue}
//                                 onChange={(e) => {
//                                   if (!fileId) return;
//                                   const input = e.target.value;
//                                   setApplicantData((prev) => ({
//                                     ...prev,
//                                     [fileId]: {
//                                       ...prev[fileId],
//                                       [key]: type === "number" ? (input === "" ? 0 : parseFloat(input) || 0) : input,
//                                     },
//                                   }));
//                                 }}
//                                 placeholder={placeholder}
//                                 className="h-9 text-sm"
//                               />
//                             </div>
//                           );
//                         })}
//                       </div>

//                       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                         <div className="flex flex-col">
//                           <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
//                             <Briefcase className="w-3.5 h-3.5" />
//                             Experience <span className="text-gray-400 text-xs">(optional)</span>
//                           </Label>
//                           <Input
//                             type="number"
//                             value={selectedFiles[0]?.id ? (applicantData[selectedFiles[0].id]?.experienceYears ? String(applicantData[selectedFiles[0].id].experienceYears) : "") : ""}
//                             onChange={(e) => {
//                               const fileId = selectedFiles[0]?.id;
//                               if (!fileId) return;
//                               const val = e.target.value === "" ? 0 : parseFloat(e.target.value) || 0;
//                               setApplicantData((prev) => ({ ...prev, [fileId]: { ...prev[fileId], experienceYears: val } }));
//                             }}
//                             placeholder="5"
//                             className="h-9 text-sm"
//                           />
//                         </div>

//                         <div className="flex flex-col">
//                           <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
//                             <Globe className="w-3.5 h-3.5" />
//                             Source <span className="text-red-500">*</span>
//                           </Label>
//                           <select value={source} onChange={(e) => setSource(e.target.value)} className="h-9 px-3 border rounded text-sm">
//                             <option value="">Select source</option>
//                             <option>LinkedIn</option>
//                             <option>Portal</option>
//                             <option>Email</option>
//                             <option>Referral</option>
//                             <option>Other</option>
//                           </select>
//                         </div>

//                         <div className="flex flex-col">
//                           <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
//                             <CheckCircle className="w-3.5 h-3.5" />
//                             Application Status <span className="text-red-500">*</span>
//                           </Label>
//                           <Input type="text" value={applicationStatus} onChange={(e) => setApplicationStatus(e.target.value)} placeholder="applied" className="h-9 text-sm" />
//                         </div>
//                       </div>

//                       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                         <div>
//                           <Label className="text-xs">Expected CTC (optional)</Label>
//                           <Input value={expectedCtc} onChange={(e) => setExpectedCtc(e.target.value)} placeholder="e.g. 12.5" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Notice period (days)</Label>
//                           <Input value={noticePeriodDays} onChange={(e) => setNoticePeriodDays(e.target.value)} placeholder="30" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Assigned HR (id)</Label>
//                           <Input value={assignedHr} onChange={(e) => setAssignedHr(e.target.value)} placeholder="3" className="h-9 text-sm" />
//                         </div>
//                       </div>

//                       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                         <div>
//                           <Label className="text-xs">Assigned Manager (id)</Label>
//                           <Input value={assignedManager} onChange={(e) => setAssignedManager(e.target.value)} placeholder="5" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Comments</Label>
//                           <Input value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Short comments" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Skills (global optional)</Label>
//                           <Input value={globalSkills} onChange={(e) => setGlobalSkills(e.target.value)} placeholder="python,aws,django" className="h-9 text-sm" />
//                         </div>
//                       </div>
//                     </div>
//                   )}

//                   {/* Bulk mode UI */}
//                   {mode === "bulk" && (
//                     <div className="space-y-5 max-w-xl mx-auto">
//                       <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
//                         <SelectField label="Source" value={source} onChange={(e) => setSource(e.target.value)} options={["LinkedIn", "Portal", "Email", "Referral", "Other"]} icon={Globe} required />
//                         <div>
//                           <Label className="text-xs">Application Status</Label>
//                           <Input value={applicationStatus} onChange={(e) => setApplicationStatus(e.target.value)} placeholder="applied" className="h-9 text-sm" />
//                         </div>
//                       </div>

//                       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                         <div>
//                           <Label className="text-xs">Expected CTC (optional)</Label>
//                           <Input value={expectedCtc} onChange={(e) => setExpectedCtc(e.target.value)} placeholder="12.5" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Notice period (days)</Label>
//                           <Input value={noticePeriodDays} onChange={(e) => setNoticePeriodDays(e.target.value)} placeholder="30" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Assigned HR (id)</Label>
//                           <Input value={assignedHr} onChange={(e) => setAssignedHr(e.target.value)} placeholder="3" className="h-9 text-sm" />
//                         </div>
//                       </div>

//                       <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
//                         <div>
//                           <Label className="text-xs">Assigned Manager (id)</Label>
//                           <Input value={assignedManager} onChange={(e) => setAssignedManager(e.target.value)} placeholder="5" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Comments</Label>
//                           <Input value={comments} onChange={(e) => setComments(e.target.value)} placeholder="Short comments for all files" className="h-9 text-sm" />
//                         </div>
//                         <div>
//                           <Label className="text-xs">Skills (global, optional)</Label>
//                           <Input value={globalSkills} onChange={(e) => setGlobalSkills(e.target.value)} placeholder="python,aws,django" className="h-9 text-sm" />
//                         </div>
//                       </div>

//                       <p className="text-xs text-gray-500">Tip: for per-file skills use the per-file editor on the right side of each file item.</p>
//                     </div>
//                   )}

//                   <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all max-w-xl mx-auto ${isDragActive ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "border-gray-300 dark:border-gray-600"}`}>
//                     <input {...getInputProps()} />
//                     <Upload className="w-12 h-12 mx-auto text-blue-600 dark:text-blue-400 mb-3" />
//                     <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">
//                       Drag and drop file{selectedFiles.length > 1 ? "s" : ""} or <span className="text-blue-600 underline">Browse</span>
//                     </p>
//                     <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Supports PDF, DOC, DOCX</p>
//                   </div>
//                 </div>

//                 <div className="w-96 border-l border-gray-200 dark:border-gray-700 pl-6 flex flex-col">
//                   <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Selected Files</h3>

//                   <div className="flex-1 overflow-hidden">
//                     <div className="uploaded-files-list overflow-y-auto pr-2" style={{ maxHeight: "60vh" }}>
//                       {selectedFiles.length === 0 ? (
//                         <p className="text-center text-red-600 dark:text-red-400 py-8 text-sm font-medium">No file chosen</p>
//                       ) : (
//                         <div className="space-y-2">
//                           {selectedFiles.map((uf) => (
//                             <FileItem key={uf.id} uf={uf} />
//                           ))}
//                         </div>
//                       )}
//                     </div>
//                   </div>
//                 </div>
//               </div>

//               <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
//                 <Button onClick={handleCancel} variant="outline" disabled={isUploading} className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Cancel</Button>
//                 <Button onClick={handleUpload} disabled={isUploading || selectedFiles.length === 0} style={{ backgroundColor: linkedinBlue }} className="text-white flex items-center gap-2">{isUploading ? "Uploading..." : "Upload"}</Button>
//               </div>
//             </DialogContent>
//           </DialogPortal>
//         </Dialog>

//         <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
//           <DialogPortal>
//             <DialogOverlay className="fixed inset-0 bg-black/50 backdrop-blur-sm" />
//             <DialogContent className="max-w-md p-6 bg-white dark:bg-gray-800">
//               <DialogHeader>
//                 <DialogTitle className="text-gray-900 dark:text-gray-100">Rename File</DialogTitle>
//               </DialogHeader>
//               <div className="mt-4">
//                 <Label className="text-gray-700 dark:text-gray-300">New name (without extension)</Label>
//                 <Input value={renameInput} onChange={(e) => setRenameInput(e.target.value)} placeholder="Enter new name" className="mt-2 h-9 text-sm" autoFocus />
//                 {renameError && (<p className="mt-2 text-sm text-red-600 dark:text-red-400">{renameError}</p>)}
//               </div>
//               <div className="flex justify-end gap-3 mt-6">
//                 <Button variant="outline" onClick={handleRenameCancel} className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Cancel</Button>
//                 <Button onClick={handleRenameOk} style={{ backgroundColor: linkedinBlue }} className="text-white">OK</Button>
//               </div>
//             </DialogContent>
//           </DialogPortal>
//         </Dialog>

//         <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
//           <DialogPortal>
//             <DialogOverlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50" />
//             <DialogContent className="max-w-md p-6 bg-white dark:bg-gray-800">
//               <DialogHeader>
//                 <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-gray-900 dark:text-gray-100"><AlertCircle className="w-6 h-6 text-red-600" /> Confirm Deletion</DialogTitle>
//               </DialogHeader>
//               <div className="mt-4 space-y-4">
//                 <p className="text-sm text-gray-600 dark:text-gray-300">To permanently delete a CV, type the <strong>exact filename</strong> below:</p>
//                 <Input value={deleteFilename} onChange={(e) => { setDeleteFilename(e.target.value); setDeleteError(""); }} placeholder="e.g. john_doe_resume.pdf" className="h-9 text-sm" autoFocus />
//                 {deleteError && (<p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" />{deleteError}</p>)}
//               </div>
//               <div className="flex justify-end gap-3 mt-6">
//                 <Button variant="outline" onClick={() => setShowDeleteDialog(false)} className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700">Cancel</Button>
//                 <Button className="bg-red-600 text-white hover:bg-red-700"><Trash2 className="w-4 h-4 mr-1" /> Delete CV</Button>
//               </div>
//             </DialogContent>
//           </DialogPortal>
//         </Dialog>
//       </div>
//     </>
//   );
// };

// export default CvUpload;
// CvUpload.tsx
'use client';

import React, { useCallback, useState, useRef } from "react";
import { useDropzone } from "react-dropzone";
import { useParams, useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import {
  Upload,
  FileText,
  User,
  Mail,
  Briefcase,
  Trash2,
  AlertCircle,
  Pencil,
  CheckCircle,
  XCircle,
  Globe,
  ChevronDown,
} from "lucide-react";

import Swal from "sweetalert2";
import "sweetalert2/dist/sweetalert2.min.css";

const linkedinBlue = "#0A5AB0";
const linkedinRed = "#E34C43";

type UploadFile = {
  file: File;
  id: string;
  status: "ready" | "uploading" | "success" | "error";
  progress: number;
  message?: string;
};

type ApplicantDetails = {
  firstName: string;
  lastName: string;
  email: string;
  experienceYears: number;
  skills?: string; // per-file optional skills (comma-separated)
};

const CvUpload: React.FC = () => {
  const { job_id } = useParams<{ job_id?: string }>();
  const navigate = useNavigate();
  const jobId = job_id ? parseInt(job_id, 10) : null;

  if (!jobId || isNaN(jobId)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center p-8 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
            Invalid Job ID
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Please access this page from a valid job listing.
          </p>
          <Button
            className="mt-4"
            onClick={() => window.history.back()}
            style={{ backgroundColor: linkedinBlue, color: "white" }}
          >
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const [openUpload, setOpenUpload] = useState(false);
  const [mode, setMode] = useState<"single" | "bulk">("single");
  const [selectedFiles, setSelectedFiles] = useState<UploadFile[]>([]);
  const [applicantData, setApplicantData] = useState<
    Record<string, ApplicantDetails>
  >({});
  // Global / request-level fields
  const [source, setSource] = useState("");
  const [applicationStatus, setApplicationStatus] = useState("applied");
  const [expectedCtc, setExpectedCtc] = useState<string>(""); // optional
  const [noticePeriodDays, setNoticePeriodDays] = useState<string>(""); // optional
  const [assignedHr, setAssignedHr] = useState<string>(""); // optional (emp id)
  const [assignedManager, setAssignedManager] = useState<string>(""); // optional (emp id)
  const [comments, setComments] = useState<string>("");
  const [globalSkills, setGlobalSkills] = useState<string>(""); // comma-separated skills for entire request

  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [currentRenameId, setCurrentRenameId] = useState("");
  const [renameInput, setRenameInput] = useState("");
  const [renameError, setRenameError] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteFilename, setDeleteFilename] = useState("");
  const [deleteError, setDeleteError] = useState("");

  const dialogContentRef = useRef<HTMLDivElement>(null);

  const uid = (f: File) => `${Date.now()}_${f.name.replace(/\s+/g, "_")}`;

  const handleModeChange = (newMode: "single" | "bulk") => {
    setMode(newMode);
    setSelectedFiles([]);
    setApplicantData({});
    // reset the form fields to sensible defaults for clarity
    setSource("");
    setApplicationStatus("applied");
    setExpectedCtc("");
    setNoticePeriodDays("");
    setAssignedHr("");
    setAssignedManager("");
    setComments("");
    setGlobalSkills("");
  };

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const allowedExt = /\.(pdf|doc|docx)$/i;
      const validFiles = acceptedFiles.filter((f) => allowedExt.test(f.name));
      if (validFiles.length === 0) return;

      const newData: Record<string, ApplicantDetails> = {};
      const newFiles: UploadFile[] = [];
      const filesToAdd = mode === "single" ? validFiles.slice(0, 1) : validFiles;

      filesToAdd.forEach((f) => {
        const id = uid(f);
        newData[id] = {
          firstName: "",
          lastName: "",
          email: "",
          experienceYears: 0,
          skills: "",
        };
        newFiles.push({ file: f, id, status: "ready", progress: 0 });
      });

      if (mode === "single") {
        setSelectedFiles(newFiles);
        setApplicantData(newData);
      } else {
        setSelectedFiles((prev) => [...prev, ...newFiles]);
        setApplicantData((prev) => ({ ...prev, ...newData }));
      }
    },
    [mode]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: mode === "bulk",
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
        [".docx"],
    },
  });

  const removeFile = (id: string) => {
    setSelectedFiles((files) => files.filter((f) => f.id !== id));
    setApplicantData((prev) => {
      const { [id]: _, ...rest } = prev;
      return rest;
    });
  };

  const renameFile = (id: string) => {
    const file = selectedFiles.find((f) => f.id === id);
    if (!file) return;
    setCurrentRenameId(id);
    setRenameInput(file.file.name.split(".").slice(0, -1).join("."));
    setRenameError("");
    setShowRenameDialog(true);
  };

  const handleRenameOk = () => {
    if (!renameInput.trim()) {
      setRenameError("File name cannot be empty.");
      return;
    }
    const file = selectedFiles.find((f) => f.id === currentRenameId);
    if (!file) return;
    const ext = file.file.name.split(".").pop();
    const renamedFile = new File([file.file], `${renameInput.trim()}.${ext}`, {
      type: file.file.type,
    });
    setSelectedFiles((prev) =>
      prev.map((f) => (f.id === currentRenameId ? { ...f, file: renamedFile } : f))
    );
    setShowRenameDialog(false);
    setRenameInput("");
    setRenameError("");
    setCurrentRenameId("");
  };

  const handleRenameCancel = () => {
    setShowRenameDialog(false);
    setRenameInput("");
    setRenameError("");
    setCurrentRenameId("");
  };

  /* ----------------------
     Backend URL — your existing backend composed route
  */
  const API_BASE = import.meta.env.VITE_API_BASE || "https://smarthire-api.azurewebsites.net";
  const API_URL = `${API_BASE}/api/v1/applicants/applicants/bulk-applicants`;

  const handleUpload = async () => {
    if (isUploading || selectedFiles.length === 0) return;

    // global validations
    if (!source || !applicationStatus) {
      setOpenUpload(false);
      await Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Both Source and Application Status are required.",
        confirmButtonText: "OK",
        confirmButtonColor: linkedinBlue,
      });
      setOpenUpload(true);
      return;
    }

    setIsUploading(true);
    const updatedFiles = selectedFiles.map((f) => ({ ...f }));

    // mark all as uploading first
    setSelectedFiles((prev) =>
      prev.map((f) => ({ ...f, status: "uploading", progress: 0 }))
    );

    for (let i = 0; i < selectedFiles.length; i++) {
      const uf = selectedFiles[i];
      updatedFiles[i].progress = 20;
      setSelectedFiles([...updatedFiles]);
      await new Promise((r) => setTimeout(r, 120));

      try {
        // Build FormData with required form fields (not query params)
        const formData = new FormData();
        const details = applicantData[uf.id] ?? {
          firstName: "",
          lastName: "",
          email: "",
          experienceYears: 0,
          skills: "",
        };

        // Append the file (backend expects field name "resumes")
        formData.append("resumes", uf.file);

        // REQUIRED form fields expected by backend (declared in BulkApplicantCreate)
        formData.append("job_id", jobId!.toString());
        formData.append(
          "source",
          mode === "single" ? source : source || "Bulk Upload"
        ); // always include source
        formData.append(
          "application_status",
          mode === "single" ? applicationStatus : applicationStatus || "applied"
        );

        // Optional server-level fields: append if provided (not the literal string "null")
        if (expectedCtc && expectedCtc.trim() !== "") {
          formData.append("expected_ctc", expectedCtc.trim());
        }
        if (noticePeriodDays && noticePeriodDays.trim() !== "") {
          formData.append("notice_period_days", noticePeriodDays.trim());
        }
        if (assignedHr && assignedHr.trim() !== "") {
          formData.append("assigned_hr", assignedHr.trim());
        }
        if (assignedManager && assignedManager.trim() !== "") {
          formData.append("assigned_manager", assignedManager.trim());
        }
        if (comments && comments.trim() !== "") {
          formData.append("comments", comments.trim());
        }

        // IMPORTANT: only append a single 'skills' field per-form:
        // prefer per-file skills if provided, otherwise fall back to the globalSkills (if any).
        const fileSkills = details.skills ? details.skills.trim() : "";
        const globalSkillsTrim = globalSkills ? globalSkills.trim() : "";
        const skillsToAppend =
          fileSkills.length > 0
            ? fileSkills
            : globalSkillsTrim.length > 0
            ? globalSkillsTrim
            : "";

        if (skillsToAppend) {
          formData.append("skills", skillsToAppend);
        }

        // Per-file optional metadata
        if (details.firstName && details.firstName.trim() !== "") {
          formData.append("first_name", details.firstName.trim());
        }
        if (details.lastName && details.lastName.trim() !== "") {
          formData.append("last_name", details.lastName.trim());
        }
        if (details.email && details.email.trim() !== "") {
          formData.append("email", details.email.trim());
        }
        if (details.experienceYears && details.experienceYears > 0) {
          formData.append(
            "experience_years",
            String(details.experienceYears)
          );
        }

        updatedFiles[i].progress = 60;
        setSelectedFiles([...updatedFiles]);
        await new Promise((r) => setTimeout(r, 240));

        const response = await fetch(API_URL, {
          method: "POST",
          body: formData,
        });

        if (response.ok || response.status === 202) {
          updatedFiles[i].status = "success";
          updatedFiles[i].progress = 100;
        } else {
          const txt = await response.text();
          throw new Error(txt || `HTTP ${response.status}`);
        }
      } catch (error: any) {
        updatedFiles[i].status = "error";
        updatedFiles[i].message = error?.message || "Upload failed";
        updatedFiles[i].progress = 0;
      }
      setSelectedFiles([...updatedFiles]);
    }

    setIsUploading(false);

    const successCount = updatedFiles.filter((f) => f.status === "success")
      .length;
    const failCount = updatedFiles.length - successCount;

    setOpenUpload(false);

    if (failCount === 0) {
      // Normal success alert
      await Swal.fire({
        icon: "success",
        title: "Upload Successful",
        text: `${successCount} file(s) uploaded successfully.`,
        confirmButtonText: "OK",
        confirmButtonColor: linkedinBlue,
      });
      // reset UI
      setSelectedFiles([]);
      setApplicantData({});
      setSource("");
      setApplicationStatus("applied");
      setExpectedCtc("");
      setNoticePeriodDays("");
      setAssignedHr("");
      setAssignedManager("");
      setComments("");
      setGlobalSkills("");
      setMode("single");
    } else {
      // Normal error/info alert
      await Swal.fire({
        icon: "error",
        title: "Upload Results",
        text: `${successCount} file(s) succeeded, ${failCount} file(s) failed. Please check the list for error details.`,
        confirmButtonText: "OK",
        confirmButtonColor: linkedinRed,
      });
      setOpenUpload(true);
    }
  };

  const handleCancel = () => {
    setSelectedFiles([]);
    setApplicantData({});
    setSource("");
    setApplicationStatus("applied");
    setExpectedCtc("");
    setNoticePeriodDays("");
    setAssignedHr("");
    setAssignedManager("");
    setComments("");
    setGlobalSkills("");
    setOpenUpload(false);
    setMode("single");
    setIsUploading(false);
  };

  const FileMetaEditor: React.FC<{ fileId: string }> = ({ fileId }) => {
    const data =
      applicantData[fileId] ?? {
        firstName: "",
        lastName: "",
        email: "",
        experienceYears: 0,
        skills: "",
      };

    return (
      <div className="space-y-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <Label className="text-xs">First name</Label>
            <Input
              value={data.firstName ?? ""}
              onChange={(e) =>
                setApplicantData((prev) => ({
                  ...prev,
                  [fileId]: { ...data, firstName: e.target.value },
                }))
              }
              className="h-8 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">Last name</Label>
            <Input
              value={data.lastName ?? ""}
              onChange={(e) =>
                setApplicantData((prev) => ({
                  ...prev,
                  [fileId]: { ...data, lastName: e.target.value },
                }))
              }
              className="h-8 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
          <div>
            <Label className="text-xs">Email</Label>
            <Input
              value={data.email ?? ""}
              onChange={(e) =>
                setApplicantData((prev) => ({
                  ...prev,
                  [fileId]: { ...data, email: e.target.value },
                }))
              }
              className="h-8 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">Experience (yrs)</Label>
            <Input
              type="number"
              value={
                data.experienceYears === 0
                  ? ""
                  : String(data.experienceYears)
              }
              onChange={(e) =>
                setApplicantData((prev) => ({
                  ...prev,
                  [fileId]: {
                    ...data,
                    experienceYears:
                      e.target.value === ""
                        ? 0
                        : parseFloat(e.target.value) || 0,
                  },
                }))
              }
              className="h-8 text-sm"
            />
          </div>
          <div>
            <Label className="text-xs">Skills (per-file)</Label>
            <Input
              value={data.skills ?? ""}
              onChange={(e) =>
                setApplicantData((prev) => ({
                  ...prev,
                  [fileId]: { ...data, skills: e.target.value },
                }))
              }
              placeholder="comma-separated"
              className="h-8 text-sm"
            />
          </div>
        </div>
      </div>
    );
  };

  const FileItem: React.FC<{ uf: UploadFile }> = ({ uf }) => (
    <div className="py-2 px-1 border-b border-gray-200 dark:border-gray-700 last:border-0">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <div className="w-10 h-10 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
              {uf.file.name}
            </p>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {(uf.file.size / 1024).toFixed(0)} KB
            </p>
            {uf.status === "uploading" && (
              <div className="mt-1 w-full bg-gray-200 rounded-full h-1.5 dark:bg-gray-700">
                <div
                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${uf.progress}%` }}
                />
              </div>
            )}
            {uf.status === "error" && (
              <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1 mt-1">
                <XCircle className="w-3 h-3" />
                {uf.message}
              </p>
            )}
            {uf.status === "success" && (
              <p className="text-xs text-green-600 dark:text-green-400 flex items-center gap-1 mt-1">
                <CheckCircle className="w-3 h-3" />
                Uploaded
              </p>
            )}
          </div>
        </div>

        <div className="flex gap-1">
          {uf.status === "ready" && (
            <>
              <button
                onClick={() => renameFile(uf.id)}
                className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => removeFile(uf.id)}
                className="p-1.5 rounded hover:bg-red-50 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Per-file metadata editor */}
      {mode === "bulk" && (
        <div className="mt-2">
          <FileMetaEditor fileId={uf.id} />
        </div>
      )}
    </div>
  );

  const SelectField = ({
    label,
    value,
    onChange,
    options,
    icon: Icon,
    required = false,
  }: {
    label: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void;
    options: string[];
    icon?: React.FC<any>;
    required?: boolean;
  }) => (
    <div className="flex flex-col">
      <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
        {Icon && <Icon className="w-3.5 h-3.5" />}
        {label} {required && <span className="text-red-500">*</span>}
      </Label>
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className={`
            w-full h-9 px-3 pr-8 text-sm rounded-md border border-gray-300 dark:border-gray-600
            bg-white dark:bg-gray-100 text-gray-900 dark:text-gray-800
            focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none
            appearance-none cursor-pointer
          `}
        >
          <option value="">Select {label.toLowerCase()}</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500 pointer-events-none" />
      </div>
    </div>
  );

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
      .uploaded-files-list {
        overflow-y: auto;
        max-height: 272px;
        padding-right: 8px;
        scrollbar-width: thin;
        scrollbar-color: #6b7280 transparent;
      }
      .uploaded-files-list::-webkit-scrollbar { width: 6px; }
      .uploaded-files-list::-webkit-scrollbar-track { background: transparent !important; border-radius: 3px; }
      .uploaded-files-list::-webkit-scrollbar-thumb { background-color: #6b7280; border-radius: 3px; border: 2px solid transparent; background-clip: content-box; }
      .uploaded-files-list::-webkit-scrollbar-thumb:hover { background-color: #9ca3af; }
      .dark .uploaded-files-list { scrollbar-color: #6b7280 transparent; }
      .dark .uploaded-files-list::-webkit-scrollbar-track { background: transparent !important; }
      .dark .uploaded-files-list::-webkit-scrollbar-thumb { background-color: #6b7280 !important; }
      .dark .uploaded-files-list::-webkit-scrollbar-thumb:hover { background-color: #9ca3af !important; }
    `,
        }}
      />

      <div
        className="min-h-screen flex flex-col items-center justify-center bg-cover bg-center bg-fixed overflow-hidden font-sans relative"
        style={{ backgroundImage: "url('/cv-background.jpg')" }}
      >
        <div className="max-w-3xl w-full -mt-16 mb-6 mx-4">
  {jobId && (
    <button
      onClick={() => navigate(-1)}
      className="inline-flex items-center gap-1 text-md text-blue-600 dark:text-blue-400 mb-4 hover:underline"
    >
      <span className="text-lg leading-none">←</span>
      <span>Back</span>
    </button>
  )}

  <div className="text-center bg-white/90 dark:bg-gray-900/90 p-8 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 backdrop-blur-md">
    <h1 className="text-4xl font-bold text-gray-800 dark:text-gray-200 flex items-center justify-center gap-3">
      <Upload className="w-10 h-10 text-blue-600" />
      SmartHire CV Management
    </h1>
    <p className="text-lg text-gray-700 dark:text-gray-300 mt-3">
      Manage candidate resume effectively with single and bulk upload.
    </p>
  </div>
</div>

        <div className="flex gap-6 mb-12 flex-wrap justify-center px-4">
          <Button
            size="lg"
            onClick={() => setOpenUpload(true)}
            className="px-8 py-6 text-lg font-semibold shadow-lg hover:shadow-xl flex items-center gap-2 bg-blue-600 text-white hover:bg-blue-700"
            style={{ backgroundColor: linkedinBlue }}
          >
            <Upload className="w-5 h-5" /> Upload CV
          </Button>
          {/* Delete CV button removed as requested */}
        </div>

        <Dialog open={openUpload} onOpenChange={() => {}}>
          <DialogPortal>
            {/* Removed backdrop blur to match other modals */}
            <DialogOverlay className="fixed inset-0 z-50 bg-black/40" />
            <DialogContent
              ref={dialogContentRef}
              className="fixed left-1/2 top-1/2 z-50 w-full max-w-6xl -translate-x-1/2 -translate-y-1/2 rounded-lg bg-white dark:bg-gray-800 p-6 shadow-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex flex-col"
              style={{ maxHeight: "90vh" }}
              onInteractOutside={(e) => e.preventDefault()}
            >
              <DialogHeader>
                <DialogTitle className="text-xl font-bold flex items-center gap-2 text-gray-900 dark:text-gray-100">
                  <FileText className="w-6 h-6" /> Upload CV
                </DialogTitle>
              </DialogHeader>

              <div className="mt-4 flex gap-3 justify-center">
                {(["single", "bulk"] as const).map((m) => (
                  <div
                    key={m}
                    className={`px-6 py-2.5 rounded-lg cursor-pointer transition-all font-medium capitalize ${
                      mode === m
                        ? "bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 ring-2 ring-blue-500"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600"
                    }`}
                    onClick={() => handleModeChange(m)}
                  >
                    {m === "single" ? "Single Upload" : "Bulk Upload"}
                  </div>
                ))}
              </div>

              <div className="flex gap-6 mt-6 flex-1 overflow-hidden">
                <div className="flex-1 space-y-5 overflow-y-auto pr-2">
                  {/* Single mode UI */}
                  {mode === "single" && (
                    <div className="space-y-5 max-w-xl mx-auto">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {[
                          {
                            label: "First Name",
                            icon: User,
                            key: "firstName",
                            placeholder: "John",
                          },
                          {
                            label: "Last Name",
                            icon: null,
                            key: "lastName",
                            placeholder: "Doe",
                          },
                          {
                            label: "Email",
                            icon: Mail,
                            key: "email",
                            placeholder: "john@example.com",
                            type: "email",
                          },
                        ].map(
                          ({
                            label,
                            icon: Icon,
                            key,
                            placeholder,
                            type,
                          }) => {
                            const fileId = selectedFiles[0]?.id;
                            const rawValue = fileId
                              ? ((applicantData[fileId] as any)?.[
                                  key as keyof ApplicantDetails
                                ] ?? "")
                              : "";
                            const displayValue =
                              type === "number"
                                ? rawValue === 0
                                  ? ""
                                  : String(rawValue)
                                : rawValue ?? "";

                            return (
                              <div key={key} className="flex flex-col">
                                <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
                                  {Icon && (
                                    <Icon className="w-3.5 h-3.5" />
                                  )}
                                  {label}{" "}
                                  <span className="text-gray-400 text-xs">
                                    (optional)
                                  </span>
                                </Label>
                                <Input
                                  type={type ?? "text"}
                                  value={displayValue}
                                  onChange={(e) => {
                                    if (!fileId) return;
                                    const input = e.target.value;
                                    setApplicantData((prev) => ({
                                      ...prev,
                                      [fileId]: {
                                        ...prev[fileId],
                                        [key]:
                                          type === "number"
                                            ? input === ""
                                              ? 0
                                              : parseFloat(input) || 0
                                            : input,
                                      },
                                    }));
                                  }}
                                  placeholder={placeholder}
                                  className="h-9 text-sm"
                                />
                              </div>
                            );
                          }
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="flex flex-col">
                          <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
                            <Briefcase className="w-3.5 h-3.5" />
                            Experience{" "}
                            <span className="text-gray-400 text-xs">
                              (optional)
                            </span>
                          </Label>
                          <Input
                            type="number"
                            value={
                              selectedFiles[0]?.id
                                ? applicantData[selectedFiles[0].id]
                                    ?.experienceYears
                                  ? String(
                                      applicantData[selectedFiles[0].id]
                                        .experienceYears
                                    )
                                  : ""
                                : ""
                            }
                            onChange={(e) => {
                              const fileId = selectedFiles[0]?.id;
                              if (!fileId) return;
                              const val =
                                e.target.value === ""
                                  ? 0
                                  : parseFloat(e.target.value) || 0;
                              setApplicantData((prev) => ({
                                ...prev,
                                [fileId]: {
                                  ...prev[fileId],
                                  experienceYears: val,
                                },
                              }));
                            }}
                            placeholder="5"
                            className="h-9 text-sm"
                          />
                        </div>

                        <div className="flex flex-col">
                          <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
                            <Globe className="w-3.5 h-3.5" />
                            Source <span className="text-red-500">*</span>
                          </Label>
                          <select
                            value={source}
                            onChange={(e) => setSource(e.target.value)}
                            className="h-9 px-3 border rounded text-sm"
                          >
                            <option value="">Select source</option>
                            <option>LinkedIn</option>
                            <option>Portal</option>
                            <option>Email</option>
                            <option>Referral</option>
                            <option>Other</option>
                          </select>
                        </div>

                        <div className="flex flex-col">
                          <Label className="flex items-center gap-1.5 text-gray-700 dark:text-gray-300 text-sm mb-1">
                            <CheckCircle className="w-3.5 h-3.5" />
                            Application Status{" "}
                            <span className="text-red-500">*</span>
                          </Label>
                          <Input
                            type="text"
                            value={applicationStatus}
                            onChange={(e) =>
                              setApplicationStatus(e.target.value)
                            }
                            placeholder="applied"
                            className="h-9 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs">
                            Expected CTC (optional)
                          </Label>
                          <Input
                            value={expectedCtc}
                            onChange={(e) => setExpectedCtc(e.target.value)}
                            placeholder="e.g. 12.5"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">
                            Notice period (days)
                          </Label>
                          <Input
                            value={noticePeriodDays}
                            onChange={(e) =>
                              setNoticePeriodDays(e.target.value)
                            }
                            placeholder="30"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Assigned HR (id)</Label>
                          <Input
                            value={assignedHr}
                            onChange={(e) => setAssignedHr(e.target.value)}
                            placeholder="3"
                            className="h-9 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs">
                            Assigned Manager (id)
                          </Label>
                          <Input
                            value={assignedManager}
                            onChange={(e) =>
                              setAssignedManager(e.target.value)
                            }
                            placeholder="5"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Comments</Label>
                          <Input
                            value={comments}
                            onChange={(e) => setComments(e.target.value)}
                            placeholder="Short comments"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">
                            Skills (global optional)
                          </Label>
                          <Input
                            value={globalSkills}
                            onChange={(e) => setGlobalSkills(e.target.value)}
                            placeholder="python,aws,django"
                            className="h-9 text-sm"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Bulk mode UI */}
                  {mode === "bulk" && (
                    <div className="space-y-5 max-w-xl mx-auto">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <SelectField
                          label="Source"
                          value={source}
                          onChange={(e) => setSource(e.target.value)}
                          options={[
                            "LinkedIn",
                            "Portal",
                            "Email",
                            "Referral",
                            "Other",
                          ]}
                          icon={Globe}
                          required
                        />
                        <div>
                          <Label className="text-xs">
                            Application Status
                          </Label>
                          <Input
                            value={applicationStatus}
                            onChange={(e) =>
                              setApplicationStatus(e.target.value)
                            }
                            placeholder="applied"
                            className="h-9 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs">
                            Expected CTC (optional)
                          </Label>
                          <Input
                            value={expectedCtc}
                            onChange={(e) => setExpectedCtc(e.target.value)}
                            placeholder="12.5"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">
                            Notice period (days)
                          </Label>
                          <Input
                            value={noticePeriodDays}
                            onChange={(e) =>
                              setNoticePeriodDays(e.target.value)
                            }
                            placeholder="30"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Assigned HR (id)</Label>
                          <Input
                            value={assignedHr}
                            onChange={(e) => setAssignedHr(e.target.value)}
                            placeholder="3"
                            className="h-9 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div>
                          <Label className="text-xs">
                            Assigned Manager (id)
                          </Label>
                          <Input
                            value={assignedManager}
                            onChange={(e) =>
                              setAssignedManager(e.target.value)
                            }
                            placeholder="5"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">Comments</Label>
                          <Input
                            value={comments}
                            onChange={(e) => setComments(e.target.value)}
                            placeholder="Short comments for all files"
                            className="h-9 text-sm"
                          />
                        </div>
                        <div>
                          <Label className="text-xs">
                            Skills (global, optional)
                          </Label>
                          <Input
                            value={globalSkills}
                            onChange={(e) => setGlobalSkills(e.target.value)}
                            placeholder="python,aws,django"
                            className="h-9 text-sm"
                          />
                        </div>
                      </div>

                      <p className="text-xs text-gray-500">
                        Tip: for per-file skills use the per-file editor on the
                        right side of each file item.
                      </p>
                    </div>
                  )}

                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all max-w-xl mx-auto ${
                      isDragActive
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                        : "border-gray-300 dark:border-gray-600"
                    }`}
                  >
                    <input {...getInputProps()} />
                    <Upload className="w-12 h-12 mx-auto text-blue-600 dark:text-blue-400 mb-3" />
                    <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">
                      Drag and drop file
                      {selectedFiles.length > 1 ? "s" : ""} or{" "}
                      <span className="text-blue-600 underline">Browse</span>
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      Supports PDF, DOC, DOCX
                    </p>
                  </div>
                </div>

                <div className="w-96 border-l border-gray-200 dark:border-gray-700 pl-6 flex flex-col">
                  <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">
                    Selected Files
                  </h3>

                  <div className="flex-1 overflow-hidden">
                    <div
                      className="uploaded-files-list overflow-y-auto pr-2"
                      style={{ maxHeight: "60vh" }}
                    >
                      {selectedFiles.length === 0 ? (
                        <p className="text-center text-red-600 dark:text-red-400 py-8 text-sm font-medium">
                          No file chosen
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {selectedFiles.map((uf) => (
                            <FileItem key={uf.id} uf={uf} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  disabled={isUploading}
                  className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleUpload}
                  disabled={isUploading || selectedFiles.length === 0}
                  style={{ backgroundColor: linkedinBlue }}
                  className="text-white flex items-center gap-2"
                >
                  {isUploading ? "Uploading..." : "Upload"}
                </Button>
              </div>
            </DialogContent>
          </DialogPortal>
        </Dialog>

        <Dialog open={showRenameDialog} onOpenChange={setShowRenameDialog}>
          <DialogPortal>
            {/* Match overlay style with other dialogs (no blur) */}
            <DialogOverlay className="fixed inset-0 bg-black/40" />
            <DialogContent className="max-w-md p-6 bg-white dark:bg-gray-800">
              <DialogHeader>
                <DialogTitle className="text-gray-900 dark:text-gray-100">
                  Rename File
                </DialogTitle>
              </DialogHeader>
              <div className="mt-4">
                <Label className="text-gray-700 dark:text-gray-300">
                  New name (without extension)
                </Label>
                <Input
                  value={renameInput}
                  onChange={(e) => setRenameInput(e.target.value)}
                  placeholder="Enter new name"
                  className="mt-2 h-9 text-sm"
                  autoFocus
                />
                {renameError && (
                  <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                    {renameError}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={handleRenameCancel}
                  className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleRenameOk}
                  style={{ backgroundColor: linkedinBlue }}
                  className="text-white"
                >
                  OK
                </Button>
              </div>
            </DialogContent>
          </DialogPortal>
        </Dialog>

        <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
          <DialogPortal>
            {/* Match overlay style with other dialogs (no blur) */}
            <DialogOverlay className="fixed inset-0 bg-black/60 z-50" />
            <DialogContent className="max-w-md p-6 bg-white dark:bg-gray-800">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-xl font-semibold text-gray-900 dark:text-gray-100">
                  <AlertCircle className="w-6 h-6 text-red-600" /> Confirm
                  Deletion
                </DialogTitle>
              </DialogHeader>
              <div className="mt-4 space-y-4">
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  To permanently delete a CV, type the{" "}
                  <strong>exact filename</strong> below:
                </p>
                <Input
                  value={deleteFilename}
                  onChange={(e) => {
                    setDeleteFilename(e.target.value);
                    setDeleteError("");
                  }}
                  placeholder="e.g. john_doe_resume.pdf"
                  className="h-9 text-sm"
                  autoFocus
                />
                {deleteError && (
                  <p className="text-xs text-red-600 dark:text-red-400 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {deleteError}
                  </p>
                )}
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setShowDeleteDialog(false)}
                  className="border-gray-300 dark:border-gray-600 text-gray-700 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  Cancel
                </Button>
                <Button className="bg-red-600 text-white hover:bg-red-700">
                  <Trash2 className="w-4 h-4 mr-1" /> Delete CV
                </Button>
              </div>
            </DialogContent>
          </DialogPortal>
        </Dialog>
      </div>
    </>
  );
};

export default CvUpload;
