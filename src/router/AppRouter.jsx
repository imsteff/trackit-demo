import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../components/layout/AppLayout';
import TicketsShell from '../pages/Issues/TicketsShell';
import MergedTicketsPage from '../pages/MergedTickets/MergedTicketsPage';
import ReportsPage from '../pages/Reports/ReportsPage';
import DeviceReplacementPage from '../pages/DeviceReplacement/DeviceReplacementPage';
import CmsPage from '../pages/Cms/CmsPage';
import SettingsPage from '../pages/Settings/SettingsPage';
import LoginPage from '../pages/Auth/LoginPage';

const ProtectedRoute = ({ children }) => {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
};

const AdminItRoute = ({ children }) => {
  const { isAdmin, isIT } = useAuth();
  return isAdmin && isIT ? children : <Navigate to="/tickets" replace />;
};

const AdminRoute = ({ children }) => {
  const { isAdmin, isIT } = useAuth();
  return isAdmin && !isIT ? children : <Navigate to="/tickets" replace />;
};

const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

export default function AppRouter() {
  return (
    <BrowserRouter basename={basename}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index element={<Navigate to="/tickets" replace />} />
          <Route path="tickets" element={<TicketsShell />} />
          <Route path="tickets/:ticketId" element={<TicketsShell />} />
          <Route path="merged" element={<MergedTicketsPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="device-replacement" element={<AdminItRoute><DeviceReplacementPage /></AdminItRoute>} />
          <Route path="cms" element={<AdminItRoute><CmsPage /></AdminItRoute>} />
          <Route path="settings" element={<AdminRoute><SettingsPage /></AdminRoute>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
