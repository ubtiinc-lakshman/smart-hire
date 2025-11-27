// // src/pages/ScheduleTimeline.tsx
// import React, { useState, useEffect } from "react";
// import {
//   Calendar,
//   CheckCircle,
//   X,
//   User,
//   Code,
//   Users,
//   Award,
//   Eye,
//   Loader2,
//   PauseCircle,
// } from "lucide-react";
// import Swal from "sweetalert2";
 
// type InterviewStage = {
//   id: string;
//   name: "Screening" | "L1" | "L2" | "L3";
//   scheduledFrom?: string;
//   scheduledTo?: string;
//   durationMinutes?: number;
//   assignedInterviewer?: string;
//   scheduled?: boolean;
//   completed: boolean;
//   result?: "selected" | "reject" | "hold";
//   hasFeedback?: boolean;
//   scheduleId?: number;
// };
 
// type ScheduleTimelineProps = {
//   applicantId: number;
//   applicantName: string;
//   jobId: number;
//   currentStage: "Screening" | "L1" | "L2" | "L3";
//   open: boolean;
//   onClose: () => void;
//   refreshCallback?: () => void;
// };
 
// type Interviewer = {
//   full_name: string;
//   email: string;
// };
 
// type ScheduledMeeting = {
//   schedule_id: number;
//   round_number: string;
//   scheduled_date: string;
//   duration_time: string;
//   schedule_status: string;
//   performances: Array<{
//     result: "selected" | "reject" | "hold";
//   }>;
// };
 
// const DEPARTMENTS = ["Fabric", "HR", "TCW","Power BI"] as const;
// const DESIGNATIONS = ["Manager", "Senior Manager", "Lead", "Architect"] as const;
// const API_BASE = "https://smarthire-api.azurewebsites.net";
 
// const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
//   applicantId,
//   applicantName,
//   jobId,
//   currentStage,
//   open,
//   onClose,
//   refreshCallback,
// }) => {
//   const [stages, setStages] = useState<InterviewStage[]>([
//     { id: "screening", name: "Screening", completed: true },
//     { id: "l1", name: "L1", completed: false },
//     { id: "l2", name: "L2", completed: false },
//     { id: "l3", name: "L3", completed: false },
//   ]);
//   const [loading, setLoading] = useState(true);
 
//   // const fetchScheduledMeetings = async () => {
//   //   if (!applicantId) return;
//   //   try {
//   //     const res = await fetch(
//   //       `${API_BASE}/api/v1/meetings/schedules/by-application?application_id=${applicantId}&include_performances=true`
//   //     );
//   //     if (!res.ok) throw new Error("Failed to fetch schedules");
//   //     const result = await res.json();
//   //     if (!result.success || !result.data) return;
 
//   //     const meetings: ScheduledMeeting[] = result.data;
 
//   //     setStages((prev) =>
//   //       prev.map((stage) => {
//   //         const meeting = meetings.find(
//   //           (m) => m.round_number === stage.name && m.schedule_status === "scheduled"
//   //         );
//   //         if (!meeting) return stage;
 
//   //         const [hours, minutes] = meeting.duration_time.split(":").map(Number);
//   //         const totalMinutes = hours * 60 + minutes;
//   //         const scheduledDate = new Date(meeting.scheduled_date);
//   //         const endDate = new Date(scheduledDate.getTime() + totalMinutes * 60000);
 
//   //         const hasPerformance = meeting.performances && meeting.performances.length > 0;
//   //         const result = hasPerformance ? meeting.performances[0].result : undefined;
 
//   //         return {
//   //           ...stage,
//   //           scheduled: true,
//   //           scheduledFrom: scheduledDate.toISOString(),
//   //           scheduledTo: endDate.toISOString(),
//   //           durationMinutes: totalMinutes,
//   //           assignedInterviewer: "Interviewer Assigned",
//   //           scheduleId: meeting.schedule_id,
//   //           result: result as "selected" | "reject" | "hold" | undefined,
//   //         };
//   //       })
//   //     );
//   //   } catch (err) {
//   //     console.error("Failed to load scheduled meetings:", err);
//   //   } finally {
//   //     setLoading(false);
//   //   }
//   // };
// const fetchScheduledMeetings = async () => {
//   if (!applicantId) return;
//   try {
//     const res = await fetch(
//       `${API_BASE}/api/v1/meetings/schedules/by-application?application_id=${applicantId}&include_performances=true`
//     );
//     if (!res.ok) throw new Error("Failed to fetch schedules");
//     const result = await res.json();
//     if (!result.success || !result.data) return;
 
//     const meetings: ScheduledMeeting[] = result.data;
 
//     setStages((prev) =>
//       prev.map((stage) => {
//         // Find any meeting for this round (scheduled or completed)
//         const meeting = meetings.find((m) => m.round_number === stage.name);
 
//         if (!meeting) {
//           return { ...stage, scheduled: false, hasFeedback: false, result: undefined };
//         }
 
//         const isScheduled = meeting.schedule_status === "scheduled";
//         const [hours, minutes] = meeting.duration_time.split(":").map(Number);
//         const totalMinutes = hours * 60 + minutes;
//         const scheduledDate = new Date(meeting.scheduled_date);
//         const endDate = new Date(scheduledDate.getTime() + totalMinutes * 60000);
 
//         // Check if performance exists and has result
//         const performance = meeting.performances?.[0];
//         const hasFeedback = !!performance;
//         const result = performance?.result as "selected" | "reject" | "hold" | undefined;
 
//         return {
//           ...stage,
//           scheduled: isScheduled,
//           scheduledFrom: scheduledDate.toISOString(),
//           scheduledTo: endDate.toISOString(),
//           durationMinutes: totalMinutes,
//           assignedInterviewer: "Interviewer Assigned",
//           scheduleId: meeting.schedule_id,
//           hasFeedback,
//           result,
//           completed: hasFeedback || stage.name === "Screening", // Screening always completed initially
//         };
//       })
//     );
//   } catch (err) {
//     console.error("Failed to load scheduled meetings:", err);
//   } finally {
//     setLoading(false);
//   }
// };
//   useEffect(() => {
//     if (open) {
//       setLoading(true);
//       fetchScheduledMeetings();
//     }
//   }, [open, applicantId]);
 
//   // useEffect(() => {
//   //   const stageIndex = ["Screening", "L1", "L2", "L3"].indexOf(currentStage);
//   //   setStages((prev) =>
//   //     prev.map((stage, idx) => ({
//   //       ...stage,
//   //       completed: idx < stageIndex,
//   //     }))
//   //   );
//   // }, [currentStage]);
 
//   const getStageIcon = (name: string) => {
//     switch (name) {
//       case "Screening": return User;
//       case "L1": return Code;
//       case "L2": return Users;
//       case "L3": return Award;
//       default: return User;
//     }
//   };
 
//   const getStageDescription = (name: string) => {
//     switch (name) {
//       case "Screening": return "Initial resume screening and qualification check";
//       case "L1": return "Basic Technical Interview";
//       case "L2": return "Advanced Technical & System Design";
//       case "L3": return "Cultural Fit & HR Round";
//       default: return "";
//     }
//   };
 
//   const formatDateTime = (isoString: string) => {
//     return new Date(isoString).toLocaleString("en-IN", {
//       weekday: "short",
//       day: "numeric",
//       month: "short",
//       year: "numeric",
//       hour: "2-digit",
//       minute: "2-digit",
//     });
//   };
 
//   const handleScheduleStage = async (
//     stage: InterviewStage,
//     details: {
//       from: string;
//       to: string;
//       durationMinutes: number;
//       assignedInterviewer: string;
//     }
//   ) => {
//     const { from, to, durationMinutes, assignedInterviewer } = details;
//     const email = assignedInterviewer.split(" - ").pop()?.trim();
//     const interviewerName = assignedInterviewer.split(" - ")[0];
 
//     if (!email || !email.includes("@")) {
//       Swal.fire("Error", "Invalid interviewer selected.", "error");
//       return;
//     }
 
//     const startISO = new Date(from).toISOString();
//     const endISO = new Date(to).toISOString();
 
//     const htmlEmailBody = `
//     <!DOCTYPE html>
//     <html lang="en">
//     <head>
//       <meta charset="UTF-8" />
//       <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
//       <title>Interview Scheduled</title>
//       <style>
//         body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f9f9f9; color: #333; margin: 0; padding: 20px; }
//         .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
//         .header { background: #0d47a1; color: white; padding: 20px; text-align: center; }
//         .header h1 { margin: 0; font-size: 26px; font-weight: 600; }
//         .header p { margin: 8px 0 0; font-size: 18px; opacity: 0.95; }
//         .content { padding: 30px; }
//         .highlight-box { background: #e3f2fd; border-left: 5px solid #0d47a1; padding: 20px; border-radius: 0 8px 8px 0; }
//         table { width: 100%; border-collapse: collapse; margin: 20px 0; }
//         td.label { font-weight: 600; color: #0d47a1; width: 35%; padding: 10px 0; }
//         td.value { padding: 10px 0; color: #333; }
//         .footer { background: #f5f5f5; padding: 20px; text-align: center; color: #666; font-size: 14px; }
//         @media (prefers-color-scheme: dark) {
//           body { background: #121212; color: #e0e0e0; }
//           .container { background: #1e1e1e; }
//           .highlight-box { background: #102a4a; border-left-color: #42a5f5; }
//           td.label { color: #42a5f5; }
//           td.value { color: #e0e0e0; }
//           .footer { background: #1a1a1a; color: #aaa; }
//         }
//       </style>
//     </head>
//     <body>
//       <div class="container">
//         <div class="header">
//           <h1>UBTI Inc.</h1>
//           <p>Interview Scheduled</p>
//         </div>
//         <div class="content">
//           <p>Dear Team,</p>
//           <p>We are pleased to inform you that an interview has been scheduled, please find the details below:</p>
         
//           <div class="highlight-box">
//             <table>
//               <tr><td class="label">Candidate</td><td class="value">${applicantName}</td></tr>
//               <tr><td class="label">Interview Round</td><td class="value">${stage.name} - ${getStageDescription(stage.name)}</td></tr>
//               <tr><td class="label">Date & Time</td>
//                 <td class="value">
//                   ${new Date(from).toLocaleString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
//                   at ${new Date(from).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
//                   to ${new Date(to).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
//                 </td>
//               </tr>
//               <tr><td class="label">Duration</td><td class="value">${durationMinutes} minutes</td></tr>
//               <tr><td class="label">Location</td><td class="value">Microsoft Teams Meeting</td></tr>
//               <tr><td class="label">Interviewer</td><td class="value">${interviewerName}</td></tr>
//             </table>
//           </div>
 
//           <p>A Microsoft Teams calendar invitation has been sent to your email with the meeting link.</p>
//           <p>Please be prepared and join the meeting on time.</p>
//           <p>Thanks & Regards,<br><strong>HR Team</strong><br>UBTI Inc.</p>
//         </div>
//         <div class="footer">
//           © 2025 UBTI Inc. All rights reserved.
//         </div>
//       </div>
//     </body>
//     </html>    
//     `;
 
//     try {
//       const res = await fetch(`${API_BASE}/api/v1/meetings/create`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           subject: `Meeting link for ${stage.name} interview`,
//           message_body: htmlEmailBody,
//           start_date_time: startISO,
//           end_date_time: endISO,
//           meeting_location: "Microsoft Teams Meeting",
//           attendees: [{ upn: email, enable_email_invite: true, role: "required" }],
//           application_id: applicantId,
//           round_number: stage.name,
//           round_type: getStageDescription(stage.name),
//           manager_upn: "balaji.kr@ubtiinc.com",
//           record_automatically: false,
//           allow_meeting_chat: "enabled",
//         }),
//       });
 
//       if (!res.ok) {
//         const err = await res.text();
//         throw new Error(err || "Failed to schedule");
//       }
 
//       setStages((prev) =>
//         prev.map((s) =>
//           s.id === stage.id
//             ? {
//                 ...s,
//                 ...details,
//                 scheduled: true,
//                 assignedInterviewer: interviewerName,
//               }
//             : s
//         )
//       );
 
//       await fetchScheduledMeetings();
//       Swal.fire("Success", "Interview scheduled successfully!", "success");
//       refreshCallback?.();
//     } catch (err: any) {
//       Swal.fire("Error", err.message || "Scheduling failed", "error");
//     }
//   };
 
//   // const handleMarkScreeningComplete = async () => {
//   //   try {
//   //     const res = await fetch(`${API_BASE}/api/v1/interviews/screening-complete`, {
//   //       method: "POST",
//   //       headers: { "Content-Type": "application/json" },
//   //       body: JSON.stringify({ applicant_id: applicantId, job_id: jobId }),
//   //     });
//   //     if (!res.ok) throw new Error("Failed");
 
//   //     setStages((prev) =>
//   //       prev.map((s) => (s.id === "screening" ? { ...s, completed: true } : s))
//   //     );
//   //     refreshCallback?.();
//   //     Swal.fire("Success", "Screening marked complete!", "success");
//   //   } catch {
//   //     Swal.fire("Error", "Failed to update screening status", "error");
//   //   }
//   // };
 
//   if (!open) return null;
 
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
//       <div
//         className="relative w-full max-w-6xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[92vh] overflow-hidden flex flex-col"
//         onClick={(e) => e.stopPropagation()}
//       >
//         <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
//           <div>
//             <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
//               Interview Scheduling
//             </h2>
//             <p className="text-gray-600 dark:text-gray-400">{applicantName}</p>
//           </div>
//           <button onClick={onClose} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition">
//             <X className="w-6 h-6" />
//           </button>
//         </div>
 
//         <div className="flex-1 overflow-y-auto p-6">
//           {loading ? (
//             <div className="flex justify-center items-center h-96">
//               <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
//             </div>
//           ) : (
//             <div className="max-w-4xl mx-auto">
//               <div className="relative">
//                 <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gray-300 dark:bg-gray-600" />
//                 <div className="space-y-12">
//                   {stages.map((stage) => {
//                     const Icon = getStageIcon(stage.name);
//                     const isCompleted = stage.completed;
//                     const isScheduled = stage.scheduled === true;
//                     const hasResult = !!stage.result;
 
//                     const statusText = hasResult
//                       ? stage.result === "selected"
//                         ? "Selected"
//                         : stage.result === "reject"
//                         ? "Rejected"
//                         : "On Hold"
//                       : isCompleted
//                       ? "Completed"
//                       : isScheduled
//                       ? "In Progress"
//                       : stage.name === currentStage
//                       ? "Current"
//                       : "Pending";
 
//                     const statusColor = hasResult
//                       ? stage.result === "selected"
//                         ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
//                         : stage.result === "reject"
//                         ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
//                         : "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
//                       : isCompleted
//                       ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
//                       : isScheduled
//                       ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
//                       : stage.name === currentStage
//                       ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
//                       : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400";
 
//                     const circleColor = hasResult
//                       ? stage.result === "selected"
//                         ? "bg-green-500 border-green-500"
//                         : stage.result === "reject"
//                         ? "bg-red-500 border-red-500"
//                         : "bg-orange-500 border-orange-500"
//                       : isCompleted || isScheduled || stage.name === currentStage
//                       ? "bg-blue-600 border-blue-600"
//                       : "bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600";
 
//                     const circleIcon = hasResult
//                       ? stage.result === "selected"
//                         ? CheckCircle
//                         : stage.result === "hold"
//                         ? PauseCircle
//                         : X
//                       : isCompleted
//                       ? CheckCircle
//                       : Icon;
 
//                     const showScheduleButton =
//                       stage.name !== "Screening" &&
//                       !stage.hasFeedback &&           // Critical: No feedback submitted
//                       !stage.result &&                // No result yet
//                       !stage.scheduled;              // Not already scheduled
 
 
//                     const showViewFeedback = stage.name !== "Screening";
 
//                       return (
//                         <div key={stage.id} className="flex gap-8">
//                           <div className="relative z-10 flex-shrink-0">
//                             <div
//                               className={`w-16 h-16 rounded-full flex items-center justify-center border-4 text-white transition-all ${circleColor}`}
//                             >
//                               {React.createElement(circleIcon, { className: "w-8 h-8" })}
//                             </div>
//                           </div>
 
//                           <div className="flex-1 bg-gray-50 dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
//                             <div className="flex justify-between items-start mb-4">
//                               <div>
//                                 <h3 className="text-xl font-bold text-gray-900 dark:text-white">
//                                   {stage.name} Round
//                                 </h3>
//                                 <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
//                                   {getStageDescription(stage.name)}
//                                 </p>
//                               </div>
//                               <span className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}>
//                                 {statusText}
//                               </span>
//                             </div>
 
//                             {isScheduled && stage.scheduledFrom && (
//                               <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-5">
//                                 <p className="font-medium text-gray-900 dark:text-white">
//                                   {formatDateTime(stage.scheduledFrom)}
//                                 </p>
//                               </div>
//                             )}
 
//                             <div className="flex flex-wrap gap-3">
//                               {/* Schedule Button - Only if NO result and not completed/scheduled */}
//                               {showScheduleButton && (
//                                 <ScheduleStageButton stage={stage} onSchedule={handleScheduleStage} />
//                               )}
 
//                               {/* Show "Scheduled" label when already scheduled */}
//                               {stage.name !== "Screening" && isScheduled && (
//                                 <button
//                                   disabled
//                                   className="px-6 py-2.5 bg-yellow-600 text-white rounded-lg opacity-80 cursor-not-allowed flex items-center gap-2"
//                                 >
//                                   <Calendar className="w-4 h-4" />
//                                   Scheduled
//                                 </button>
//                               )}
 
//                               {/* View Feedback - Hidden only for Screening */}
//                               {showViewFeedback && (
//                                 <button className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2 transition">
//                                   <Eye className="w-4 h-4" />
//                                   View Feedback
//                                 </button>
//                               )}
//                             </div>
//                           </div>
//                         </div>
//                       );
//                     })}
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };
 
// // ScheduleStageButton - Full working with spinner until alert
// const ScheduleStageButton: React.FC<{
//   stage: InterviewStage;
//   onSchedule: (
//     stage: InterviewStage,
//     details: {
//       from: string;
//       to: string;
//       durationMinutes: number;
//       assignedInterviewer: string;
//     }
//   ) => Promise<void>;
// }> = ({ stage, onSchedule }) => {
//   const [open, setOpen] = useState(false);
//   const [from, setFrom] = useState("");
//   const [to, setTo] = useState("");
//   const [department, setDepartment] = useState<string>("");
//   const [designation, setDesignation] = useState<string>("");
//   const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
//   const [selectedInterviewer, setSelectedInterviewer] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [fetching, setFetching] = useState(false);
//   const [error, setError] = useState("");
//   const [schedulingInProgress, setSchedulingInProgress] = useState(false);
 
//   const duration = () => {
//     if (!from || !to) return 0;
//     return Math.round((new Date(to).getTime() - new Date(from).getTime()) / 60000);
//   };
 
//   useEffect(() => {
//     if (!department || !designation) {
//       setInterviewers([]);
//       setSelectedInterviewer("");
//       return;
//     }
//     const fetchInterviewers = async () => {
//       setFetching(true);
//       try {
//         const res = await fetch(
//           `${API_BASE}/api/v1/users/getusers?department=${department}&designation=${designation}`
//         );
//         if (!res.ok) throw new Error("Failed to fetch");
//         const data: any[] = await res.json();
//         setInterviewers(
//           data.map((u) => ({ full_name: u.full_name, email: u.email }))
//         );
//       } catch {
//         Swal.fire("Error", "Could not load interviewers", "error");
//         setInterviewers([]);
//       } finally {
//         setFetching(false);
//       }
//     };
//     fetchInterviewers();
//   }, [department, designation]);
 
//   const submit = async () => {
//     setError("");
//     if (!from || !to || !selectedInterviewer) {
//       setError("All fields are required");
//       return;
//     }
//     if (new Date(to) <= new Date(from)) {
//       setError("End time must be after start time");
//       return;
//     }
 
//     setLoading(true);
//     setSchedulingInProgress(true);
 
//     try {
//       await onSchedule(stage, {
//         from,
//         to,
//         durationMinutes: duration(),
//         assignedInterviewer: selectedInterviewer,
//       });
//     } catch {
//       // Handled in parent
//     } finally {
//       setLoading(false);
//       setSchedulingInProgress(false);
//       setOpen(false);
//     }
//   };
 
//   return (
//     <>
//       <style>{`
//         * { scrollbar-width: thin; scrollbar-color: #9ca3af transparent; }
//         *::-webkit-scrollbar { width: 8px; height: 8px; }
//         *::-webkit-scrollbar-track { background: transparent; }
//         *::-webkit-scrollbar-thumb { background-color: #9ca3af; border-radius: 4px; }
//         .dark *::-webkit-scrollbar-thumb { background-color: #4b5563; }
//       `}</style>
 
//       <button
//         onClick={() => setOpen(true)}
//         className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition"
//       >
//         <Calendar className="w-4 h-4" />
//         Schedule {stage.name}
//       </button>
 
//       {open && (
//         <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
//           <div
//             className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-7 w-full max-w-lg"
//             onClick={(e) => e.stopPropagation()}
//           >
//             {schedulingInProgress && (
//               <div className="absolute inset-0 bg-white/95 dark:bg-gray-800/95 flex items-center justify-center rounded-2xl z-20">
//                 <div className="flex flex-col items-center gap-4">
//                   <Loader2 className="w-16 h-16 animate-spin text-blue-600" />
//                   <p className="text-xl font-semibold text-gray-700 dark:text-gray-200">
//                     Scheduling interview...
//                   </p>
//                 </div>
//               </div>
//             )}
 
//             <h3 className="text-2xl font-bold mb-6">Schedule {stage.name} Interview</h3>
 
//             <div className="space-y-5">
//               <div className="grid grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Department</label>
//                   <select
//                     value={department}
//                     onChange={(e) => {
//                       setDepartment(e.target.value);
//                       setDesignation("");
//                       setSelectedInterviewer("");
//                     }}
//                     className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
//                   >
//                     <option value="">Select Department</option>
//                     {DEPARTMENTS.map((d) => (
//                       <option key={d} value={d}>{d}</option>
//                     ))}
//                   </select>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Designation</label>
//                   <select
//                     value={designation}
//                     onChange={(e) => setDesignation(e.target.value)}
//                     disabled={!department}
//                     className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
//                   >
//                     <option value="">Select Designation</option>
//                     {DESIGNATIONS.map((d) => (
//                       <option key={d} value={d}>{d}</option>
//                     ))}
//                   </select>
//                 </div>
//               </div>
 
//               <div>
//                 <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">Interviewer</label>
//                 <select
//                   value={selectedInterviewer}
//                   onChange={(e) => setSelectedInterviewer(e.target.value)}
//                   disabled={fetching || interviewers.length === 0}
//                   className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
//                 >
//                   <option value="">
//                     {fetching ? "Loading..." : "Select interviewer"}
//                   </option>
//                   {interviewers.map((int) => (
//                     <option key={int.email} value={`${int.full_name} - ${int.email}`}>
//                       {int.full_name} ({int.email})
//                     </option>
//                   ))}
//                 </select>
//               </div>
 
//               <div>
//                 <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">From</label>
//                 <input
//                   type="datetime-local"
//                   value={from}
//                   onChange={(e) => setFrom(e.target.value)}
//                   className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
//                 />
//               </div>
 
//               <div>
//                 <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">To</label>
//                 <input
//                   type="datetime-local"
//                   value={to}
//                   onChange={(e) => setTo(e.target.value)}
//                   className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
//                 />
//               </div>
 
//               {from && to && duration() > 0 && (
//                 <p className="text-sm text-gray-600 dark:text-gray-400">
//                   Duration: <strong>{duration()} minutes</strong>
//                 </p>
//               )}
 
//               {error && <p className="text-red-500 text-sm">{error}</p>}
//             </div>
 
//             <div className="flex justify-end gap-4 mt-6">
//               <button
//                 onClick={() => setOpen(false)}
//                 disabled={loading}
//                 className="px-5 py-2.5 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-700 dark:text-gray-300"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={submit}
//                 disabled={loading || !selectedInterviewer || !from || !to}
//                 className="px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50 transition"
//               >
//                 {loading ? (
//                   <>
//                     <Loader2 className="w-4 h-4 animate-spin" />
//                     Scheduling...
//                   </>
//                 ) : (
//                   "Schedule Interview"
//                 )}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };
 
// export default ScheduleTimeline;
 
// src/pages/ScheduleTimeline.tsx
import React, { useState, useEffect } from "react";
import {
  Calendar,
  CheckCircle,
  X,
  User,
  Code,
  Users,
  Award,
  Eye,
  Loader2,
  PauseCircle,
} from "lucide-react";
import Swal from "sweetalert2";

type InterviewStage = {
  id: string;
  name: "Screening" | "L1" | "L2" | "L3";
  scheduledFrom?: string;
  scheduledTo?: string;
  durationMinutes?: number;
  assignedInterviewer?: string;
  scheduled?: boolean;
  completed: boolean;
  result?: "selected" | "reject" | "hold";
  hasFeedback?: boolean;
  scheduleId?: number;
};

type ScheduleTimelineProps = {
  applicantId: number;
  applicantName: string;
  applicantEmail?: string; // NEW
  jobId: number;
  currentStage: "Screening" | "L1" | "L2" | "L3";
  open: boolean;
  onClose: () => void;
  refreshCallback?: () => void;
};

type Interviewer = {
  full_name: string;
  email: string;
};

type ScheduledMeeting = {
  schedule_id: number;
  round_number: string;
  scheduled_date: string;
  duration_time: string;
  schedule_status: string;
  performances: Array<{
    result: "selected" | "reject" | "hold";
  }>;
};

const DEPARTMENTS = ["Fabric", "HR", "TCW", "Power BI"] as const;
const DESIGNATIONS = ["Manager", "Senior Manager", "Lead", "Architect"] as const;
const API_BASE = "https://smarthire-api.azurewebsites.net";

const ScheduleTimeline: React.FC<ScheduleTimelineProps> = ({
  applicantId,
  applicantName,
  applicantEmail,
  jobId,
  currentStage,
  open,
  onClose,
  refreshCallback,
}) => {
  const [stages, setStages] = useState<InterviewStage[]>([
    { id: "screening", name: "Screening", completed: true },
    { id: "l1", name: "L1", completed: false },
    { id: "l2", name: "L2", completed: false },
    { id: "l3", name: "L3", completed: false },
  ]);
  const [loading, setLoading] = useState(true);

  const fetchScheduledMeetings = async () => {
    if (!applicantId) return;
    try {
      const res = await fetch(
        `${API_BASE}/api/v1/meetings/schedules/by-application?application_id=${applicantId}&include_performances=true`
      );
      if (!res.ok) throw new Error("Failed to fetch schedules");
      const result = await res.json();
      if (!result.success || !result.data) return;

      const meetings: ScheduledMeeting[] = result.data;

      setStages((prev) =>
        prev.map((stage) => {
          const meeting = meetings.find((m) => m.round_number === stage.name);

          if (!meeting) {
            return {
              ...stage,
              scheduled: false,
              hasFeedback: false,
              result: undefined,
            };
          }

          const isScheduled = meeting.schedule_status === "scheduled";
          const [hours, minutes] = meeting.duration_time.split(":").map(Number);
          const totalMinutes = hours * 60 + minutes;
          const scheduledDate = new Date(meeting.scheduled_date);
          const endDate = new Date(
            scheduledDate.getTime() + totalMinutes * 60000
          );

          const performance = meeting.performances?.[0];
          const hasFeedback = !!performance;
          const result = performance?.result as
            | "selected"
            | "reject"
            | "hold"
            | undefined;

          return {
            ...stage,
            scheduled: isScheduled,
            scheduledFrom: scheduledDate.toISOString(),
            scheduledTo: endDate.toISOString(),
            durationMinutes: totalMinutes,
            assignedInterviewer: "Interviewer Assigned",
            scheduleId: meeting.schedule_id,
            hasFeedback,
            result,
            completed: hasFeedback || stage.name === "Screening",
          };
        })
      );
    } catch (err) {
      console.error("Failed to load scheduled meetings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (open) {
      setLoading(true);
      fetchScheduledMeetings();
    }
  }, [open, applicantId]);

  const getStageIcon = (name: string) => {
    switch (name) {
      case "Screening":
        return User;
      case "L1":
        return Code;
      case "L2":
        return Users;
      case "L3":
        return Award;
      default:
        return User;
    }
  };

  const getStageDescription = (name: string) => {
    switch (name) {
      case "Screening":
        return "Initial resume screening and qualification check";
      case "L1":
        return "Basic Technical Interview";
      case "L2":
        return "Advanced Technical & System Design";
      case "L3":
        return "Cultural Fit & HR Round";
      default:
        return "";
    }
  };

  const formatDateTime = (isoString: string) => {
    return new Date(isoString).toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleScheduleStage = async (
    stage: InterviewStage,
    details: {
      from: string;
      to: string;
      durationMinutes: number;
      assignedInterviewer: string;
      candidateEmail: string;
    }
  ) => {
    const { from, to, durationMinutes, assignedInterviewer, candidateEmail } =
      details;

    const email = assignedInterviewer.split(" - ").pop()?.trim();
    const interviewerName = assignedInterviewer.split(" - ")[0];

    if (!email || !email.includes("@")) {
      Swal.fire("Error", "Invalid interviewer selected.", "error");
      return;
    }

    const candidateEmailTrimmed = candidateEmail?.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!candidateEmailTrimmed) {
      Swal.fire("Error", "Applicant email is required.", "error");
      return;
    }

    if (!emailRegex.test(candidateEmailTrimmed)) {
      Swal.fire("Error", "Please enter a valid applicant email.", "error");
      return;
    }

    const startISO = new Date(from).toISOString();
    const endISO = new Date(to).toISOString();

    const htmlEmailBody = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
      <title>Interview Scheduled</title>
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: #f9f9f9; color: #333; margin: 0; padding: 20px; }
        .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
        .header { background: #0d47a1; color: white; padding: 20px; text-align: center; }
        .header h1 { margin: 0; font-size: 26px; font-weight: 600; }
        .header p { margin: 8px 0 0; font-size: 18px; opacity: 0.95; }
        .content { padding: 30px; }
        .highlight-box { background: #e3f2fd; border-left: 5px solid #0d47a1; padding: 20px; border-radius: 0 8px 8px 0; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        td.label { font-weight: 600; color: #0d47a1; width: 35%; padding: 10px 0; }
        td.value { padding: 10px 0; color: #333; }
        .footer { background: #f5f5f5; padding: 20px; text-align: center; color: #666; font-size: 14px; }
        @media (prefers-color-scheme: dark) {
          body { background: #121212; color: #e0e0e0; }
          .container { background: #1e1e1e; }
          .highlight-box { background: #102a4a; border-left-color: #42a5f5; }
          td.label { color: #42a5f5; }
          td.value { color: #e0e0e0; }
          .footer { background: #1a1a1a; color: #aaa; }
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>UBTI Inc.</h1>
          <p>Interview Scheduled</p>
        </div>
        <div class="content">
          <p>Dear Team,</p>
          <p>We are pleased to inform you that an interview has been scheduled, please find the details below:</p>
         
          <div class="highlight-box">
            <table>
              <tr><td class="label">Candidate</td><td class="value">${applicantName}</td></tr>
              <tr><td class="label">Interview Round</td><td class="value">${stage.name} - ${getStageDescription(
                stage.name
              )}</td></tr>
              <tr><td class="label">Date & Time</td>
                <td class="value">
                  ${new Date(from).toLocaleString("en-IN", {
                    weekday: "long",
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                  at ${new Date(from).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                  to ${new Date(to).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </td>
              </tr>
              <tr><td class="label">Duration</td><td class="value">${durationMinutes} minutes</td></tr>
              <tr><td class="label">Location</td><td class="value">Microsoft Teams Meeting</td></tr>
              <tr><td class="label">Interviewer</td><td class="value">${interviewerName}</td></tr>
            </table>
          </div>
 
          <p>A Microsoft Teams calendar invitation has been sent to your email with the meeting link.</p>
          <p>Please be prepared and join the meeting on time.</p>
          <p>Thanks & Regards,<br><strong>HR Team</strong><br>UBTI Inc.</p>
        </div>
        <div class="footer">
          © 2025 UBTI Inc. All rights reserved.
        </div>
      </div>
    </body>
    </html>    
    `;

    const attendees = [
      { upn: email, enable_email_invite: true, role: "required" },
      {
        upn: candidateEmailTrimmed,
        enable_email_invite: true,
        role: "required",
      },
    ];

    const payload = {
      subject: `Meeting link for ${stage.name} interview`,
      message_body: htmlEmailBody,
      start_date_time: startISO,
      end_date_time: endISO,
      meeting_location: "Microsoft Teams Meeting",
      attendees,
      application_id: applicantId,
      round_number: stage.name,
      round_type: getStageDescription(stage.name),
      manager_upn: "balaji.kr@ubtiinc.com",
      record_automatically: false,
      allow_meeting_chat: "enabled",
    };

    console.log("Meeting create payload:", payload);

    try {
      const res = await fetch(`${API_BASE}/api/v1/meetings/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.text();
        throw new Error(err || "Failed to schedule");
      }

      setStages((prev) =>
        prev.map((s) =>
          s.id === stage.id
            ? {
                ...s,
                ...details,
                scheduled: true,
                assignedInterviewer: interviewerName,
              }
            : s
        )
      );

      await fetchScheduledMeetings();
      Swal.fire("Success", "Interview scheduled successfully!", "success");
      refreshCallback?.();
    } catch (err: any) {
      Swal.fire("Error", err.message || "Scheduling failed", "error");
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div
        className="relative w-full max-w-6xl bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-h-[92vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b dark:border-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Interview Scheduling
            </h2>
            <p className="text-gray-600 dark:text-gray-400">{applicantName}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex justify-center items-center h-96">
              <Loader2 className="w-12 h-12 animate-spin text-blue-600" />
            </div>
          ) : (
            <div className="max-w-4xl mx-auto">
              <div className="relative">
                <div className="absolute left-8 top-8 bottom-8 w-0.5 bg-gray-300 dark:bg-gray-600" />
                <div className="space-y-12">
                  {stages.map((stage) => {
                    const Icon = getStageIcon(stage.name);
                    const isCompleted = stage.completed;
                    const isScheduled = stage.scheduled === true;
                    const hasResult = !!stage.result;

                    const statusText = hasResult
                      ? stage.result === "selected"
                        ? "Selected"
                        : stage.result === "reject"
                        ? "Rejected"
                        : "On Hold"
                      : isCompleted
                      ? "Completed"
                      : isScheduled
                      ? "In Progress"
                      : stage.name === currentStage
                      ? "Current"
                      : "Pending";

                    const statusColor = hasResult
                      ? stage.result === "selected"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                        : stage.result === "reject"
                        ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300"
                        : "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300"
                      : isCompleted
                      ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300"
                      : isScheduled
                      ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300"
                      : stage.name === currentStage
                      ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300"
                      : "bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400";

                    const circleColor = hasResult
                      ? stage.result === "selected"
                        ? "bg-green-500 border-green-500"
                        : stage.result === "reject"
                        ? "bg-red-500 border-red-500"
                        : "bg-orange-500 border-orange-500"
                      : isCompleted || isScheduled || stage.name === currentStage
                      ? "bg-blue-600 border-blue-600"
                      : "bg-gray-200 dark:bg-gray-700 border-gray-300 dark:border-gray-600";

                    const circleIcon = hasResult
                      ? stage.result === "selected"
                        ? CheckCircle
                        : stage.result === "hold"
                        ? PauseCircle
                        : X
                      : isCompleted
                      ? CheckCircle
                      : Icon;

                    const showScheduleButton =
                      stage.name !== "Screening" &&
                      !stage.hasFeedback &&
                      !stage.result &&
                      !stage.scheduled;

                    const showViewFeedback = stage.name !== "Screening";

                    return (
                      <div key={stage.id} className="flex gap-8">
                        <div className="relative z-10 flex-shrink-0">
                          <div
                            className={`w-16 h-16 rounded-full flex items-center justify-center border-4 text-white transition-all ${circleColor}`}
                          >
                            {React.createElement(circleIcon, {
                              className: "w-8 h-8",
                            })}
                          </div>
                        </div>

                        <div className="flex-1 bg-gray-50 dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                {stage.name} Round
                              </h3>
                              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {getStageDescription(stage.name)}
                              </p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-full text-xs font-medium ${statusColor}`}
                            >
                              {statusText}
                            </span>
                          </div>

                          {isScheduled && stage.scheduledFrom && (
                            <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-5">
                              <p className="font-medium text-gray-900 dark:text-white">
                                {formatDateTime(stage.scheduledFrom)}
                              </p>
                            </div>
                          )}

                          <div className="flex flex-wrap gap-3">
                            {showScheduleButton && (
                              <ScheduleStageButton
                                stage={stage}
                                applicantEmail={applicantEmail}
                                onSchedule={handleScheduleStage}
                              />
                            )}

                            {stage.name !== "Screening" &&
                              isScheduled &&
                              !stage.result && (
                                <button
                                  disabled
                                  className="px-6 py-2.5 bg-yellow-600 text-white rounded-lg opacity-80 cursor-not-allowed flex items-center gap-2"
                                >
                                  <Calendar className="w-4 h-4" />
                                  Scheduled
                                </button>
                              )}

                            {showViewFeedback && (
                              <button className="px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg flex items-center gap-2 transition">
                                <Eye className="w-4 h-4" />
                                View Feedback
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ScheduleStageButton - with applicant email field
const ScheduleStageButton: React.FC<{
  stage: InterviewStage;
  applicantEmail?: string;
  onSchedule: (
    stage: InterviewStage,
    details: {
      from: string;
      to: string;
      durationMinutes: number;
      assignedInterviewer: string;
      candidateEmail: string;
    }
  ) => Promise<void>;
}> = ({ stage, applicantEmail, onSchedule }) => {
  const [open, setOpen] = useState(false);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [department, setDepartment] = useState<string>("");
  const [designation, setDesignation] = useState<string>("");
  const [interviewers, setInterviewers] = useState<Interviewer[]>([]);
  const [selectedInterviewer, setSelectedInterviewer] = useState("");
  const [candidateEmail, setCandidateEmail] = useState(applicantEmail || "");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState("");
  const [schedulingInProgress, setSchedulingInProgress] = useState(false);

  const duration = () => {
    if (!from || !to) return 0;
    return Math.round(
      (new Date(to).getTime() - new Date(from).getTime()) / 60000
    );
  };

  useEffect(() => {
    if (!department || !designation) {
      setInterviewers([]);
      setSelectedInterviewer("");
      return;
    }
    const fetchInterviewers = async () => {
      setFetching(true);
      try {
        const res = await fetch(
          `${API_BASE}/api/v1/users/getusers?department=${department}&designation=${designation}`
        );
        if (!res.ok) throw new Error("Failed to fetch");
        const data: any[] = await res.json();
        setInterviewers(
          data.map((u) => ({ full_name: u.full_name, email: u.email }))
        );
      } catch {
        Swal.fire("Error", "Could not load interviewers", "error");
        setInterviewers([]);
      } finally {
        setFetching(false);
      }
    };
    fetchInterviewers();
  }, [department, designation]);

  const submit = async () => {
    setError("");
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!candidateEmail.trim()) {
      setError("Applicant email is required");
      return;
    }
    if (!emailRegex.test(candidateEmail.trim())) {
      setError("Please enter a valid applicant email");
      return;
    }

    if (!from || !to || !selectedInterviewer) {
      setError("All fields are required");
      return;
    }
    if (new Date(to) <= new Date(from)) {
      setError("End time must be after start time");
      return;
    }

    setLoading(true);
    setSchedulingInProgress(true);

    try {
      await onSchedule(stage, {
        from,
        to,
        durationMinutes: duration(),
        assignedInterviewer: selectedInterviewer,
        candidateEmail: candidateEmail.trim(),
      });
    } catch {
      // handled in parent
    } finally {
      setLoading(false);
      setSchedulingInProgress(false);
      setOpen(false);
    }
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

      <button
        onClick={() => setOpen(true)}
        className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 transition"
      >
        <Calendar className="w-4 h-4" />
        Schedule {stage.name}
      </button>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
          <div
            className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-7 w-full max-w-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {schedulingInProgress && (
              <div className="absolute inset-0 bg-white/95 dark:bg-gray-800/95 flex items-center justify-center rounded-2xl z-20">
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="w-16 h-16 animate-spin text-blue-600" />
                  <p className="text-xl font-semibold text-gray-700 dark:text-gray-200">
                    Scheduling interview...
                  </p>
                </div>
              </div>
            )}

            <h3 className="text-2xl font-bold mb-6">
              Schedule {stage.name} Interview
            </h3>

            <div className="space-y-5">
              {/* Applicant Email field – UI kept inline with existing style */}
              <div>
                <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                  Applicant Email
                </label>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                  Default: {applicantEmail || "Not available"}
                </p>
                <input
                  type="email"
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="candidate@example.com"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Department
                  </label>
                  <select
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value);
                      setDesignation("");
                      setSelectedInterviewer("");
                    }}
                    className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Select Department</option>
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                    Designation
                  </label>
                  <select
                    value={designation}
                    onChange={(e) => setDesignation(e.target.value)}
                    disabled={!department}
                    className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                  >
                    <option value="">Select Designation</option>
                    {DESIGNATIONS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  Interviewer
                </label>
                <select
                  value={selectedInterviewer}
                  onChange={(e) => setSelectedInterviewer(e.target.value)}
                  disabled={fetching || interviewers.length === 0}
                  className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">
                    {fetching ? "Loading..." : "Select interviewer"}
                  </option>
                  {interviewers.map((int) => (
                    <option
                      key={int.email}
                      value={`${int.full_name} - ${int.email}`}
                    >
                      {int.full_name} ({int.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  From
                </label>
                <input
                  type="datetime-local"
                  value={from}
                  onChange={(e) => setFrom(e.target.value)}
                  className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300">
                  To
                </label>
                <input
                  type="datetime-local"
                  value={to}
                  onChange={(e) => setTo(e.target.value)}
                  className="w-full px-4 py-2.5 border rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {from && to && duration() > 0 && (
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Duration: <strong>{duration()} minutes</strong>
                </p>
              )}

              {error && <p className="text-red-500 text-sm">{error}</p>}
            </div>

            <div className="flex justify-end gap-4 mt-6">
              <button
                onClick={() => setOpen(false)}
                disabled={loading}
                className="px-5 py-2.5 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition text-gray-700 dark:text-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={submit}
                disabled={loading || !selectedInterviewer || !from || !to}
                className="px-7 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2 disabled:opacity-50 transition"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Scheduling...
                  </>
                ) : (
                  "Schedule Interview"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ScheduleTimeline;
