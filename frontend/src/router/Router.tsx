
// router.tsx
import { createBrowserRouter } from "react-router-dom";
import Main from "../layout/Main";
import Login from "../components/Login";
import Home from "../layout/Home"; // This is home.tsx
import ChangePassword from "../components/Auth/ChangePassword";
import ForgotPassword from "../components/Auth/ForgotPassword";
import ManagementDashboard from "../pages/ManagementDashboard";
import Applicants from "../pages/Applicants";

import Dashboard from "../pages/Dashboard";
import HRDashboard from "../pages/HRDashboard";
import JDCreation from "../pages/JDCreation";
import JDUpload from "../pages/JDUpload";
import CvUpload from "../pages/CvUpload";
import HRJobCreation from "../pages/HRJobCreation";
import Schedules from "../pages/Schedules";
import JDApprovalList from "../pages/JDApprovalList";
import JobList from "../pages/JobList";
import OfferLetterGeneratorRoute from "../pages/OfferLetterGenerate"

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
        path: "/", // Home layout
        element: <Home />,
        children: [
                    {
            path: "/job-desc",
            element: <JDCreation />,
          },
          {
            path: "hr",
            element: <HRDashboard />,
          },
          {
            path: "HRJobCreation",
            element: <HRJobCreation />,
          },  
                    {
            path: "job-list",
            element: <JobList />,
          },

          {
            path: "/cv-upload/:job_id",
            element: <CvUpload />, 
          },   


          {
            path: "/mgmtdashboard",
            element: <ManagementDashboard />,
          },
            {
            path: "/jd-upload",
            element: <JDUpload />,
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
            path: "jd-approvals",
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
        ],
      },
    ],
  },
]);

export default router;