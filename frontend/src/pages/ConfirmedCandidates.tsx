// src/pages/ConfirmedCandidates.tsx

import React, { useEffect, useMemo, useRef, useState } from "react";
import ReactDOM from "react-dom";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  Calendar,
  XCircle,
  Loader2,
  Edit3,
  Trash2,
  FileText,
  Plus,
  ArrowLeft,
} from "lucide-react";

const API_BASE =
  import.meta.env.VITE_API_BASE || "https://smarthire-api.azurewebsites.net";
const CONFIRMED_URL = `${API_BASE}/api/v1/confirmed-candidates`;

type ConfirmedCandidate = {
  confirm_id: number;
  application_id: number;
  offer_date: string | null;
  offer_accepted_date: string | null;
  joining_date: string | null;
  actual_joining_date: string | null;
  joining_status: string | null;
  offer_letter_url: string | null;
  package_offered: number | null;
  designation_offered: string | null;
  department: string | null;
  reporting_manager_id: number | null;
  background_check_status: string | null;
  preboarding_tasks_completed: boolean | number | null;
  comments: string | null;
  created_at?: string | null;
  updated_at?: string | null;
  Name?: string | null;
};

type FormState = {
  application_id: string;
  offer_date: string;
  offer_accepted_date: string;
  joining_date: string;
  actual_joining_date: string;
  joining_status: string;
  offer_letter_url: string;
  package_offered: string;
  designation_offered: string;
  department: string;
  reporting_manager_id: string;
  background_check_status: string;
  preboarding_tasks_completed: boolean;
  comments: string;
};

/* ---------------- Helpers ---------------- */

const formatDate = (iso?: string | null) => {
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

const formatDateDisplay = (iso?: string | null) => {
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

const startOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
const endOfDay = (d: Date) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);

const formatBool = (v: boolean | number | null | undefined) => {
  if (v === null || v === undefined) return "-";
  return Boolean(v) ? "Yes" : "No";
};

const buildQueryString = (data: Record<string, any>): string => {
  const params = new URLSearchParams();
  Object.entries(data).forEach(([key, value]) => {
    if (
      value !== "" &&
      value !== null &&
      value !== undefined &&
      !(typeof value === "number" && Number.isNaN(value))
    ) {
      params.append(key, String(value));
    }
  });
  return params.toString();
};

function getStatusBadge(joiningStatusRaw: any): string {
  const value = (joiningStatusRaw || "").toString().toLowerCase();
  if (!value) {
    return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
  }
  if (value.includes("joined")) {
    return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
  }
  if (value.includes("no-show") || value.includes("not joined")) {
    return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
  }
  if (value.includes("offer") || value.includes("offered")) {
    return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200";
  }
  return "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200";
}

/* -------- Portal + FilterDropdown -------- */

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

  const sorted = useMemo(
    () => Array.from(new Set(options.filter(Boolean))).sort(),
    [options]
  );

  const getDefaultText = () => {
    if (label === "joining_status") return "All statuses";
    return `All ${label}s`;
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

/* ---------------- Main page ---------------- */

const emptyForm: FormState = {
  application_id: "",
  offer_date: "",
  offer_accepted_date: "",
  joining_date: "",
  actual_joining_date: "",
  joining_status: "",
  offer_letter_url: "",
  package_offered: "",
  designation_offered: "",
  department: "",
  reporting_manager_id: "",
  background_check_status: "",
  preboarding_tasks_completed: false,
  comments: "",
};

type Mode = "list" | "edit" | "create";

export default function ConfirmedCandidates() {
  const navigate = useNavigate();

  const [rows, setRows] = useState<ConfirmedCandidate[]>([]);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState({ joining_status: "" });
  const [joiningDateFilter, setJoiningDateFilter] = useState<string | "">("");

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const nativeDateRef = useRef<HTMLInputElement | null>(null);

  const [mode, setMode] = useState<Mode>("list");
  const [selected, setSelected] = useState<ConfirmedCandidate | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [saving, setSaving] = useState(false);

  const openDatePicker = () => {
    nativeDateRef.current?.showPicker?.();
    nativeDateRef.current?.focus();
    nativeDateRef.current?.click();
  };

  /* -------- API Calls -------- */

  async function fetchConfirmed() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${CONFIRMED_URL}/`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) {
        const txt = await res.text();
        throw new Error(txt || `HTTP ${res.status}`);
      }
      const data: ConfirmedCandidate[] = await res.json();
      setRows(data);
    } catch (err: any) {
      let msg = err instanceof Error ? err.message : String(err);
      if (msg === "Failed to fetch") {
        msg =
          "Could not reach the server. Please check the backend URL or your network.";
      }
      setError(msg);
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchConfirmed();
  }, []);

  const populateFormFromSelected = (c: ConfirmedCandidate) => {
    setForm({
      application_id: c.application_id?.toString() ?? "",
      offer_date: c.offer_date?.slice(0, 10) ?? "",
      offer_accepted_date: c.offer_accepted_date?.slice(0, 10) ?? "",
      joining_date: c.joining_date?.slice(0, 10) ?? "",
      actual_joining_date: c.actual_joining_date?.slice(0, 10) ?? "",
      joining_status: c.joining_status ?? "",
      offer_letter_url: c.offer_letter_url ?? "",
      package_offered: c.package_offered?.toString() ?? "",
      designation_offered: c.designation_offered ?? "",
      department: c.department ?? "",
      reporting_manager_id: c.reporting_manager_id?.toString() ?? "",
      background_check_status: c.background_check_status ?? "",
      preboarding_tasks_completed: Boolean(c.preboarding_tasks_completed),
      comments: c.comments ?? "",
    });
  };

  const clearSelection = () => {
    setSelected(null);
    setForm(emptyForm);
    setMode("list");
    setError(null);
  };

  const handleEditClick = (c: ConfirmedCandidate) => {
    setSelected(c);
    populateFormFromSelected(c);
    setMode("edit");
    setError(null);
    setSuccess(null);
  };

  const handleCreateClick = () => {
    setSelected(null);
    setForm(emptyForm);
    setMode("create");
    setError(null);
    setSuccess(null);
  };

  async function updateCandidate(confirmId: number) {
    const payload: Record<string, any> = {};

    if (form.offer_date) payload.offer_date = form.offer_date;
    if (form.offer_accepted_date)
      payload.offer_accepted_date = form.offer_accepted_date;
    if (form.joining_date) payload.joining_date = form.joining_date;
    if (form.actual_joining_date)
      payload.actual_joining_date = form.actual_joining_date;
    if (form.joining_status) payload.joining_status = form.joining_status;
    if (form.offer_letter_url) payload.offer_letter_url = form.offer_letter_url;
    if (form.package_offered)
      payload.package_offered = Number(form.package_offered);
    if (form.designation_offered)
      payload.designation_offered = form.designation_offered;
    if (form.department) payload.department = form.department;
    if (form.reporting_manager_id)
      payload.reporting_manager_id = Number(form.reporting_manager_id);
    if (form.background_check_status)
      payload.background_check_status = form.background_check_status;

    payload.preboarding_tasks_completed = form.preboarding_tasks_completed;
    if (form.comments) payload.comments = form.comments;

    const qs = buildQueryString(payload);

    // IMPORTANT: no credentials: "include" to avoid CORS * + credentials issue
    const res = await fetch(`${CONFIRMED_URL}/${confirmId}?${qs}`, {
      method: "PUT",
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      const msg = errBody?.detail || `Failed to update: ${res.status}`;
      throw new Error(msg);
    }

    const updated: ConfirmedCandidate = await res.json();
    setRows((prev) =>
      prev.map((c) =>
        c.confirm_id === confirmId
          ? { ...updated, Name: c.Name ?? selected?.Name }
          : c
      )
    );
    setSelected((prev) => ({ ...updated, Name: prev?.Name ?? undefined }));
  }

  async function createCandidate() {
    if (!form.application_id) {
      throw new Error("Application ID is required");
    }

    const payload: Record<string, any> = {
      application_id: Number(form.application_id),
      preboarding_tasks_completed: form.preboarding_tasks_completed,
    };

    if (form.offer_date) payload.offer_date = form.offer_date;
    if (form.offer_accepted_date)
      payload.offer_accepted_date = form.offer_accepted_date;
    if (form.joining_date) payload.joining_date = form.joining_date;
    if (form.actual_joining_date)
      payload.actual_joining_date = form.actual_joining_date;
    if (form.joining_status) payload.joining_status = form.joining_status;
    if (form.offer_letter_url) payload.offer_letter_url = form.offer_letter_url;
    if (form.package_offered)
      payload.package_offered = Number(form.package_offered);
    if (form.designation_offered)
      payload.designation_offered = form.designation_offered;
    if (form.department) payload.department = form.department;
    if (form.reporting_manager_id)
      payload.reporting_manager_id = Number(form.reporting_manager_id);
    if (form.background_check_status)
      payload.background_check_status = form.background_check_status;
    if (form.comments) payload.comments = form.comments;

    const qs = buildQueryString(payload);

    const res = await fetch(`${CONFIRMED_URL}/?${qs}`, {
      method: "POST",
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => null);
      const msg = errBody?.detail || `Failed to create: ${res.status}`;
      throw new Error(msg);
    }

    await fetchConfirmed();
  }

  async function deleteCandidate(confirmId: number) {
    const res = await fetch(`${CONFIRMED_URL}/${confirmId}`, {
      method: "DELETE",
    });

    if (!res.ok && res.status !== 204) {
      const errBody = await res.json().catch(() => null);
      const msg = errBody?.detail || `Failed to delete: ${res.status}`;
      throw new Error(msg);
    }

    setRows((prev) => prev.filter((c) => c.confirm_id !== confirmId));
    clearSelection();
    setSuccess("Candidate record deleted successfully.");
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      if (mode === "edit" && selected) {
        await updateCandidate(selected.confirm_id);
        await fetchConfirmed();
        setSuccess("Changes saved successfully.");
      } else if (mode === "create") {
        await createCandidate();
        setSuccess("Candidate created successfully.");
      }

      setMode("list");
      setSelected(null);
      setForm(emptyForm);
    } catch (err: any) {
      let msg = err?.message || "Save failed";
      if (msg === "Failed to fetch") {
        msg =
          "Could not reach the server while saving. Please check the backend URL or your network.";
      }
      setError(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteClick = async () => {
    if (!selected) return;
    if (!window.confirm("Are you sure you want to delete this record?")) return;
    try {
      await deleteCandidate(selected.confirm_id);
    } catch (err: any) {
      let msg = err?.message || "Delete failed";
      if (msg === "Failed to fetch") {
        msg =
          "Could not reach the server while deleting. Please check the backend URL or your network.";
      }
      setError(msg);
    }
  };

  /* ---- Generate Offer Letter handler ---- */

  const handleGenerateOfferLetter = (c: ConfirmedCandidate) => {
    navigate("/OfferLetterGenerate", {
      state: {
        confirmId: c.confirm_id,
        applicationId: c.application_id,
        designation_offered: c.designation_offered,
        department: c.department,
        joining_date: c.joining_date,
        package_offered: c.package_offered,
        offer_letter_url: c.offer_letter_url,
      },
    });
  };

  /* ---------------------- Filters & pagination ---------------------- */

  const uniqueJoiningStatuses = useMemo(
    () =>
      Array.from(
        new Set(
          rows.map((c) => (c.joining_status || "").toString()).filter(Boolean)
        )
      ),
    [rows]
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const date = joiningDateFilter ? startOfDay(new Date(joiningDateFilter)) : null;

    return rows.filter((c) => {
      if (
        filters.joining_status &&
        String(c.joining_status || "").toLowerCase() !==
          String(filters.joining_status || "").toLowerCase()
      ) {
        return false;
      }

      if (q) {
        const fields = [
          (c.application_id || "").toString(),
          (c.confirm_id || "").toString(),
          (c.department || "").toString(),
          (c.designation_offered || "").toString(),
          (c.joining_status || "").toString(),
          (c.background_check_status || "").toString(),
          (c.comments || "").toString(),
          (c.Name || "").toString(),
        ];
        if (!fields.some((f) => f.toLowerCase().includes(q))) return false;
      }

      if (date) {
        if (!c.joining_date) return false;
        const j = new Date(c.joining_date);
        if (j < date || j > endOfDay(date)) return false;
      }

      return true;
    });
  }, [rows, searchQuery, filters.joining_status, joiningDateFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, currentPage]);

  /* ---------------------- Edit/Create view ---------------------- */

  if (mode === "edit" || mode === "create") {
    const isEdit = mode === "edit";
    return (
      <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={clearSelection}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to list
            </button>
            {isEdit && selected && (
              <button
                type="button"
                onClick={handleDeleteClick}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs border border-red-500 text-red-600 rounded-md hover:bg-red-50 dark:hover:bg-red-900/40"
              >
                <Trash2 className="w-3 h-3" />
                Delete
              </button>
            )}
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-blue-200 dark:border-blue-800 p-5">
            <h2 className="text-xl font-semibold mb-1">
              {isEdit ? "Edit Confirmed Candidate" : "Create Confirmed Candidate"}
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
              {isEdit && selected
                ? `Confirm ID: ${selected.confirm_id} • Application ID: ${selected.application_id}`
                : "Fill the details to create a new confirmed candidate record."}
            </p>

            {success && (
              <div className="mb-4 rounded-md border border-green-500 bg-green-50 dark:bg-green-900/30 px-4 py-2 text-sm text-green-700 dark:text-green-200">
                {success}
              </div>
            )}
            {error && (
              <div className="mb-4 rounded-md border border-red-500 bg-red-50 dark:bg-red-900/30 px-4 py-2 text-sm text-red-700 dark:text-red-200">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              {/* <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Application ID
                </label>
                <input
                  type="number"
                  value={form.application_id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, application_id: e.target.value }))
                  }
                  disabled={isEdit}
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600 disabled:bg-gray-100 disabled:dark:bg-gray-700/60"
                  placeholder="Enter application ID"
                  required={!isEdit}
                />
              </div> */}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Offer Date
                  </label>
                  <input
                    type="date"
                    value={form.offer_date}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, offer_date: e.target.value }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Offer Accepted Date
                  </label>
                  <input
                    type="date"
                    value={form.offer_accepted_date}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        offer_accepted_date: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Joining Date
                  </label>
                  <input
                    type="date"
                    value={form.joining_date}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        joining_date: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>
                {/* <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Actual Joining Date
                  </label>
                  <input
                    type="date"
                    value={form.actual_joining_date}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        actual_joining_date: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div> */}

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Joining Status
                  </label>
                  <input
                    type="text"
                    value={form.joining_status}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        joining_status: e.target.value,
                      }))
                    }
                    placeholder="Offered / Joined / No-show..."
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Package Offered
                  </label>
                  <input
                    type="number"
                    value={form.package_offered}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        package_offered: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Designation Offered
                  </label>
                  <input
                    type="text"
                    value={form.designation_offered}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        designation_offered: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Department
                  </label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        department: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Offer Letter URL
                  </label>
                  <input
                    type="text"
                    value={form.offer_letter_url}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        offer_letter_url: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Reporting Manager ID
                  </label>
                  <input
                    type="number"
                    value={form.reporting_manager_id}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        reporting_manager_id: e.target.value,
                      }))
                    }
                    className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Background Check Status
                  </label>
                  <input
                    type="text"
                    value={form.background_check_status}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        background_check_status: e.target.value,
                      }))
                    }
                    placeholder="Pending / Clear / Failed"
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                  />
                </div>

                <div className="flex items-center gap-2 mt-5">
                  <input
                    id="preboarding_tasks_completed"
                    type="checkbox"
                    checked={form.preboarding_tasks_completed}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        preboarding_tasks_completed: e.target.checked,
                      }))
                    }
                    className="w-4 h-4"
                  />
                  <label
                    htmlFor="preboarding_tasks_completed"
                    className="text-xs text-gray-700 dark:text-gray-300"
                  >
                    Pre-boarding tasks completed
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Comments
                </label>
                <textarea
                  value={form.comments}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, comments: e.target.value }))
                  }
                  rows={3}
                  className="w-full border rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 border-gray-300 dark:border-gray-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={clearSelection}
                  className="px-4 py-2 text-sm border rounded-md hover:bg-gray-100 dark:hover:bg-gray-700"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving
                    ? isEdit
                      ? "Saving..."
                      : "Creating..."
                    : isEdit
                    ? "Save Changes"
                    : "Create Candidate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    );
  }

  /* ---------------------- List view ---------------------- */

  return (
    <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-semibold">Confirmed Candidates</h1>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
              View and manage candidates who have received offers
            </p>
          </div>

          <div className="flex gap-3 items-center">
            {/* <button
              onClick={handleCreateClick}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 text-white text-sm shadow-sm"
            >
              <Plus className="w-4 h-4" />
              Add Candidate
            </button> */}
            <button
              onClick={() => {
                setSuccess(null);
                fetchConfirmed();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm shadow-sm disabled:opacity-70"
              disabled={loading}
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-sm"
            >
              Back
            </button>
          </div>
        </div>

        {success && (
          <div className="mb-4 rounded-md border border-green-500 bg-green-50 dark:bg-green-900/30 px-4 py-2 text-sm text-green-700 dark:text-green-200">
            {success}
          </div>
        )}

        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm p-3 mb-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:flex-1 max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, designation, department, status..."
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

          <div className="flex items-center gap-3">
            <div className="w-44">
              <FilterDropdown
                label="joining_status"
                options={uniqueJoiningStatuses}
                value={filters.joining_status}
                onChange={(v) => {
                  setFilters((p) => ({ ...p, joining_status: v }));
                  setCurrentPage(1);
                }}
              />
            </div>

            <div className="flex items-center gap-2">
              <div
                onClick={openDatePicker}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 cursor-pointer min-w-[160px]"
                aria-hidden
              >
                <div className="text-xs text-gray-600 dark:text-gray-300 hidden sm:block">
                  Joining date
                </div>
                <div className="flex-1 text-sm text-gray-700 dark:text-gray-200">
                  {joiningDateFilter
                    ? formatDateDisplay(joiningDateFilter)
                    : "dd-mm-yyyy"}
                </div>
                <Calendar className="w-5 h-5 text-gray-400" />
              </div>

              <input
                ref={nativeDateRef}
                type="date"
                value={joiningDateFilter as string}
                onChange={(e) => {
                  setJoiningDateFilter(e.target.value || "");
                  setCurrentPage(1);
                }}
                className="sr-only"
                aria-hidden
              />

              {joiningDateFilter && (
                <button
                  onClick={() => {
                    setJoiningDateFilter("");
                    setCurrentPage(1);
                  }}
                  title="Clear date"
                  className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  <X className="w-4 h-4 text-gray-500" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700">
          <div className="overflow-x-auto">
            <table className="min-w-max divide-y divide-gray-300 dark:divide-gray-700">
              <thead className="bg-gray-50 dark:bg-gray-900">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Candidate
                  </th>
                  {/* <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Application ID
                  </th> */}
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Joining Date
                  </th>
                  {/* <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Actual Joining Date
                  </th> */}
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Joining Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Offer Letter URL
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Package Offered
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Designation Offered
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Background Check Status
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Pre-boarding Completed
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Comments
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Created At
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Offer Letter
                  </th>
                  <th className="px-4 py-3 text-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-300 dark:divide-gray-700">
                {loading && (
                  <tr>
                    <td
                      colSpan={20}
                      className="px-6 py-10 text-center text-sm text-gray-600 dark:text-gray-300"
                    >
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                        <span>Loading confirmed candidates...</span>
                      </div>
                    </td>
                  </tr>
                )}

                {!loading &&
                  pageItems.length > 0 &&
                  pageItems.map((c) => {
                    const badgeClasses = getStatusBadge(c.joining_status);
                    return (
                      <tr
                        key={c.confirm_id}
                        className="hover:bg-gray-50 dark:hover:bg-gray-900 transition"
                      >
                        <td className="px-4 py-3 text-xs text-gray-900 dark:text-white whitespace-nowrap">
                          {c.Name || "-"}
                        </td>
                        {/* <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {c.application_id}
                        </td> */}
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {formatDate(c.joining_date)}
                        </td>
                        {/* <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {formatDate(c.actual_joining_date)}
                        </td> */}
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-medium ${badgeClasses}`}
                          >
                            {c.joining_status || "Not updated"}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs max-w-xs truncate">
                          {c.offer_letter_url || "-"}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {c.package_offered ?? "-"}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {c.designation_offered || "-"}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {c.background_check_status || "-"}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {formatBool(c.preboarding_tasks_completed)}
                        </td>
                        <td className="px-4 py-3 text-xs max-w-xs truncate">
                          {c.comments || "-"}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap">
                          {formatDate(c.created_at || undefined)}
                        </td>

                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleGenerateOfferLetter(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-green-600 text-white hover:bg-green-700"
                          >
                            <FileText className="w-3 h-3" />
                            Generate
                          </button>
                        </td>

                        <td className="px-4 py-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleEditClick(c)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600"
                          >
                            <Edit3 className="w-3 h-3" />
                            Edit
                          </button>
                        </td>
                      </tr>
                    );
                  })}

                {!loading && pageItems.length === 0 && (
                  <tr>
                    <td
                      colSpan={20}
                      className="px-6 py-10 text-center text-sm text-gray-500 dark:text-gray-400"
                    >
                      <div className="flex flex-col items-center gap-2">
                        <Search className="w-8 h-8 text-gray-300" />
                        <div className="text-sm font-medium">
                          No confirmed candidates found
                        </div>
                        <div className="text-xs">
                          Try adjusting your search, filters or date
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="bg-gray-50 dark:bg-gray-900 px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between border-t border-gray-300 dark:border-gray-700">
            <div className="text-sm text-gray-700 dark:text-gray-300">
              Showing{" "}
              {filtered.length === 0
                ? "0"
                : `${(currentPage - 1) * pageSize + 1} to ${Math.min(
                    currentPage * pageSize,
                    filtered.length
                  )}`}{" "}
              of {filtered.length} candidates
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
          <div className="text-center py-6 text-red-600 dark:text-red-400">
            <XCircle className="w-8 h-8 mx-auto mb-2" />
            <div className="text-sm font-medium">Error</div>
            <div className="text-xs mt-1 text-gray-600 dark:text-gray-400">
              {error}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
