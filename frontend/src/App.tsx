import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ConnectWalletPage from './pages/ConnectWalletPage';
import ProtectedRoute from './components/ProtectedRoute';
import CoverPage from './pages/CoverPage';
import AdminDashboard from './pages/AdminDashboard';
import Header from './components/Header';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import MainLayout from './layouts/MainLayout';
import DashboardOverview from './pages/DashboardOverview';
import CommandCenter from './pages/CommandCenter';
import LiveFeedPage from './pages/LiveFeedPage';
import DetectedBotsPage from './pages/DetectedBotsPage';
import ScannerPage from './pages/ScannerPage';
import MevDashboard from './pages/MevDashboard';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes with Header */}
          <Route path="/" element={<><Header /><CoverPage /></>} />
          <Route path="/cover" element={<><Header /><CoverPage /></>} />
          <Route path="/connect-wallet" element={<ConnectWalletPage />} />
          
          {/* Protected routes with MainLayout (includes Sidebar) */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <CommandCenter />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard-old"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <DashboardOverview />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/live-feed"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <LiveFeedPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/detected-bots"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <DetectedBotsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/scanner"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ScannerPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/mev-dashboard"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <MevDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <SettingsPage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <ProfilePage />
                </MainLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <MainLayout>
                  <AdminDashboard />
                </MainLayout>
              </ProtectedRoute>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
