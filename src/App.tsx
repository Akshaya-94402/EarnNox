import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import Layout from '@/components/layout/Layout';
import { ProtectedRoute } from '@/components/layout/ProtectedRoute';
import Home from '@/pages/Home';
import BrowseJobs from '@/pages/BrowseJobs';
import Categories from '@/pages/Categories';
import JobDetails from '@/pages/JobDetails';
import About from '@/pages/About';
import HowItWorks from '@/pages/HowItWorks';
import Premium from '@/pages/Premium';
import { FAQPage, PrivacyPage, TermsPage, SafetyPage, ContactPage } from '@/pages/StaticPages';
import ReportJob from '@/pages/ReportJob';
import StudentRegister from '@/pages/auth/StudentRegister';
import ClientRegister from '@/pages/auth/ClientRegister';
import Login from '@/pages/auth/Login';
import AdminLogin from '@/pages/auth/AdminLogin';
import StudentDashboard from '@/pages/student/StudentDashboard';
import ClientDashboard from '@/pages/client/ClientDashboard';
import AdminDashboard from '@/pages/admin/AdminDashboard';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            {/* Public */}
            <Route index element={<Home />} />
            <Route path="/jobs" element={<BrowseJobs />} />
            <Route path="/jobs/:id" element={<JobDetails />} />
            <Route path="/categories" element={<Categories />} />
            <Route path="/about" element={<About />} />
            <Route path="/how-it-works" element={<HowItWorks />} />
            <Route path="/premium" element={<Premium />} />
            <Route path="/faqs" element={<FAQPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/safety" element={<SafetyPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/report" element={<ReportJob />} />

            {/* Auth */}
            <Route path="/register/student" element={<StudentRegister />} />
            <Route path="/register/client" element={<ClientRegister />} />
            <Route path="/login" element={<Login />} />
            <Route path="/login/admin" element={<AdminLogin />} />

            {/* Dashboards */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allow={['student']}>
                  <StudentDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/client"
              element={
                <ProtectedRoute allow={['client']}>
                  <ClientDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute allow={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
