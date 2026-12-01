import ProfilePage from "./pages/SeekerPages/ProfilePage";
import JobSeekerPage from "./pages/SeekerPages/JobSeekerPage";
import AppliedJobsPage from "./pages/SeekerPages/AppliedJobsPage";
import CompaniesPage from "./pages/SeekerPages/CompaniesPage";
import SalariesPage from "./pages/SeekerPages/SalariesPage";
import ResourcesPage from "./pages/SeekerPages/ResourcesPage";
import { Routes, Route, Navigate } from "react-router-dom";
import Changepassword from "./components/UI/ChangePassword";
import Navigation from "./components/navigation/Navigation";
import React from "react";

export default function JobSeekerScreen() {
  return (
    <React.Fragment>
      <Navigation />
      <div style={{ width: "100%", marginTop: "68px" }}>
        <Routes>
          <Route path="/" element={<Navigate replace to="/dashboard" />} />
          <Route path="/dashboard" element={<JobSeekerPage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/appliedJobs" element={<AppliedJobsPage />} />
          <Route path="/salaries" element={<SalariesPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/change-password" element={<Changepassword />} />
          <Route path="*" element={<Navigate replace to="/dashboard" />} />
        </Routes>
      </div>
    </React.Fragment>
  );
}
