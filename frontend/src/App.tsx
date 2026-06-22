import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Inventory from './pages/Inventory';
import Finance from './pages/Finance';
import Leads from './pages/Leads';
import Projects from './pages/Projects';
import Operations from './pages/Operations';
import ExpenseAnalytics from './pages/ExpenseAnalytics';
import Studio from './pages/Studio';
import ForgotPassword from './pages/ForgotPassword';
import Profile from './pages/Profile';
import Gallery from './pages/Gallery';
import Notifications from './pages/Notifications';
import ProductDetail from './pages/ProductDetail';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
import Support from './pages/Support';
import Procurement from './pages/Procurement';
import Gateway from './pages/Gateway';
import SystemSettings from './pages/SystemSettings';
import Users from './pages/Users';
import SecurityLogs from './pages/SecurityLogs';
import Broadcast from './pages/Broadcast';
import MenuManagement from './pages/MenuManagement';
import ProjectRequirements from './pages/ProjectRequirements';
import RequirementDetail from './pages/RequirementDetail';

const ProtectedRoute = ({ allowedRoles }: { allowedRoles?: string[] }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="h-screen w-full bg-surface flex items-center justify-center">
      <div className="w-12 h-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
    </div>
  );

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />; // Redirect to dashboard if not allowed
  }

  return <Outlet />;
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* Protected Application Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/gateway" element={<Gateway />} />
              <Route path="/" element={<Layout />}>
                <Route index element={<Dashboard />} />
                
                {/* Role Restricted Routes */}
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']} />}>
                  <Route path="projects" element={<Projects />} />
                  <Route path="projects/:id" element={<ProjectDetail />} />
                  <Route path="leads" element={<Leads />} />
                  <Route path="settings" element={<SystemSettings />} />
                  <Route path="users" element={<Users />} />
                  <Route path="security-logs" element={<SecurityLogs />} />
                  <Route path="broadcast" element={<Broadcast />} />
                  <Route path="menu-management" element={<MenuManagement />} />
                </Route>
  
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'OPERATIONS']} />}>
                  <Route path="inventory" element={<Inventory />} />
                  <Route path="inventory/:id" element={<ProductDetail />} />
                  <Route path="operations" element={<Operations />} />
                  <Route path="procurement" element={<Procurement />} />
                </Route>
  
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'FINANCE']} />}>
                  <Route path="finance" element={<Finance />} />
                  <Route path="analytics" element={<ExpenseAnalytics />} />
                </Route>
  
                <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'OPERATIONS']} />}>
                  <Route path="studio" element={<Studio />} />
                </Route>
  
                {/* General Routes */}
                <Route path="profile" element={<Profile />} />
                <Route path="gallery" element={<Gallery />} />
                <Route path="notifications" element={<Notifications />} />
                <Route path="support" element={<Support />} />
                <Route path="requirements" element={<ProjectRequirements />} />
                <Route path="requirements/:id" element={<RequirementDetail />} />
              </Route>
            </Route>
  
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
