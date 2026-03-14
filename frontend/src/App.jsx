import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import LandingPage from './pages/LandingPage';
import SignupPage from './pages/SignupPage';
import Dashboard from './pages/Dashboard';
import DetectionAnalyzer from './pages/DetectionAnalyzer';
import ComplaintsLog from './pages/ComplaintsLog';
import RiskHeatmap from './pages/RiskHeatmap';
import './index.css';

// A wrapper to enforce the Dashboard layout
const PortalLayout = ({ children }) => {
  return (
    <div className="app-container">
      <Header />
      <div className="dashboard-layout">
        <Sidebar />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/signup" element={<SignupPage />} />
        
        {/* Portal Pages */}
        <Route path="/portal/*" element={
          <PortalLayout>
            <Routes>
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="analyzer" element={<DetectionAnalyzer />} />
              <Route path="complaints" element={<ComplaintsLog />} />
              <Route path="risk" element={<RiskHeatmap />} />
              <Route path="settings" element={<div className="animate-fade"><h2>System Settings</h2><p>Configuration panel for automated thresholds and integrations.</p></div>} />
              <Route path="*" element={<Navigate to="/portal/dashboard" replace />} />
            </Routes>
          </PortalLayout>
        } />
      </Routes>
    </Router>
  );
}

export default App;
