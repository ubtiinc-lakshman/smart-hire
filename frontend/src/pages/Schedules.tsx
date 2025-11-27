// // src/pages/Schedules.tsx
// import React, { useEffect, useMemo, useState } from "react";
// import {
//   CalendarClock,
//   CheckCircle2,
//   Clock,
//   Search,
//   X,
//   Filter,
//   MessageSquare,
//   Eye,
//   FileText,
//   RefreshCw,
// } from "lucide-react";
// import Swal from "sweetalert2";

// type InterviewLevel = "L1" | "L2" | "L3" | string;
// type InterviewStatus = "upcoming" | "completed" | "cancelled" | string;
// type FeedbackResult = "selected" | "reject" | "hold";

// interface Schedule {
//   id: number;
//   jobTitle: string;
//   candidateName: string;
//   level: InterviewLevel;
//   scheduledStart: string; // ISO
//   scheduledEnd: string; // ISO
//   status: InterviewStatus;
//   assigneeId?: string;
//   feedback?: string;
//   strengths?: string;
//   weaknesses?: string;
//   technicalScore?: number | string;
//   communicationScore?: number | string;
//   problemSolvingScore?: number | string;
//   domainKnowledgeScore?: number | string;
//   teamFitScore?: number | string;
//   attitudeScore?: number | string;
//   finalRating?: number | string;
//   result?: FeedbackResult | string;
//   __raw?: any;
// }

// // Job API response shapes (partial)
// interface JobItem {
//   job_id?: number;
//   title?: string;
//   department?: string;
//   location?: string;
//   employment_type?: string;
//   experience_required?: string;
//   salary_range?: string;
//   jd?: string; // description field in your API example
//   key_skills?: string;
//   additional_skills?: string;
//   openings?: number;
//   posted_date?: string | null;
//   closing_date?: string | null;
//   status?: string;
// }

// // ---- UI helpers ----
// const TIMEZONE = "Asia/Kolkata";

// const formatDate = (iso: string | undefined | null) => {
//   try {
//     if (!iso) return "";
//     const d = new Date(iso);
//     if (isNaN(d.getTime())) return "";
//     return d.toLocaleDateString("en-IN", {
//       day: "2-digit",
//       month: "short",
//       year: "numeric",
//       timeZone: TIMEZONE,
//     });
//   } catch {
//     return "";
//   }
// };

// /**
//  * formatTimeRange: Always formats times using TIMEZONE (Asia/Kolkata).
//  * If start and end are same clock time in that timezone, returns single time.
//  */
// const formatTimeRange = (startIso: string, endIso: string) => {
//   try {
//     const start = new Date(startIso);
//     const end = new Date(endIso);
//     if (isNaN(start.getTime()) || isNaN(end.getTime())) return "";

//     const fmtOptions: Intl.DateTimeFormatOptions = {
//       hour: "2-digit",
//       minute: "2-digit",
//       hour12: true,
//       timeZone: TIMEZONE,
//     };

//     const formatter = new Intl.DateTimeFormat("en-IN", fmtOptions);

//     const partsStart = formatter.formatToParts(start).reduce(
//       (acc: any, part) => {
//         if (part.type === "hour") acc.hour = part.value;
//         if (part.type === "minute") acc.minute = part.value;
//         if (part.type === "dayPeriod") acc.dayPeriod = part.value;
//         return acc;
//       },
//       { hour: "", minute: "", dayPeriod: "" }
//     );

//     const partsEnd = formatter.formatToParts(end).reduce(
//       (acc: any, part) => {
//         if (part.type === "hour") acc.hour = part.value;
//         if (part.type === "minute") acc.minute = part.value;
//         if (part.type === "dayPeriod") acc.dayPeriod = part.value;
//         return acc;
//       },
//       { hour: "", minute: "", dayPeriod: "" }
//     );

//     const startKey = `${partsStart.hour}:${partsStart.minute} ${partsStart.dayPeriod}`;
//     const endKey = `${partsEnd.hour}:${partsEnd.minute} ${partsEnd.dayPeriod}`;

//     const startStr = formatter.format(start);
//     const endStr = formatter.format(end);

//     if (startKey === endKey) return startStr;
//     return `${startStr} - ${endStr}`;
//   } catch {
//     return "";
//   }
// };

// const statusBadgeClass = (status: InterviewStatus) => {
//   switch (String(status).toLowerCase()) {
//     case "upcoming":
//       return "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
//     case "completed":
//       return "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300";
//     case "cancelled":
//       return "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300";
//     default:
//       return "bg-gray-50 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300";
//   }
// };

// const levelBadgeClass = (level: InterviewLevel) => {
//   switch (String(level).toUpperCase()) {
//     case "L1":
//       return "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300";
//     case "L2":
//       return "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300";
//     case "L3":
//       return "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300";
//     default:
//       return "bg-gray-50 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300";
//   }
// };

// const resultBadgeClass = (result?: string) => {
//   switch (String(result || "").toLowerCase()) {
//     case "selected":
//       return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200";
//     case "reject":
//     case "rejected":
//       return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200";
//     case "hold":
//     case "onhold":
//     case "on-hold":
//       return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200";
//     default:
//       return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
//   }
// };

// const parseScore = (value: string) => {
//   const num = Number(value);
//   if (!value || isNaN(num)) return null;
//   return Math.max(1, Math.min(5, num));
// };

// const addDurationToIso = (isoDate: string, duration: string) => {
//   try {
//     const base = new Date(isoDate);
//     if (isNaN(base.getTime())) return isoDate;
//     const [h = "0", m = "0", s = "0"] = (duration || "0:0:0").split(":");
//     base.setHours(base.getHours() + Number(h));
//     base.setMinutes(base.getMinutes() + Number(m));
//     base.setSeconds(base.getSeconds() + Number(s));
//     return base.toISOString();
//   } catch {
//     return isoDate;
//   }
// };

// /**
//  * Helper: can interviewer give feedback now?
//  * Requirement: feedback button should be enabled ONLY AFTER the scheduled
//  * date & time is passed.
//  * We’ll use scheduledStart as the interview time threshold.
//  */
// const canGiveFeedbackForSchedule = (s: Schedule) => {
//   try {
//     const interviewTime = new Date(s.scheduledStart);
//     if (isNaN(interviewTime.getTime())) return true; // if bad date, don't block
//     const now = new Date();
//     return now.getTime() >= interviewTime.getTime();
//   } catch {
//     return true;
//   }
// };

// const PAGE_SIZE = 10;
// const API_HOST = "https://smarthire-api.azurewebsites.net";

// export default function Schedules() {
//   const stored = useMemo(() => {
//     try {
//       const raw = localStorage.getItem("userData");
//       if (!raw) return null;
//       return JSON.parse(raw);
//     } catch {
//       return null;
//     }
//   }, []);

//   const username =
//     stored?.username ?? stored?.UserName ?? stored?.name ?? null;
//   const token = stored?.Token ?? stored?.token ?? null;

//   const [schedules, setSchedules] = useState<Schedule[]>([]);
//   const [statusFilter, setStatusFilter] =
//     useState<"all" | InterviewStatus>("upcoming");
//   const [search, setSearch] = useState("");

//   // feedback modal state
//   const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
//   const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(
//     null
//   );
//   const [feedbackText, setFeedbackText] = useState("");
//   const [strengths, setStrengths] = useState("");
//   const [weaknesses, setWeaknesses] = useState("");
//   const [result, setResult] = useState<FeedbackResult>("selected");
//   const [technicalScore, setTechnicalScore] = useState("");
//   const [communicationScore, setCommunicationScore] = useState("");
//   const [problemSolvingScore, setProblemSolvingScore] = useState("");
//   const [domainKnowledgeScore, setDomainKnowledgeScore] = useState("");
//   const [teamFitScore, setTeamFitScore] = useState("");
//   const [attitudeScore, setAttitudeScore] = useState("");
//   const [finalRating, setFinalRating] = useState("");

//   // job view modal (now shows associated job details)
//   const [jobViewOpen, setJobViewOpen] = useState(false);
//   const [jobViewRaw, setJobViewRaw] = useState<any | null>(null);
//   const [jobLoading, setJobLoading] = useState(false);
//   const [jobError, setJobError] = useState<string | null>(null);

//   // resume modal state
//   const [resumeModalOpen, setResumeModalOpen] = useState(false);
//   const [resumeUrl, setResumeUrl] = useState<string | null>(null);
//   const [resumeLoading, setResumeLoading] = useState(false);
//   const [resumeError, setResumeError] = useState<string | null>(null);

//   // pagination
//   const [currentPage, setCurrentPage] = useState(1);

//   // network / ui state
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState<string | null>(null);

//   // saving state for feedback submit
//   const [feedbackSaving, setFeedbackSaving] = useState(false);

//   const mapBackendItemToSchedule = (item: any): Schedule => {
//     const scheduledStart =
//       item.scheduled_date ||
//       item.scheduled_start ||
//       item.start_time ||
//       item.created_at;

//     const scheduledEnd = item.duration_time
//       ? addDurationToIso(scheduledStart, item.duration_time)
//       : item.scheduled_end || item.scheduled_to || scheduledStart;

//     let level: InterviewLevel = "L1";
//     if (item.round_number) {
//       const r = String(item.round_number).toUpperCase();
//       if (r.startsWith("L")) level = r;
//       else if (r === "1") level = "L1";
//       else if (r === "2") level = "L2";
//       else if (r === "3") level = "L3";
//       else level = r;
//     } else if (item.round_type) {
//       level = String(item.round_type).toUpperCase();
//     }

//     const rawStatus = (item.schedule_status || item.status || "").toLowerCase();
//     let status: InterviewStatus = "upcoming";
//     if (
//       rawStatus.includes("sched") ||
//       rawStatus === "scheduled" ||
//       rawStatus === "upcoming"
//     )
//       status = "upcoming";
//     else if (rawStatus.includes("complete")) status = "completed";
//     else if (rawStatus.includes("cancel")) status = "cancelled";
//     else status = (rawStatus as InterviewStatus) || "upcoming";

//     const jobTitle =
//       item.application?.job?.title ||
//       item.application?.job_title ||
//       item.job_title ||
//       item.application?.job?.name ||
//       "Unknown role";

//     const candidateName =
//       item.application?.applicant_firstname ||
//       item.application?.applicant?.first_name ||
//       item.application?.applicant?.full_name ||
//       item.application?.applicant_name ||
//       (item.application?.applicant_id
//         ? `Applicant ${item.application.applicant_id}`
//         : "—");

//     const schedule: Schedule = {
//       id: Number(item.schedule_id ?? item.id ?? Date.now()),
//       jobTitle,
//       candidateName,
//       level,
//       scheduledStart,
//       scheduledEnd,
//       status,
//       assigneeId:
//         Array.isArray(item.interviewer_ids) && item.interviewer_ids.length > 0
//           ? String(item.interviewer_ids[0])
//           : item.manager_id
//           ? String(item.manager_id)
//           : undefined,
//       feedback: item.feedback ?? item.notes ?? undefined,
//       strengths: item.strengths ?? undefined,
//       weaknesses: item.weaknesses ?? undefined,
//       technicalScore: item.technicalScore ?? item.technical_score ?? undefined,
//       communicationScore:
//         item.communicationScore ?? item.communication_score ?? undefined,
//       problemSolvingScore:
//         item.problemSolvingScore ?? item.problem_solving_score ?? undefined,
//       domainKnowledgeScore:
//         item.domainKnowledgeScore ?? item.domain_knowledge_score ?? undefined,
//       teamFitScore: item.teamFitScore ?? item.team_fit_score ?? undefined,
//       attitudeScore: item.attitudeScore ?? item.attitude_score ?? undefined,
//       finalRating: item.finalRating ?? item.final_rating ?? undefined,
//       result: (item.result ?? item.final_result ?? undefined) as
//         | FeedbackResult
//         | undefined,
//       __raw: item,
//     };
//     return schedule;
//   };

//   const fetchPerformanceBySchedule = async (scheduleId: number) => {
//     if (!scheduleId) return null;
//     try {
//       const resp = await fetch(
//         `${API_HOST}/api/v1/meetings/performances/by-schedule/${scheduleId}`,
//         {
//           method: "GET",
//           headers: {
//             accept: "application/json",
//             ...(token ? { Authorization: `Bearer ${token}` } : {}),
//           },
//         }
//       );
//       if (!resp.ok) {
//         console.error("Performance API error:", resp.status);
//         return null;
//       }
//       const json = await resp.json();
//       const arr = json?.data ?? [];
//       if (!Array.isArray(arr) || arr.length === 0) return null;
//       return arr[0];
//     } catch (err) {
//       console.warn("fetchPerformanceBySchedule failed for", scheduleId, err);
//       return null;
//     }
//   };

//   const fetchSchedules = async () => {
//     if (!username) {
//       setError("No username detected — please sign in.");
//       setSchedules([]);
//       return;
//     }

//     setLoading(true);
//     setError(null);

//     const url = `${API_HOST}/api/v1/meetings/schedules/by-user?username=${encodeURIComponent(
//       username
//     )}`;
//     try {
//       const resp = await fetch(url, {
//         method: "GET",
//         headers: {
//           accept: "application/json",
//           ...(token ? { Authorization: `Bearer ${token}` } : {}),
//         },
//       });

//       if (!resp.ok) {
//         const text = await resp.text();
//         console.error("Schedules API error:", resp.status, text);
//         throw new Error("Failed to fetch schedules");
//       }

//       const data = await resp.json();
//       const items = Array.isArray(data) ? data : data.data ?? [];
//       const mapped = items.map(mapBackendItemToSchedule);

//       // Merge performances in parallel
//       const merged = await Promise.all(
//         mapped.map(async (s) => {
//           try {
//             const perf = await fetchPerformanceBySchedule(s.id);
//             if (perf) {
//               return {
//                 ...s,
//                 status: "completed",
//                 feedback: perf.feedback ?? s.feedback,
//                 strengths: perf.strengths ?? s.strengths,
//                 weaknesses: perf.weaknesses ?? s.weaknesses,
//                 technicalScore:
//                   perf.technical_score !== undefined
//                     ? perf.technical_score
//                     : s.technicalScore,
//                 communicationScore:
//                   perf.communication_score !== undefined
//                     ? perf.communication_score
//                     : s.communicationScore,
//                 problemSolvingScore:
//                   perf.problem_solving_score !== undefined
//                     ? perf.problem_solving_score
//                     : s.problemSolvingScore,
//                 domainKnowledgeScore:
//                   perf.domain_knowledge_score !== undefined
//                     ? perf.domain_knowledge_score
//                     : s.domainKnowledgeScore,
//                 teamFitScore:
//                   perf.team_fit_score !== undefined
//                     ? perf.team_fit_score
//                     : s.teamFitScore,
//                 attitudeScore:
//                   perf.attitude_score !== undefined
//                     ? perf.attitude_score
//                     : s.attitudeScore,
//                 finalRating:
//                   perf.final_rating !== undefined
//                     ? perf.final_rating
//                     : s.finalRating,
//                 result: perf.result ?? s.result,
//               } as Schedule;
//             }
//             return s;
//           } catch {
//             return s;
//           }
//         })
//       );

//       setSchedules(merged);
//       setCurrentPage(1);
//     } catch (err) {
//       console.error("fetchSchedules error:", err);
//       setError("Unable to load schedules.");
//       setSchedules([]);
//       await Swal.fire({
//         icon: "error",
//         title: "Error",
//         text: "Unable to load schedules. Please try again.",
//         confirmButtonColor: "#dc2626",
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (username) fetchSchedules();
//     else setError("No username detected — please sign in.");
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [username]);

//   const mySchedules = useMemo(() => schedules, [schedules]);

//   const filteredSchedules = useMemo(() => {
//     let list = mySchedules;

//     if (statusFilter !== "all") {
//       list = list.filter((s) => s.status === statusFilter);
//     }

//     if (search.trim()) {
//       const q = search.toLowerCase();
//       list = list.filter(
//         (s) =>
//           String(s.candidateName || "").toLowerCase().includes(q) ||
//           String(s.jobTitle || "").toLowerCase().includes(q)
//       );
//     }

//     return [...list].sort(
//       (a, b) =>
//         new Date(a.scheduledStart).getTime() -
//         new Date(b.scheduledStart).getTime()
//     );
//   }, [mySchedules, statusFilter, search]);

//   const upcomingCount = mySchedules.filter((s) => s.status === "upcoming")
//     .length;
//   const completedCount = mySchedules.filter((s) => s.status === "completed")
//     .length;

//   const totalPages = Math.max(1, Math.ceil(filteredSchedules.length / PAGE_SIZE));
//   useEffect(() => {
//     if (currentPage > totalPages) setCurrentPage(totalPages);
//   }, [currentPage, totalPages]);

//   const pageData = filteredSchedules.slice(
//     (currentPage - 1) * PAGE_SIZE,
//     currentPage * PAGE_SIZE
//   );

//   const normalizeIncomingResult = (raw?: any): FeedbackResult => {
//     if (!raw) return "selected";
//     const r = String(raw).toLowerCase();
//     if (r === "selected") return "selected";
//     if (r === "reject" || r === "rejected") return "reject";
//     if (r === "hold" || r === "onhold" || r === "on-hold" || r === "on hold")
//       return "hold";
//     return "selected";
//   };

//   const openFeedbackModal = (schedule: Schedule) => {
//     setSelectedSchedule(schedule);
//     setFeedbackText(String(schedule.feedback ?? ""));
//     setStrengths(String(schedule.strengths ?? ""));
//     setWeaknesses(String(schedule.weaknesses ?? ""));
//     setResult(normalizeIncomingResult(schedule.result));

//     setTechnicalScore(
//       schedule.technicalScore !== undefined ? String(schedule.technicalScore) : ""
//     );
//     setCommunicationScore(
//       schedule.communicationScore !== undefined
//         ? String(schedule.communicationScore)
//         : ""
//     );
//     setProblemSolvingScore(
//       schedule.problemSolvingScore !== undefined
//         ? String(schedule.problemSolvingScore)
//         : ""
//     );
//     setDomainKnowledgeScore(
//       schedule.domainKnowledgeScore !== undefined
//         ? String(schedule.domainKnowledgeScore)
//         : ""
//     );
//     setTeamFitScore(
//       schedule.teamFitScore !== undefined ? String(schedule.teamFitScore) : ""
//     );
//     setAttitudeScore(
//       schedule.attitudeScore !== undefined ? String(schedule.attitudeScore) : ""
//     );
//     setFinalRating(
//       schedule.finalRating !== undefined ? String(schedule.finalRating) : ""
//     );

//     setFeedbackModalOpen(true);
//   };

//   const closeFeedbackModal = () => {
//     setFeedbackModalOpen(false);
//     setSelectedSchedule(null);
//     setFeedbackText("");
//     setStrengths("");
//     setWeaknesses("");
//     setResult("selected");
//     setTechnicalScore("");
//     setCommunicationScore("");
//     setProblemSolvingScore("");
//     setDomainKnowledgeScore("");
//     setTeamFitScore("");
//     setAttitudeScore("");
//     setFinalRating("");
//   };

//   const handleSaveFeedback = async () => {
//     if (!selectedSchedule) return;

//     const technical = parseScore(technicalScore);
//     const communication = parseScore(communicationScore);
//     const problem = parseScore(problemSolvingScore);
//     const domain = parseScore(domainKnowledgeScore);
//     const teamFit = parseScore(teamFitScore);
//     const attitude = parseScore(attitudeScore);

//     setFeedbackSaving(true);

//     try {
//       const body = {
//         schedule_id: selectedSchedule.id,
//         interviewer_id: Number(selectedSchedule.assigneeId) || 1,
//         technical_score: technical ?? 0,
//         communication_score: communication ?? 0,
//         problem_solving_score: problem ?? 0,
//         domain_knowledge_score: domain ?? 0,
//         team_fit_score: teamFit ?? 0,
//         attitude_score: attitude ?? 0,
//         strengths: strengths || "",
//         weaknesses: weaknesses || "",
//         feedback: feedbackText || "",
//         result: result || "selected",
//       };

//       const resp = await fetch(`${API_HOST}/api/v1/meetings/feedback/create`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           accept: "application/json",
//           ...(token ? { Authorization: `Bearer ${token}` } : {}),
//         },
//         body: JSON.stringify(body),
//       });

//       if (!resp.ok) {
//         const txt = await resp.text();
//         console.error("Feedback API error:", resp.status, txt);
//         throw new Error("Failed to submit feedback");
//       }

//       // Optimistic UI update: update result & status
//       setSchedules((prev) =>
//         prev.map((s) =>
//           s.id === selectedSchedule.id
//             ? {
//                 ...s,
//                 status: "completed",
//                 feedback: body.feedback,
//                 strengths: body.strengths,
//                 weaknesses: body.weaknesses,
//                 technicalScore: body.technical_score,
//                 communicationScore: body.communication_score,
//                 problemSolvingScore: body.problem_solving_score,
//                 domainKnowledgeScore: body.domain_knowledge_score,
//                 teamFitScore: body.team_fit_score,
//                 attitudeScore: body.attitude_score,
//                 finalRating: body.final_rating ?? s.finalRating,
//                 result: body.result,
//               }
//             : s
//         )
//       );

//       await Swal.fire({
//         icon: "success",
//         title: "Feedback submitted!",
//         text: "Feedback updated successfully.",
//         confirmButtonColor: "#2563eb",
//       });

//       // refresh to keep in sync with backend
//       await fetchSchedules();

//       closeFeedbackModal();
//     } catch (err) {
//       console.error("Feedback save failed:", err);

//       await Swal.fire({
//         icon: "error",
//         title: "Error",
//         text: "Unable to save feedback. Please try again.",
//         confirmButtonColor: "#dc2626",
//       });
//     } finally {
//       setFeedbackSaving(false);
//     }
//   };

//   // fetch jobs and find associated job for a schedule
//   const fetchAssociatedJob = async (schedule: Schedule): Promise<JobItem | null> => {
//     setJobLoading(true);
//     setJobError(null);
//     try {
//       const resp = await fetch(`${API_HOST}/api/v1/hr/jobs/`, {
//         method: "GET",
//         headers: { accept: "application/json" },
//       });
//       if (!resp.ok) {
//         const txt = await resp.text();
//         console.error("Jobs API error:", resp.status, txt);
//         throw new Error("Failed to fetch jobs");
//       }
//       const json = await resp.json();
//       const arr: JobItem[] =
//         json?.active_jobs && Array.isArray(json.active_jobs)
//           ? json.active_jobs
//           : Array.isArray(json)
//           ? json
//           : Array.isArray(json?.data)
//           ? json.data
//           : [];

//       if (!Array.isArray(arr) || arr.length === 0) {
//         setJobError("No jobs returned by API");
//         return null;
//       }

//       const raw = schedule.__raw ?? {};
//       const candidateApp = raw.application ?? raw;
//       const possibleJobId =
//         candidateApp?.job?.job_id ??
//         candidateApp?.job_id ??
//         raw?.job_id ??
//         raw?.application?.job_id ??
//         raw?.application?.job?.job_id;

//       if (possibleJobId) {
//         const found = arr.find((j) => Number(j.job_id) === Number(possibleJobId));
//         if (found) return found;
//       }

//       const title = (
//         candidateApp?.job?.title ||
//         schedule.jobTitle ||
//         ""
//       )
//         .toString()
//         .trim()
//         .toLowerCase();
//       if (title) {
//         const foundByTitle = arr.find(
//           (j) => (j.title || "").toString().trim().toLowerCase() === title
//         );
//         if (foundByTitle) return foundByTitle;
//       }

//       if (title) {
//         const partial = arr.find(
//           (j) =>
//             (j.title || "").toString().toLowerCase().includes(title) ||
//             title.includes((j.title || "").toString().toLowerCase())
//         );
//         if (partial) return partial;
//       }

//       setJobError("Associated job not found");
//       return null;
//     } catch (err) {
//       console.error("fetchAssociatedJob error:", err);
//       setJobError("Unable to load job details.");
//       await Swal.fire({
//         icon: "error",
//         title: "Error",
//         text: "Unable to load job details. Please try again.",
//         confirmButtonColor: "#dc2626",
//       });
//       return null;
//     } finally {
//       setJobLoading(false);
//     }
//   };

//   // open job view: fetch associated job details and show modal
//   const openJobView = async (raw: any) => {
//     setJobViewRaw(null);
//     setJobViewOpen(true);
//     setJobLoading(true);
//     setJobError(null);

//     const maybeSchedule: Schedule = mapBackendItemToSchedule(raw);
//     try {
//       const job = await fetchAssociatedJob(maybeSchedule);
//       if (!job) {
//         setJobViewRaw({ notFound: true, source: raw });
//       } else {
//         setJobViewRaw(job);
//       }
//     } catch (err) {
//       console.error("openJobView error:", err);
//       setJobViewRaw({ notFound: true, source: raw });
//     } finally {
//       setJobLoading(false);
//     }
//   };

//   const closeJobView = () => {
//     setJobViewOpen(false);
//     setJobViewRaw(null);
//     setJobError(null);
//     setJobLoading(false);
//   };

//   const closeResumeModal = () => {
//     setResumeModalOpen(false);
//     setResumeUrl(null);
//     setResumeError(null);
//     setResumeLoading(false);
//   };

//   // Open resume in popup and show PDF via iframe
//   const openResume = async (raw: any) => {
//     const appId =
//       raw?.application?.applicant_id ??
//       raw?.application?.applicantId ??
//       raw?.application?.applicant?.id ??
//       raw?.application?.applicant?.applicant_id ??
//       raw?.applicant_id ??
//       raw?.applicantId ??
//       raw?.applicant?.id ??
//       raw?.applicant?.applicant_id ??
//       raw?.application_id ??
//       raw?.application?.applicant_id;

//     if (!appId) {
//       await Swal.fire({
//         icon: "error",
//         title: "Resume not available",
//         text: "Applicant ID not found for this schedule.",
//         confirmButtonColor: "#dc2626",
//       });
//       return;
//     }

//     const applicantId = String(appId);

//     setResumeModalOpen(true);
//     setResumeLoading(true);
//     setResumeUrl(null);
//     setResumeError(null);

//     try {
//       const resp = await fetch(
//         `${API_HOST}/api/v1/applicants/applicants/${applicantId}/resume`,
//         {
//           method: "GET",
//           headers: {
//             accept: "application/json",
//             ...(token ? { Authorization: `Bearer ${token}` } : {}),
//           },
//         }
//       );

//       if (!resp.ok) {
//         const txt = await resp.text();
//         console.error("Resume API error:", resp.status, txt);
//         throw new Error("Failed to fetch resume");
//       }

//       const json = await resp.json();
//       const url = json?.resume_url;

//       if (!url) {
//         throw new Error("Resume URL not found in response");
//       }

//       setResumeUrl(url);
//     } catch (err) {
//       console.error("openResume error:", err);
//       setResumeError("Unable to load resume.");
//       await Swal.fire({
//         icon: "error",
//         title: "Error",
//         text: "Unable to load resume. Please try again.",
//         confirmButtonColor: "#dc2626",
//       });
//     } finally {
//       setResumeLoading(false);
//     }
//   };

//   return (
//     <div className="min-h-[calc(100vh-80px)] bg-gray-50 dark:bg-gray-900 px-6 py-6 lg:px-8">
//       <div className="max-w-7xl mx-auto space-y-6">
//         {/* Header */}
//         <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//           <div>
//             <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
//               <CalendarClock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
//               My Interview Schedule
//             </h1>
//           </div>

//           {/* Summary chips */}
//           <div className="flex items-center gap-3">
//             <div className="px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-xs">
//               <div className="flex items-center gap-1 text-blue-700 dark:text-blue-300">
//                 <Clock className="w-3 h-3" />
//                 <span className="font-semibold">{upcomingCount}</span>
//                 <span className="ml-1">Upcoming</span>
//               </div>
//             </div>
//             <div className="px-3 py-2 rounded-lg bg-green-50 dark:bg-green-900/20 text-xs">
//               <div className="flex items-center gap-1 text-green-700 dark:text-green-300">
//                 <CheckCircle2 className="w-3 h-3" />
//                 <span className="font-semibold">{completedCount}</span>
//                 <span className="ml-1">Completed</span>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Top filter bar: search | status chips | refresh */}
//         <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4">
//           <div className="flex flex-col sm:flex-row sm:items-center gap-3">
//             {/* Search (flexible) */}
//             <div className="flex-1">
//               <div className="relative">
//                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
//                 <input
//                   value={search}
//                   onChange={(e) => {
//                     setSearch(e.target.value);
//                     setCurrentPage(1);
//                   }}
//                   placeholder="Search by applicant name..."
//                   className="w-full pl-9 pr-10 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
//                 />
//                 {search && (
//                   <button
//                     onClick={() => {
//                       setSearch("");
//                       setCurrentPage(1);
//                     }}
//                     className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
//                     aria-label="Clear search"
//                     title="Clear search"
//                   >
//                     <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
//                   </button>
//                 )}
//               </div>
//             </div>

//             {/* Status chips + Refresh grouped on same row */}
//             <div className="flex items-center gap-3 ml-auto">
//               <div className="flex items-center gap-2 text-xs">
//                 <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400 mr-1">
//                   <Filter className="w-3 h-3" />
//                   Status:
//                 </span>

//                 {(["upcoming", "completed", "all"] as const).map((key) => (
//                   <button
//                     key={key}
//                     onClick={() => {
//                       setStatusFilter(key);
//                       setCurrentPage(1);
//                     }}
//                     className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${
//                       statusFilter === key
//                         ? "bg-blue-600 text-white border-blue-600"
//                         : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
//                     }`}
//                   >
//                     {key === "all"
//                       ? "All"
//                       : key.charAt(0).toUpperCase() + key.slice(1)}
//                   </button>
//                 ))}
//               </div>

//               <div>
//                 <button
//                   onClick={fetchSchedules}
//                   disabled={loading}
//                   className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-70"
//                   title="Refresh schedules"
//                 >
//                   {loading ? (
//                     <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
//                   ) : (
//                     <RefreshCw className="w-4 h-4" />
//                   )}
//                   Refresh
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Table card */}
//         <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
//               <thead className="bg-gray-50 dark:bg-gray-900">
//                 <tr>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
//                     Job Title
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
//                     Candidate Name
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
//                     Level
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
//                     Date
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
//                     Time
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
//                     Result
//                   </th>
//                   <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
//                     Actions
//                   </th>
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
//                 {loading && (
//                   <tr>
//                     <td colSpan={7} className="px-6 py-10 text-center">
//                       <div className="flex flex-col items-center gap-2">
//                         <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
//                         <div className="text-sm text-gray-600 dark:text-gray-300">
//                           Loading schedules...
//                         </div>
//                       </div>
//                     </td>
//                   </tr>
//                 )}

//                 {!loading && pageData.length === 0 && (
//                   <tr>
//                     <td
//                       colSpan={7}
//                       className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
//                     >
//                       No interviews found for the selected filters.
//                     </td>
//                   </tr>
//                 )}

//                 {!loading &&
//                   pageData.map((s) => {
//                     const feedbackAllowed = canGiveFeedbackForSchedule(s);

//                     return (
//                       <tr
//                         key={s.id}
//                         className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
//                       >
//                         <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
//                           {s.jobTitle}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
//                           {s.candidateName}
//                         </td>
//                         <td className="px-6 py-4 text-sm">
//                           <span
//                             className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${levelBadgeClass(
//                               s.level
//                             )}`}
//                           >
//                             {s.level}
//                           </span>
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
//                           {formatDate(s.scheduledStart)}
//                         </td>
//                         <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
//                           {formatTimeRange(s.scheduledStart, s.scheduledEnd)}
//                         </td>

//                         {/* Result column (color by result) */}
//                         <td className="px-6 py-4 text-sm">
//                           {s.result ? (
//                             <span
//                               className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${resultBadgeClass(
//                                 s.result
//                               )}`}
//                             >
//                               {String(s.result).toUpperCase()}
//                             </span>
//                           ) : (
//                             <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200">
//                               —
//                             </span>
//                           )}
//                         </td>

//                         {/* Actions */}
//                         <td className="px-6 py-4 text-sm">
//                           <div className="flex items-center gap-2">
//                             {/* Feedback button – enabled only AFTER interview time */}
//                             <button
//                               onClick={() => feedbackAllowed && openFeedbackModal(s)}
//                               title={
//                                 feedbackAllowed
//                                   ? s.status === "completed"
//                                     ? "Edit feedback"
//                                     : "Add feedback"
//                                   : "Feedback can be added after the interview time"
//                               }
//                               aria-label={
//                                 feedbackAllowed
//                                   ? s.status === "completed"
//                                     ? "Edit feedback"
//                                     : "Add feedback"
//                                   : "Feedback disabled until interview time"
//                               }
//                               disabled={!feedbackAllowed}
//                               className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 transition shadow-sm ${
//                                 feedbackAllowed
//                                   ? "hover:bg-gray-50 dark:hover:bg-gray-600"
//                                   : "opacity-50 cursor-not-allowed"
//                               }`}
//                             >
//                               <MessageSquare className="w-4 h-4 text-violet-600 dark:text-violet-300" />
//                             </button>

//                             {/* Eye opens resume in popup (embedded PDF) */}
//                             <button
//                               onClick={() => openResume(s.__raw)}
//                               title="View CV"
//                               aria-label="View CV"
//                               className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition shadow-sm"
//                             >
//                               <Eye className="w-4 h-4 text-gray-700 dark:text-gray-200" />
//                             </button>

//                             {/* FileText opens associated job */}
//                             <button
//                               onClick={() => openJobView(s.__raw)}
//                               title="Associated job"
//                               aria-label="Associated job"
//                               className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition shadow-sm"
//                             >
//                               <FileText className="w-4 h-4 text-gray-700 dark:text-gray-200" />
//                             </button>
//                           </div>
//                         </td>
//                       </tr>
//                     );
//                   })}
//               </tbody>
//             </table>
//           </div>

//           {totalPages > 0 && (
//             <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
//               <div className="text-sm text-gray-700 dark:text-gray-300">
//                 Showing{" "}
//                 {pageData.length === 0
//                   ? "0"
//                   : `${(currentPage - 1) * PAGE_SIZE + 1} to ${Math.min(
//                       currentPage * PAGE_SIZE,
//                       filteredSchedules.length
//                     )}`}{" "}
//                 of {filteredSchedules.length} entries
//               </div>

//               <div className="mt-3 sm:mt-0 flex items-center gap-1">
//                 <button
//                   onClick={() =>
//                     setCurrentPage((p) => Math.max(1, p - 1))
//                   }
//                   disabled={currentPage === 1}
//                   className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//                   aria-label="Previous page"
//                 >
//                   ‹
//                 </button>

//                 <div className="flex items-center gap-1">
//                   {Array.from({ length: totalPages }, (_, i) => i + 1)
//                     .slice(0, 20)
//                     .map((page) => (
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
//                     ))}
//                 </div>

//                 <button
//                   onClick={() =>
//                     setCurrentPage((p) =>
//                       Math.min(totalPages, p + 1)
//                     )
//                   }
//                   disabled={currentPage === totalPages}
//                   className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
//                   aria-label="Next page"
//                 >
//                   ›
//                 </button>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Feedback modal */}
//       {feedbackModalOpen && selectedSchedule && (
//         <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm">
//           <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 max-w-5xl w-full mx-4 flex flex-col overflow-hidden">
//             <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
//               <div>
//                 <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
//                   Feedback for {selectedSchedule.candidateName}
//                 </h2>
//                 <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
//                   {selectedSchedule.jobTitle} • {selectedSchedule.level}
//                 </p>
//               </div>
//               <button
//                 onClick={closeFeedbackModal}
//                 className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
//                 title="Close"
//                 aria-label="Close feedback modal"
//               >
//                 <X className="w-4 h-4 text-gray-500" />
//               </button>
//             </div>

//             <div className="px-5 py-4 space-y-6 max-h-[70vh] overflow-y-auto">
//               <div>
//                 <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3">
//                   Scores (1 – 5 scale)
//                 </p>
//                 <div className="space-y-3">
//                   <ScorePills
//                     label="Technical"
//                     value={technicalScore}
//                     onChange={setTechnicalScore}
//                   />
//                   <ScorePills
//                     label="Communication"
//                     value={communicationScore}
//                     onChange={setCommunicationScore}
//                   />
//                   <ScorePills
//                     label="Problem solving"
//                     value={problemSolvingScore}
//                     onChange={setProblemSolvingScore}
//                   />
//                   <ScorePills
//                     label="Domain knowledge"
//                     value={domainKnowledgeScore}
//                     onChange={setDomainKnowledgeScore}
//                   />
//                   <ScorePills
//                     label="Team fit"
//                     value={teamFitScore}
//                     onChange={setTeamFitScore}
//                   />
//                   <ScorePills
//                     label="Attitude"
//                     value={attitudeScore}
//                     onChange={setAttitudeScore}
//                   />
//                   <ScorePills
//                     label="Final rating"
//                     value={finalRating}
//                     onChange={setFinalRating}
//                   />
//                 </div>
//               </div>

//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
//                     Strengths
//                   </label>
//                   <textarea
//                     value={strengths}
//                     onChange={(e) => setStrengths(e.target.value)}
//                     rows={3}
//                     className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
//                     placeholder="Key strengths of the candidate..."
//                   />
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
//                     Weaknesses
//                   </label>
//                   <textarea
//                     value={weaknesses}
//                     onChange={(e) => setWeaknesses(e.target.value)}
//                     rows={3}
//                     className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
//                     placeholder="Areas of improvement..."
//                   />
//                 </div>
//               </div>

//               <div>
//                 <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
//                   Detailed feedback / notes
//                 </label>
//                 <textarea
//                   value={feedbackText}
//                   onChange={(e) => setFeedbackText(e.target.value)}
//                   rows={4}
//                   className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
//                   placeholder="Summarize the discussion, strengths, concerns, and next steps..."
//                 />
//               </div>

//               <div>
//                 <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
//                   Result
//                 </label>
//                 <select
//                   value={result}
//                   onChange={(e) =>
//                     setResult(e.target.value as FeedbackResult)
//                   }
//                   className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
//                 >
//                   <option value="selected">SELECTED</option>
//                   <option value="reject">REJECTED</option>
//                   <option value="hold">ON HOLD</option>
//                 </select>
//               </div>

//               <p className="text-[11px] text-gray-500 dark:text-gray-400">
//                 After saving, this interview will be marked{" "}
//                 <span className="font-semibold text-green-600 dark:text-green-400">
//                   Completed
//                 </span>
//                 .
//               </p>
//             </div>

//             <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
//               <button
//                 onClick={closeFeedbackModal}
//                 disabled={feedbackSaving}
//                 className="px-3 py-1.5 text-xs rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60"
//               >
//                 Cancel
//               </button>
//               <button
//                 onClick={handleSaveFeedback}
//                 disabled={feedbackSaving}
//                 className="px-4 py-1.5 text-xs rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-1 disabled:opacity-60"
//               >
//                 <CheckCircle2 className="w-3.5 h-3.5" />
//                 {feedbackSaving ? "Saving..." : "Save & mark completed"}
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Associated Job View Modal (opened by FileText icon) */}
//       {jobViewOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div className="absolute inset-0 bg-black/40" onClick={closeJobView} />
//           <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">
//             <div className="flex items-center justify-between px-6 py-5 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
//               <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
//                 {jobLoading
//                   ? "Loading job..."
//                   : jobViewRaw?.title
//                   ? `Associated Job — ${jobViewRaw.title}`
//                   : "Associated Job"}
//               </h3>
//               <button
//                 onClick={closeJobView}
//                 className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
//               >
//                 <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//               </button>
//             </div>

//             <div className="p-6 overflow-y-auto max-h-[70vh]">
//               {jobLoading ? (
//                 <div className="flex flex-col items-center gap-3 py-12">
//                   <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
//                   <div className="text-sm text-gray-600 dark:text-gray-300">
//                     Fetching associated job...
//                   </div>
//                 </div>
//               ) : jobError ? (
//                 <div className="p-6 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-100 dark:border-red-800 text-red-700 dark:text-red-300">
//                   {jobError}
//                 </div>
//               ) : jobViewRaw && jobViewRaw.notFound ? (
//                 <div className="p-6 text-sm text-gray-700 dark:text-gray-200">
//                   Could not find associated job for this applicant.
//                 </div>
//               ) : jobViewRaw ? (
//                 <>
//                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                     <div>
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Job Title
//                       </label>
//                       <input
//                         value={jobViewRaw.title ?? ""}
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Vacancies
//                       </label>
//                       <input
//                         value={jobViewRaw.openings ?? "-"}
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Department
//                       </label>
//                       <input
//                         value={jobViewRaw.department ?? ""}
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Location
//                       </label>
//                       <input
//                         value={jobViewRaw.location ?? ""}
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Employment type
//                       </label>
//                       <input
//                         value={
//                           jobViewRaw.employment_type ??
//                           jobViewRaw.employmentType ??
//                           ""
//                         }
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div>
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Experience required
//                       </label>
//                       <input
//                         value={
//                           jobViewRaw.experience_required ??
//                           jobViewRaw.experienceRequired ??
//                           ""
//                         }
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div className="sm:col-span-2">
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Key Skills
//                       </label>
//                       <input
//                         value={
//                           jobViewRaw.key_skills ??
//                           jobViewRaw.keySkills ??
//                           ""
//                         }
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div className="sm:col-span-2">
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Additional Skills
//                       </label>
//                       <input
//                         value={
//                           jobViewRaw.additional_skills ??
//                           jobViewRaw.additionalSkills ??
//                           ""
//                         }
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div className="sm:col-span-2">
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Posted date
//                       </label>
//                       <input
//                         value={formatDate(
//                           jobViewRaw.posted_date ?? jobViewRaw.postedDate
//                         )}
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>

//                     <div className="sm:col-span-2">
//                       <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                         Closing date
//                       </label>
//                       <input
//                         value={formatDate(
//                           jobViewRaw.closing_date ?? jobViewRaw.closingDate
//                         )}
//                         readOnly
//                         disabled
//                         className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
//                       />
//                     </div>
//                   </div>

//                   <div className="mt-6">
//                     <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
//                       Job Description
//                     </label>
//                     <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
//                       {jobViewRaw.jd ??
//                         jobViewRaw.description ??
//                         "No job description available."}
//                     </div>
//                   </div>
//                 </>
//               ) : (
//                 <div className="py-6 text-sm text-gray-700 dark:text-gray-200">
//                   No job data to display.
//                 </div>
//               )}
//             </div>

//             <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 flex justify-end">
//               <button
//                 onClick={closeJobView}
//                 className="px-4 py-2 rounded-md border bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Resume PDF Modal (single definition, no API raw text) */}
//       {resumeModalOpen && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
//           <div
//             className="absolute inset-0 bg-black/40"
//             onClick={closeResumeModal}
//           />
//           <div className="relative w-full max-w-5xl bg-white dark:bg-gray-900 rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700 flex flex-col max-h-[90vh]">
//             {/* Header */}
//             <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
//               <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
//                 Candidate Resume
//               </h3>
//               <button
//                 onClick={closeResumeModal}
//                 className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
//               >
//                 <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
//               </button>
//             </div>

//             {/* Content */}
//             <div className="flex-1 flex">
//               {resumeLoading ? (
//                 <div className="h-full w-full flex flex-col items-center justify-center gap-3">
//                   <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
//                   <div className="text-sm text-gray-600 dark:text-gray-300">
//                     Loading resume...
//                   </div>
//                 </div>
//               ) : resumeError ? (
//                 <div className="p-6 text-sm text-red-600 dark:text-red-400 w-full">
//                   {resumeError}
//                 </div>
//               ) : resumeUrl ? (
//                 <iframe
//                   src={resumeUrl}
//                   title="Candidate Resume"
//                   className="w-full h-[75vh]"
//                 />
//               ) : (
//                 <div className="p-6 text-sm text-gray-700 dark:text-gray-200 w-full">
//                   No resume to display.
//                 </div>
//               )}
//             </div>

//             <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 flex justify-end bg-white dark:bg-gray-800">
//               <button
//                 onClick={closeResumeModal}
//                 className="px-4 py-2 rounded-md border bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
//               >
//                 Close
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// // ScorePills component
// const ScorePills: React.FC<{
//   label: string;
//   value: string;
//   onChange: (v: string) => void;
// }> = ({ label, value, onChange }) => {
//   const options = ["1", "2", "3", "4", "5"];
//   return (
//     <div className="flex flex-col gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40">
//       <div className="flex items-center justify-between gap-4">
//         <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
//           {label}
//         </span>
//         <div className="flex items-center gap-2">
//           {options.map((opt) => (
//             <button
//               key={opt}
//               type="button"
//               onClick={() => onChange(value === opt ? "" : opt)}
//               className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-semibold border transition-colors
//               ${
//                 value === opt
//                   ? "bg-purple-600 border-purple-600 text-white shadow-sm"
//                   : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
//               }`}
//             >
//               {opt}
//             </button>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// };
// src/pages/Schedules.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  Clock,
  Search,
  X,
  Filter,
  MessageSquare,
  Eye,
  FileText,
  RefreshCw,
} from "lucide-react";
import Swal from "sweetalert2";

type InterviewLevel = "L1" | "L2" | "L3" | string;
type InterviewStatus = "upcoming" | "completed" | "cancelled" | string;
type FeedbackResult = "selected" | "reject" | "hold";

interface Schedule {
  id: number;
  jobTitle: string;
  candidateName: string;
  level: InterviewLevel;
  scheduledStart: string; // ISO
  scheduledEnd: string; // ISO
  status: InterviewStatus;
  assigneeId?: string;
  feedback?: string;
  strengths?: string;
  weaknesses?: string;
  technicalScore?: number | string;
  communicationScore?: number | string;
  problemSolvingScore?: number | string;
  domainKnowledgeScore?: number | string;
  teamFitScore?: number | string;
  attitudeScore?: number | string;
  finalRating?: number | string;
  result?: FeedbackResult | string;
  __raw?: any;
}

// Job API response shapes (partial)
interface JobItem {
  job_id?: number;
  title?: string;
  department?: string;
  location?: string;
  employment_type?: string;
  experience_required?: string;
  salary_range?: string;
  jd?: string; // description
  key_skills?: string;
  additional_skills?: string;
  openings?: number;
  posted_date?: string | null;
  closing_date?: string | null;
  status?: string;
}

// ---- UI helpers ----
const TIMEZONE = "Asia/Kolkata";

const formatDate = (iso: string | undefined | null) => {
  try {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: TIMEZONE,
    });
  } catch {
    return "";
  }
};

/**
 * formatTimeRange: Always formats times using TIMEZONE (Asia/Kolkata).
 * If start and end are same clock time in that timezone, returns single time.
 */
const formatTimeRange = (startIso: string, endIso: string) => {
  try {
    const start = new Date(startIso);
    const end = new Date(endIso);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) return "";

    const fmtOptions: Intl.DateTimeFormatOptions = {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
      timeZone: TIMEZONE,
    };

    const formatter = new Intl.DateTimeFormat("en-IN", fmtOptions);

    const partsStart = formatter.formatToParts(start).reduce(
      (acc: any, part) => {
        if (part.type === "hour") acc.hour = part.value;
        if (part.type === "minute") acc.minute = part.value;
        if (part.type === "dayPeriod") acc.dayPeriod = part.value;
        return acc;
      },
      { hour: "", minute: "", dayPeriod: "" }
    );

    const partsEnd = formatter.formatToParts(end).reduce(
      (acc: any, part) => {
        if (part.type === "hour") acc.hour = part.value;
        if (part.type === "minute") acc.minute = part.value;
        if (part.type === "dayPeriod") acc.dayPeriod = part.value;
        return acc;
      },
      { hour: "", minute: "", dayPeriod: "" }
    );

    const startKey = `${partsStart.hour}:${partsStart.minute} ${partsStart.dayPeriod}`;
    const endKey = `${partsEnd.hour}:${partsEnd.minute} ${partsEnd.dayPeriod}`;

    const startStr = formatter.format(start);
    const endStr = formatter.format(end);

    if (startKey === endKey) return startStr;
    return `${startStr} - ${endStr}`;
  } catch {
    return "";
  }
};

const statusBadgeClass = (status: InterviewStatus) => {
  switch (String(status).toLowerCase()) {
    case "upcoming":
      return "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300";
    case "completed":
      return "bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-300";
    case "cancelled":
      return "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300";
    default:
      return "bg-gray-50 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300";
  }
};

const levelBadgeClass = (level: InterviewLevel) => {
  switch (String(level).toUpperCase()) {
    case "L1":
      return "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300";
    case "L2":
      return "bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300";
    case "L3":
      return "bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300";
    default:
      return "bg-gray-50 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300";
  }
};

const resultBadgeClass = (result?: string) => {
  switch (String(result || "").toLowerCase()) {
    case "selected":
      return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-200";
    case "reject":
    case "rejected":
      return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-200";
    case "hold":
    case "onhold":
    case "on-hold":
      return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-200";
    default:
      return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
  }
};

const parseScore = (value: string) => {
  const num = Number(value);
  if (!value || isNaN(num)) return null;
  return Math.max(1, Math.min(5, num));
};

const addDurationToIso = (isoDate: string, duration: string) => {
  try {
    const base = new Date(isoDate);
    if (isNaN(base.getTime())) return isoDate;
    const [h = "0", m = "0", s = "0"] = (duration || "0:0:0").split(":");
    base.setHours(base.getHours() + Number(h));
    base.setMinutes(base.getMinutes() + Number(m));
    base.setSeconds(base.getSeconds() + Number(s));
    return base.toISOString();
  } catch {
    return isoDate;
  }
};

/**
 * Helper: can interviewer give feedback now?
 * Requirement: feedback button should be enabled ONLY AFTER the scheduled
 * date & time is passed.
 */
const canGiveFeedbackForSchedule = (s: Schedule) => {
  try {
    const interviewTime = new Date(s.scheduledStart);
    if (isNaN(interviewTime.getTime())) return true; // if bad date, don't block
    const now = new Date();
    return now.getTime() >= interviewTime.getTime();
  } catch {
    return true;
  }
};

const PAGE_SIZE = 10;
const API_HOST = "https://smarthire-api.azurewebsites.net";

export default function Schedules() {
  const stored = useMemo(() => {
    try {
      const raw = localStorage.getItem("userData");
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }, []);

  const username =
    stored?.username ?? stored?.UserName ?? stored?.name ?? null;
  const token = stored?.Token ?? stored?.token ?? null;

  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [statusFilter, setStatusFilter] =
    useState<"all" | InterviewStatus>("upcoming");
  const [search, setSearch] = useState("");

  // feedback modal state
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const [selectedSchedule, setSelectedSchedule] = useState<Schedule | null>(
    null
  );
  const [feedbackText, setFeedbackText] = useState("");
  const [strengths, setStrengths] = useState("");
  const [weaknesses, setWeaknesses] = useState("");
  const [result, setResult] = useState<FeedbackResult>("selected");
  const [technicalScore, setTechnicalScore] = useState("");
  const [communicationScore, setCommunicationScore] = useState("");
  const [problemSolvingScore, setProblemSolvingScore] = useState("");
  const [domainKnowledgeScore, setDomainKnowledgeScore] = useState("");
  const [teamFitScore, setTeamFitScore] = useState("");
  const [attitudeScore, setAttitudeScore] = useState("");
  const [finalRating, setFinalRating] = useState("");

  // job view modal
  const [jobViewOpen, setJobViewOpen] = useState(false);
  const [jobViewRaw, setJobViewRaw] = useState<any | null>(null);
  const [jobLoading, setJobLoading] = useState(false);
  const [jobError, setJobError] = useState<string | null>(null);

  // resume modal state
  const [resumeModalOpen, setResumeModalOpen] = useState(false);
  const [resumeUrl, setResumeUrl] = useState<string | null>(null);
  const [resumeLoading, setResumeLoading] = useState(false);
  const [resumeError, setResumeError] = useState<string | null>(null);

  // pagination
  const [currentPage, setCurrentPage] = useState(1);

  // network / ui state
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // saving state for feedback submit
  const [feedbackSaving, setFeedbackSaving] = useState(false);

  const mapBackendItemToSchedule = (item: any): Schedule => {
    const scheduledStart =
      item.scheduled_date ||
      item.scheduled_start ||
      item.start_time ||
      item.created_at;

    const scheduledEnd = item.duration_time
      ? addDurationToIso(scheduledStart, item.duration_time)
      : item.scheduled_end || item.scheduled_to || scheduledStart;

    let level: InterviewLevel = "L1";
    if (item.round_number) {
      const r = String(item.round_number).toUpperCase();
      if (r.startsWith("L")) level = r;
      else if (r === "1") level = "L1";
      else if (r === "2") level = "L2";
      else if (r === "3") level = "L3";
      else level = r;
    } else if (item.round_type) {
      level = String(item.round_type).toUpperCase();
    }

    const rawStatus = (item.schedule_status || item.status || "").toLowerCase();
    let status: InterviewStatus = "upcoming";
    if (
      rawStatus.includes("sched") ||
      rawStatus === "scheduled" ||
      rawStatus === "upcoming"
    )
      status = "upcoming";
    else if (rawStatus.includes("complete")) status = "completed";
    else if (rawStatus.includes("cancel")) status = "cancelled";
    else status = (rawStatus as InterviewStatus) || "upcoming";

    const jobTitle =
      item.application?.job?.title ||
      item.application?.job_title ||
      item.job_title ||
      item.application?.job?.name ||
      "Unknown role";

    const candidateName =
      item.application?.applicant_firstname ||
      item.application?.applicant?.first_name ||
      item.application?.applicant?.full_name ||
      item.application?.applicant_name ||
      (item.application?.applicant_id
        ? `Applicant ${item.application.applicant_id}`
        : "—");

    const schedule: Schedule = {
      id: Number(item.schedule_id ?? item.id ?? Date.now()),
      jobTitle,
      candidateName,
      level,
      scheduledStart,
      scheduledEnd,
      status,
      assigneeId:
        Array.isArray(item.interviewer_ids) && item.interviewer_ids.length > 0
          ? String(item.interviewer_ids[0])
          : item.manager_id
          ? String(item.manager_id)
          : undefined,
      feedback: item.feedback ?? item.notes ?? undefined,
      strengths: item.strengths ?? undefined,
      weaknesses: item.weaknesses ?? undefined,
      technicalScore: item.technicalScore ?? item.technical_score ?? undefined,
      communicationScore:
        item.communicationScore ?? item.communication_score ?? undefined,
      problemSolvingScore:
        item.problemSolvingScore ?? item.problem_solving_score ?? undefined,
      domainKnowledgeScore:
        item.domainKnowledgeScore ?? item.domain_knowledge_score ?? undefined,
      teamFitScore: item.teamFitScore ?? item.team_fit_score ?? undefined,
      attitudeScore: item.attitudeScore ?? item.attitude_score ?? undefined,
      finalRating: item.finalRating ?? item.final_rating ?? undefined,
      result: (item.result ?? item.final_result ?? undefined) as
        | FeedbackResult
        | undefined,
      __raw: item,
    };
    return schedule;
  };

  const fetchPerformanceBySchedule = async (scheduleId: number) => {
    if (!scheduleId) return null;
    try {
      const resp = await fetch(
        `${API_HOST}/api/v1/meetings/performances/by-schedule/${scheduleId}`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );
      if (!resp.ok) {
        console.error("Performance API error:", resp.status);
        return null;
      }
      const json = await resp.json();
      const arr = json?.data ?? [];
      if (!Array.isArray(arr) || arr.length === 0) return null;
      return arr[0];
    } catch (err) {
      console.warn("fetchPerformanceBySchedule failed for", scheduleId, err);
      return null;
    }
  };

  const fetchSchedules = async () => {
    if (!username) {
      setError("No username detected — please sign in.");
      setSchedules([]);
      return;
    }

    setLoading(true);
    setError(null);

    const url = `${API_HOST}/api/v1/meetings/schedules/by-user?username=${encodeURIComponent(
      username
    )}`;
    try {
      const resp = await fetch(url, {
        method: "GET",
        headers: {
          accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!resp.ok) {
        const text = await resp.text();
        console.error("Schedules API error:", resp.status, text);
        throw new Error("Failed to fetch schedules");
      }

      const data = await resp.json();
      const items = Array.isArray(data) ? data : data.data ?? [];
      const mapped = items.map(mapBackendItemToSchedule);

      const merged = await Promise.all(
        mapped.map(async (s) => {
          try {
            const perf = await fetchPerformanceBySchedule(s.id);
            if (perf) {
              return {
                ...s,
                status: "completed",
                feedback: perf.feedback ?? s.feedback,
                strengths: perf.strengths ?? s.strengths,
                weaknesses: perf.weaknesses ?? s.weaknesses,
                technicalScore:
                  perf.technical_score !== undefined
                    ? perf.technical_score
                    : s.technicalScore,
                communicationScore:
                  perf.communication_score !== undefined
                    ? perf.communication_score
                    : s.communicationScore,
                problemSolvingScore:
                  perf.problem_solving_score !== undefined
                    ? perf.problem_solving_score
                    : s.problemSolvingScore,
                domainKnowledgeScore:
                  perf.domain_knowledge_score !== undefined
                    ? perf.domain_knowledge_score
                    : s.domainKnowledgeScore,
                teamFitScore:
                  perf.team_fit_score !== undefined
                    ? perf.team_fit_score
                    : s.teamFitScore,
                attitudeScore:
                  perf.attitude_score !== undefined
                    ? perf.attitude_score
                    : s.attitudeScore,
                finalRating:
                  perf.final_rating !== undefined
                    ? perf.final_rating
                    : s.finalRating,
                result: perf.result ?? s.result,
              } as Schedule;
            }
            return s;
          } catch {
            return s;
          }
        })
      );

      setSchedules(merged);
      setCurrentPage(1);
    } catch (err) {
      console.error("fetchSchedules error:", err);
      setError("Unable to load schedules.");
      setSchedules([]);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Unable to load schedules. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (username) fetchSchedules();
    else setError("No username detected — please sign in.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [username]);

  const mySchedules = useMemo(() => schedules, [schedules]);

  const filteredSchedules = useMemo(() => {
    let list = mySchedules;

    if (statusFilter !== "all") {
      list = list.filter((s) => s.status === statusFilter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (s) =>
          String(s.candidateName || "").toLowerCase().includes(q) ||
          String(s.jobTitle || "").toLowerCase().includes(q)
      );
    }

    return [...list].sort(
      (a, b) =>
        new Date(a.scheduledStart).getTime() -
        new Date(b.scheduledStart).getTime()
    );
  }, [mySchedules, statusFilter, search]);

  const upcomingCount = mySchedules.filter((s) => s.status === "upcoming")
    .length;
  const completedCount = mySchedules.filter((s) => s.status === "completed")
    .length;

  const totalPages = Math.max(1, Math.ceil(filteredSchedules.length / PAGE_SIZE));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const pageData = filteredSchedules.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const normalizeIncomingResult = (raw?: any): FeedbackResult => {
    if (!raw) return "selected";
    const r = String(raw).toLowerCase();
    if (r === "selected") return "selected";
    if (r === "reject" || r === "rejected") return "reject";
    if (r === "hold" || r === "onhold" || r === "on-hold" || r === "on hold")
      return "hold";
    return "selected";
  };

  // OPEN FEEDBACK MODAL – also pull latest performance via API
  const openFeedbackModal = async (schedule: Schedule) => {
    // 1) Prefill from schedule (if already merged with performance)
    setSelectedSchedule(schedule);
    setFeedbackText(String(schedule.feedback ?? ""));
    setStrengths(String(schedule.strengths ?? ""));
    setWeaknesses(String(schedule.weaknesses ?? ""));
    setResult(normalizeIncomingResult(schedule.result));

    setTechnicalScore(
      schedule.technicalScore !== undefined ? String(schedule.technicalScore) : ""
    );
    setCommunicationScore(
      schedule.communicationScore !== undefined
        ? String(schedule.communicationScore)
        : ""
    );
    setProblemSolvingScore(
      schedule.problemSolvingScore !== undefined
        ? String(schedule.problemSolvingScore)
        : ""
    );
    setDomainKnowledgeScore(
      schedule.domainKnowledgeScore !== undefined
        ? String(schedule.domainKnowledgeScore)
        : ""
    );
    setTeamFitScore(
      schedule.teamFitScore !== undefined ? String(schedule.teamFitScore) : ""
    );
    setAttitudeScore(
      schedule.attitudeScore !== undefined ? String(schedule.attitudeScore) : ""
    );
    setFinalRating(
      schedule.finalRating !== undefined ? String(schedule.finalRating) : ""
    );

    // 2) Open modal immediately
    setFeedbackModalOpen(true);

    // 3) Then try to load latest from performance view endpoint
    try {
      const perf = await fetchPerformanceBySchedule(schedule.id);
      if (!perf) return;

      setFeedbackText(String(perf.feedback ?? ""));
      setStrengths(String(perf.strengths ?? ""));
      setWeaknesses(String(perf.weaknesses ?? ""));
      setResult(normalizeIncomingResult(perf.result ?? schedule.result));

      setTechnicalScore(
        perf.technical_score !== undefined
          ? String(perf.technical_score)
          : schedule.technicalScore !== undefined
          ? String(schedule.technicalScore)
          : ""
      );
      setCommunicationScore(
        perf.communication_score !== undefined
          ? String(perf.communication_score)
          : schedule.communicationScore !== undefined
          ? String(schedule.communicationScore)
          : ""
      );
      setProblemSolvingScore(
        perf.problem_solving_score !== undefined
          ? String(perf.problem_solving_score)
          : schedule.problemSolvingScore !== undefined
          ? String(schedule.problemSolvingScore)
          : ""
      );
      setDomainKnowledgeScore(
        perf.domain_knowledge_score !== undefined
          ? String(perf.domain_knowledge_score)
          : schedule.domainKnowledgeScore !== undefined
          ? String(schedule.domainKnowledgeScore)
          : ""
      );
      setTeamFitScore(
        perf.team_fit_score !== undefined
          ? String(perf.team_fit_score)
          : schedule.teamFitScore !== undefined
          ? String(schedule.teamFitScore)
          : ""
      );
      setAttitudeScore(
        perf.attitude_score !== undefined
          ? String(perf.attitude_score)
          : schedule.attitudeScore !== undefined
          ? String(schedule.attitudeScore)
          : ""
      );
      setFinalRating(
        perf.final_rating !== undefined
          ? String(perf.final_rating)
          : schedule.finalRating !== undefined
          ? String(schedule.finalRating)
          : ""
      );
    } catch (err) {
      console.error(
        "Failed to load existing performance for schedule",
        schedule.id,
        err
      );
      // Silent fail here; user can still input feedback manually
    }
  };

  const closeFeedbackModal = () => {
    setFeedbackModalOpen(false);
    setSelectedSchedule(null);
    setFeedbackText("");
    setStrengths("");
    setWeaknesses("");
    setResult("selected");
    setTechnicalScore("");
    setCommunicationScore("");
    setProblemSolvingScore("");
    setDomainKnowledgeScore("");
    setTeamFitScore("");
    setAttitudeScore("");
    setFinalRating("");
  };

  const handleSaveFeedback = async () => {
    if (!selectedSchedule) return;

    const technical = parseScore(technicalScore);
    const communication = parseScore(communicationScore);
    const problem = parseScore(problemSolvingScore);
    const domain = parseScore(domainKnowledgeScore);
    const teamFit = parseScore(teamFitScore);
    const attitude = parseScore(attitudeScore);

    setFeedbackSaving(true);

    try {
      const body = {
        schedule_id: selectedSchedule.id,
        interviewer_id: Number(selectedSchedule.assigneeId) || 1,
        technical_score: technical ?? 0,
        communication_score: communication ?? 0,
        problem_solving_score: problem ?? 0,
        domain_knowledge_score: domain ?? 0,
        team_fit_score: teamFit ?? 0,
        attitude_score: attitude ?? 0,
        strengths: strengths || "",
        weaknesses: weaknesses || "",
        feedback: feedbackText || "",
        result: result || "selected",
      };

      const resp = await fetch(`${API_HOST}/api/v1/meetings/feedback/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          accept: "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
      });

      if (!resp.ok) {
        const txt = await resp.text();
        console.error("Feedback API error:", resp.status, txt);
        throw new Error("Failed to submit feedback");
      }

      setSchedules((prev) =>
        prev.map((s) =>
          s.id === selectedSchedule.id
            ? {
                ...s,
                status: "completed",
                feedback: body.feedback,
                strengths: body.strengths,
                weaknesses: body.weaknesses,
                technicalScore: body.technical_score,
                communicationScore: body.communication_score,
                problemSolvingScore: body.problem_solving_score,
                domainKnowledgeScore: body.domain_knowledge_score,
                teamFitScore: body.team_fit_score,
                attitudeScore: body.attitude_score,
                finalRating: body.final_rating ?? s.finalRating,
                result: body.result,
              }
            : s
        )
      );

      await Swal.fire({
        icon: "success",
        title: "Feedback submitted!",
        text: "Feedback updated successfully.",
        confirmButtonColor: "#2563eb",
      });

      await fetchSchedules();
      closeFeedbackModal();
    } catch (err) {
      console.error("Feedback save failed:", err);
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Unable to save feedback. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setFeedbackSaving(false);
    }
  };

  const fetchAssociatedJob = async (
    schedule: Schedule
  ): Promise<JobItem | null> => {
    setJobLoading(true);
    setJobError(null);
    try {
      const resp = await fetch(`${API_HOST}/api/v1/hr/jobs/`, {
        method: "GET",
        headers: { accept: "application/json" },
      });
      if (!resp.ok) {
        const txt = await resp.text();
        console.error("Jobs API error:", resp.status, txt);
        throw new Error("Failed to fetch jobs");
      }
      const json = await resp.json();
      const arr: JobItem[] =
        json?.active_jobs && Array.isArray(json.active_jobs)
          ? json.active_jobs
          : Array.isArray(json)
          ? json
          : Array.isArray(json?.data)
          ? json.data
          : [];

      if (!Array.isArray(arr) || arr.length === 0) {
        setJobError("No jobs returned by API");
        return null;
      }

      const raw = schedule.__raw ?? {};
      const candidateApp = raw.application ?? raw;
      const possibleJobId =
        candidateApp?.job?.job_id ??
        candidateApp?.job_id ??
        raw?.job_id ??
        raw?.application?.job_id ??
        raw?.application?.job?.job_id;

      if (possibleJobId) {
        const found = arr.find((j) => Number(j.job_id) === Number(possibleJobId));
        if (found) return found;
      }

      const title = (
        candidateApp?.job?.title ||
        schedule.jobTitle ||
        ""
      )
        .toString()
        .trim()
        .toLowerCase();
      if (title) {
        const foundByTitle = arr.find(
          (j) => (j.title || "").toString().trim().toLowerCase() === title
        );
        if (foundByTitle) return foundByTitle;
      }

      if (title) {
        const partial = arr.find(
          (j) =>
            (j.title || "").toString().toLowerCase().includes(title) ||
            title.includes((j.title || "").toString().toLowerCase())
        );
        if (partial) return partial;
      }

      setJobError("Associated job not found");
      return null;
    } catch (err) {
      console.error("fetchAssociatedJob error:", err);
      setJobError("Unable to load job details.");
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Unable to load job details. Please try again.",
        confirmButtonColor: "#dc2626",
      });
      return null;
    } finally {
      setJobLoading(false);
    }
  };

  const openJobView = async (raw: any) => {
    setJobViewRaw(null);
    setJobViewOpen(true);
    setJobLoading(true);
    setJobError(null);

    const maybeSchedule: Schedule = mapBackendItemToSchedule(raw);
    try {
      const job = await fetchAssociatedJob(maybeSchedule);
      if (!job) {
        setJobViewRaw({ notFound: true, source: raw });
      } else {
        setJobViewRaw(job);
      }
    } catch (err) {
      console.error("openJobView error:", err);
      setJobViewRaw({ notFound: true, source: raw });
    } finally {
      setJobLoading(false);
    }
  };

  const closeJobView = () => {
    setJobViewOpen(false);
    setJobViewRaw(null);
    setJobError(null);
    setJobLoading(false);
  };

  const closeResumeModal = () => {
    setResumeModalOpen(false);
    setResumeUrl(null);
    setResumeError(null);
    setResumeLoading(false);
  };

  const openResume = async (raw: any) => {
    const appId =
      raw?.application?.applicant_id ??
      raw?.application?.applicantId ??
      raw?.application?.applicant?.id ??
      raw?.application?.applicant?.applicant_id ??
      raw?.applicant_id ??
      raw?.applicantId ??
      raw?.applicant?.id ??
      raw?.applicant?.applicant_id ??
      raw?.application_id ??
      raw?.application?.applicant_id;

    if (!appId) {
      await Swal.fire({
        icon: "error",
        title: "Resume not available",
        text: "Applicant ID not found for this schedule.",
        confirmButtonColor: "#dc2626",
      });
      return;
    }

    const applicantId = String(appId);

    setResumeModalOpen(true);
    setResumeLoading(true);
    setResumeUrl(null);
    setResumeError(null);

    try {
      const resp = await fetch(
        `${API_HOST}/api/v1/applicants/applicants/${applicantId}/resume`,
        {
          method: "GET",
          headers: {
            accept: "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        }
      );

      if (!resp.ok) {
        const txt = await resp.text();
        console.error("Resume API error:", resp.status, txt);
        throw new Error("Failed to fetch resume");
      }

      const json = await resp.json();
      const url = json?.resume_url;

      if (!url) {
        throw new Error("Resume URL not found in response");
      }

      setResumeUrl(url);
    } catch (err) {
      console.error("openResume error:", err);
      setResumeError("Unable to load resume.");
      await Swal.fire({
        icon: "error",
        title: "Error",
        text: "Unable to load resume. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setResumeLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] bg-gray-50 dark:bg-gray-900 px-6 py-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <CalendarClock className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              My Interview Schedule
            </h1>
          </div>

          {/* Summary chips */}
          <div className="flex items-center gap-3">
            <div className="px-3 py-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 text-xs">
              <div className="flex items-center gap-1 text-blue-700 dark:text-blue-300">
                <Clock className="w-3 h-3" />
                <span className="font-semibold">{upcomingCount}</span>
                <span className="ml-1">Upcoming</span>
              </div>
            </div>
            <div className="px-3 py-2 rounded-lg bg-green-50 dark:bg-green-900/20 text-xs">
              <div className="flex items-center gap-1 text-green-700 dark:text-green-300">
                <CheckCircle2 className="w-3 h-3" />
                <span className="font-semibold">{completedCount}</span>
                <span className="ml-1">Completed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top filter bar */}
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 dark:text-gray-300" />
                <input
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search by applicant name..."
                  className="w-full pl-9 pr-10 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
                />
                {search && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setCurrentPage(1);
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-600"
                    aria-label="Clear search"
                    title="Clear search"
                  >
                    <X className="w-4 h-4 text-gray-500 dark:text-gray-300" />
                  </button>
                )}
              </div>
            </div>

            {/* Status chips + Refresh */}
            <div className="flex items-center gap-3 ml-auto">
              <div className="flex items-center gap-2 text-xs">
                <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400 mr-1">
                  <Filter className="w-3 h-3" />
                  Status:
                </span>

                {(["upcoming", "completed", "all"] as const).map((key) => (
                  <button
                    key={key}
                    onClick={() => {
                      setStatusFilter(key);
                      setCurrentPage(1);
                    }}
                    className={`px-3 py-1 rounded-full border text-xs font-medium transition-colors ${
                      statusFilter === key
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {key === "all"
                      ? "All"
                      : key.charAt(0).toUpperCase() + key.slice(1)}
                  </button>
                ))}
              </div>

              <div>
                <button
                  onClick={fetchSchedules}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium disabled:opacity-70"
                  title="Refresh schedules"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <RefreshCw className="w-4 h-4" />
                  )}
                  Refresh
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Table card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl overflow-hidden border border-gray-200 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Job Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Candidate Name
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Level
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Time
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Result
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-bold text-gray-900 dark:text-gray-100 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
                {loading && (
                  <tr>
                    <td colSpan={7} className="px-6 py-10 text-center">
                      <div className="flex flex-col items-center gap-2">
                        <div className="animate-spin rounded-full h-8 w-8 border-3 border-blue-500 border-t-transparent" />
                        <div className="text-sm text-gray-600 dark:text-gray-300">
                          Loading schedules...
                        </div>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading && pageData.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-12 text-center text-gray-500 dark:text-gray-400"
                    >
                      No interviews found for the selected filters.
                    </td>
                  </tr>
                )}

                {!loading &&
                  pageData.map((s) => {
                    const feedbackAllowed = canGiveFeedbackForSchedule(s);

                    return (
                      <tr
                        key={s.id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                      >
                        <td className="px-6 py-4 text-sm font-medium text-gray-900 dark:text-white">
                          {s.jobTitle}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-600 dark:text-gray-300">
                          {s.candidateName}
                        </td>
                        <td className="px-6 py-4 text-sm">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${levelBadgeClass(
                              s.level
                            )}`}
                          >
                            {s.level}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                          {formatDate(s.scheduledStart)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-900 dark:text-gray-100 whitespace-nowrap">
                          {formatTimeRange(s.scheduledStart, s.scheduledEnd)}
                        </td>

                        {/* Result column */}
                        <td className="px-6 py-4 text-sm">
                          {s.result ? (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${resultBadgeClass(
                                s.result
                              )}`}
                            >
                              {String(s.result).toUpperCase()}
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200">
                              —
                            </span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="px-6 py-4 text-sm">
                          <div className="flex items-center gap-2">
                            {/* Feedback button – enabled only AFTER interview time */}
                            <button
                              onClick={() =>
                                feedbackAllowed && openFeedbackModal(s)
                              }
                              title={
                                feedbackAllowed
                                  ? s.status === "completed"
                                    ? "Edit feedback"
                                    : "Add feedback"
                                  : "Feedback can be added after the interview time"
                              }
                              aria-label={
                                feedbackAllowed
                                  ? s.status === "completed"
                                    ? "Edit feedback"
                                    : "Add feedback"
                                  : "Feedback disabled until interview time"
                              }
                              disabled={!feedbackAllowed}
                              className={`w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 transition shadow-sm ${
                                feedbackAllowed
                                  ? "hover:bg-gray-50 dark:hover:bg-gray-600"
                                  : "opacity-50 cursor-not-allowed"
                              }`}
                            >
                              <MessageSquare className="w-4 h-4 text-violet-600 dark:text-violet-300" />
                            </button>

                            {/* View CV */}
                            <button
                              onClick={() => openResume(s.__raw)}
                              title="View CV"
                              aria-label="View CV"
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 transition shadow-sm"
                            >
                              <Eye className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                            </button>

                            {/* Associated job */}
                            <button
                              onClick={() => openJobView(s.__raw)}
                              title="Associated job"
                              aria-label="Associated job"
                              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 transition shadow-sm"
                            >
                              <FileText className="w-4 h-4 text-gray-700 dark:text-gray-200" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>

          {totalPages > 0 && (
            <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
              <div className="text-sm text-gray-700 dark:text-gray-300">
                Showing{" "}
                {pageData.length === 0
                  ? "0"
                  : `${(currentPage - 1) * PAGE_SIZE + 1} to ${Math.min(
                      currentPage * PAGE_SIZE,
                      filteredSchedules.length
                    )}`}{" "}
                of {filteredSchedules.length} entries
              </div>

              <div className="mt-3 sm:mt-0 flex items-center gap-1">
                <button
                  onClick={() =>
                    setCurrentPage((p) => Math.max(1, p - 1))
                  }
                  disabled={currentPage === 1}
                  className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Previous page"
                >
                  ‹
                </button>

                <div className="flex items-center gap-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .slice(0, 20)
                    .map((page) => (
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
                    ))}
                </div>

                <button
                  onClick={() =>
                    setCurrentPage((p) =>
                      Math.min(totalPages, p + 1)
                    )
                  }
                  disabled={currentPage === totalPages}
                  className="p-2 rounded hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  aria-label="Next page"
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feedback modal */}
      {feedbackModalOpen && selectedSchedule && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 max-w-5xl w-full mx-4 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-700">
              <div>
                <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  Feedback for {selectedSchedule.candidateName}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  {selectedSchedule.jobTitle} • {selectedSchedule.level}
                </p>
              </div>
              <button
                onClick={closeFeedbackModal}
                className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                title="Close"
                aria-label="Close feedback modal"
              >
                <X className="w-4 h-4 text-gray-500" />
              </button>
            </div>

            <div className="px-5 py-4 space-y-6 max-h-[70vh] overflow-y-auto">
              <div>
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-3">
                  Scores (1 – 5 scale)
                </p>
                <div className="space-y-3">
                  <ScorePills
                    label="Technical"
                    value={technicalScore}
                    onChange={setTechnicalScore}
                  />
                  <ScorePills
                    label="Communication"
                    value={communicationScore}
                    onChange={setCommunicationScore}
                  />
                  <ScorePills
                    label="Problem solving"
                    value={problemSolvingScore}
                    onChange={setProblemSolvingScore}
                  />
                  <ScorePills
                    label="Domain knowledge"
                    value={domainKnowledgeScore}
                    onChange={setDomainKnowledgeScore}
                  />
                  <ScorePills
                    label="Team fit"
                    value={teamFitScore}
                    onChange={setTeamFitScore}
                  />
                  <ScorePills
                    label="Attitude"
                    value={attitudeScore}
                    onChange={setAttitudeScore}
                  />
                  <ScorePills
                    label="Final rating"
                    value={finalRating}
                    onChange={setFinalRating}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
                    Strengths
                  </label>
                  <textarea
                    value={strengths}
                    onChange={(e) => setStrengths(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
                    placeholder="Key strengths of the candidate..."
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
                    Weaknesses
                  </label>
                  <textarea
                    value={weaknesses}
                    onChange={(e) => setWeaknesses(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
                    placeholder="Areas of improvement..."
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
                  Detailed feedback / notes
                </label>
                <textarea
                  value={feedbackText}
                  onChange={(e) => setFeedbackText(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
                  placeholder="Summarize the discussion, strengths, concerns, and next steps..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2 text-gray-800 dark:text-gray-200">
                  Result
                </label>
                <select
                  value={result}
                  onChange={(e) =>
                    setResult(e.target.value as FeedbackResult)
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm text-gray-900 dark:text-gray-100"
                >
                  <option value="selected">SELECTED</option>
                  <option value="reject">REJECTED</option>
                  <option value="hold">ON HOLD</option>
                </select>
              </div>

              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                After saving, this interview will be marked{" "}
                <span className="font-semibold text-green-600 dark:text-green-400">
                  Completed
                </span>
                .
              </p>
            </div>

            <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
              <button
                onClick={closeFeedbackModal}
                disabled={feedbackSaving}
                className="px-3 py-1.5 text-xs rounded-md border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveFeedback}
                disabled={feedbackSaving}
                className="px-4 py-1.5 text-xs rounded-md bg-blue-600 hover:bg-blue-700 text-white font-medium flex items-center gap-1 disabled:opacity-60"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {feedbackSaving ? "Saving..." : "Save & mark completed"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Associated Job View Modal */}
      {jobViewOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={closeJobView} />
          <div className="relative w-full max-w-3xl bg-white dark:bg-[#1f2937] rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700">
            <div className="flex items-center justify-between px-6 py-5 bg-white dark:bg-[#111827] border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                {jobLoading
                  ? "Loading job..."
                  : jobViewRaw?.title
                  ? `Associated Job — ${jobViewRaw.title}`
                  : "Associated Job"}
              </h3>
              <button
                onClick={closeJobView}
                className="w-10 h-10 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {jobLoading ? (
                <div className="flex flex-col items-center gap-3 py-12">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    Fetching associated job...
                  </div>
                </div>
              ) : jobError ? (
                <div className="p-6 bg-red-50 dark:bg-red-900/20 rounded-md border border-red-100 dark:border-red-800 text-red-700 dark:text-red-300">
                  {jobError}
                </div>
              ) : jobViewRaw && jobViewRaw.notFound ? (
                <div className="p-6 text-sm text-gray-700 dark:text-gray-200">
                  Could not find associated job for this applicant.
                </div>
              ) : jobViewRaw ? (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Job Title
                      </label>
                      <input
                        value={jobViewRaw.title ?? ""}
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
                        value={jobViewRaw.openings ?? "-"}
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Department
                      </label>
                      <input
                        value={jobViewRaw.department ?? ""}
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Location
                      </label>
                      <input
                        value={jobViewRaw.location ?? ""}
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Employment type
                      </label>
                      <input
                        value={
                          jobViewRaw.employment_type ??
                          jobViewRaw.employmentType ??
                          ""
                        }
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Experience required
                      </label>
                      <input
                        value={
                          jobViewRaw.experience_required ??
                          jobViewRaw.experienceRequired ??
                          ""
                        }
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Key Skills
                      </label>
                      <input
                        value={
                          jobViewRaw.key_skills ??
                          jobViewRaw.keySkills ??
                          ""
                        }
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Additional Skills
                      </label>
                      <input
                        value={
                          jobViewRaw.additional_skills ??
                          jobViewRaw.additionalSkills ??
                          ""
                        }
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Posted date
                      </label>
                      <input
                        value={formatDate(
                          jobViewRaw.posted_date ?? jobViewRaw.postedDate
                        )}
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                        Closing date
                      </label>
                      <input
                        value={formatDate(
                          jobViewRaw.closing_date ?? jobViewRaw.closingDate
                        )}
                        readOnly
                        disabled
                        className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="mt-6">
                    <label className="block text-sm font-medium mb-1 text-gray-700 dark:text-gray-300">
                      Job Description
                    </label>
                    <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-md border border-gray-200 dark:border-gray-600 text-sm text-gray-900 dark:text-gray-100 whitespace-pre-wrap">
                      {jobViewRaw.jd ??
                        jobViewRaw.description ??
                        "No job description available."}
                    </div>
                  </div>
                </>
              ) : (
                <div className="py-6 text-sm text-gray-700 dark:text-gray-200">
                  No job data to display.
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 flex justify-end">
              <button
                onClick={closeJobView}
                className="px-4 py-2 rounded-md border bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Resume PDF Modal */}
      {resumeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeResumeModal}
          />
          <div className="relative w-full max-w-5xl bg-white dark:bg-gray-900 rounded-xl shadow-xl overflow-hidden border border-gray-300 dark:border-gray-700 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                Candidate Resume
              </h3>
              <button
                onClick={closeResumeModal}
                className="w-9 h-9 rounded-full inline-flex items-center justify-center hover:bg-gray-100 dark:hover:bg-gray-800 transition"
              >
                <X className="w-5 h-5 text-gray-700 dark:text-gray-200" />
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 flex">
              {resumeLoading ? (
                <div className="h-full w-full flex flex-col items-center justify-center gap-3">
                  <div className="animate-spin rounded-full h-10 w-10 border-4 border-blue-500 border-t-transparent" />
                  <div className="text-sm text-gray-600 dark:text-gray-300">
                    Loading resume...
                  </div>
                </div>
              ) : resumeError ? (
                <div className="p-6 text-sm text-red-600 dark:text-red-400 w-full">
                  {resumeError}
                </div>
              ) : resumeUrl ? (
                <iframe
                  src={resumeUrl}
                  title="Candidate Resume"
                  className="w-full h-[75vh]"
                />
              ) : (
                <div className="p-6 text-sm text-gray-700 dark:text-gray-200 w-full">
                  No resume to display.
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-gray-200 dark:border-gray-700 flex justify-end bg-white dark:bg-gray-800">
              <button
                onClick={closeResumeModal}
                className="px-4 py-2 rounded-md border bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-600"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ScorePills component
const ScorePills: React.FC<{
  label: string;
  value: string;
  onChange: (v: string) => void;
}> = ({ label, value, onChange }) => {
  const options = ["1", "2", "3", "4", "5"];
  return (
    <div className="flex flex-col gap-2 p-3 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/40">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-200">
          {label}
        </span>
        <div className="flex items-center gap-2">
          {options.map((opt) => (
            <button
              key={opt}
              type="button"
              onClick={() => onChange(value === opt ? "" : opt)}
              className={`w-8 h-8 flex items-center justify-center rounded-full text-xs font-semibold border transition-colors
              ${
                value === opt
                  ? "bg-purple-600 border-purple-600 text-white shadow-sm"
                  : "bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
