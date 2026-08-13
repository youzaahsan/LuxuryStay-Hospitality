import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { NotificationDrawer } from './components/NotificationDrawer';
import { api } from './services/api';
import { SystemNotification } from './types';

// Pages
import { LandingPage } from './pages/LandingPage';
import { PublicRoomsPage } from './pages/PublicRoomsPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminDashboard } from './pages/AdminDashboard';
import { ManagerDashboard } from './pages/ManagerDashboard';
import { ReceptionistDashboard } from './pages/ReceptionistDashboard';
import { HousekeepingDashboard } from './pages/HousekeepingDashboard';
import { GuestDashboard } from './pages/GuestDashboard';
import { CheckInPage } from './pages/CheckInPage';
import { CheckOutPage } from './pages/CheckOutPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { RoomsPage } from './pages/RoomsPage';
import { StaffPage } from './pages/StaffPage';
import { GuestsPage } from './pages/GuestsPage';
import { InvoicesPage } from './pages/InvoicesPage';
import { ServicesPage } from './pages/ServicesPage';
import { FeedbackPage } from './pages/FeedbackPage';

const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);

  useEffect(() => {
    if (user) {
      api.getNotifications()
        .then((res: any) => {
          const data = res.data;
          const list = Array.isArray(data) ? data : (data?.notifications || []);
          setNotifications(list);
        })
        .catch(() => setNotifications([]));
    } else {
      setNotifications([]);
    }
  }, [user]);

  const safeNotifications = Array.isArray(notifications) ? notifications : [];
  const unreadCount = safeNotifications.filter((n) => !n.isRead).length;

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.markNotificationRead(id);
      setNotifications((prev) => {
        const prevArr = Array.isArray(prev) ? prev : [];
        return prevArr.map((n) => (n._id === id ? { ...n, isRead: true } : n));
      });
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F9F7] text-[#0F0F0F] flex flex-col font-sans selection:bg-[#FF3E00] selection:text-white">
      <Navbar
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        unreadCount={unreadCount}
        openNotifications={() => setNotificationsOpen(true)}
      />

      <div className="flex flex-1 w-full relative">
        {user && <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />}
        <main className="flex-1 w-full min-w-0 pb-16">{children}</main>
      </div>

      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onMarkRead={handleMarkAsRead}
      />
    </div>
  );
};

const ProtectedRoute: React.FC<{ children: React.ReactNode; allowedRoles?: string[] }> = ({
  children,
  allowedRoles,
}) => {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect to default dashboard for user role
    const defaultRoute =
      user.role === 'ADMIN'
        ? '/admin'
        : user.role === 'MANAGER'
        ? '/manager'
        : user.role === 'RECEPTIONIST'
        ? '/reception'
        : user.role === 'HOUSEKEEPING'
        ? '/housekeeping-dashboard'
        : '/guest-portal';

    return <Navigate to={defaultRoute} replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppLayout>
          <Routes>
            {/* PUBLIC ROUTES */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/rooms-catalog" element={<PublicRoomsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* DASHBOARDS */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/manager"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                  <ManagerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reception"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <ReceptionistDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/housekeeping-dashboard"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'HOUSEKEEPING']}>
                  <HousekeepingDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/guest-portal"
              element={
                <ProtectedRoute allowedRoles={['GUEST', 'ADMIN']}>
                  <GuestDashboard />
                </ProtectedRoute>
              }
            />

            {/* SHARED OPERATIONAL PAGES */}
            <Route
              path="/check-in"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <CheckInPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/check-out"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <CheckOutPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reservations"
              element={
                <ProtectedRoute>
                  <ReservationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/rooms"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <RoomsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/staff"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <StaffPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/guests"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <GuestsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/invoices"
              element={
                <ProtectedRoute>
                  <InvoicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/services"
              element={
                <ProtectedRoute>
                  <ServicesPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feedback-management"
              element={
                <ProtectedRoute>
                  <FeedbackPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/housekeeping-board"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING']}>
                  <HousekeepingDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/maintenance-board"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'HOUSEKEEPING']}>
                  <HousekeepingDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER']}>
                  <ManagerDashboard />
                </ProtectedRoute>
              }
            />

            {/* FALLBACK CATCH-ALL */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AppLayout>
      </Router>
    </AuthProvider>
  );
}
