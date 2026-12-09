import { BrowserRouter, Routes, Route } from "react-router-dom";

import Login from "./pages/login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import PatientDetails from "./pages/PatientDetails";
import MedicalRecords from "./pages/MedicalRecords";
import Prescriptions from "./pages/Prescriptions";
import Appointments from "./pages/Appointments";
import AIHealthInsights from "./pages/AIHealthInsights";
import Finance from "./pages/Finance";
import MonthlyReport from "./pages/MonthlyReport";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";

import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Authentication */}
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Dashboard - All Roles */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "DOCTOR", "RECEPTIONIST"]}
            >
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Patients - All Roles */}
        <Route
          path="/patients"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "DOCTOR", "RECEPTIONIST"]}
            >
              <Patients />
            </ProtectedRoute>
          }
        />

        {/* Patient Details */}
        <Route
          path="/patients/:id"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "DOCTOR", "RECEPTIONIST"]}
            >
              <PatientDetails />
            </ProtectedRoute>
          }
        />

        {/* Medical Records */}
        <Route
          path="/patients/:id/records"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "DOCTOR"]}>
              <MedicalRecords />
            </ProtectedRoute>
          }
        />

        {/* Prescriptions */}
        <Route
          path="/patients/:id/prescriptions"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "DOCTOR"]}>
              <Prescriptions />
            </ProtectedRoute>
          }
        />

        {/* Appointments - All Roles */}
        <Route
          path="/appointments"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "DOCTOR", "RECEPTIONIST"]}
            >
              <Appointments />
            </ProtectedRoute>
          }
        />

        {/* AI Health Insights */}
        <Route
          path="/ai-health-insights"
          element={
            <ProtectedRoute allowedRoles={["ADMIN", "DOCTOR"]}>
              <AIHealthInsights />
            </ProtectedRoute>
          }
        />

        {/* Finance - ADMIN Only */}
        <Route
          path="/finance"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <Finance />
            </ProtectedRoute>
          }
        />

        {/* Monthly Report - ADMIN Only */}
        <Route
          path="/monthly-report"
          element={
            <ProtectedRoute allowedRoles={["ADMIN"]}>
              <MonthlyReport />
            </ProtectedRoute>
          }
        />

        {/* Settings */}
        <Route
          path="/settings"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "DOCTOR", "RECEPTIONIST"]}
            >
              <Settings />
            </ProtectedRoute>
          }
        />

        {/* User Profile - All Roles */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute
              allowedRoles={["ADMIN", "DOCTOR", "RECEPTIONIST"]}
            >
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Invalid URL */}
        <Route path="*" element={<Login />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;