import { BrowserRouter as Router, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import DetectionAnalyzer from './pages/DetectionAnalyzer';
import ComplaintsLog from './pages/ComplaintsLog';
import RiskHeatmap from './pages/RiskHeatmap';
import NotificationsPage from './pages/NotificationsPage';
import AdminDashboard from './pages/AdminDashboard';
import UserManagement from './pages/UserManagement';
import AdminMapDisplay from './pages/AdminMapDisplay';
import SettingsPage from './pages/SettingsPage';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import './index.css';

// A wrapper to enforce the Dashboard layout
const PortalLayout = () => {
  return (
    <div className="app-container">
      <Header />
      <div className="dashboard-layout">
        <Sidebar />
        <main className="main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <Router>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/signup" element={<SignupPage />} />
            
            {/* Portal Routes */}
            <Route path="/portal" element={<PortalLayout />}>
              <Route index element={<Dashboard />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="analyzer" element={<DetectionAnalyzer />} />
              <Route path="complaints" element={<ComplaintsLog />} />
              <Route path="risk-heatmap" element={<RiskHeatmap />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route path="settings" element={<SettingsPage />} />
              
              {/* Admin Specific */}
              <Route path="admin" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="map" element={<AdminMapDisplay />} />
              <Route path="grievances" element={<ComplaintsLog />} />
              {/* Catch-all for /portal/* routes */}
              <Route path="*" element={<Navigate to="/portal" replace />} />
            </Route>
            {/* Catch-all for any other undefined routes */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Router>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
