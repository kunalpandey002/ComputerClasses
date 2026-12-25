
import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import Home from "../pages/home/Home";
import About from "../pages/about/About";
import Courses from "../pages/courses/Courses";
import WhyUs from "../pages/why-us/WhyUs";
import Contact from "../pages/contact/Contact";
import Admission from "../pages/admission/Admissions";

import Login from "../pages/auth/Login";
import ForgotPassword from "../pages/auth/ForgotPassword";

import AdminDashboard from "../pages/admin/Dashboard";
import Students from "../pages/admin/Students";
import AdminCourses from "../pages/admin/Courses";
import Batches from "../pages/admin/Batches";
import Admissions from "../pages/admin/Admissions";

import StudentDashboard from "../pages/student/Dashboard";

import AdminLayout from "../layouts/AdminLayout";
import PublicLayout from "../layouts/PublicLayout";
import ProtectedRoute from "../components/common/ProtectedRoute";

import Attendance from "../pages/admin/Attendance";
import Fees from "../pages/admin/Fees";
function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{
          duration: 0.35,
          ease: "easeInOut",
        }}
      >
        <Routes location={location}>
          {/* PUBLIC WEBSITE */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/why-us" element={<WhyUs />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admission" element={<Admission />} />

            
          </Route>

          {/* AUTHENTICATION */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* ADMIN PANEL */}
          <Route element={<ProtectedRoute allowedRole="admin" />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="students" element={<Students />} />
              <Route path="courses" element={<AdminCourses />} />
              <Route path="batches" element={<Batches />} />
              <Route path="admissions" element={<Admissions />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="fees" element={<Fees />} />
            </Route>
          </Route>

          {/* STUDENT PANEL */}
          <Route element={<ProtectedRoute allowedRole="student" />}>
            <Route
              path="/student/dashboard"
              element={<StudentDashboard />}
            />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Home />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

export default AppRoutes;
