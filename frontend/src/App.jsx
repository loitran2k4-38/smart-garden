import { useState, useEffect } from 'react';
import { useAuth } from './contexts/AuthContext';
import { useDevice } from './contexts/DeviceContext';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import DevicesPage from './pages/DevicesPage';
import SchedulePage from './pages/SchedulePage';
import ChartPage from './pages/ChartPage';
import StatsPage from './pages/StatsPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';

import Sidebar from './components/layout/Sidebar';
import BottomNav from './components/layout/BottomNav';
import DeviceSelector from './components/layout/DeviceSelector';
import ChangePasswordModal from './components/modals/ChangePasswordModal';

const VIEWS = {
  dashboard: DashboardPage,
  devices: DevicesPage,
  schedule: SchedulePage,
  chart: ChartPage,
  stats: StatsPage,
  history: HistoryPage,
  settings: SettingsPage,
};

export default function App() {
  const { currentUser, loading } = useAuth();
  const { loadDevices } = useDevice();
  const [currentView, setCurrentView] = useState('dashboard');
  const [showChangePassword, setShowChangePassword] = useState(false);

  useEffect(() => {
    if (currentUser) loadDevices();
  }, [currentUser, loadDevices]);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f5f7fa' }}>
        <div style={{ textAlign: 'center', color: '#10b981' }}>
          <i className="fa-solid fa-seedling" style={{ fontSize: 48, marginBottom: 16 }} />
          <p style={{ fontSize: 16, fontWeight: 600 }}>Đang tải...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) return <LoginPage />;

  const ViewComponent = VIEWS[currentView] || DashboardPage;

  return (
    <div className="app-container">
      <Sidebar
        currentView={currentView}
        onViewChange={setCurrentView}
        onOpenChangePassword={() => setShowChangePassword(true)}
      />

      <div className="main-content">
        <DeviceSelector />
        <div className="view active">
          {currentView === 'settings' ? (
            <SettingsPage onOpenChangePassword={() => setShowChangePassword(true)} />
          ) : (
            <ViewComponent />
          )}
        </div>
      </div>

      <BottomNav currentView={currentView} onViewChange={setCurrentView} />

      {showChangePassword && (
        <ChangePasswordModal onClose={() => setShowChangePassword(false)} />
      )}
    </div>
  );
}
