
// router.tsx
import { createBrowserRouter } from "react-router-dom";
import Main from "../layout/Main";
import Login from "../components/Login";
import Home from "../layout/Home"; // This is home.tsx
import ChangePassword from "../components/Auth/ChangePassword";
import ForgotPassword from "../components/Auth/ForgotPassword";
import ManagementDashboard from "../pages/ManagementDashboard";
import Applicants from "../pages/Applicants";

import ConfirmedCandidates from "../pages/ConfirmedCandidates";

import HRDashboard from "../pages/HRDashboard";
import JDCreation from "../pages/JDCreation";
import CvUpload from "../pages/CvUpload";
import HRJobCreation from "../pages/HRJobCreation";
import Schedules from "../pages/Schedules";
import JDApprovalList from "../pages/JDApprovalList";
import JobList from "../pages/JobList";
import OfferLetterGeneratorRoute from "../pages/OfferLetterGenerate"
import ErrorForbidden403 from "../pages/Error403";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Main />,
    children: [
      {
        path: "login",
        element: <Login />,
      },
      {
        path: "change-password",
        element: <ChangePassword />,
      },
      {
        path: "forgot-password",
        element: <ForgotPassword />,
      },
      {
        path: "error/forbidden",
        element: <ErrorForbidden403 />,
      },
      {
        path: "/", // Home layout
        element: <Home />,
        children: [
          {
            path: "jd",
            element: <JDCreation />,
          },
          {
            path: "dashboards/hr",
            element: <HRDashboard />,
          },
          {
            path: "jobs/create",
            element: <HRJobCreation />,
          },
          {
            path: "jobs",
            element: <JobList />,
          },

          {
            path: "/cv-upload/:job_id",
            element: <CvUpload />,
          },


          {
            path: "dashboards/management",
            element: <ManagementDashboard />,
          },

          {
            path: "applicants/:jobId",
            element: <Applicants />,
          },
          {
            path: "applicants",
            element: <Applicants />,
          },
          {
            path: "jd/approvals",
            element: <JDApprovalList />,
          },


          {
            path: "OfferLetterGenerate",
            element: <OfferLetterGeneratorRoute />,
          },
          {
            path: "schedules",
            element: <Schedules />,
          },
          {
            path: "applicants/confirmed",
            element: <ConfirmedCandidates />
          }
        ],
      },
    ],
  },
]);

export default router;