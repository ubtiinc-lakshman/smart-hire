"use client";
import React, { useEffect, useState, Suspense } from "react";
import OfferLetterPDF from "../components/pdf/offer-letter";
import { Button } from "flowbite-react";
import { OfferGenerateForm } from "../components/dialog/offer-generate-form";
import { useFormik } from "formik";
import { useNavigate, useLocation } from "react-router-dom";

/**
 * Note: We intentionally DO NOT import PDFViewer at top-level because
 * @react-pdf/renderer can sometimes cause runtime/SSR issues. We lazy-load it below.
 */
const LazyPDFViewer = React.lazy(async () => {
  const mod = await import("@react-pdf/renderer");
  return { default: mod.PDFViewer };
});

/** Small ErrorBoundary to avoid blank page on exceptions */
class ErrorBoundary extends React.Component<{ children?: React.ReactNode }, { error: any }> {
  constructor(props: any) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error: any) {
    return { error };
  }
  componentDidCatch(error: any, info: any) {
    console.error("ErrorBoundary caught:", error, info);
  }
  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
          <div className="max-w-3xl w-full bg-white dark:bg-gray-800 rounded-lg p-6 border border-red-200 dark:border-red-700 shadow">
            <h2 className="text-xl font-semibold text-red-700 dark:text-red-300 mb-3">Something went wrong</h2>
            <pre className="text-xs text-gray-700 dark:text-gray-200 whitespace-pre-wrap overflow-auto">{String(this.state.error)}</pre>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => this.setState({ error: null })}
                className="px-3 py-2 rounded bg-gray-100 dark:bg-gray-700"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const OfferLetterGeneratorRoute = () => {
  // default values (doj as ISO for <input type="date"> if user changes)
  const defaultValues = {
    employeeName: "John Doe",
    address: "123 Main Street, Chennai, Tamil Nadu",
    designation: "Software Engineer",
    // keep human-friendly fallback but Formik value uses the ISO for date input
    doj: "2025-10-01",
    ctc: "8,00,000",
    ctcInWords: "Eight Lakhs Only",
  };

  const [openModal, setOpenModal] = useState(true);
  const navigate = useNavigate();
  const location = useLocation() as any;

  const offerGenerateForm = useFormik({
    enableReinitialize: true,
    initialValues: defaultValues,
    onSubmit: async (values) => {
      try {
        // handle save logic outside (API call / state updates) — keep as-is
        console.log("[OfferLetter] submit", values);
        setOpenModal(false);
      } catch (error) {
        console.error("OfferLetter submit error:", error);
      }
    },
  });

  useEffect(() => {
    // helpful dev log; remove if noisy
    console.log("[OfferLetterGeneratorRoute] mounted, form values:", offerGenerateForm.values);
  }, []);

  function resetToDefaults() {
    offerGenerateForm.resetForm({ values: defaultValues });
  }

  function handleBackToApplicants() {
    try {
      const state = (location && (location.state as any)) || {};
      if (state.jobId) {
        navigate(`/jobs/${state.jobId}/applicants`);
        return;
      }
      if (state.applicantId) {
        navigate(`/applicants/${state.applicantId}`);
        return;
      }
      if (state.from === "applicantsList") {
        navigate("/applicants");
        return;
      }
      navigate(-1);
    } catch (err) {
      console.error("Back navigation failed", err);
      navigate(-1);
    }
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Header / Toolbar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl sm:text-2xl font-semibold">Offer Letter Generator</h1>
              <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                Modify candidate details and preview the offer letter in real time.
              </p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <Button
                onClick={() => setOpenModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 hover:bg-green-700 dark:bg-green-500 dark:hover:bg-green-600 text-white shadow-md"
              >
                <span className="text-sm font-medium">Modify</span>
              </Button>

              <button
                onClick={resetToDefaults}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-700 dark:text-gray-100 shadow-sm"
                title="Reset to defaults"
              >
                Reset
              </button>

              <button
                onClick={handleBackToApplicants}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm shadow-md"
                title="Back to applicants"
              >
                Back to Applicants Page
              </button>
            </div>
          </div>

          {/* Content area: PDF viewer card */}
          <div
            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden"
            style={{ height: "78vh" }}
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
              <div className="text-sm text-gray-700 dark:text-gray-200">Live Preview</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">Changes in the modal update this preview</div>
            </div>

            <div className="h-[calc(78vh-48px)]">
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center">
                    <div className="text-sm text-gray-500">Loading preview...</div>
                  </div>
                }
              >
                <PDFViewerGuard values={offerGenerateForm.values} />
              </Suspense>
            </div>
          </div>

          {/* Modal */}
          <OfferGenerateForm openModal={openModal} setOpenModal={setOpenModal} form={offerGenerateForm} />
        </div>
      </div>
    </ErrorBoundary>
  );
};

/** Guard wrapper: only attempt to render PDFViewer on client and catch runtime errors */
function PDFViewerGuard({ values }: { values: any }) {
  if (typeof window === "undefined") {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="text-sm text-gray-500">Preview not available on server</div>
      </div>
    );
  }

  try {
    const PDFViewerComp: any = LazyPDFViewer; // lazy component from above
    return (
      <div style={{ width: "100%", height: "100%" }}>
        {/* @ts-ignore - lazy component usage */}
        <PDFViewerComp width="100%" height="100%" style={{ border: "none" }}>
          <OfferLetterPDF employeeData={values} />
        </PDFViewerComp>
      </div>
    );
  } catch (err) {
    console.error("PDF viewer render failed:", err);
    return (
      <div className="w-full h-full flex items-center justify-center p-6">
        <div className="text-sm text-red-600 dark:text-red-400">Failed to load PDF preview. Check console for details.</div>
      </div>
    );
  }
}

export default OfferLetterGeneratorRoute;
